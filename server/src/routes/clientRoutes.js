import express from 'express';
import { body } from 'express-validator';
import {
  getClients,
  getClientById,
  createClient,
  toggleClientStatus,
} from '../controllers/clientController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/', getClients);
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Full name is required').isLength({ max: 80 }),
    body('email').trim().isEmail().withMessage('Please enter a valid email address'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    body('company').optional().trim().isLength({ max: 120 }),
    body('phone').optional().trim().isLength({ max: 30 }),
    body('industry').optional().trim().isLength({ max: 80 }),
    body('jobTitle').optional().trim().isLength({ max: 80 }),
  ],
  validate,
  createClient
);
router.get('/:id', getClientById);
router.patch('/:id/status', toggleClientStatus);

export default router;
