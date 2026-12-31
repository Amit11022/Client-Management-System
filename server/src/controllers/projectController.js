import Project from '../models/Project.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import { logActivity } from '../utils/activityLogger.js';

function populateProject(query) {
  return query
    .populate('client', 'name email company phone industry isActive')
    .populate('createdBy', 'name email role')
    .populate('comments.author', 'name email role company');
}

function canAccessProject(user, project) {
  if (user.role === 'admin') return true;
  const clientId = project.client?._id ? project.client._id.toString() : project.client.toString();
  return clientId === user._id.toString();
}

export async function getProjects(req, res, next) {
  try {
    const { status, priority, clientId, search, overdue, sort = '-updatedAt' } = req.query;
    const filter = {};

    if (req.user.role === 'client') {
      filter.client = req.user._id;
    } else if (clientId) {
      filter.client = clientId;
    }

    if (status && status !== 'All') filter.status = status;
    if (priority && priority !== 'All') filter.priority = priority;

    if (overdue === 'true') {
      if (filter.status === 'Completed') {
        return res.json({ projects: [], count: 0 });
      }
      filter.dueDate = { $lt: new Date(), $ne: null };
      filter.status = filter.status || { $ne: 'Completed' };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { category: regex },
        { tags: regex },
      ];
    }

    const allowedSorts = [
      '-updatedAt',
      'updatedAt',
      '-createdAt',
      'createdAt',
      'dueDate',
      '-dueDate',
      '-budget',
      'budget',
      '-progress',
      'progress',
      'title',
      '-title',
    ];
    const sortBy = allowedSorts.includes(sort) ? sort : '-updatedAt';

    const projects = await populateProject(Project.find(filter).sort(sortBy));
    res.json({ projects, count: projects.length });
  } catch (error) {
    next(error);
  }
}

export async function getProjectById(req, res, next) {
  try {
    const project = await populateProject(Project.findById(req.params.id));
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (!canAccessProject(req.user, project)) {
      return res.status(403).json({ message: 'Access denied to this project.' });
    }

    const activity = await Activity.find({ project: project._id })
      .sort('-createdAt')
      .limit(25)
      .populate('actor', 'name role');

    res.json({ project, activity });
  } catch (error) {
    next(error);
  }
}

export async function createProject(req, res, next) {
  try {
    const {
      title,
      description,
      category,
      clientId,
      status = 'Pending',
      priority = 'Medium',
      progress = 0,
      budget = 0,
      startDate,
      dueDate,
      tags = [],
      milestones = [],
    } = req.body;

    const client = await User.findOne({ _id: clientId, role: 'client' });
    if (!client) {
      return res.status(404).json({ message: 'Selected client account not found.' });
    }

    const normalizedMilestones = Array.isArray(milestones)
      ? milestones
          .filter((m) => m && m.title && m.title.trim())
          .map((m) => ({
            title: m.title.trim(),
            dueDate: m.dueDate || null,
            completed: Boolean(m.completed),
            completedAt: m.completed ? new Date() : null,
          }))
      : [];

    const numericProgress = status === 'Completed' ? 100 : Math.max(0, Math.min(100, Number(progress) || 0));

    const project = await Project.create({
      title,
      description: description || '',
      category: category || 'Web Development',
      client: client._id,
      createdBy: req.user._id,
      status,
      priority,
      progress: numericProgress,
      budget: Math.max(0, Number(budget) || 0),
      startDate: startDate || new Date(),
      dueDate: dueDate || null,
      completedAt: status === 'Completed' ? new Date() : null,
      tags: Array.isArray(tags) ? tags.filter(Boolean).map((t) => String(t).trim()) : [],
      milestones: normalizedMilestones,
    });

    await logActivity({
      actor: req.user._id,
      client: client._id,
      project: project._id,
      type: 'project_created',
      summary: `Created project "${project.title}" for ${client.company || client.name}`,
    });

    const populated = await populateProject(Project.findById(project._id));
    res.status(201).json({ message: 'Project created successfully.', project: populated });
  } catch (error) {
    next(error);
  }
}

export async function updateProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const previousStatus = project.status;
    const fields = ['title', 'description', 'category', 'priority', 'budget', 'startDate', 'dueDate', 'tags'];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    }

    if (req.body.clientId && req.body.clientId !== project.client.toString()) {
      const client = await User.findOne({ _id: req.body.clientId, role: 'client' });
      if (!client) {
        return res.status(404).json({ message: 'Selected client account not found.' });
      }
      project.client = client._id;
    }

    if (req.body.progress !== undefined) {
      project.progress = Math.max(0, Math.min(100, Number(req.body.progress) || 0));
    }

    if (req.body.status !== undefined) {
      project.status = req.body.status;
      if (project.status === 'Completed') {
        project.completedAt = project.completedAt || new Date();
        if (req.body.progress === undefined) project.progress = 100;
      } else {
        project.completedAt = null;
      }
    }

    await project.save();

    if (previousStatus !== project.status) {
      await logActivity({
        actor: req.user._id,
        client: project.client,
        project: project._id,
        type: 'status_changed',
        summary: `Changed "${project.title}" status from ${previousStatus} to ${project.status}`,
      });
    } else {
      await logActivity({
        actor: req.user._id,
        client: project.client,
        project: project._id,
        type: 'project_updated',
        summary: `Updated details for "${project.title}"`,
      });
    }

    const populated = await populateProject(Project.findById(project._id));
    res.json({ message: 'Project updated successfully.', project: populated });
  } catch (error) {
    next(error);
  }
}

