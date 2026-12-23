import express from 'express';
import { getAdminDashboard, getClientDashboard } from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/admin', authorize('admin'), getAdminDashboard);
router.get('/client', authorize('client'), getClientDashboard);

export default router;
