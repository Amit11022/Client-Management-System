export const PROJECT_STATUSES = [
  'Pending',
  'In Progress',
  'In Review',
  'Completed',
  'On Hold',
];

export const PROJECT_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const PROJECT_CATEGORIES = [
  'Web Development',
  'Mobile App',
  'Data Analytics',
  'Enterprise Software',
  'Cloud & Security',
  'UI/UX Design',
  'Consulting',
];

export const PROJECT_SORTS = [
  { value: '-updatedAt', label: 'Recently Updated' },
  { value: '-createdAt', label: 'Newest First' },
  { value: 'dueDate', label: 'Due Soonest' },
  { value: '-budget', label: 'Highest Budget' },
  { value: '-progress', label: 'Highest Progress' },
  { value: 'title', label: 'Title (A–Z)' },
];

export const INDUSTRIES = [
  'Technology / SaaS',
  'E-Commerce',
  'FinTech',
  'Healthcare',
  'Supply Chain',
  'Real Estate',
  'Education',
  'Marketing & Media',
  'Manufacturing',
  'Other',
];

export const STATUS_META = {
  Pending: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    dot: 'bg-slate-400',
    ring: 'ring-slate-200',
    color: '#64748b',
  },
  'In Progress': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    dot: 'bg-indigo-500',
    ring: 'ring-indigo-200',
    color: '#4f46e5',
  },
  'In Review': {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
    ring: 'ring-amber-200',
    color: '#d97706',
  },
  Completed: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-200',
    color: '#059669',
  },
  'On Hold': {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    dot: 'bg-rose-500',
    ring: 'ring-rose-200',
    color: '#e11d48',
  },
};

export const PRIORITY_META = {
  Low: { bg: 'bg-slate-100', text: 'text-slate-600', color: '#64748b' },
  Medium: { bg: 'bg-sky-50', text: 'text-sky-700', color: '#0284c7' },
  High: { bg: 'bg-orange-50', text: 'text-orange-700', color: '#ea580c' },
  Urgent: { bg: 'bg-rose-50', text: 'text-rose-700', color: '#e11d48' },
};

export function formatCurrency(value = 0) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatDate(dateString) {
  if (!dateString) return 'Not set';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return 'Not set';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateInput(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

export function timeAgo(dateString) {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateString);
}

export function isOverdue(project) {
  if (!project?.dueDate || project.status === 'Completed') return false;
  return new Date(project.dueDate) < new Date();
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U';
}

export function downloadCSV(filename, headers, rows) {
  const escape = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.map(escape).join(','),
    ...rows.map((row) => row.map(escape).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
