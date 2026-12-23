import express from 'express';
import { getMessages } from '../controllers/messageController.js';

const router = express.Router();

router.route('/:roomId').get(getMessages);

export default router;
