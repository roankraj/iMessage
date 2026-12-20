import type { Request, Response } from 'express';

import { Messages } from '../models/Messages.js';
import { Users } from '../models/Users.js';

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const contactUsername = req.params.contactUsername;
    const { text } = req.body;

    if (
      typeof contactUsername !== 'string' ||
      typeof text !== 'string' ||
      !text.trim()
    ) {
      return res.status(400).json({ status: 'fail', message: 'Invalid input' });
    }

    const contact = await Users.findOne({ username: contactUsername });
    if (!contact) {
      return res
        .status(404)
        .json({ status: 'fail', message: 'User not found' });
    }

    const isContact = await Users.exists({
      _id: req.userId,
      contacts: contact!._id,
    });

    if (!isContact)
      return res.status(403).json({
        status: 'fail',
        message: 'You can only message your contacts',
      });

    const message = await Messages.create({
      sender: req.userId!,
      receiver: contact._id,
      text,
    });

    res.status(201).json({ status: 'success', data: { message } });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err });
  }
};
