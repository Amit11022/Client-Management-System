import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  FolderKanban,
  Download,
  AlertCircle,
} from 'lucide-react';
import Layout from '../components/Layout';
import { PriorityBadge } from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import EmptyState from '../components/EmptyState';
import ProjectModal from '../components/ProjectModal';
import ConfirmModal from '../components/ConfirmModal';
import api from '../api/client';
import {
  PROJECT_STATUSES,
  PROJECT_PRIORITIES,
  PROJECT_SORTS,
  formatCurrency,
  formatDate,
  isOverdue,
  downloadCSV,
} from '../utils/formatters';

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [clientFilter, setClientFilter] = useState('');
  const [sortBy, setSortBy] = useState('-updatedAt');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const fetchClients = useCallback(async () => {
    try {
      const { data } = await api.get('/clients');
      setClients(data.clients || []);
    } catch {
      // handled silently
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort: sortBy };
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter !== 'All') params.priority = priorityFilter;
      if (clientFilter) params.clientId = clientFilter;
      if (overdueOnly) params.overdue = 'true';
      if (search.trim()) params.search = search.trim();
      const { data } = await api.get('/projects', { params });
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, clientFilter, overdueOnly, sortBy, search]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    const timer = setTimeout(fetchProjects, 180);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject._id}`, payload);
        showToast('Project updated.');
      } else {
        await api.post('/projects', payload);
        showToast('Project created.');
      }
      setModalOpen(false);
      setEditingProject(null);
      await fetchProjects();
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (projectId, nextStatus) => {
    try {
      const { data } = await api.patch(`/projects/${projectId}/status`, {
        status: nextStatus,
      });
      setProjects((prev) =>
        prev.map((p) => (p._id === projectId ? data.project : p))
      );
      showToast(`Status updated to ${nextStatus}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/projects/${deleteTarget._id}`);
      setProjects((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      setDeleteTarget(null);
      showToast('Project deleted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCSV = () => {
    downloadCSV(
      `projects-${new Date().toISOString().split('T')[0]}.csv`,
      ['Title', 'Category', 'Client', 'Status', 'Priority', 'Progress %', 'Budget (USD)', 'Due Date', 'Tags'],
      projects.map((p) => [
        p.title,
        p.category,
        p.client?.company || p.client?.name || '',
        p.status,
        p.priority,
        p.progress,
        p.budget,
        formatDate(p.dueDate),
        (p.tags || []).join('; '),
      ])
    );
  };

  return (
    <Layout
      title="Project Tracking"
      subtitle="Create, assign, filter, and update project statuses across all clients."
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={projects.length === 0}
            className="btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        </div>
      }
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          {toast}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="card-surface mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="input-field pl-9"
              placeholder="Search title, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input-field"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="input-field"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All Priorities</option>
            {PROJECT_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            className="input-field"
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
          >
            <option value="">All Clients</option>
            {clients.map((c) => (
              <option key={c._id} value={c._id}>
                {c.company || c.name}
              </option>
            ))}
          </select>
          <select
            className="input-field"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort projects"
          >
            {PROJECT_SORTS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setOverdueOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              overdueOnly
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <AlertCircle className="h-3.5 w-3.5" />
            Overdue Only
          </button>
          <span className="text-xs text-slate-500">
            Showing <strong className="text-slate-800">{projects.length}</strong> project
            {projects.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="card-surface h-64 animate-pulse bg-slate-100/70" />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Create a new project or adjust your filters."
          action={
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setModalOpen(true);
              }}
              className="btn-primary"
            >
              <Plus className="h-4 w-4" />
              Create First Project
            </button>
          }
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-4 py-3.5">Client</th>
                  <th className="px-4 py-3.5">Status (Quick Update)</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Progress</th>
                  <th className="px-4 py-3.5">Budget</th>
                  <th className="px-4 py-3.5">Due Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((project) => (
                  <tr key={project._id} className="transition hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <Link
                        to={`/projects/${project._id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs text-slate-500">{project.category}</p>
                      {project.tags?.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {project.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-slate-800">
                        {project.client?.company || project.client?.name || '—'}
                      </p>
                      <p className="text-xs text-slate-400">{project.client?.name}</p>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none cursor-pointer"
                        value={project.status}
                        onChange={(e) => handleQuickStatus(project._id, e.target.value)}
                      >
                        {PROJECT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4">
                      <PriorityBadge priority={project.priority} />
                    </td>
                    <td className="min-w-[130px] px-4 py-4">
                      <ProgressBar value={project.progress} />
                    </td>
                    <td className="px-4 py-4 font-medium text-slate-700">
                      {formatCurrency(project.budget)}
                    </td>
                    <td
                      className={`px-4 py-4 text-xs ${
                        isOverdue(project)
                          ? 'font-semibold text-rose-600'
                          : 'text-slate-500'
                      }`}
                    >
                      {formatDate(project.dueDate)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/projects/${project._id}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                          title="View Details"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProject(project);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(project)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ProjectModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleSave}
        clients={clients}
        project={editingProject}
        saving={saving}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Project"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" along with all milestones, updates, and activity history?`
            : ''
        }
        confirmLabel="Delete Project"
      />
    </Layout>
  );
}
