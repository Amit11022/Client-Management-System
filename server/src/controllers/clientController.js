import User from '../models/User.js';
import Project from '../models/Project.js';
import { logActivity } from '../utils/activityLogger.js';

export async function getClients(req, res, next) {
  try {
    const { search, status } = req.query;
    const filter = { role: 'client' };

    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { company: regex }, { industry: regex }];
    }

    const clients = await User.find(filter).sort('-createdAt');

    const projectStats = await Project.aggregate([
      {
        $group: {
          _id: '$client',
          totalProjects: { $sum: 1 },
          activeProjects: {
            $sum: {
              $cond: [{ $in: ['$status', ['Pending', 'In Progress', 'In Review']] }, 1, 0],
            },
          },
          completedProjects: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
          totalBudget: { $sum: '$budget' },
        },
      },
    ]);

    const statsMap = new Map(projectStats.map((s) => [s._id.toString(), s]));

    const enrichedClients = clients.map((client) => {
      const stats = statsMap.get(client._id.toString()) || {
        totalProjects: 0,
        activeProjects: 0,
        completedProjects: 0,
        totalBudget: 0,
      };
      return {
        ...client.toSafeJSON(),
        projectStats: {
          totalProjects: stats.totalProjects,
          activeProjects: stats.activeProjects,
          completedProjects: stats.completedProjects,
          totalBudget: stats.totalBudget,
        },
      };
    });

    res.json({ clients: enrichedClients, count: enrichedClients.length });
  } catch (error) {
    next(error);
  }
}

export async function getClientById(req, res, next) {
  try {
    const client = await User.findOne({ _id: req.params.id, role: 'client' });
    if (!client) {
      return res.status(404).json({ message: 'Client not found.' });
    }

    const projects = await Project.find({ client: client._id }).sort('-updatedAt');

    res.json({
      client: client.toSafeJSON(),
      projects,
    });
  } catch (error) {
    next(error);
  }
}

export async function createClient(req, res, next) {
  try {
    const { name, email, password, company, phone, industry, jobTitle } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const client = await User.create({
      name,
      email,
      password,
      role: 'client',
      company: company || '',
      phone: phone || '',
      industry: industry || '',
      jobTitle: jobTitle || '',
    });

    await logActivity({
      actor: req.user._id,
      client: client._id,
      type: 'client_created',
      summary: `${req.user.name} onboarded client ${client.name}${client.company ? ` (${client.company})` : ''}`,
    });

    res.status(201).json({
      message: 'Client account created successfully.',
      client: {
        ...client.toSafeJSON(),
        projectStats: {
          totalProjects: 0,
          activeProjects: 0,
          completedProjects: 0,
          totalBudget: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleClientStatus(req, res, next) {
  try {
    const client = await User.findOne({ _id: req.params.id, role: 'client' });
    if (!client) {
      return res.status(404).json({ message: 'Client not found.' });
    }

    client.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !client.isActive;
    await client.save();

    await logActivity({
      actor: req.user._id,
      client: client._id,
      type: 'client_status_changed',
      summary: `${client.isActive ? 'Activated' : 'Deactivated'} client account for ${client.name}`,
    });

    res.json({
      message: `Client account ${client.isActive ? 'activated' : 'deactivated'}.`,
      client: client.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
}
