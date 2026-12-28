import type { NextFunction, Request, Response } from 'express';

import { Users } from '../models/Users.js';
import { Requests } from '../models/Requests.js';

export const getPendingRequests = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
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
      .populate('receiver', 'username profilePic')
      .populate('sender', 'username profilePic');

    res.status(200).json({ status: 'success', data: requests });
  } catch (err) {
    next(err);
  }
};

export const sendRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { contactUsername } = req.body;

    if (typeof contactUsername !== 'string' || !contactUsername.trim()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Provide a contact username',
      });
    }

    const user = await Users.findById(req.userId);
    if (!user)
      return res
        .status(401)
        .json({ status: 'fail', message: 'Not authenticated' });

    const contact = await Users.findOne({
      username: contactUsername.trim(),
    });

    if (!contact)
      return res
        .status(404)
        .json({ status: 'fail', message: 'invalid request' });

    if (
      contact.username === user.username ||
      user.contacts.some((id) => id.equals(contact._id))
    )
      return res.status(400).json({
        status: 'fail',
        message: 'Cannot send a request to this user',
      });

    const isDuplicate = await Requests.exists({
      $or: [
        { sender: user._id, receiver: contact._id },
        { sender: contact._id, receiver: user._id },
      ],
      status: 'pending',
    });

    if (isDuplicate)
      return res
        .status(409)
        .json({ status: 'fail', message: 'A request is already pending' });

    const request = await Requests.create({
      sender: user._id,
      receiver: contact._id,
    });

    res.status(201).json({
      status: 'success',
      data: { request },
    });
  } catch (err) {
    next(err);
  }
};

export const cancelRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { contactUsername } = req.body;

    if (typeof contactUsername !== 'string' || !contactUsername.trim()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Provide a contact username',
      });
    }

    const user = await Users.findById(req.userId).select('username');
    if (!user)
      return res
        .status(401)
        .json({ status: 'fail', message: 'Not authenticated' });

    const contact = await Users.findOne({
      username: contactUsername.trim(),
    });

    if (!contact)
      return res
        .status(404)
        .json({ status: 'fail', message: 'User not found' });

    const request = await Requests.findOne({
      sender: user._id,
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
    next(err);
  }
};

export const rejectAcceptRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { contactUsername, status } = req.body;

    if (typeof contactUsername !== 'string' || !contactUsername.trim())
      return res
        .status(400)
        .json({ status: 'fail', message: 'Provide a contact username' });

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
      username: contactUsername.trim(),
    });

    if (!contact)
      return res
        .status(404)
        .json({ status: 'fail', message: 'User not found' });

    const request = await Requests.findOne({
      sender: contact._id,
      receiver: user._id,
      status: 'pending',
    });

    if (!request) {
      return res
        .status(404)
        .json({ status: 'fail', message: 'No pending requests' });
    }

    if (
      status === 'accepted' &&
      user.contacts.some((id) => id.equals(contact._id))
    )
      return res
        .status(400)
        .json({ status: 'fail', message: 'contact already exists' });

    request.status = status;
    await request.save();

    if (status === 'accepted') {
      user.contacts.push(contact._id);
      contact.contacts.push(user._id);

      await Promise.all([user.save(), contact.save()]);
    }

    res.status(200).json({
      status: 'success',
      message: 'Request processed',
    });
  } catch (err) {
    next(err);
  }
};
