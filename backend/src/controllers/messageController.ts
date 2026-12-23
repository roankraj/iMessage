import { Messages } from '../models/Messages.js';
import type { Request, Response } from 'express';
import mongoose from 'mongoose';

export const getMessages = async (req: Request, res: Response) => {
  try {
    const roomId = req.params.roomId;

    if (!roomId)
      return res.status(400).json({ status: 'fail', message: 'no room id' });

    const messages = await Messages.find({
      roomId,
    });

    res.status(200).json({ status: 'success', data: { messages } });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err });
  }
};
