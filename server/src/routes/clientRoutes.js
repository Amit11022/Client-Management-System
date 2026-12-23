import express from 'express';
import { getClients, getClientById, toggleClientStatus } from '../controllers/clientController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/', getClients);
router.get('/:id', getClientById);
router.patch('/:id/status', toggleClientStatus);

export default router;
