import express from 'express';
import {
  createUser,
  getAllUsers,
  getOneUser,
  deleteUserById,
  getContacts,
  addContact,
  deleteContact,
} from '../controllers/userController.js';

const router = express.Router();

router.route('/').get(getAllUsers).post(createUser);
router
  .route('/contacts')
  .get(getContacts)
  .delete(deleteContact)
  .post(addContact);
router.route('/:id').get(getOneUser).delete(deleteUserById);

export default router;
