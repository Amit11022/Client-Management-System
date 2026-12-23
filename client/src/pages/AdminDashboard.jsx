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
  formatCurrency,
  formatDate,
  isOverdue,
  timeAgo,
} from '../utils/formatters';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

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
              <div className="mb-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Projects Over Last 6 Months
                </h2>
                <p className="text-xs text-slate-500">
                  Monthly project intake vs. completed deliveries
                </p>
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
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: '1px solid #e5eaf0',
                        fontSize: 12,
                      }}
                    />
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
