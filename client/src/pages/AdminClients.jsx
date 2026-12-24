import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Users,
  Mail,
  Phone,
  Building2,
  Power,
  Eye,
  Plus,
  Download,
} from 'lucide-react';
import Layout from '../components/Layout';
import { AccountStatusBadge, StatusBadge } from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import ClientModal from '../components/ClientModal';
import api from '../api/client';
import {
  formatCurrency,
  formatDate,
  getInitials,
  downloadCSV,
} from '../utils/formatters';

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [selectedLoading, setSelectedLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const { data } = await api.get('/clients', { params });
      setClients(data.clients || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(loadClients, 180);
    return () => clearTimeout(timer);
  }, [loadClients]);

  const handleToggleStatus = async (client) => {
    try {
      const { data } = await api.patch(`/clients/${client._id}/status`, {
        isActive: !client.isActive,
      });
      setClients((prev) =>
        prev.map((c) =>
          c._id === client._id ? { ...c, isActive: data.client.isActive } : c
        )
      );
      if (selected?.client?._id === client._id) {
        setSelected((prev) => ({
          ...prev,
          client: { ...prev.client, isActive: data.client.isActive },
        }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const openClientDetails = async (clientId) => {
    setSelected({ client: null, projects: [] });
    setSelectedLoading(true);
    try {
      const { data } = await api.get(`/clients/${clientId}`);
      setSelected(data);
    } catch (err) {
      setError(err.message);
      setSelected(null);
    } finally {
      setSelectedLoading(false);
    }
  };

  const handleCreateClient = async (payload) => {
    setSaving(true);
    try {
      await api.post('/clients', payload);
      setCreateOpen(false);
      showToast('Client account created.');
      await loadClients();
    } finally {
      setSaving(false);
    }
  };

  const handleExportCSV = () => {
    downloadCSV(
      `clients-${new Date().toISOString().split('T')[0]}.csv`,
      ['Name', 'Email', 'Company', 'Industry', 'Phone', 'Total Projects', 'Total Budget (USD)', 'Status', 'Joined'],
      clients.map((c) => [
        c.name,
        c.email,
        c.company || '',
        c.industry || '',
        c.phone || '',
        c.projectStats?.totalProjects ?? 0,
        c.projectStats?.totalBudget ?? 0,
        c.isActive ? 'Active' : 'Inactive',
        formatDate(c.createdAt),
      ])
    );
  };

  return (
    <Layout
      title="Client Directory"
      subtitle="View registered client organizations, project totals, and manage account access."
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={clients.length === 0}
            className="btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Client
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
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            className="input-field pl-9"
            placeholder="Search name, company, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {[
            { value: 'all', label: 'All Clients' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === tab.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card-surface h-64 animate-pulse bg-slate-100/70" />
      ) : clients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clients found"
          description="Registered clients will appear here once they sign up through the registration page."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Client</th>
                  <th className="px-4 py-3.5">Company & Industry</th>
                  <th className="px-4 py-3.5">Projects</th>
                  <th className="px-4 py-3.5">Total Budget</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.map((client) => (
                  <tr key={client._id} className="transition hover:bg-slate-50/60">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                          {getInitials(client.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{client.name}</p>
                          <p className="text-xs text-slate-500">{client.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-slate-800">{client.company || '—'}</p>
                      <p className="text-xs text-slate-500">{client.industry || 'General'}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-900">
                        {client.projectStats?.totalProjects ?? 0}
                      </p>
                      <p className="text-xs text-slate-500">
                        {client.projectStats?.activeProjects ?? 0} active ·{' '}
                        {client.projectStats?.completedProjects ?? 0} done
                      </p>
                    </td>
                    <td className="px-4 py-4 font-medium text-slate-700">
                      {formatCurrency(client.projectStats?.totalBudget)}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {formatDate(client.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <AccountStatusBadge isActive={client.isActive} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openClientDetails(client._id)}
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(client)}
                          className={`rounded-lg p-1.5 transition cursor-pointer ${
                            client.isActive
                              ? 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={client.isActive ? 'Deactivate account' : 'Activate account'}
                        >
                          <Power className="h-4 w-4" />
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

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.client?.name || 'Client Details'}
        subtitle={selected?.client?.company || ''}
        size="lg"
      >
        {selectedLoading || !selected?.client ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading client profile...</div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="h-4 w-4 text-slate-400" />
                {selected.client.email}
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="h-4 w-4 text-slate-400" />
                {selected.client.phone || 'Not provided'}
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Building2 className="h-4 w-4 text-slate-400" />
                {selected.client.company || '—'} ({selected.client.industry || 'General'})
              </div>
              <div>
                <AccountStatusBadge isActive={selected.client.isActive} />
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-display text-sm font-bold text-slate-900">
                Assigned Projects ({selected.projects.length})
              </h3>
              {selected.projects.length === 0 ? (
                <p className="text-sm text-slate-500">No projects assigned to this client yet.</p>
              ) : (
                <div className="space-y-3">
                  {selected.projects.map((p) => (
                    <Link
                      key={p._id}
                      to={`/projects/${p._id}`}
                      onClick={() => setSelected(null)}
                      className="block rounded-xl border border-slate-200 p-3.5 transition hover:border-indigo-300"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{p.title}</span>
                        <StatusBadge status={p.status} />
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={p.progress} />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                        <span>Due {formatDate(p.dueDate)}</span>
                        <span className="font-medium text-slate-700">
                          {formatCurrency(p.budget)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ClientModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateClient}
        saving={saving}
      />
    </Layout>
  );
}
