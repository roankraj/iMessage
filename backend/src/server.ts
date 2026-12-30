import 'dotenv/config';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import app from './app.js';
import mongoose from 'mongoose';
import { socketAuth } from './middleware/socketAuth.js';
import { Messages } from './models/Messages.js';
import { Users } from './models/Users.js';
import { Groups } from './models/Groups.js';

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.set('io', io);

const shutdown = (exitCode: number) => {
  server.close((err) => {
    const closeError = err as NodeJS.ErrnoException | undefined;
    if (closeError && closeError.code !== 'ERR_SERVER_NOT_RUNNING') {
      console.error('Error while closing HTTP server:', err);
    }

    process.exit(exitCode);
  });

  setTimeout(() => process.exit(exitCode), 10_000).unref();
};

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
  shutdown(1);
});

function getRoomId(user1: string, user2: string): string {
  return [user1, user2].sort().join('_');
}

type SocketResponse = {
  status: 'success' | 'fail' | 'error';
  message: string;
};

type RoomEventData = {
  id: string;
  group: boolean;
};

type MessageEventData = RoomEventData & {
  message: string;
};

const isRoomEventData = (data: unknown): data is RoomEventData =>
  typeof data === 'object' &&
  data !== null &&
  typeof (data as RoomEventData).id === 'string' &&
  typeof (data as RoomEventData).group === 'boolean';

const isMessageEventData = (data: unknown): data is MessageEventData =>
  isRoomEventData(data) &&
  typeof (data as MessageEventData).message === 'string';

const respond = (callback: unknown, response: SocketResponse) => {
  if (typeof callback === 'function') callback(response);
};

io.use(socketAuth);

io.on('connection', async (socket) => {
  const userId = socket.data.userId;

  try {
    const user = await Users.findById(userId).select('contacts groups');
    if (!user) return socket.disconnect();

    socket.join(userId);

    socket.join(user.contacts.map((c) => getRoomId(userId, c._id.toString())));
    socket.join(user.groups.map((g) => g._id.toString()));
  } catch (err) {
    console.error('Socket connection error:', err);
    return socket.disconnect();
  }

  socket.on('send-message', async (data: unknown, callback: unknown) => {
    try {
      if (
        !isMessageEventData(data) ||
        !mongoose.Types.ObjectId.isValid(data.id) ||
        !data.message.trim() ||
        data.message.length > 2000
      ) {
        return respond(callback, {
          status: 'fail',
          message: 'Invalid message payload',
        });
      }

      const { id, group, message } = data;
      const user = await Users.findById(userId);
      if (!user)
        return respond(callback, {
          status: 'fail',
          message: 'Not authenticated',
        });

      const docId = new mongoose.Types.ObjectId(id);

      if (!group) {
        if (!user.contacts.some((contactId) => contactId.equals(docId)))
          return respond(callback, {
            status: 'fail',
            message: 'You do not have access to this conversation',
          });

        const roomId = getRoomId(userId, id);
        const messageDoc = await Messages.create({
          roomId,
          sender: userId,
          text: message.trim(),
        });

        io.to(roomId).emit('receive-message', {
          _id: messageDoc._id,
          roomId,
          sender: { _id: user._id, username: user.username },
          text: messageDoc.text,
        });
      } else {
        const group = await Groups.findById(id);

        if (!group)
          return respond(callback, {
            status: 'fail',
            message: 'Group not found',
          });

        if (
          !group.participants.some(
            (participant) => participant.toString() === userId,
          )
        ) {
          return respond(callback, {
            status: 'fail',
            message: 'You do not have access to this group',
          });
        }

        const messageDoc = await Messages.create({
          roomId: id,
          sender: userId,
          text: message.trim(),
        });

        io.to(id).emit('receive-message', {
          _id: messageDoc._id,
          roomId: id,
          sender: { _id: user._id, username: user.username },
          text: messageDoc.text,
        });
      }

      respond(callback, {
        status: 'success',
        message: 'Message sent successfully',
      });
    } catch (err) {
      console.error('Socket send-message error:', err);
      respond(callback, { status: 'error', message: 'internal server error' });
    }
  });

  socket.emit('ready');

  socket.on('join-room', async (data: unknown, callback: unknown) => {
    try {
      if (!isRoomEventData(data) || !mongoose.Types.ObjectId.isValid(data.id)) {
        return respond(callback, {
          status: 'fail',
          message: 'Invalid conversation',
        });
      }

      const { id, group } = data;

      if (!group) {
        const isContact = await Users.exists({
          _id: id,
          contacts: userId,
        });

        if (!isContact)
          return respond(callback, {
            status: 'fail',
            message: 'You do not have access to this conversation',
          });

        socket.join(getRoomId(userId, id));
      } else {
        const group = await Groups.findById(id);

        if (!group)
          return respond(callback, {
            status: 'fail',
            message: 'Group not found',
          });

        if (
          !group.participants.some(
            (participant) => participant.toString() === userId,
          )
        ) {
          return respond(callback, {
            status: 'fail',
            message: 'You do not have access to this group',
          });
        }

        socket.join(id);
      }

      respond(callback, {
        status: 'success',
        message: 'Joined room successfully',
      });
    } catch (err) {
      console.error('Socket join-room error:', err);
      respond(callback, { status: 'error', message: 'internal server error' });
    }
  });

  socket.on('leave-room', (data: unknown) => {
    if (!isRoomEventData(data) || !mongoose.Types.ObjectId.isValid(data.id))
      return;

    const { id, group } = data;

    if (!group) socket.leave(getRoomId(userId, id));
    else socket.leave(id);
  });

  socket.on('disconnect', () => {});
});

const port: number = Number(process.env.PORT) || 3000;

const db: string =
  process.env.MODE === 'DEV'
    ? 'mongodb://127.0.0.1:27017/iMessage'
    : process.env
        .MONGODB_URI!.replace('<db_password>', process.env.MONGODB_PASSWORD!)
        .replace('<db_username>', process.env.MONGODB_USERNAME!);

// const db: string = 'mongodb://127.0.0.1:27017/iMessage';

if (!db) console.log('DB URI missing');

mongoose
  .connect(db)
  .then(() => {
    console.log('Database connected');
    server.listen(port, () => console.log(`Running on port ${port}`));
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
