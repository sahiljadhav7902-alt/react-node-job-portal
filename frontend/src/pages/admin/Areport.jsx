import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { Users, Briefcase, Building2, TrendingUp, CheckCircle2, UserCheck } from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const PIE_COLORS = ['#3b82f6','#f59e0b','#10b981','#f43f5e','#8b5cf6','#06b6d4'];

const STATUS_COLOR = {
  applied:     '#3b82f6',
  shortlisted: '#f59e0b',
  hired:       '#10b981',
  rejected:    '#f43f5e',
};

export default function Areport() {
  const token = localStorage.getItem('token');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API}/api/admin/reports`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-48 rounded-lg bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {[1,2,3,4].map(i => <div key={i} className="h-28 rounded-2xl bg-slate-100" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1,2].map(i => <div key={i} className="h-64 rounded-2xl bg-slate-100" />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const s = data?.stats || {};
  const statCards = [
    { label: 'Total Candidates', value: s.totalCandidates ?? 0, icon: Users,        color: 'from-blue-500 to-cyan-400' },
    { label: 'Total Recruiters', value: s.totalRecruiters ?? 0, icon: UserCheck,    color: 'from-violet-500 to-purple-400' },
    { label: 'Active Jobs',      value: s.activeJobs ?? 0,      icon: Briefcase,    color: 'from-emerald-500 to-teal-400' },
    { label: 'Applications',     value: s.totalApplications ?? 0, icon: TrendingUp, color: 'from-amber-400 to-orange-400' },
    { label: 'Hired',            value: s.hiredCount ?? 0,       icon: CheckCircle2, color: 'from-green-500 to-emerald-400' },
    { label: 'Companies',        value: s.totalCompanies ?? 0,   icon: Building2,   color: 'from-pink-500 to-rose-400' },
  ];

  const appsByStatus = (data?.applicationsByStatus || []).map(r => ({
    name: r.status.charAt(0).toUpperCase() + r.status.slice(1),
    value: r.count,
    fill: STATUS_COLOR[r.status] || '#94a3b8',
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Platform Reports</h1>
        <p className="text-sm text-slate-500">Live analytics across users, jobs, and applications.</p>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map(card => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${card.color} text-white`}>
                <Icon size={16} />
              </div>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
              <p className="text-xs text-slate-500">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts row 1 */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Applications by status — donut */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Applications by Status</h2>
          {appsByStatus.length === 0 ? (
            <p className="text-xs text-slate-400">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={appsByStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {appsByStatus.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [v, 'Count']} />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Monthly job postings — line */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Jobs Posted (Last 6 Months)</h2>
          {(!data?.monthlyJobs || data.monthlyJobs.length === 0) ? (
            <p className="text-xs text-slate-400">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.monthlyJobs}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Jobs" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Top skills */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Top Skills (Candidate Profiles)</h2>
          {(!data?.topSkills || data.topSkills.length === 0) ? (
            <p className="text-xs text-slate-400">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.topSkills} layout="vertical" barSize={14}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} name="Candidates" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top categories */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Jobs by Category</h2>
          {(!data?.topCategories || data.topCategories.length === 0) ? (
            <p className="text-xs text-slate-400">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.topCategories} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} name="Jobs" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
