import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Briefcase, Building2, MapPin, Calendar, ChevronDown, Search } from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const STATUS_META = {
  applied:     { label: 'Applied',     bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    dot: 'bg-blue-500' },
  shortlisted: { label: 'Shortlisted', bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-400' },
  hired:       { label: 'Hired',       bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  rejected:    { label: 'Rejected',    bg: 'bg-rose-50',    text: 'text-rose-600',    border: 'border-rose-200',    dot: 'bg-rose-400' },
};

export default function CandidateApplications() {
  const token = localStorage.getItem('token');
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [withdrawing, setWithdrawing] = useState(null);

  const load = async () => {
    try {
      const res = await axios.get(`${API}/api/candidate/applications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApps(res.data || []);
    } catch {
      // keep empty
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleWithdraw = async (id) => {
    if (!confirm('Withdraw this application?')) return;
    setWithdrawing(id);
    try {
      await axios.delete(`${API}/api/candidate/applications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApps(prev => prev.filter(a => a.application_id !== id));
    } catch {
      alert('Could not withdraw application.');
    } finally {
      setWithdrawing(null);
    }
  };

  const filtered = apps.filter(a => {
    const matchStatus = filter === 'all' || a.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      a.title?.toLowerCase().includes(q) ||
      a.company_name?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const counts = apps.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1,2,3,4].map(i => <div key={i} className="h-20 rounded-2xl bg-slate-100" />)}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">My Applications</h1>
        <p className="text-sm text-slate-500">{apps.length} total application{apps.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Status pills */}
      <div className="flex flex-wrap gap-2">
        {['all', 'applied', 'shortlisted', 'hired', 'rejected'].map(s => {
          const meta = STATUS_META[s];
          const cnt = s === 'all' ? apps.length : (counts[s] || 0);
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition
                ${filter === s
                  ? 'border-slate-800 bg-slate-800 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
            >
              {meta && <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />}
              <span className="capitalize">{s === 'all' ? 'All' : meta.label}</span>
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold
                ${filter === s ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                {cnt}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by job or company…"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
          <Briefcase size={28} className="mx-auto text-slate-300 mb-2" />
          <p className="text-sm text-slate-500">
            {apps.length === 0 ? "You haven't applied to any jobs yet." : 'No applications match your filter.'}
          </p>
          {apps.length === 0 && (
            <Link to="/jobs" className="mt-3 inline-block rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              Browse Jobs
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(app => {
            const meta = STATUS_META[app.status] || STATUS_META.applied;
            return (
              <div key={app.application_id} className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3 min-w-0">
                  {app.logo ? (
                    <img src={`${API}/uploads/${app.logo}`} alt="" className="h-10 w-10 rounded-xl object-cover border border-slate-100 shrink-0" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 shrink-0">
                      <Building2 size={16} className="text-slate-400" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <Link to={`/jobs/${app.job_id}`} className="font-semibold text-slate-900 hover:text-blue-600 truncate block">
                      {app.title}
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      {app.company_name && (
                        <span className="flex items-center gap-1">
                          <Building2 size={11} /> {app.company_name}
                        </span>
                      )}
                      {app.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={11} /> {app.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar size={11} /> {new Date(app.applied_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${meta.bg} ${meta.text} ${meta.border}`}>
                    <span className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                    {meta.label}
                  </span>
                  {app.status === 'applied' && (
                    <button
                      onClick={() => handleWithdraw(app.application_id)}
                      disabled={withdrawing === app.application_id}
                      className="rounded-full border border-rose-200 px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      {withdrawing === app.application_id ? 'Withdrawing…' : 'Withdraw'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
