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
} from '../controllers/userController.js';

import { protect, restrictTo } from '../controllers/authController.js';

const router = express.Router();

router.route('/login').post(login);
router.route('/logout').post(logout);
router.route('/').post(createUser); // createUser will be used by signup here for dev only

router.use(protect);

router.route('/').get(restrictTo('admin'), getAllUsers);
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
