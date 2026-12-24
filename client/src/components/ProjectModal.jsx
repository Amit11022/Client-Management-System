import { useState, useEffect } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import Modal from './Modal';
import {
  PROJECT_STATUSES,
  PROJECT_PRIORITIES,
  PROJECT_CATEGORIES,
  formatDateInput,
} from '../utils/formatters';

export default function ProjectModal({
  isOpen,
  onClose,
  onSubmit,
  clients = [],
  project = null,
  saving = false,
}) {
  const isEditing = Boolean(project);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    clientId: '',
    status: 'Pending',
    priority: 'Medium',
    progress: 0,
    budget: '',
    startDate: '',
    dueDate: '',
    tags: [],
    milestones: [],
  });
  const [newTag, setNewTag] = useState('');
  const [newMilestone, setNewMilestone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setNewTag('');
    setNewMilestone('');
    if (project) {
      setForm({
        title: project.title || '',
        description: project.description || '',
        category: project.category || 'Web Development',
        clientId: project.client?._id || project.client || '',
        status: project.status || 'Pending',
        priority: project.priority || 'Medium',
        progress: project.progress ?? 0,
        budget: project.budget ?? '',
        startDate: formatDateInput(project.startDate),
        dueDate: formatDateInput(project.dueDate),
        tags: Array.isArray(project.tags) ? project.tags : [],
        milestones: [],
      });
    } else {
      setForm({
        title: '',
        description: '',
        category: 'Web Development',
        clientId: clients[0]?._id || '',
        status: 'Pending',
        priority: 'Medium',
        progress: 0,
        budget: '',
        startDate: new Date().toISOString().split('T')[0],
        dueDate: '',
        tags: [],
        milestones: [],
      });
    }
  }, [isOpen, project, clients]);

  const handleAddTag = () => {
    const trimmed = newTag.trim();
    if (!trimmed || form.tags.includes(trimmed)) {
      setNewTag('');
      return;
    }
    setForm((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
    setNewTag('');
  };

  const handleRemoveTag = (tag) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const handleAddMilestone = () => {
    const trimmed = newMilestone.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      milestones: [...prev.milestones, { title: trimmed, completed: false }],
    }));
    setNewMilestone('');
  };

  const handleRemoveMilestone = (index) => {
    setForm((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Project title is required.');
      return;
    }
    if (!form.clientId) {
      setError('Please assign this project to a client.');
      return;
    }

    try {
      await onSubmit({
        ...form,
        budget: form.budget === '' ? 0 : Number(form.budget),
        progress: Number(form.progress),
        startDate: form.startDate || undefined,
        dueDate: form.dueDate || null,
      });
    } catch (err) {
      setError(err.message || 'Failed to save project.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Project' : 'Create New Project'}
      subtitle={
        isEditing
          ? 'Update project details, timeline, status, or client assignment.'
          : 'Assign a new project to a registered client and track milestones.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Project Title *
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., Customer Portal Redesign"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Client *
            </label>
            <select
              className="input-field"
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              required
            >
              <option value="" disabled>
                Select a client...
              </option>
              {clients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.name} {client.company ? `(${client.company})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Category
            </label>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Description
          </label>
          <textarea
            rows={3}
            className="input-field"
            placeholder="Brief scope, objectives, and key deliverables..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Status
            </label>
            <select
              className="input-field"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Priority
            </label>
            <select
              className="input-field"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {PROJECT_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Budget (USD)
            </label>
            <input
              type="number"
              min="0"
              className="input-field"
              placeholder="25000"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Start Date
            </label>
            <input
              type="date"
              className="input-field"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Due Date
            </label>
            <input
              type="date"
              className="input-field"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Initial Progress
            </label>
            <span className="text-xs font-bold text-indigo-600">{form.progress}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            className="w-full accent-indigo-600"
            value={form.progress}
            onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Tags (optional)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              className="input-field"
              placeholder="e.g., React, API, Q1"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
            />
            <button type="button" onClick={handleAddTag} className="btn-secondary shrink-0">
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          {form.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {form.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="rounded-full p-0.5 text-indigo-500 hover:bg-indigo-100 hover:text-indigo-800 cursor-pointer"
                    aria-label={`Remove tag ${tag}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {!isEditing && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Initial Milestones (optional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Discovery & wireframes sign-off"
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMilestone();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddMilestone}
                className="btn-secondary shrink-0"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            {form.milestones.length > 0 && (
              <ul className="mt-3 space-y-2">
                {form.milestones.map((m, idx) => (
                  <li
                    key={`${m.title}-${idx}`}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200"
                  >
                    <span>{m.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveMilestone(idx)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
