import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import userRouter from './routes/userRoutes.js';
import requestRouter from './routes/requestRoutes.js';
import messageRouter from './routes/messageRoutes.js';
import groupRouter from './routes/groupRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/users', userRouter);
app.use('/api/requests', requestRouter);
app.use('/api/messages', messageRouter);
app.use('/api/groups', groupRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
