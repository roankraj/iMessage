import express from 'express';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import app from './app.js';
import mongoose from 'mongoose';
import 'dotenv/config';

const server = createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

io.on('connection', (socket) => {
  socket.on('message', (msg) => {
    io.emit('message', msg);
  });
});

const port: number = Number(process.env.PORT) || 3000;

const db = process.env.MONGODB_URI_DEV || 'mongodb://127.0.0.1:27017/iMessage';

// const db = process.env.MONGODB_URI!
//   .replace('<db_password>', process.env.MONGODB_PASSWORD!)
//   .replace('<db_username>', process.env.MONGODB_USERNAME!);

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
