import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Building2,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Send,
  Clock,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import Layout from '../components/Layout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import ProjectModal from '../components/ProjectModal';
import ConfirmModal from '../components/ConfirmModal';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  PROJECT_STATUSES,
  formatCurrency,
  formatDate,
  isOverdue,
  timeAgo,
  getInitials,
} from '../utils/formatters';

const PIPELINE_STEPS = ['Pending', 'In Progress', 'In Review', 'Completed'];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [activity, setActivity] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDue, setMilestoneDue] = useState('');
  const [comment, setComment] = useState('');
  const [progressDraft, setProgressDraft] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadProject = useCallback(async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.project);
      setActivity(data.activity || []);
      setProgressDraft(data.project.progress ?? 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const handleStatusChange = async (nextStatus) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/projects/${id}/status`, { status: nextStatus });
      setProject(data.project);
      setProgressDraft(data.project.progress);
      if (data.activity) setActivity(data.activity);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleProgressCommit = async () => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/projects/${id}/status`, {
        progress: Number(progressDraft),
      });
      setProject(data.project);
      if (data.activity) setActivity(data.activity);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleOpenEdit = async () => {
    if (clients.length === 0) {
      try {
        const { data } = await api.get('/clients');
        setClients(data.clients || []);
      } catch (err) {
        setError(err.message);
        return;
      }
    }
    setEditOpen(true);
  };

  const handleSaveEdit = async (payload) => {
    setSaving(true);
    try {
      await api.put(`/projects/${id}`, payload);
      setEditOpen(false);
      await loadProject();
    } finally {
      setSaving(false);
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!milestoneTitle.trim()) return;
    setBusy(true);
    try {
      await api.post(`/projects/${id}/milestones`, {
        title: milestoneTitle.trim(),
        dueDate: milestoneDue || null,
      });
      setMilestoneTitle('');
      setMilestoneDue('');
      await loadProject();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleMilestone = async (milestoneId) => {
    setBusy(true);
    try {
      await api.patch(`/projects/${id}/milestones/${milestoneId}`, { autoSync: true });
      await loadProject();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMilestone = async (milestoneId) => {
    setBusy(true);
    try {
      await api.delete(`/projects/${id}/milestones/${milestoneId}`);
      await loadProject();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/projects/${id}/comments`, { message: comment.trim() });
      setProject(data.project);
      if (data.activity) setActivity(data.activity);
      setComment('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    setBusy(true);
    try {
      const { data } = await api.delete(`/projects/${id}/comments/${commentId}`);
      setProject(data.project);
      if (data.activity) setActivity(data.activity);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/projects/${id}`);
      navigate('/admin/projects', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const backLink = isAdmin ? '/admin/projects' : '/projects';

  if (loading) {
    return (
      <Layout title="Project Details">
        <div className="card-surface h-72 animate-pulse bg-slate-100/70" />
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout title="Project Not Found">
        <div className="card-surface p-8 text-center">
          <p className="text-sm text-slate-600">{error || 'Project could not be loaded.'}</p>
          <Link to={backLink} className="btn-secondary mt-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </div>
      </Layout>
    );
  }

  const currentStageIndex = PIPELINE_STEPS.indexOf(project.status);

  return (
    <Layout
      title={project.title}
      subtitle={`${project.category} · Client: ${project.client?.company || project.client?.name}`}
      actions={
        <div className="flex items-center gap-2">
          <Link to={backLink} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          {isAdmin && (
            <>
              <button type="button" onClick={handleOpenEdit} className="btn-secondary">
                <Pencil className="h-4 w-4" />
                Edit
              </button>
              <button type="button" onClick={() => setDeleteOpen(true)} className="btn-danger">
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </>
          )}
        </div>
      }
    >
      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Status Pipeline Stepper */}
      <div className="card-surface mb-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Project Status Pipeline
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <StatusBadge status={project.status} />
              <PriorityBadge priority={project.priority} />
            </div>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Change status:</span>
              <select
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none cursor-pointer"
                value={project.status}
                disabled={busy}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PIPELINE_STEPS.map((step, index) => {
            const completed = currentStageIndex > index || project.status === 'Completed';
            const active = project.status === step && project.status !== 'Completed';

            return (
              <button
                key={step}
                type="button"
                disabled={!isAdmin || busy}
                onClick={() => isAdmin && handleStatusChange(step)}
                className={`rounded-xl border p-3 text-left transition ${
                  completed
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                    : active
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200'
                    : 'border-slate-200 bg-slate-50/60 text-slate-500'
                } ${isAdmin ? 'cursor-pointer hover:border-indigo-400' : 'cursor-default'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Stage {index + 1}
                  </span>
                  {completed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Circle
                      className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-300'}`}
                    />
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold">{step}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wide text-slate-500">
              Overall Completion
            </span>
            <span className="font-bold text-slate-900">{project.progress}%</span>
          </div>
          <ProgressBar value={project.progress} showLabel={false} size="md" />
          {isAdmin && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={progressDraft}
                onChange={(e) => setProgressDraft(Number(e.target.value))}
                className="flex-1 accent-indigo-600"
              />
              <button
                type="button"
                disabled={busy || progressDraft === project.progress}
                onClick={handleProgressCommit}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Save {progressDraft}%
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Overview */}
          <div className="card-surface p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Project Overview
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
              {project.description || 'No description provided for this project yet.'}
            </p>
            {project.tags?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-sm">
                <Calendar className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Start</p>
                  <p className="font-medium text-slate-800">{formatDate(project.startDate)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Clock className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Due Date</p>
                  <p
                    className={`font-medium ${
                      isOverdue(project) ? 'text-rose-600' : 'text-slate-800'
                    }`}
                  >
                    {formatDate(project.dueDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <DollarSign className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Budget</p>
                  <p className="font-medium text-slate-800">
                    {formatCurrency(project.budget)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Milestones */}
          <div className="card-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">Milestones</h2>
                <p className="text-xs text-slate-500">
                  {project.milestones?.filter((m) => m.completed).length || 0} of{' '}
                  {project.milestones?.length || 0} completed
                </p>
              </div>
            </div>

            {!project.milestones?.length ? (
              <p className="text-sm text-slate-500">No milestones added yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {project.milestones.map((m) => (
                  <li key={m._id} className="flex items-center justify-between gap-3 py-3">
                    <button
                      type="button"
                      disabled={!isAdmin || busy}
                      onClick={() => isAdmin && handleToggleMilestone(m._id)}
                      className={`flex min-w-0 flex-1 items-start gap-3 text-left ${
                        isAdmin ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      {m.completed ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            m.completed ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {m.title}
                        </p>
                        {m.dueDate && (
                          <p className="text-xs text-slate-400">Due {formatDate(m.dueDate)}</p>
                        )}
                      </div>
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeleteMilestone(m._id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        aria-label="Remove milestone"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {isAdmin && (
              <form
                onSubmit={handleAddMilestone}
                className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row"
              >
                <input
                  type="text"
                  className="input-field flex-1"
                  placeholder="Add a milestone..."
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                />
                <input
                  type="date"
                  className="input-field sm:w-44"
                  value={milestoneDue}
                  onChange={(e) => setMilestoneDue(e.target.value)}
                />
                <button type="submit" disabled={busy} className="btn-primary shrink-0">
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </form>
            )}
          </div>

          {/* Updates / Comments */}
          <div className="card-surface p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Updates & Discussion
            </h2>
            <div className="mt-4 space-y-4">
              {!project.comments?.length ? (
                <p className="text-sm text-slate-500">
                  No updates posted yet. Start a conversation below.
                </p>
              ) : (
                project.comments.map((c) => (
                  <div
                    key={c._id}
                    className="flex gap-3 rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-100"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        c.author?.role === 'admin'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {getInitials(c.author?.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {c.author?.name || 'User'}
                          </span>
                          <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500 ring-1 ring-slate-200">
                            {c.author?.role || 'member'}
                          </span>
                          <span className="text-xs text-slate-400">
                            {timeAgo(c.createdAt)}
                          </span>
                        </div>
                        {(isAdmin || c.author?._id === user?._id) && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeleteComment(c._id)}
                            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            aria-label="Delete comment"
                            title="Delete comment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                        {c.message}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
              <input
                type="text"
                className="input-field flex-1"
                placeholder="Write a status update or question..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button
                type="submit"
                disabled={busy || !comment.trim()}
                className="btn-primary shrink-0"
              >
                <Send className="h-4 w-4" />
                Post
              </button>
            </form>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <div className="card-surface p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-400">
              Client Account
            </h2>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
                {getInitials(project.client?.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {project.client?.name}
                </p>
                <p className="truncate text-xs text-slate-500">{project.client?.email}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>{project.client?.company || 'No company listed'}</span>
              </div>
              {project.client?.industry && (
                <p className="pl-5 text-slate-500">{project.client.industry}</p>
              )}
              {project.client?.phone && (
                <p className="pl-5 text-slate-500">{project.client.phone}</p>
              )}
            </div>
            {project.createdBy && (
              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                <span>
                  Managed by <strong className="text-slate-700">{project.createdBy.name}</strong>
                </span>
              </div>
            )}
          </div>

          <div className="card-surface p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-400">
              Activity History
            </h2>
            {!activity.length ? (
              <p className="mt-3 text-xs text-slate-500">No history recorded yet.</p>
            ) : (
              <ul className="mt-4 space-y-3.5">
                {activity.map((item) => (
                  <li key={item._id} className="flex gap-2.5 text-xs">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                    <div>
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

      {isAdmin && (
        <>
          <ProjectModal
            isOpen={editOpen}
            onClose={() => setEditOpen(false)}
            onSubmit={handleSaveEdit}
            clients={clients}
            project={project}
            saving={saving}
          />
          <ConfirmModal
            isOpen={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            onConfirm={handleConfirmDelete}
            loading={busy}
            title="Delete Project"
            description={`Permanently delete "${project.title}" along with all milestones, updates, and activity history?`}
            confirmLabel="Delete Project"
          />
        </>
      )}
    </Layout>
  );
}
