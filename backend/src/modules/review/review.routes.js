import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import * as reviewController from './review.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/due', reviewController.getDueReviews);
router.post('/submit', reviewController.submitReview);

export default router;
