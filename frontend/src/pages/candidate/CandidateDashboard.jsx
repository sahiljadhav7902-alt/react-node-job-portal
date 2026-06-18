import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  Briefcase, FileCheck, Star, TrendingUp, CheckCircle2,
  XCircle, Clock, ChevronRight, Upload, Search
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const statusColor = {
  applied:     'bg-blue-50 text-blue-700 border-blue-200',
  shortlisted: 'bg-amber-50 text-amber-700 border-amber-200',
  hired:       'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected:    'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CandidateDashboard() {
  const token = localStorage.getItem('token');
  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const headers = { Authorization: `Bearer ${token}` };

      const [statsResult, appsResult] = await Promise.allSettled([
        axios.get(`${API}/api/candidate/dashboard`, { headers }),
        axios.get(`${API}/api/candidate/applications`, { headers }),
      ]);

      if (statsResult.status === 'fulfilled') {
        setStats(statsResult.value.data || {});
      }

      if (appsResult.status === 'fulfilled') {
        const rows = Array.isArray(appsResult.value.data)
          ? appsResult.value.data
          : appsResult.value.data?.applications || [];
        setRecentApps(rows.slice(0, 5));
      }

      setLoading(false);
    };

    load();
  }, [token]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1,2,3].map(i => (
          <div key={i} className="h-24 rounded-2xl bg-slate-100" />
        ))}
      </div>
    );
  }

  const s = stats || {};

  const statCards = [
    {
      label: 'Applications',
      value: s.total_applications ?? 0,
      icon: Briefcase,
      gradient: 'from-blue-500 to-cyan-400',
      link: '/candidate/applications',
    },
    {
      label: 'Shortlisted',
      value: s.shortlisted ?? 0,
      icon: Star,
      gradient: 'from-amber-400 to-orange-400',
      link: '/candidate/applications',
    },
    {
      label: 'Hired',
      value: s.hired ?? 0,
      icon: CheckCircle2,
      gradient: 'from-emerald-500 to-teal-400',
      link: '/candidate/applications',
    },
    {
      label: 'Documents',
      value: s.total_documents ?? 0,
      icon: FileCheck,
      gradient: 'from-violet-500 to-purple-400',
      link: '/candidate/documents',
    },
    {
      label: 'Skills',
      value: s.total_skills ?? 0,
      icon: TrendingUp,
      gradient: 'from-pink-500 to-rose-400',
      link: '/candidate/profile',
    },
  ];

  const quickActions = [
    { label: 'Browse Jobs', to: '/jobs', icon: Search, color: 'bg-blue-600' },
    { label: 'My Applications', to: '/candidate/applications', icon: Briefcase, color: 'bg-violet-600' },
    { label: 'Upload Document', to: '/candidate/documents', icon: Upload, color: 'bg-emerald-600' },
    { label: 'Edit Profile', to: '/candidate/profile', icon: TrendingUp, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-linear-to-br from-slate-900 to-slate-700 p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Candidate Portal</p>
        <h1 className="mt-1 text-2xl font-bold">Your Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">Track your job search progress at a glance.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map(card => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.link}
              className="group flex flex-col gap-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md hover:-translate-y-0.5"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br ${card.gradient} text-white shadow-sm`}>
                <Icon size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{card.value}</p>
                <p className="text-xs text-slate-500">{card.label}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-500 uppercase tracking-wide">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickActions.map(action => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                to={action.to}
                className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 transition hover:border-slate-200 hover:shadow-sm"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${action.color} text-white`}>
                  <Icon size={16} />
                </div>
                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">{action.label}</span>
                <ChevronRight size={14} className="ml-auto text-slate-300 group-hover:text-slate-500" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent applications */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Recent Applications</h2>
          <Link to="/candidate/applications" className="text-xs text-blue-600 hover:underline">View all →</Link>
        </div>
        {recentApps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
            <Briefcase size={28} className="mx-auto text-slate-300 mb-2" />
            <p className="text-sm text-slate-500">No applications yet.</p>
            <Link to="/jobs" className="mt-3 inline-block rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recentApps.map(app => (
              <div key={app.application_id} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">{app.title || 'Untitled job'}</p>
                  <p className="text-xs text-slate-500">
                    {app.company_name || 'Company unavailable'}{app.location ? ` • ${app.location}` : ''}
                  </p>
                </div>
                <div className="ml-4 flex items-center gap-2 shrink-0">
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${statusColor[String(app.status || 'applied').toLowerCase()] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                    {app.status || 'applied'}
                  </span>
                  <span className="text-xs text-slate-400">
                    {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
