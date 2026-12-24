import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FolderKanban,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Plus,
  ArrowRight,
  Activity as ActivityIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import ProjectModal from '../components/ProjectModal';
import api from '../api/client';
import {
  STATUS_META,
  PRIORITY_META,
  formatCurrency,
  formatDate,
  isOverdue,
  timeAgo,
  getInitials,
} from '../utils/formatters';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [trendMode, setTrendMode] = useState('projects');

  const loadDashboard = useCallback(async () => {
    try {
      const [dashRes, clientsRes] = await Promise.all([
        api.get('/dashboard/admin'),
        api.get('/clients'),
      ]);
      setData(dashRes.data);
      setClients(clientsRes.data.clients || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateProject = async (payload) => {
    setSaving(true);
    try {
      await api.post('/projects', payload);
      setModalOpen(false);
      await loadDashboard();
    } finally {
      setSaving(false);
    }
  };

  const stats = data?.stats || {};
  const statusPie = (data?.statusBreakdown || []).filter((s) => s.count > 0);

  return (
    <Layout
      title="Admin Dashboard"
      subtitle="Executive overview of registered clients, project health, and delivery activity."
      actions={
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          New Project
        </button>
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
              title="Registered Clients"
              value={stats.totalClients ?? 0}
              subtitle={`${stats.activeClients ?? 0} active accounts`}
              icon={Users}
              accent="indigo"
            />
            <StatCard
              title="Total Projects"
              value={stats.totalProjects ?? 0}
              subtitle={`${stats.activeProjects ?? 0} in progress · ${stats.inReviewProjects ?? 0} in review`}
              icon={FolderKanban}
              accent="sky"
            />
            <StatCard
              title="Portfolio Budget"
              value={formatCurrency(stats.totalBudget)}
              subtitle={`${stats.completedProjects ?? 0} completed (${stats.avgProgress ?? 0}% avg)`}
              icon={DollarSign}
              accent="emerald"
            />
            <StatCard
              title="Needs Attention"
              value={stats.overdueProjects ?? 0}
              subtitle={
                stats.overdueProjects > 0
                  ? 'Overdue active projects'
                  : `${stats.pendingProjects ?? 0} pending kickoff`
              }
              icon={stats.overdueProjects > 0 ? AlertCircle : CheckCircle2}
              accent={stats.overdueProjects > 0 ? 'rose' : 'emerald'}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card-surface p-6 lg:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {trendMode === 'projects'
                      ? 'Projects Over Last 6 Months'
                      : 'Monthly Portfolio Budget'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {trendMode === 'projects'
                      ? 'Monthly project intake vs. completed deliveries'
                      : 'Total project budget initiated per month'}
                  </p>
                </div>
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  {[
                    { key: 'projects', label: 'Projects' },
                    { key: 'budget', label: 'Budget' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setTrendMode(tab.key)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        trendMode === tab.key
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.monthlyTrend || []} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={
                        trendMode === 'budget'
                          ? (v) => `$${Math.round(v / 1000)}k`
                          : undefined
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: '1px solid #e5eaf0',
                        fontSize: 12,
                      }}
                      formatter={
                        trendMode === 'budget'
                          ? (value) => [formatCurrency(value), 'Budget']
                          : undefined
                      }
                    />
                    {trendMode === 'projects' ? (
                      <>
                        <Bar
                          dataKey="projects"
                          name="Started"
                          fill="#4f46e5"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={36}
                        />
                        <Bar
                          dataKey="completed"
                          name="Completed"
                          fill="#10b981"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={36}
                        />
                      </>
                    ) : (
                      <Bar
                        dataKey="budget"
                        name="Budget"
                        fill="#4f46e5"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={44}
                      />
                    )}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                Project Status
              </h2>
              <p className="text-xs text-slate-500">Live pipeline distribution</p>
              <div className="mt-3 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusPie}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                    >
                      {statusPie.map((entry) => (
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
                {(data?.statusBreakdown || []).map((item) => (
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
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card-surface lg:col-span-2 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Recent Projects
                </h2>
                <Link
                  to="/admin/projects"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Manage all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Project</th>
                      <th className="px-4 py-3">Client</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Progress</th>
                      <th className="px-6 py-3 text-right">Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data?.recentProjects || []).map((project) => (
                      <tr key={project._id} className="transition hover:bg-slate-50/70">
                        <td className="px-6 py-3.5">
                          <Link
                            to={`/projects/${project._id}`}
                            className="font-semibold text-slate-900 hover:text-indigo-600"
                          >
                            {project.title}
                          </Link>
                          <p className="text-xs text-slate-500">{project.category}</p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">
                          {project.client?.company || project.client?.name || '—'}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={project.status} />
                        </td>
                        <td className="min-w-[130px] px-4 py-3.5">
                          <ProgressBar value={project.progress} />
                        </td>
                        <td
                          className={`px-6 py-3.5 text-right text-xs ${
                            isOverdue(project)
                              ? 'font-semibold text-rose-600'
                              : 'text-slate-500'
                          }`}
                        >
                          {formatDate(project.dueDate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card-surface p-6">
              <div className="mb-4 flex items-center gap-2">
                <ActivityIcon className="h-4.5 w-4.5 text-indigo-600" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Recent Activity
                </h2>
              </div>
              {!data?.recentActivity?.length ? (
                <p className="text-sm text-slate-500">No activity logged yet.</p>
              ) : (
                <ul className="space-y-4">
                  {data.recentActivity.map((item) => (
                    <li key={item._id} className="flex gap-3 text-xs">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                      <div className="min-w-0 flex-1">
                        <p className="text-slate-700 leading-relaxed">{item.summary}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {timeAgo(item.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-surface p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                Projects by Priority
              </h2>
              <p className="text-xs text-slate-500">Workload weight across active & past projects</p>
              <div className="mt-5 space-y-3.5">
                {(data?.priorityBreakdown || []).map((item) => {
                  const total = stats.totalProjects || 1;
                  const pct = Math.round((item.count / total) * 100);
                  const meta = PRIORITY_META[item.priority] || PRIORITY_META.Medium;
                  return (
                    <div key={item.priority}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{item.priority}</span>
                        <span className="text-slate-500">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-2 rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card-surface p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Recently Registered Clients
                  </h2>
                  <p className="text-xs text-slate-500">Latest client accounts onboarded</p>
                </div>
                <Link
                  to="/admin/clients"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View directory
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {!data?.recentClients?.length ? (
                <p className="text-sm text-slate-500">No clients registered yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.recentClients.map((client) => (
                    <li key={client._id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                          {getInitials(client.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {client.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {client.company || client.email}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs text-slate-400">
                        {formatDate(client.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <ProjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateProject}
        clients={clients}
        saving={saving}
      />
    </Layout>
  );
}
