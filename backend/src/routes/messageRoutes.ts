import express from 'express';
import { getMessages } from '../controllers/messageController.js';
import { protect } from '../controllers/authController.js';

const router = express.Router();

router.use(protect);

router.route('/:contactId').get(getMessages);

export default router;
