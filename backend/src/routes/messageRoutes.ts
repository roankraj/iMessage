import express from 'express';

import { protect } from '../controllers/authController.js';
import { sendMessage } from '../controllers/messageController.js';

const router = express.Router();

router.use(protect);

router.route('/:contactUsername').post(sendMessage);

export default router;
