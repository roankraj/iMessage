import type { Request, Response, NextFunction } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { Users } from '../models/Users.js';
import crypto from 'crypto';

export const sendToken = (res: Response, _id: string) => {
  const token = jwt.sign({ _id }, process.env.JWT_SECRET!, {
    expiresIn: '90d',
  });

  res.cookie('token', token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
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
      return res
        .status(401)
        .json({ status: 'fail', message: 'Invalid or expired authentication token' });
    }

    next(err);
  }
};

export const restrictTo = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(req.role!))
      return res.status(403).json({ status: 'fail', message: 'Permission denied' });

    next();
  };
};
