import express from 'express';
import {
  createUser,
  getAllUsers,
  getOneUser,
  deleteUserById,
} from '../controllers/userController.js';

const router = express.Router();

router.route('/').get(getAllUsers).post(createUser);
router.route('/:id').get(getOneUser).delete(deleteUserById);

export default router;
