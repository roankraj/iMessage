import express from 'express';
import { protect } from '../controllers/authController.js';
import {
  createGroup,
  joinGroup,
  leaveGroup,
} from '../controllers/groupController.js';

const router = express.Router();

router.use(protect);

router.route('/').post(createGroup);
router.route('/join/:groupId').patch(joinGroup);
router.route('/leave/:groupId').patch(leaveGroup);

export default router;
