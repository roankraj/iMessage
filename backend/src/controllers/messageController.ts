import { Messages } from '../models/Messages.js';
import type { Request, Response } from 'express';
import mongoose from 'mongoose';

function getRoomId(user1: string, user2: string): string {
  return [user1, user2].sort().join('_');
}

export const getMessages = async (req: Request, res: Response) => {
  try {
    if (!req.userId)
      return res
        .status(401)
        .json({ status: 'fail', message: 'not authorized' });

    const contactId = req.params.contactId;

    if (typeof contactId !== 'string')
      return res
        .status(400)
        .json({ status: 'fail', message: 'Invalid contact ID' });

    const roomId = getRoomId(req.userId, contactId);

    const messages = await Messages.find({
      roomId,
    }).select('_id sender text');

    res.status(200).json({ status: 'success', data: { messages } });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err });
  }
};
