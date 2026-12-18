import type { Request, Response } from 'express';
import { Users } from '../models/Users.js';

export const createUser = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;
    const user = await Users.create({ username, email, password });

    res.status(201).json({
      status: 'success',
      data: { _id: user._id, username: user.username, email: user.email },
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

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err,
    });
  }
};
