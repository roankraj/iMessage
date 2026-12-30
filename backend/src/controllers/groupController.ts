import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Groups } from '../models/Groups.js';
import { Users } from '../models/Users.js';
import type { Server } from 'socket.io';
import uploadToCloudinary from '../util/uploadToCloudinary.js';
import cloudinary from '../config/cloudinary.js';
import { randomBytes } from 'node:crypto';

export const createGroup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.userId)
      return res
        .status(401)
        .json({ status: 'fail', message: 'not authorized' });

    const { name } = req.body;

    if (typeof name !== 'string' || !name.trim())
      return res
        .status(400)
        .json({ status: 'fail', message: 'Please provide a group name' });

    const user = await Users.findById(req.userId).select('_id');
    if (!user)
      return res
        .status(401)
        .json({ status: 'fail', message: 'Not authenticated' });

    const group = await Groups.create({
      _id: new mongoose.Types.ObjectId(randomBytes(12)),
      name: name.trim(),
      participants: [req.userId],
    });

    await Users.findByIdAndUpdate(req.userId, {
      $push: {
        groups: group._id,
      },
    });

    res.status(201).json({ status: 'success', data: { group } });
  } catch (err) {
    next(err);
  }
};

export const joinGroup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        status: 'fail',
        message: 'Not authenticated',
      });
    }

    const rawGroupId = req.params.groupId;

    if (
      typeof rawGroupId !== 'string' ||
      !mongoose.Types.ObjectId.isValid(rawGroupId)
    ) {
      return res.status(400).json({
        status: 'fail',
        message: 'invalid group id',
      });
    }

    const groupId = new mongoose.Types.ObjectId(rawGroupId);

    const user = await Users.findById(req.userId).select('_id');
    if (!user) {
      return res.status(401).json({
        status: 'fail',
        message: 'Not authenticated',
      });
    }

    const groupExists = await Groups.exists({
      _id: groupId,
    });

    if (!groupExists) {
      return res.status(404).json({
        status: 'fail',
        message: 'group not found',
      });
    }

    const isParticipant = await Groups.exists({
      _id: groupId,
      participants: req.userId,
    });

    if (isParticipant) {
      return res.status(409).json({
        status: 'fail',
        message: 'already a participant',
      });
    }

    const group = await Groups.findByIdAndUpdate(
      groupId,
      { $addToSet: { participants: req.userId } },
      { returnDocument: 'after' },
    ).select('name groupPic');

    await Users.findByIdAndUpdate(req.userId, {
      $addToSet: {
        groups: groupId,
      },
    });

    return res.status(200).json({ status: 'success', data: { group } });
  } catch (err) {
    next(err);
  }
};

export const leaveGroup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        status: 'fail',
        message: 'Not authenticated',
      });
    }

    const rawGroupId = req.params.groupId;

    if (
      typeof rawGroupId !== 'string' ||
      !mongoose.Types.ObjectId.isValid(rawGroupId)
    ) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid group id',
      });
    }

    const groupId = new mongoose.Types.ObjectId(rawGroupId);

    const user = await Users.findById(req.userId).select('_id');

    if (!user) {
      return res.status(401).json({
        status: 'fail',
        message: 'Not authenticated',
      });
    }

    const group = await Groups.findOne({
      _id: groupId,
      participants: req.userId,
    });

    if (!group) {
      const exists = await Groups.exists({ _id: groupId });

      return res.status(exists ? 409 : 404).json({
        status: 'fail',
        message: exists ? 'Not a participant' : 'Group not found',
      });
    }

    await Promise.all([
      Groups.findByIdAndUpdate(groupId, {
        $pull: { participants: req.userId },
      }),
      Users.findByIdAndUpdate(req.userId, {
        $pull: { groups: groupId },
      }),
    ]);

    const io = req.app.get('io') as Server;
    const roomId = groupId.toString();

    try {
      const sockets = await io.in(req.userId).fetchSockets();

      for (const socket of sockets) {
        socket.leave(roomId);
      }
    } catch (err) {
      console.error('Socket room cleanup failed:', err);
    }

    return res.status(204).end();
  } catch (err) {
    next(err);
  }
};

export const groupPhoto = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const rawGroupId = req.params.groupId;

    if (
      typeof rawGroupId !== 'string' ||
      !mongoose.Types.ObjectId.isValid(rawGroupId)
    ) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid group id',
      });
    }

    const groupId = new mongoose.Types.ObjectId(rawGroupId);
    const userObjectId = new mongoose.Types.ObjectId(req.userId);

    if (!req.file)
      return res.status(400).json({
        message: 'No image provided',
      });

    const isMember = await Groups.exists({
      _id: groupId,
      participants: userObjectId,
    });

    if (!isMember)
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have access to this group',
      });

    const result = await uploadToCloudinary(req.file.buffer);

    const group = await Groups.findByIdAndUpdate(
      groupId,
      {
        groupPic: {
          url: result.secure_url,
          public_id: result.public_id,
        },
      },
      { returnDocument: 'after' },
    );

    if (!group) {
      await cloudinary.uploader.destroy(result.public_id);

      return res.status(404).json({
        message: 'Group not found',
      });
    }

    res.status(200).json({
      status: 'success',
      data: { groupPic: group.groupPic },
    });
  } catch (err) {
    next(err);
  }
};
