import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import * as notiController from './noti.controller.js';

const router = Router();

router.use(requireAuth);
router.post('/token', notiController.registerToken);
router.put('/reminder', notiController.updateReminder);

export default router;
