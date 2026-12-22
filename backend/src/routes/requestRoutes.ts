import express from 'express';
import {
  sendRequest,
  cancelRequest,
  rejectAcceptRequest,
  getPendingRequests,
} from '../controllers/requestController.js';

import { protect } from '../controllers/authController.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(sendRequest)
  .patch(rejectAcceptRequest)
  .get(getPendingRequests);
router.route('/cancel').patch(cancelRequest);

export default router;
