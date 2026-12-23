import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const INDUSTRIES = [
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

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    jobTitle: '',
    phone: '',
    industry: 'Technology / SaaS',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        company: form.company.trim(),
        jobTitle: form.jobTitle.trim(),
        phone: form.phone.trim(),
        industry: form.industry,
        password: form.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8FB] px-4 py-12">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-slate-900">
              ClientPulse
            </span>
          </Link>
          <h1 className="mt-5 font-display text-2xl font-bold text-slate-900">
            Client Registration
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Register your organization to track projects, milestones, and updates.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-8 shadow-sm">
          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Full Name *
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Alex Rivera"
                  value={form.name}
                  onChange={handleChange('name')}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Work Email *
                </label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="alex@company.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Company Name *
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Acme Digital Inc."
                  value={form.company}
                  onChange={handleChange('company')}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Industry
                </label>
                <select
                  className="input-field"
                  value={form.industry}
                  onChange={handleChange('industry')}
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Job Title
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Head of Product"
                  value={form.jobTitle}
                  onChange={handleChange('jobTitle')}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Phone Number
                </label>
                <input
                  type="tel"
                  className="input-field"
                  placeholder="+1 (555) 123-4567"
                  value={form.phone}
                  onChange={handleChange('phone')}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Password *
                </label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={handleChange('password')}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={handleChange('confirmPassword')}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-2 w-full py-2.5"
            >
              {submitting ? 'Creating account...' : 'Complete Registration'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
