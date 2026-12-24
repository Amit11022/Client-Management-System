import express from 'express';
import { body } from 'express-validator';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  updateProjectStatus,
  deleteProject,
  addMilestone,
  toggleMilestone,
  deleteMilestone,
  addComment,
  deleteComment,
} from '../controllers/projectController.js';
import { PROJECT_STATUSES, PROJECT_PRIORITIES } from '../models/Project.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(protect);

router.get('/', getProjects);
router.get('/:id', getProjectById);

router.post(
  '/',
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Project title is required').isLength({ max: 140 }),
    body('clientId').notEmpty().withMessage('Please select a client'),
    body('status').optional().isIn(PROJECT_STATUSES).withMessage('Invalid project status'),
    body('priority').optional().isIn(PROJECT_PRIORITIES).withMessage('Invalid priority'),
    body('progress').optional().isFloat({ min: 0, max: 100 }).withMessage('Progress must be 0–100'),
    body('budget').optional().isFloat({ min: 0 }).withMessage('Budget must be zero or positive'),
  ],
  validate,
  createProject
);

router.put(
  '/:id',
  authorize('admin'),
  [
    body('title').optional().trim().notEmpty().withMessage('Project title cannot be empty').isLength({ max: 140 }),
    body('status').optional().isIn(PROJECT_STATUSES).withMessage('Invalid project status'),
    body('priority').optional().isIn(PROJECT_PRIORITIES).withMessage('Invalid priority'),
    body('progress').optional().isFloat({ min: 0, max: 100 }).withMessage('Progress must be 0–100'),
    body('budget').optional().isFloat({ min: 0 }).withMessage('Budget must be zero or positive'),
  ],
  validate,
  updateProject
);

router.patch(
  '/:id/status',
  authorize('admin'),
  [
    body('status').optional().isIn(PROJECT_STATUSES).withMessage('Invalid project status'),
    body('progress').optional().isFloat({ min: 0, max: 100 }).withMessage('Progress must be 0–100'),
  ],
  validate,
  updateProjectStatus
);

router.delete('/:id', authorize('admin'), deleteProject);

router.post(
  '/:id/milestones',
  authorize('admin'),
  [body('title').trim().notEmpty().withMessage('Milestone title is required').isLength({ max: 140 })],
  validate,
  addMilestone
);

router.patch('/:id/milestones/:milestoneId', authorize('admin'), toggleMilestone);
router.delete('/:id/milestones/:milestoneId', authorize('admin'), deleteMilestone);

router.post(
  '/:id/comments',
  [body('message').trim().notEmpty().withMessage('Update message cannot be empty').isLength({ max: 1000 })],
  validate,
  addComment
);

router.delete('/:id/comments/:commentId', deleteComment);

export default router;
