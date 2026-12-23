import mongoose from 'mongoose';

export const PROJECT_STATUSES = [
  'Pending',
  'In Progress',
  'In Review',
  'Completed',
  'On Hold',
];

export const PROJECT_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const milestoneSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Milestone title is required'],
      trim: true,
      maxlength: 140,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: true, timestamps: true }
);

const commentSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Comment message is required'],
      trim: true,
      maxlength: 1000,
    },
  },
  { _id: true, timestamps: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      trim: true,
      default: 'Web Development',
      maxlength: 80,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Client assignment is required'],
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: 'Pending',
      index: true,
    },
    priority: {
      type: String,
      enum: PROJECT_PRIORITIES,
      default: 'Medium',
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    budget: {
      type: Number,
      min: 0,
      default: 0,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    tags: [
      {
        type: String,
        trim: true,
        maxlength: 30,
      },
    ],
    milestones: [milestoneSchema],
    comments: [commentSchema],
  },
  {
    timestamps: true,
  }
);

projectSchema.methods.syncProgressFromMilestones = function () {
  if (this.milestones.length === 0) return;
  const completedCount = this.milestones.filter((m) => m.completed).length;
  this.progress = Math.round((completedCount / this.milestones.length) * 100);
};

const Project = mongoose.model('Project', projectSchema);
export default Project;
