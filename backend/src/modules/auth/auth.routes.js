import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import * as authController from './auth.controller.js';

const router = Router();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/refresh', authController.refresh);
router.post('/forgot-password', authController.forgotPassword);

router.get('/me', requireAuth, authController.me);
router.post('/reset-password', requireAuth, authController.resetPassword);
router.post('/logout', requireAuth, authController.logout);

export default router;
