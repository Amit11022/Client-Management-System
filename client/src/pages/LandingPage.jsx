import { Link } from 'react-router-dom';
import {
  Layers,
  ArrowRight,
  UserPlus,
  FolderKanban,
  Activity,
  ShieldCheck,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: UserPlus,
    title: 'Client Registration',
    description:
      'Self-service client onboarding with company details, industry metadata, secure JWT auth, and automatic activity logging.',
  },
  {
    icon: FolderKanban,
    title: 'Project Tracking',
    description:
      'Organize every engagement with priorities, budgets, due dates, milestone checklists, and collaborative update threads.',
  },
  {
    icon: Activity,
    title: 'Real-Time Project Status',
    description:
      'Five-stage visual status pipeline (Pending, In Progress, In Review, Completed, On Hold) with synced progress tracking.',
  },
  {
    icon: BarChart3,
    title: 'Role-Based Dashboards',
    description:
      'Dedicated Admin and Client portals featuring interactive Recharts analytics, KPI summaries, and overdue indicators.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">ClientPulse</span>
          </Link>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn-primary">
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                >
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary">
                  Register as Client
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Full-Stack MERN Platform
            </div>
            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Every client relationship and project status in one calm workspace.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Streamline client registration, track milestones and budgets, keep project statuses
              transparent, and empower both teams and clients with dedicated dashboards.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn-primary px-5 py-3 text-sm">
                Create Client Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-secondary px-5 py-3 text-sm">
                Sign in to Portal
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                JWT Role-Based Auth
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                MongoDB + Express REST API
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                React + Tailwind Analytics
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card-surface overflow-hidden p-5 shadow-md">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Live Project Snapshot
                  </p>
                  <p className="font-display text-base font-bold text-slate-900">
                    Client Delivery Pulse
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  94% On Track
                </span>
              </div>
              <div className="mt-4 space-y-3.5">
                {[
                  { name: 'Omnichannel Storefront', client: 'Nova Retail', status: 'In Progress', pct: 67, bar: 'bg-indigo-600' },
                  { name: 'Inventory Forecasting', client: 'Nova Retail', status: 'In Review', pct: 100, bar: 'bg-emerald-500' },
                  { name: 'Treasury Reporting Portal', client: 'FinEdge Labs', status: 'In Progress', pct: 50, bar: 'bg-sky-500' },
                  { name: 'Patient Booking Portal', client: 'Nordic Health', status: 'Pending', pct: 15, bar: 'bg-amber-500' },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                        <p className="text-xs text-slate-500">{item.client}</p>
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{item.status}</span>
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-1.5 rounded-full ${item.bar}`}
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-600">{item.pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Built for Modern Teams
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Everything needed to manage clients from kickoff to launch.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="card-surface p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 bg-[#F6F8FB] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>ClientPulse — Client Management System (MERN Stack)</p>
          <p>MongoDB · Express · React · Node.js</p>
        </div>
      </footer>
    </div>
  );
}
