import express from 'express';
import { protect } from '../controllers/authController.js';
import {
  createGroup,
  joinGroup,
  leaveGroup,
  groupPhoto,
} from '../controllers/groupController.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.route('/').post(createGroup);
router.route('/join/:groupId').patch(joinGroup);
router.route('/leave/:groupId').patch(leaveGroup);
router.route('/group-pic/:groupId').post(upload.single('groupPic'), groupPhoto);

export default router;
