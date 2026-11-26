import { sendError, sendSuccess } from '../../utils/response.js';
import * as reviewService from './review.service.js';

export async function getDueReviews(req, res, next) {
  try {
    const limit = Number(req.query.limit) || 20;
    const items = await reviewService.getDueReviews(req.user.id, limit);
    return sendSuccess(res, items, 'Fetched due reviews');
  } catch (err) {
    return next(err);
  }
}

export async function submitReview(req, res, next) {
  try {
    const { vocabId, quality } = req.body;
    if (!vocabId || quality === undefined) {
      return sendError(res, 'vocabId and quality are required', 400);
    }

    const result = await reviewService.submitReview(req.user.id, vocabId, quality);
    return sendSuccess(res, result, 'Review submitted');
  } catch (err) {
    return next(err);
  }
}
