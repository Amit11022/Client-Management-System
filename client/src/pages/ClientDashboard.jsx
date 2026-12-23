import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Clock,
  CheckCircle2,
  Eye,
  DollarSign,
  ArrowRight,
  CalendarClock,
  Activity as ActivityIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import EmptyState from '../components/EmptyState';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  STATUS_META,
  formatCurrency,
  formatDate,
  isOverdue,
  timeAgo,
} from '../utils/formatters';

export default function ClientDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/dashboard/client');
        if (active) setData(res.data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats || {};
  const chartData = (data?.statusBreakdown || []).filter((item) => item.count > 0);

  return (
    <Layout
      title={`Welcome, ${user?.name?.split(' ')[0] || 'Client'}`}
      subtitle={
        user?.company
          ? `${user.company} — live overview of your projects and milestones`
          : 'Live overview of your projects, statuses, and upcoming milestones'
      }
      actions={
        <Link to="/projects" className="btn-secondary">
          View All Projects
          <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card-surface h-28 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Projects"
              value={stats.totalProjects ?? 0}
              subtitle={`Avg. progress ${stats.avgProgress ?? 0}%`}
              icon={FolderKanban}
              accent="indigo"
            />
            <StatCard
              title="In Progress"
              value={stats.activeProjects ?? 0}
              subtitle={`${stats.pendingProjects ?? 0} pending kickoff`}
              icon={Clock}
              accent="sky"
            />
            <StatCard
              title="In Review / Done"
              value={`${stats.inReviewProjects ?? 0} / ${stats.completedProjects ?? 0}`}
              subtitle={
                stats.overdueProjects > 0
                  ? `${stats.overdueProjects} overdue`
                  : 'All timelines on track'
              }
              icon={stats.inReviewProjects > 0 ? Eye : CheckCircle2}
              accent="emerald"
            />
            <StatCard
              title="Total Budget"
              value={formatCurrency(stats.totalBudget)}
              subtitle="Across all engagements"
              icon={DollarSign}
              accent="amber"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card-surface lg:col-span-2 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Active Projects
                  </h2>
                  <p className="text-xs text-slate-500">
                    Click any project to inspect milestones and post updates
                  </p>
                </div>
                <Link
                  to="/projects"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  See all
                </Link>
              </div>

              {!data?.projects?.length ? (
                <div className="p-6">
                  <EmptyState
                    icon={FolderKanban}
                    title="No projects assigned yet"
                    description="Your project manager will assign your projects here once kickoff begins."
                  />
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.projects.map((project) => (
                    <Link
                      key={project._id}
                      to={`/projects/${project._id}`}
                      className="block px-6 py-4 transition hover:bg-slate-50/80"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {project.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {project.category} · Due{' '}
                            <span
                              className={
                                isOverdue(project) ? 'font-semibold text-rose-600' : ''
                              }
                            >
                              {formatDate(project.dueDate)}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <PriorityBadge priority={project.priority} />
                          <StatusBadge status={project.status} />
                        </div>
                      </div>
                      <div className="mt-3">
                        <ProgressBar value={project.progress} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="card-surface p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                Status Breakdown
              </h2>
              <p className="text-xs text-slate-500">Distribution across your projects</p>

              {chartData.length === 0 ? (
                <div className="mt-8 flex h-44 items-center justify-center text-sm text-slate-400">
                  No project data yet
                </div>
              ) : (
                <>
                  <div className="mt-4 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="count"
                          nameKey="status"
                          innerRadius={52}
                          outerRadius={78}
                          paddingAngle={3}
                        >
                          {chartData.map((entry) => (
                            <Cell
                              key={entry.status}
                              fill={STATUS_META[entry.status]?.color || '#94a3b8'}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            borderRadius: 10,
                            border: '1px solid #e5eaf0',
                            fontSize: 12,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 space-y-2">
                    {chartData.map((item) => (
                      <div
                        key={item.status}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-2 text-slate-600">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: STATUS_META[item.status]?.color || '#94a3b8',
                            }}
                          />
                          {item.status}
                        </span>
                        <span className="font-semibold text-slate-900">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-surface p-6">
              <div className="mb-4 flex items-center gap-2">
                <CalendarClock className="h-4.5 w-4.5 text-indigo-600" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Upcoming Milestones
                </h2>
              </div>
              {!data?.upcomingMilestones?.length ? (
                <p className="text-sm text-slate-500">
                  No open milestones right now. Everything is completed or awaiting kickoff.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.upcomingMilestones.map((m) => (
                    <li key={m._id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{m.title}</p>
                        <Link
                          to={`/projects/${m.projectId}`}
                          className="text-xs font-medium text-indigo-600 hover:underline"
                        >
                          {m.projectTitle}
                        </Link>
                      </div>
                      <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                        {formatDate(m.dueDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card-surface p-6">
              <div className="mb-4 flex items-center gap-2">
                <ActivityIcon className="h-4.5 w-4.5 text-emerald-600" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Recent Updates
                </h2>
              </div>
              {!data?.recentActivity?.length ? (
                <p className="text-sm text-slate-500">No recent activity recorded yet.</p>
              ) : (
                <ul className="space-y-3.5">
                  {data.recentActivity.map((item) => (
                    <li key={item._id} className="flex gap-3 text-sm">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                      <div className="min-w-0 flex-1">
                        <p className="text-slate-700">{item.summary}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {timeAgo(item.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
