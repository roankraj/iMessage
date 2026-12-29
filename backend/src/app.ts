import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import hpp from 'hpp';
import compression from 'compression';
import { xss } from 'express-xss-sanitizer';
import helmet from 'helmet';

import userRouter from './routes/userRoutes.js';
import requestRouter from './routes/requestRoutes.js';
import messageRouter from './routes/messageRoutes.js';
import groupRouter from './routes/groupRoutes.js';
import authRouter from './routes/authRoutes.js';

import { errorHandler, notFound } from './middleware/errorHandler.js';
import { tokenRateLimiter } from './middleware/rate-limiter.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(tokenRateLimiter);

app.use(express.json());
app.use(cookieParser());

app.use(helmet());
app.use(xss());
app.use(
  hpp({
    whitelist: ['type'],
  }),
);

app.use(compression());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/users', userRouter);
app.use('/api/requests', requestRouter);
app.use('/api/messages', messageRouter);
app.use('/api/groups', groupRouter);
app.use('/api/auth', authRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