export async function updateProjectStatus(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const previousStatus = project.status;
    const { status, progress } = req.body;

    if (status) {
      project.status = status;
      if (status === 'Completed') {
        project.completedAt = project.completedAt || new Date();
        project.progress = progress !== undefined ? Math.max(0, Math.min(100, Number(progress))) : 100;
      } else {
        project.completedAt = null;
        if (progress !== undefined) {
          project.progress = Math.max(0, Math.min(100, Number(progress)));
        }
      }
    } else if (progress !== undefined) {
      project.progress = Math.max(0, Math.min(100, Number(progress)));
    }

    await project.save();

    await logActivity({
      actor: req.user._id,
      client: project.client,
      project: project._id,
      type: previousStatus !== project.status ? 'status_changed' : 'project_updated',
      summary:
        previousStatus !== project.status
          ? `Moved "${project.title}" from ${previousStatus} to ${project.status} (${project.progress}%)`
          : `Updated "${project.title}" progress to ${project.progress}%`,
    });

    const [populated, activity] = await Promise.all([
      populateProject(Project.findById(project._id)),
      Activity.find({ project: project._id })
        .sort('-createdAt')
        .limit(25)
        .populate('actor', 'name role'),
    ]);
    res.json({ message: 'Project status updated.', project: populated, activity });
  } catch (error) {
    next(error);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const title = project.title;
    const clientId = project.client;
    await Project.deleteOne({ _id: project._id });
    await Activity.deleteMany({ project: project._id });

    await logActivity({
      actor: req.user._id,
      client: clientId,
      type: 'project_deleted',
      summary: `Deleted project "${title}"`,
    });

    res.json({ message: 'Project deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

export async function addMilestone(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const { title, dueDate, autoSync = true } = req.body;
    project.milestones.push({
      title: title.trim(),
      dueDate: dueDate || null,
      completed: false,
    });

    if (autoSync) {
      project.syncProgressFromMilestones();
    }

    await project.save();

    await logActivity({
      actor: req.user._id,
      client: project.client,
      project: project._id,
      type: 'milestone_added',
      summary: `Added milestone "${title.trim()}" to "${project.title}"`,
    });

    const populated = await populateProject(Project.findById(project._id));
    res.status(201).json({ message: 'Milestone added.', project: populated });
  } catch (error) {
    next(error);
  }
}

export async function toggleMilestone(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const milestone = project.milestones.id(req.params.milestoneId);
    if (!milestone) {
      return res.status(404).json({ message: 'Milestone not found.' });
    }

    milestone.completed = !milestone.completed;
    milestone.completedAt = milestone.completed ? new Date() : null;

    if (req.body.autoSync !== false) {
      project.syncProgressFromMilestones();
      if (project.progress === 100 && project.status === 'In Progress') {
        project.status = 'In Review';
      }
    }

    await project.save();

    await logActivity({
      actor: req.user._id,
      client: project.client,
      project: project._id,
      type: 'milestone_toggled',
      summary: `${milestone.completed ? 'Completed' : 'Reopened'} milestone "${milestone.title}" on "${project.title}"`,
    });

    const populated = await populateProject(Project.findById(project._id));
    res.json({ message: 'Milestone updated.', project: populated });
  } catch (error) {
    next(error);
  }
}

export async function deleteMilestone(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const milestone = project.milestones.id(req.params.milestoneId);
    if (!milestone) {
      return res.status(404).json({ message: 'Milestone not found.' });
    }

    milestone.deleteOne();
    if (project.milestones.length > 0 && req.query.autoSync !== 'false') {
      project.syncProgressFromMilestones();
    }
    await project.save();

    const populated = await populateProject(Project.findById(project._id));
    res.json({ message: 'Milestone removed.', project: populated });
  } catch (error) {
    next(error);
  }
}

export async function addComment(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (!canAccessProject(req.user, project)) {
      return res.status(403).json({ message: 'Access denied to this project.' });
    }

    const { message } = req.body;
    project.comments.push({
      author: req.user._id,
      message: message.trim(),
    });
    await project.save();

    await logActivity({
      actor: req.user._id,
      client: project.client,
      project: project._id,
      type: 'comment_added',
      summary: `${req.user.name} posted an update on "${project.title}"`,
    });

    const [populated, activity] = await Promise.all([
      populateProject(Project.findById(project._id)),
      Activity.find({ project: project._id })
        .sort('-createdAt')
        .limit(25)
        .populate('actor', 'name role'),
    ]);
    res.status(201).json({ message: 'Update posted.', project: populated, activity });
  } catch (error) {
    next(error);
  }
}

export async function deleteComment(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (!canAccessProject(req.user, project)) {
      return res.status(403).json({ message: 'Access denied to this project.' });
    }

    const comment = project.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const isOwner = comment.author.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own comments.' });
    }

    comment.deleteOne();
    await project.save();

    await logActivity({
      actor: req.user._id,
      client: project.client,
      project: project._id,
      type: 'comment_deleted',
      summary: `${req.user.name} removed a comment on "${project.title}"`,
    });

    const [populated, activity] = await Promise.all([
      populateProject(Project.findById(project._id)),
      Activity.find({ project: project._id })
        .sort('-createdAt')
        .limit(25)
        .populate('actor', 'name role'),
    ]);
    res.json({ message: 'Comment deleted.', project: populated, activity });
  } catch (error) {
    next(error);
  }
}
