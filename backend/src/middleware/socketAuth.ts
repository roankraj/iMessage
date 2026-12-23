import type { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { parseCookie } from 'cookie';

interface JwtPayload {
  _id: string;
}

export const socketAuth = (socket: Socket, next: (err?: Error) => void) => {
  try {
    const cookies = parseCookie(socket.handshake.headers.cookie ?? '');
    const token = cookies.token;

    if (!token) return next(new Error('Authentication required'));

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    socket.data.userId = decoded._id;

    next();
  } catch {
    next(new Error('Invalid authentication'));
  }
};
