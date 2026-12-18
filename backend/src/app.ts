import express from 'express';
import cors from 'cors';

import userRouter from './routes/userRoutes.js';

const app = express();

app.use(cors({ origin: '*' }));

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/users', userRouter);

export default app;
