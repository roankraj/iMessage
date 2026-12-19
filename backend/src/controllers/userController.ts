import type { Request, Response } from 'express';
import { Users } from '../models/Users.js';
import bcrypt from 'bcrypt';
import validator from 'validator';

import { sendToken } from './authController.js';
import { sendEmail } from '../util/email.js';

export const signup = async (req: Request, res: Response) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    return res
      .status(400)
      .json({ status: 'fail', message: 'Please provide all the details' });

  if (!validator.isEmail(email))
    return res.status(400).json({ status: 'fail', message: 'Invalid email' });

  const user = await Users.create({ username, email, password });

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

    //   try {
    //     await sendEmail({
    //       from: 'Ronak Raj <hello@ronak.io>',
    //       to: user.email,
    //       subject: 'Welcome to MyApp',
    //       text: `Hi ${user.username} - logged in`,
    //       html: `
    //   <h2>Welcome, ${user.username}!</h2>
    //   <p>Thanks for signing up.</p>
    //   <a href="http://localhost:5173/login"
    //      style="background:#4f46e5;color:#fff;padding:10px 16px;text-decoration:none;border-radius:6px;">
    //     Log in
    //   </a>
    // `,
    //     });
    //   } catch (mailErr) {
    //     console.log('Welcome email failed:', mailErr);
    //   }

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
