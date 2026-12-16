import express from 'express';
import { Server } from 'socket.io';
import { createServer } from 'node:http';
import app from './app.js';

const server = createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

io.on('connection', (socket) => {
  console.log('a user connected');
  socket.on('message', (msg) => {
    io.emit('message', msg);
  });
});

server.listen(3000, () => console.log('Running on port 3000'));
