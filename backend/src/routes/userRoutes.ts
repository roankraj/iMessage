import express from 'express';
import {
  getAllUsers,
  getOneUser,
  deleteUserById,
  getContacts,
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

router.route('/').get(restrictTo('admin'), getAllUsers);
router.route('/me').get(getMe);
router.route('/contacts').get(getContacts).delete(deleteContact);

router
  .route('/:id')
  .get(getOneUser)
  .delete(restrictTo('admin'), deleteUserById);

export default router;
