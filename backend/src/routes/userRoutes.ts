import express from 'express';
import {
  createUser,
  getAllUsers,
  getOneUser,
  deleteUserById,
  getContacts,
  addContact,
  deleteContact,
  login,
  logout,
  signup,
  verifyEmail,
  getMe,
} from '../controllers/userController.js';

import { protect, restrictTo } from '../controllers/authController.js';

const router = express.Router();

router.route('/login').post(login);
router.route('/logout').post(logout);
router.route('/signup').post(signup);
router.route('/verify/:token').patch(verifyEmail);

router.use(protect);

router
  .route('/')
  .get(restrictTo('admin'), getAllUsers)
  .post(restrictTo('admin'), createUser);

router.route('/me').get(getMe);

router
  .route('/contacts')
  .get(getContacts)
  .delete(deleteContact)
  .post(addContact);

router
  .route('/:id')
  .get(getOneUser)
  .delete(restrictTo('admin'), deleteUserById);

export default router;
