import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { Groups } from '../models/Groups.js';
import { Users } from '../models/Users.js';

export const createGroup = async (req: Request, res: Response, next: NextFunction) => {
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
      return res.status(401).json({ status: 'fail', message: 'Not authenticated' });

    const group = await Groups.create({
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

export const joinGroup = async (req: Request, res: Response, next: NextFunction) => {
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

    await Groups.findByIdAndUpdate(groupId, {
      $addToSet: {
        participants: req.userId,
      },
    });

    await Users.findByIdAndUpdate(req.userId, {
      $addToSet: {
        groups: groupId,
      },
    });

    return res.status(204).end();
  } catch (err) {
    next(err);
  }
};

export const leaveGroup = async (req: Request, res: Response, next: NextFunction) => {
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

    if (!isParticipant) {
      return res.status(409).json({
        status: 'fail',
        message: 'not a participant',
      });
    }

    await Groups.findByIdAndUpdate(groupId, {
      $pull: {
        participants: req.userId,
      },
    });

    await Users.findByIdAndUpdate(req.userId, {
      $pull: {
        groups: groupId,
      },
    });

    return res.status(204).end();
  } catch (err) {
    next(err);
  }
};
