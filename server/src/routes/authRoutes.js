import express from 'express';
import { body } from 'express-validator';
import {
  registerClient,
  login,
  getMe,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/errorHandler.js';

const router = express.Router();

router.post(
  '/register',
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
  registerClient
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Please enter a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 80 }),
    body('company').optional().trim().isLength({ max: 120 }),
    body('phone').optional().trim().isLength({ max: 30 }),
    body('industry').optional().trim().isLength({ max: 80 }),
    body('jobTitle').optional().trim().isLength({ max: 80 }),
  ],
  validate,
  updateProfile
);

router.put(
  '/password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters long'),
  ],
  validate,
  changePassword
);

export default router;
