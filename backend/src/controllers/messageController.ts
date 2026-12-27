import { Messages } from '../models/Messages.js';
import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Users } from '../models/Users.js';

function getRoomId(user1: string, user2: string): string {
  return [user1, user2].sort().join('_');
}

export const getMessages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await Users.findById(req.userId);

    if (!user)
      return res
        .status(401)
        .json({ status: 'fail', message: 'Not authenticated' });

    const id = req.params.contactId;
    const type = req.query.type;

    if (
      typeof id !== 'string' ||
      !mongoose.Types.ObjectId.isValid(id) ||
      (type !== 'direct' && type !== 'group')
    ) {
      return res
        .status(400)
        .json({ status: 'fail', message: 'Invalid conversation' });
    }

    const roomId = type === 'direct' ? getRoomId(user._id.toString(), id) : id;

    const docId = new mongoose.Types.ObjectId(id);
    if (
      (type === 'direct' && !user.contacts.some((contactId) => contactId.equals(docId))) ||
      (type === 'group' && !user.groups.some((groupId) => groupId.equals(docId)))
    ) {
      return res
        .status(403)
        .json({ status: 'fail', message: 'You do not have access to this conversation' });
    }

    const messages = await Messages.find({
      roomId,
    })
      .select('_id sender text')
      .populate('sender', 'username profilePic');

    res.status(200).json({ status: 'success', data: { messages } });
  } catch (err) {
    next(err);
  }
};
