import type { Request, Response } from 'express';

import { Users } from '../models/Users.js';
import { Requests } from '../models/Requests.js';

export const getPendingRequests = async (req: Request, res: Response) => {
  try {
    if (!req.userId) {
      res.status(401).json({ status: 'fail', message: 'Not authenticated' });
      return;
    }

    const requests = await Requests.find({
      $or: [{ sender: req.userId }, { receiver: req.userId }],
      status: 'pending',
    })
      .select('receiver sender')
      .populate('receiver', 'username')
      .populate('sender', 'username');

    res.status(200).json({ status: 'success', data: requests });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const sendRequest = async (req: Request, res: Response) => {
  try {
    const { contactUsername } = req.body;

    const user = await Users.findById(req.userId);
    if (!user)
      return res
        .status(401)
        .json({ status: 'fail', messsage: 'not authorized' });

    const contact = await Users.findOne({
      username: contactUsername,
    });

    if (!contact)
      return res
        .status(404)
        .json({ status: 'fail', message: 'invalid request' });

    if (
      contactUsername === user.username ||
      user.contacts.includes(contact._id)
    )
      return res
        .status(400)
        .json({ status: 'fail', message: 'invalid request' });

    const isDuplicate = await Requests.exists({
      sender: user._id,
      receiver: contact._id,
      status: { $in: ['accepted', 'rejected', 'pending'] },
    });

    if (isDuplicate)
      return res
        .status(400)
        .json({ status: 'fail', message: 'invalid request' });

    const request = await Requests.create({
      sender: user._id,
      receiver: contact._id,
    });

    res.status(201).json({
      status: 'success',
      data: { request },
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const cancelRequest = async (req: Request, res: Response) => {
  try {
    const { contactUsername } = req.body;

    const user = await Users.findById(req.userId).select('username');
    const contact = await Users.findOne({
      username: contactUsername,
    });

    if (!contact)
      return res
        .status(404)
        .json({ status: 'fail', message: 'User not found' });

    const request = await Requests.findOne({
      sender: user!._id,
      receiver: contact._id,
      status: 'pending',
    });

    if (!request) {
      return res
        .status(404)
        .json({ status: 'fail', message: 'No pending requests' });
    }

    request.status = 'cancelled';
    await request.save();

    res.status(200).json({
      status: 'success',
      message: 'Request cancelled',
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const rejectAcceptRequest = async (req: Request, res: Response) => {
  try {
    const { contactUsername, status } = req.body;

    if (status !== 'accepted' && status !== 'rejected')
      return res
        .status(400)
        .json({ status: 'fail', message: 'Invalid status' });

    const user = await Users.findById(req.userId);

    if (!user)
      return res
        .status(401)
        .json({ status: 'fail', message: 'not authorized' });

    const contact = await Users.findOne({
      username: contactUsername,
    });

    if (!contact)
      return res
        .status(404)
        .json({ status: 'fail', message: 'User not found' });

    const request = await Requests.findOne({
      sender: contact._id,
      receiver: user!._id,
      status: 'pending',
    });

    if (!request) {
      return res
        .status(404)
        .json({ status: 'fail', message: 'No pending requests' });
    }

    if (status === 'accepted' && user.contacts.includes(contact._id))
      return res
        .status(400)
        .json({ status: 'fail', message: 'contact already exists' });

    request.status = status;
    await request.save();

    if (status === 'accepted') {
      user!.contacts.push(contact._id);
      contact!.contacts.push(user!._id);

      user!.save();
      contact.save();
    }

    res.status(200).json({
      status: 'success',
      message: 'Request proceessed',
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};
