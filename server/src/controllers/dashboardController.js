import User from '../models/User.js';
import Project, { PROJECT_STATUSES } from '../models/Project.js';
import Activity from '../models/Activity.js';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildStatusBreakdown(projects) {
  const counts = Object.fromEntries(PROJECT_STATUSES.map((s) => [s, 0]));
  for (const project of projects) {
    counts[project.status] = (counts[project.status] || 0) + 1;
  }
  return PROJECT_STATUSES.map((status) => ({ status, count: counts[status] }));
}

function buildMonthlyTrend(projects) {
  const now = new Date();
  const buckets = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: MONTH_LABELS[d.getMonth()],
      projects: 0,
      budget: 0,
      completed: 0,
    });
  }

  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  for (const project of projects) {
    const created = new Date(project.startDate || project.createdAt);
    const key = `${created.getFullYear()}-${created.getMonth()}`;
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.projects += 1;
      bucket.budget += project.budget || 0;
      if (project.status === 'Completed') bucket.completed += 1;
    }
  }

  return buckets.map(({ month, projects: count, budget, completed }) => ({
    month,
    projects: count,
    budget,
    completed,
  }));
}

export async function getAdminDashboard(req, res, next) {
  try {
    const [clients, projects, recentActivity] = await Promise.all([
      User.find({ role: 'client' }).sort('-createdAt'),
      Project.find().populate('client', 'name email company').sort('-updatedAt'),
      Activity.find()
        .sort('-createdAt')
        .limit(12)
        .populate('actor', 'name role')
        .populate('project', 'title status'),
    ]);

    const now = new Date();
    const totalClients = clients.length;
    const activeClients = clients.filter((c) => c.isActive).length;
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === 'In Progress').length;
    const pendingProjects = projects.filter((p) => p.status === 'Pending').length;
    const inReviewProjects = projects.filter((p) => p.status === 'In Review').length;
    const completedProjects = projects.filter((p) => p.status === 'Completed').length;
    const onHoldProjects = projects.filter((p) => p.status === 'On Hold').length;
    const overdueProjects = projects.filter(
      (p) => p.dueDate && new Date(p.dueDate) < now && p.status !== 'Completed'
    ).length;

    const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
    const avgProgress =
      totalProjects > 0
        ? Math.round(projects.reduce((sum, p) => sum + (p.progress || 0), 0) / totalProjects)
        : 0;

    const statusBreakdown = buildStatusBreakdown(projects);
    const monthlyTrend = buildMonthlyTrend(projects);

    const priorityMap = { Low: 0, Medium: 0, High: 0, Urgent: 0 };
    for (const p of projects) {
      priorityMap[p.priority] = (priorityMap[p.priority] || 0) + 1;
    }
    const priorityBreakdown = Object.entries(priorityMap).map(([priority, count]) => ({
      priority,
      count,
    }));

    res.json({
      stats: {
        totalClients,
        activeClients,
        totalProjects,
        activeProjects,
        pendingProjects,
        inReviewProjects,
        completedProjects,
        onHoldProjects,
        overdueProjects,
        totalBudget,
        avgProgress,
      },
      statusBreakdown,
      priorityBreakdown,
      monthlyTrend,
      recentProjects: projects.slice(0, 6),
      recentClients: clients.slice(0, 5).map((c) => c.toSafeJSON()),
      recentActivity,
    });
  } catch (error) {
    next(error);
  }
}

export async function getClientDashboard(req, res, next) {
  try {
    const clientId = req.user._id;
    const [projects, recentActivity] = await Promise.all([
      Project.find({ client: clientId }).sort('-updatedAt'),
      Activity.find({ client: clientId })
        .sort('-createdAt')
        .limit(10)
        .populate('actor', 'name role')
        .populate('project', 'title status'),
    ]);

    const now = new Date();
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === 'In Progress').length;
    const inReviewProjects = projects.filter((p) => p.status === 'In Review').length;
    const completedProjects = projects.filter((p) => p.status === 'Completed').length;
    const pendingProjects = projects.filter((p) => p.status === 'Pending').length;
    const overdueProjects = projects.filter(
      (p) => p.dueDate && new Date(p.dueDate) < now && p.status !== 'Completed'
    ).length;
    const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
    const avgProgress =
      totalProjects > 0
        ? Math.round(projects.reduce((sum, p) => sum + (p.progress || 0), 0) / totalProjects)
        : 0;

    const upcomingMilestones = [];
    for (const project of projects) {
      for (const milestone of project.milestones) {
        if (!milestone.completed) {
          upcomingMilestones.push({
            _id: milestone._id,
            title: milestone.title,
            dueDate: milestone.dueDate,
            projectId: project._id,
            projectTitle: project.title,
            projectStatus: project.status,
          });
        }
      }
    }
    upcomingMilestones.sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });

    res.json({
      stats: {
        totalProjects,
        activeProjects,
        inReviewProjects,
        completedProjects,
        pendingProjects,
        overdueProjects,
        totalBudget,
        avgProgress,
      },
      statusBreakdown: buildStatusBreakdown(projects),
      projects: projects.slice(0, 6),
      upcomingMilestones: upcomingMilestones.slice(0, 6),
      recentActivity,
    });
  } catch (error) {
    next(error);
  }
}
