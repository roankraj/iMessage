import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import validator from 'validator';
import type { HydratedDocument } from 'mongoose';
import crypto from 'crypto';

import { Users } from '../models/Users.js';
import { Requests } from '../models/Requests.js';
import { sendToken } from './authController.js';
import { sendEmail } from '../util/email.js';
import type { IUser } from '../models/Users.js';

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const hashed = crypto
      .createHash('sha256')
      .update(req.params.token as string)
      .digest('hex');

    const user = await Users.findOne({
      verifyToken: hashed,
      verifyExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        status: 'fail',
        message: 'Link is invalid or has expired',
      });
    }

    user.isVerfied = true;
    user.verifyToken = undefined;
    user.verifyExpires = undefined;

    await user.save();

    res.status(200).json({ status: 'success', message: 'Email verified' });
  } catch (err) {
    res.status(500).json({ status: 'error', err });
  }
};

const sendVerificationEmail = async (user: HydratedDocument<IUser>) => {
  const token = crypto.randomBytes(32).toString('hex');

  user.verifyToken = crypto.createHash('sha256').update(token).digest('hex');
  user.verifyExpires = new Date(Date.now() + 1 * 60 * 60 * 1000);
  await user.save();

  const link = `http://127.0.0.1:3000/api/users/verify/${token}`;

  await sendEmail({
    from: 'Ronak Raj <hello@ronak.io>',
    to: user.email,
    subject: 'Veriy your email',
    text: `Hi ${user.username}, verify your email: ${link}`,
  });
};

export const signup = async (req: Request, res: Response) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    return res
      .status(400)
      .json({ status: 'fail', message: 'Please provide all the details' });

  if (!validator.isEmail(email))
    return res.status(400).json({ status: 'fail', message: 'Invalid email' });

  const user = await Users.create({ username, email, password });

  try {
    await sendVerificationEmail(user);
  } catch (err) {
    console.log('Email verification error:\n', err);
  }

  res.status(201).json({
    status: 'success',
    data: { id: user._id, username: user.username, email: user.email },
  });

  try {
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide both email and password',
      });
    }

    const user = await Users.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        status: 'fail',
        message: 'Incorrect email or password',
      });
    }

    if (!user.isVerfied) {
      return res.status(403).json({
        status: 'fail',
        message: 'Please verify email first',
      });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        status: 'fail',
        message: 'Incorrect email or password',
      });
    }

    sendToken(res, user._id.toString());

    res.status(200).json({
      status: 'success',
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const logout = (req: Request, res: Response) => {
  try {
    res.clearCookie('token');
    res.status(200).json({ status: 'success' });
  } catch (err) {
    res.status(500).json({ status: 'error', err });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;
    const user = await Users.create({ username, email, password });

    res.status(201).json({
      status: 'success',
      data: { id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const getOneUser = async (req: Request, res: Response) => {
  try {
    const user = await Users.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        error: 'User not found',
      });
    }

    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await Users.find();

    res.status(200).json({
      status: 'success',
      results: users.length,
      data: users,
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const deleteUserById = async (req: Request, res: Response) => {
  try {
    const user = await Users.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        error: 'User not found',
      });
    }

    res.status(204).send();
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await Users.findById(req.userId);

    res.status(200).json({
      status: 'success',
      data: { user },
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const addContact = async (req: Request, res: Response) => {
  try {
    const { contactId } = req.body;

    await Users.findByIdAndUpdate(req.userId, {
      $addToSet: { contacts: contactId },
    });

    res.status(204).send();
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const getContacts = async (req: Request, res: Response) => {
  try {
    const me = await Users.findById(req.userId).populate(
      'contacts',
      'username email',
    );

    res.status(200).json({
      status: 'success',
      data: {
        contacts: me?.contacts,
      },
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};

export const deleteContact = async (req: Request, res: Response) => {
  try {
    const { contactId } = req.body;

    await Users.findByIdAndUpdate(req.userId, {
      $pull: { contacts: contactId },
    });

    res.status(204).send();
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
    const contact = await Users.findOne({
      username: contactUsername,
    });

    if (!contact)
      return res
        .status(404)
        .json({ status: 'fail', message: 'User not found' });

    const request = await Requests.create({
      sender: user!._id,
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
