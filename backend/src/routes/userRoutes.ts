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
  uploadProfilePic,
} from '../controllers/userController.js';

import { protect, restrictTo } from '../controllers/authController.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.route('/login').post(login);
router.route('/logout').post(logout);
router.route('/signup').post(signup);
router.route('/verify/:token').get(verifyEmail);

router.use(protect);

router.route('/').get(restrictTo('admin'), getAllUsers);
router.route('/me').get(getMe);
router.route('/contacts').get(getContacts).delete(deleteContact);
router
  .route('/profile-pic')
  .post(upload.single('profilePic'), uploadProfilePic);

router
  .route('/:id')
  .get(getOneUser)
  .delete(restrictTo('admin'), deleteUserById);

export default router;
