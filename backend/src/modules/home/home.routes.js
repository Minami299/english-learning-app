import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middlewares/auth.js';
import * as homeController from './home.controller.js';

const router = Router();

router.use(requireAuth);

// User endpoints
router.get('/user', homeController.getUserHome);
router.post('/sets', homeController.createStudySet);
router.post('/classes/join', homeController.joinClass);

// Admin endpoints
router.get('/admin', requireAdmin, homeController.getAdminHome);
router.patch('/admin/reports/:reportId', requireAdmin, homeController.resolveReport);
router.patch('/admin/users/:userId/role', requireAdmin, homeController.updateUserRole);
router.patch('/admin/sets/:setId/hidden', requireAdmin, homeController.toggleSetHidden);

export default router;
