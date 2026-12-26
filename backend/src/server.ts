import express from 'express';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import app from './app.js';
import mongoose from 'mongoose';
import 'dotenv/config';
import { socketAuth } from './middleware/socketAuth.js';
import { Messages } from './models/Messages.js';
import { Users } from './models/Users.js';
import { Groups } from './models/Groups.js';
import { group } from 'node:console';

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

function getRoomId(user1: string, user2: string): string {
  return [user1, user2].sort().join('_');
}

io.use(socketAuth);

io.on('connection', (socket) => {
  const userId = socket.data.userId;

  socket.on(
    'join-room',
    async (data: { id: string; group: boolean }, callback) => {
      const { id, group } = data;

      if (!group) {
        const isContact = await Users.exists({
          _id: id,
          contacts: userId,
        });

        if (!isContact)
          return callback({
            status: 'fail',
            message: 'not authorized',
          });

        const roomId = getRoomId(userId, id);

        socket.join(roomId);
      } else {
        if (!mongoose.Types.ObjectId.isValid(id))
          return callback({
            status: 'fail',
            message: 'invalid group',
          });

        const group = await Groups.findById(id);

        if (!group)
          return callback({
            status: 'fail',
            message: 'invalid group',
          });

        if (
          !group.participants.some(
            (participant) => participant.toString() === userId,
          )
        ) {
          return callback({
            status: 'fail',
            message: 'not authorized',
          });
        }

        socket.join(id);
      }

      callback({
        status: 'success',
        message: 'joined room successfully',
      });
    },
  );

  socket.on('leave-room', (data: { id: string; group: boolean }) => {
    const { id, group } = data;

    if (!group) socket.leave(getRoomId(userId, id));
    else socket.leave(id);
  });

  socket.on(
    'send-message',
    async (data: { id: string; group: boolean; message: string }, callback) => {
      const { id, group, message } = data;

      const user = await Users.findById(userId);
      if (!user)
        return callback({
          status: 'fail',
          message: 'not authorized',
        });

      if (!mongoose.Types.ObjectId.isValid(id))
        return callback({
          status: 'fail',
          message: 'invalid group',
        });

      const docId = new mongoose.Types.ObjectId(id);

      if (!group) {
        if (!user.contacts.includes(docId))
          return callback({
            status: 'fail',
            message: 'not authorized',
          });

        const roomId = getRoomId(userId, id);

        const messageDoc = await Messages.create({
          roomId,
          sender: userId,
          text: message,
        });

        io.to(roomId).emit('receive-message', {
          _id: messageDoc._id,
          sender: { _id: user._id, username: user.username },
          text: messageDoc.text,
        });
      } else {
        const group = await Groups.findById(id);

        if (!group)
          return callback({
            status: 'fail',
            message: 'invalid group',
          });

        if (
          !group.participants.some(
            (participant) => participant.toString() === userId,
          )
        ) {
          return callback({
            status: 'fail',
            message: 'not authorized',
          });
        }

        const messageDoc = await Messages.create({
          roomId: id,
          sender: userId,
          text: message,
        });

        io.to(id).emit('receive-message', {
          _id: messageDoc._id,
          sender: { _id: user._id, username: user.username },
          text: messageDoc.text,
        });
      }

      callback({
        status: 'success',
        message: 'message sent successfully',
      });
    },
  );

  socket.on('disconnect', () => {});
});

const port: number = Number(process.env.PORT) || 3000;

const db: string =
  process.env.MODE === 'DEV'
    ? 'mongodb://127.0.0.1:27017/iMessage'
    : process.env
        .MONGODB_URI!.replace('<db_password>', process.env.MONGODB_PASSWORD!)
        .replace('<db_username>', process.env.MONGODB_USERNAME!);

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
