import type { Request, Response, NextFunction } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { Users } from '../models/Users.js';
import crypto, { randomBytes } from 'crypto';
import googleClient from '../config/google.js';

export const sendToken = (res: Response, _id: string) => {
  const token = jwt.sign({ _id }, process.env.JWT_SECRET!, {
    expiresIn: '30d',
  });

  res.cookie('token', token, {
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    secure: process.env.MODE === 'PROD',
    sameSite: 'lax',
  });
};

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies.token;

    if (!token)
      return res
        .status(401)
        .json({ status: 'error', message: 'Not logged in' });

    const data = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

    const user = await Users.findById(data._id).select(
      'passwordChangedAt role',
    );
    if (!user) {
      return res
        .status(401)
        .json({ status: 'fail', message: 'User not found' });
    }

    const changedAt = Math.floor(user.passwordChangedAt.getTime() / 1000);

    if (data.iat! < changedAt)
      return res.status(401).json({
        status: 'fail',
        message: 'Password changed, please log in again',
      });

    req.userId = data._id;
    req.role = user.role;
    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        status: 'fail',
        message: 'Invalid or expired authentication token',
      });
    }

    next(err);
  }
};

export const restrictTo = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(req.role!))
      return res
        .status(403)
        .json({ status: 'fail', message: 'Permission denied' });

    next();
  };
};

export const googleLogin = (req: Request, res: Response) => {
  const state = randomBytes(32).toString('hex');

  res.cookie('oauth_state', state, {
    httpOnly: true,
    maxAge: 5 * 60 * 1000,
    secure: process.env.MODE === 'PROD',
    sameSite: 'lax',
  });

  const url = googleClient.generateAuthUrl({
    access_type: 'online',
    scope: ['openid', 'email', 'profile'],
    state,
  });

  return res.redirect(url);
};

export const googleCallback = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { code, state } = req.query;

    if (
      typeof code !== 'string' ||
      typeof state !== 'string' ||
      !req.cookies?.oauth_state ||
      state !== req.cookies.oauth_state
    ) {
      return res.status(400).send('Invalid OAuth request');
    }

    res.clearCookie('oauth_state', {
      httpOnly: true,
      secure: process.env.MODE === 'PROD',
      sameSite: 'lax',
    });

    const { tokens } = await googleClient.getToken(code);
    if (!tokens.id_token)
      return res.status(401).send('Google authentication failed');

    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID!,
    });

    const payload = ticket.getPayload();

    if (!payload?.email || payload.email_verified !== true || !payload.sub) {
      return res.status(401).send('Invalid Google account');
    }

    const email = payload.email.toLowerCase();

    let user =
      (await Users.findOne({ googleId: payload.sub })) ??
      (await Users.findOne({ email }));

    const baseUsername =
      (payload.name ?? 'user')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '_')
        .replace(/_+/g, '_')
        .slice(0, 80) || 'user';

    if (!user) {
      user = await Users.create({
        email,
        username: `${baseUsername}_${payload.sub.slice(-12)}`,
        googleId: payload.sub,
        isVerified: true,
      });
    } else if (!user.googleId) {
      if (!user.isVerified) {
        user.set('password', undefined);
        user.verifyToken = undefined;
        user.verifyExpires = undefined;
      }
      user.isVerified = true;
      user.googleId = payload.sub;
      await user.save();
    }

    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET!, {
      expiresIn: '30d',
    });

    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 30 * 24 * 60 * 60 * 1000,
      secure: process.env.MODE === 'PROD',
      sameSite: 'lax',
    });

    return res.redirect(`${process.env.CLIENT_URL}/`);
  } catch (err) {
    next(err);
  }
};
