import express from 'express';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import app from './app.js';
import mongoose from 'mongoose';
import 'dotenv/config';
import { socketAuth } from './middleware/socketAuth.js';
import { Messages } from './models/Messages.js';
import { Users } from './models/Users.js';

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

  socket.on('join-room', async (contactId: string, callback) => {
    const isContact = await Users.exists({
      _id: contactId,
      contacts: userId,
    });

    if (!isContact)
      return callback({
        status: 'fail',
        message: 'not authorized',
      });

    const roomId = getRoomId(userId, contactId);

    socket.join(roomId);

    callback({
      status: 'success',
      message: 'joined room successfully',
    });
  });

  socket.on('leave-room', (contactId: string) => {
    socket.leave(getRoomId(userId, contactId));
  });

  socket.on('send-message', async (data, callback) => {
    const isContact = await Users.exists({
      _id: data.contactId,
      contacts: userId,
    });

    if (!isContact)
      return callback({
        status: 'fail',
        message: 'not authorized',
      });

    const { contactId, message } = data;
    const roomId = getRoomId(userId, contactId);

    const messageDoc = await Messages.create({
      roomId,
      sender: userId,
      text: message,
    });

    io.to(roomId).emit('receive-message', {
      _id: messageDoc._id,
      sender: messageDoc.sender,
      text: messageDoc.text,
    });

    callback({
      status: 'success',
      message: 'message sent successfully',
    });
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
