import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, FolderKanban, Calendar, ArrowRight } from 'lucide-react';
import Layout from '../components/Layout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import EmptyState from '../components/EmptyState';
import api from '../api/client';
import {
  PROJECT_STATUSES,
  PROJECT_SORTS,
  formatCurrency,
  formatDate,
  isOverdue,
} from '../utils/formatters';

export default function ClientProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('-updatedAt');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = { sort: sortBy };
        if (statusFilter !== 'All') params.status = statusFilter;
        if (search.trim()) params.search = search.trim();
        const { data } = await api.get('/projects', { params });
        if (active) setProjects(data.projects || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    const timer = setTimeout(load, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, statusFilter, sortBy]);

  return (
    <Layout
      title="My Projects"
      subtitle="Track every active, pending, and completed engagement for your account."
    >
      <div className="mb-5 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="input-field pl-9"
              placeholder="Search title, description, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input-field sm:w-48"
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
        <div className="flex flex-wrap gap-1.5">
          {['All', ...PROJECT_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card-surface h-48 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No matching projects"
          description={
            statusFilter !== 'All' || search
              ? 'Try clearing your filters to view all assigned projects.'
              : 'No projects have been assigned to your account yet.'
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => {
            const doneMilestones = project.milestones?.filter((m) => m.completed).length || 0;
            const totalMilestones = project.milestones?.length || 0;

            return (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="card-surface group flex flex-col justify-between p-5 transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {project.category}
                    </span>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={project.priority} />
                      <StatusBadge status={project.status} />
                    </div>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900 group-hover:text-indigo-700">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                    {project.description || 'No description provided yet.'}
                  </p>
                  {project.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <ProgressBar value={project.progress} />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        <span className={isOverdue(project) ? 'font-semibold text-rose-600' : ''}>
                          {formatDate(project.dueDate)}
                        </span>
                        {isOverdue(project) && (
                          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                            Overdue
                          </span>
                        )}
                      </span>
                      <span>
                        Milestones: {doneMilestones}/{totalMilestones}
                      </span>
                      <span className="font-semibold text-slate-700">
                        {formatCurrency(project.budget)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-indigo-600">
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
