import type { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import validator from 'validator';
import type { HydratedDocument } from 'mongoose';
import crypto from 'crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { Users } from '../models/Users.js';
import type { Server } from 'socket.io';
import { sendToken } from './authController.js';
import { sendEmail } from '../util/email.js';
import type { IUser } from '../models/Users.js';
import uploadToCloudinary from '../util/uploadToCloudinary.js';
import cloudinary from '../config/cloudinary.js';
import mongoose from 'mongoose';

const CLIENT_URL = () => process.env.CLIENT_URL ?? 'http://localhost:5173';
const API_URL = () => process.env.API_URL ?? 'http://localhost:3000';

export const verifyEmail = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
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

    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyExpires = undefined;

    await user.save();

    let html = await readFile(
      path.join(process.cwd(), 'src', 'templates', 'welcome.html'),
      'utf-8',
    );

    html = html
      .replaceAll('{{link}}', `${CLIENT_URL()}/welcome`)
      .replaceAll('{{username}}', user.username);

    await sendEmail({
      from: 'no-reply@ronakraj.site',
      to: user.email,
      subject: 'Welcome to iMessage',
      text: `Hi ${user.username}, welcome to iMessage. Login now at ${CLIENT_URL()}/welcome`,
      html,
    });

    res.status(200).json({ status: 'success', message: 'Email verified' });
  } catch (err) {
    next(err);
  }
};

const sendVerificationEmail = async (user: HydratedDocument<IUser>) => {
  const token = crypto.randomBytes(32).toString('hex');

  user.verifyToken = crypto.createHash('sha256').update(token).digest('hex');
  user.verifyExpires = new Date(Date.now() + 1 * 60 * 60 * 1000);
  await user.save();

  const link = `${API_URL()}/api/users/verify/${token}`;
  let html = await readFile(
    path.join(process.cwd(), 'src', 'templates', 'verify.html'),
    'utf-8',
  );

  html = html.replaceAll('{{link}}', link);

  await sendEmail({
    from: 'no-reply@ronakraj.site',
    to: user.email,
    subject: 'Verify your email',
    text: `Hi ${user.username}, verify your email: ${link}`,
    html,
  });
};

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { username, email, password } = req.body;

    if (
      typeof username !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        status: 'fail',
        message: 'Username, email, and password are required',
      });
    }

    if (!validator.isEmail(email))
      return res.status(400).json({ status: 'fail', message: 'Invalid email' });

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username.trim()))
      return res.status(400).json({
        status: 'fail',
        message: 'Username must be 3-30 letters, numbers or underscores',
      });

    if (password.length < 8)
      return res.status(400).json({
        status: 'fail',
        message: 'Password must be at least 8 characters',
      });

    const user = await Users.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    try {
      await sendVerificationEmail(user);
    } catch (err) {
      next(err);
      return;
    }

    res.status(201).json({
      status: 'success',
      data: { id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email ||
      !password
    ) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide both email and password',
      });
    }

    const user = await Users.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!user || !user.password) {
      return res.status(401).json({
        status: 'fail',
        message: 'Incorrect email or password',
      });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        status: 'fail',
        message: 'Incorrect email or password',
      });
    }

    if (!user.isVerified) {
      await sendVerificationEmail(user);

      return res.status(403).json({
        status: 'fail',
        message: 'Please verify your email. We sent you a new link',
      });
    }

    sendToken(res, user._id.toString());

    res.status(200).json({
      status: 'success',
    });
  } catch (err) {
    next(err);
  }
};

export const logout = (req: Request, res: Response, next: NextFunction) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.MODE === 'PROD',
      sameSite: 'lax',
    });

    res.status(200).json({ status: 'success' });
  } catch (err) {
    next(err);
  }
};

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { username, email, password } = req.body;
    const user = await Users.create({ username, email, password });

    res.status(201).json({
      status: 'success',
      data: { id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

export const getOneUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await Users.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'fail',
        message: 'User not found',
      });
    }

    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) {
    next(err);
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const users = await Users.find();

    res.status(200).json({
      status: 'success',
      results: users.length,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteUserById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await Users.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'fail',
        message: 'User not found',
      });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await Users.findById(req.userId)
      .select('username email profilePic')
      .populate({
        path: 'contacts',
        select: 'username profilePic',
      })
      .populate({
        path: 'groups',
        select: 'name groupPic',
      });

    if (!user) {
      return res
        .status(404)
        .json({ status: 'fail', message: 'User not found' });
    }

    res.status(200).json({
      status: 'success',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

export const addContact = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { contactId } = req.body;

    await Users.findByIdAndUpdate(req.userId, {
      $addToSet: { contacts: contactId },
    });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const getContacts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const me = await Users.findById(req.userId).populate(
      'contacts',
      'username profilePic',
    );

    if (!me) {
      return res
        .status(404)
        .json({ status: 'fail', message: 'User not found' });
    }

    res.status(200).json({
      status: 'success',
      data: {
        contacts: me.contacts,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteContact = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { contactId } = req.body;
    const userId = req.userId as string;

    if (
      typeof contactId !== 'string' ||
      !mongoose.Types.ObjectId.isValid(contactId)
    )
      return res.status(400).json({
        status: 'fail',
        message: 'Provide a valid contact id',
      });

    const [user, contact] = await Promise.all([
      Users.findById(userId).select('contacts'),
      Users.findById(contactId).select('_id'),
    ]);

    if (!user)
      return res.status(401).json({
        status: 'fail',
        message: 'Not authenticated',
      });

    if (!contact)
      return res.status(404).json({
        status: 'fail',
        message: 'Contact not found',
      });

    if (!user.contacts.some((id) => id.equals(contactId)))
      return res.status(404).json({
        status: 'fail',
        message: 'Contact not found',
      });

    await Promise.all([
      Users.findByIdAndUpdate(userId, {
        $pull: { contacts: contactId },
      }),
      Users.findByIdAndUpdate(contactId, {
        $pull: { contacts: userId },
      }),
    ]);

    const io = req.app.get('io') as Server;
    const roomId = [userId, contactId].sort().join('_');

    try {
      const sockets = await io.in([userId, contactId]).fetchSockets();

      for (const socket of sockets) {
        socket.leave(roomId);
      }
    } catch (err) {
      console.error('Socket room cleanup failed:', err);
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const uploadProfilePic = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.file)
      return res.status(400).json({
        message: 'No image provided',
      });

    const result = await uploadToCloudinary(req.file.buffer);

    const user = await Users.findByIdAndUpdate(
      req.userId,
      {
        profilePic: {
          url: result.secure_url,
          public_id: result.public_id,
        },
      },
      { returnDocument: 'after' },
    );

    if (!user) {
      await cloudinary.uploader.destroy(result.public_id);

      return res.status(404).json({
        message: 'User not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { profilePic: user.profilePic },
    });
  } catch (err) {
    next(err);
  }
};
