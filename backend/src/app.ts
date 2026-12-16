import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors({ origin: '*' }));

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// app.post('/api/group');

export default app;
