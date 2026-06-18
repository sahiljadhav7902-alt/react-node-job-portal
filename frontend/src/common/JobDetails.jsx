import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft, MapPin, Briefcase, Clock, IndianRupee, Building2,
  Tag, Bookmark, BookmarkCheck, Send, Globe, Calendar,
  Users, Layers, CheckCircle2, AlertCircle, Share2, ExternalLink
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const fmt = (n) => n ? new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n) : null;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null;

const EXP_LABELS = { entry: 'Entry Level', mid: 'Mid Level', senior: 'Senior', lead: 'Lead / Manager' };
const REMOTE_COLORS = {
  remote: 'bg-green-50 text-green-700 border-green-200',
  hybrid: 'bg-amber-50 text-amber-700 border-amber-200',
  onsite: 'bg-gray-50 text-gray-600 border-gray-200',
};

const buildCompanyLogoUrl = (logo) => {
  if (!logo) return null;
  const raw = String(logo).trim();
  if (!raw) return null;

  if (/^https?:\/\//i.test(raw)) return raw;

  const clean = raw.replace(/\\/g, '/').replace(/^\/+/, '');
  if (clean.startsWith('uploads/')) return `${API}/${clean}`;
  if (clean.startsWith('recruiter/') || clean.startsWith('candidate/') || clean.startsWith('company/')) {
    return `${API}/uploads/${clean}`;
  }
  if (clean.includes('/')) return `${API}/${clean}`;

  return `${API}/uploads/recruiter/documents/${clean}`;
};

export default function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applyStatus, setApplyStatus] = useState(null); // 'success' | 'error' | 'login' | 'duplicate'
  const [applyErrorMessage, setApplyErrorMessage] = useState('');
  const [related, setRelated] = useState([]);
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nj_saved') || '[]').includes(Number(jobId)); }
    catch { return false; }
  });
  const [shareToast, setShareToast] = useState(false);

  useEffect(() => {
    setLoading(true);
    axios.get(`${API}/api/public/jobs/${jobId}`)
      .then(r => {
        setJob(r.data);
        // fetch related jobs using same category
        if (r.data.category_id) {
          axios.get(`${API}/api/public/jobs`, {
            params: { category_id: r.data.category_id, per_page: 4, page: 1 }
          }).then(rr => setRelated((rr.data.jobs || []).filter(j => j.id !== r.data.id).slice(0, 3)))
            .catch(() => {});
        }
      })
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [jobId]);

  const toggleSave = () => {
    try {
      const arr = JSON.parse(localStorage.getItem('nj_saved') || '[]');
      const id = Number(jobId);
      const next = arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id];
      localStorage.setItem('nj_saved', JSON.stringify(next));
      setSaved(!saved);
    } catch {}
  };

  const handleApply = async () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (!token || role !== 'candidate') {
      setApplyStatus('login');
      setApplyErrorMessage('Please log in as a candidate to apply.');
      return;
    }
    setApplying(true);
    setApplyErrorMessage('');
    try {
      await axios.post(`${API}/api/candidate/apply`, { job_id: jobId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplyStatus('success');
    } catch (err) {
      const msg = err.response?.data?.message || '';
      if (msg.toLowerCase().includes('already')) {
        setApplyStatus('duplicate');
      } else {
        setApplyStatus('error');
        setApplyErrorMessage(
          msg || 'Something went wrong. Please try again.'
        );
      }
    } finally {
      setApplying(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2200);
    });
  };

  if (loading) return (
    <div className="min-h-screen bg-[#f4f8f7] flex items-center justify-center">
      <div className="w-8 h-8 border-[3px] border-emerald-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!job) return (
    <div className="min-h-screen bg-[#f4f8f7] flex flex-col items-center justify-center gap-4">
      <AlertCircle className="w-12 h-12 text-gray-300" />
      <p className="text-gray-500 font-medium">Job not found or no longer active.</p>
      <Link to="/jobs" className="text-sm text-emerald-700 hover:underline flex items-center gap-1">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to job listings
      </Link>
    </div>
  );

  const logoUrl = buildCompanyLogoUrl(job.logo);
  const deadline = fmtDate(job.application_deadline);
  const isExpired = job.application_deadline && new Date(job.application_deadline) < new Date();

  return (
    <div className="min-h-screen bg-[#f4f8f7] font-['DM_Sans',sans-serif] text-slate-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        .skill-tag { transition: background .15s; }
        .skill-tag:hover { background: #d1fae5; color: #059669; }
        .apply-btn { transition: all .2s; }
        .apply-btn:not(:disabled):hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(16,185,129,.25); }
        .toast { animation: slideUp .25s ease; }
        @keyframes slideUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Back nav */}
      <div className="max-w-5xl mx-auto px-4 pt-5 pb-2">
        <button onClick={() => navigate(-1)}
          className="text-sm text-gray-500 hover:text-emerald-700 flex items-center gap-1.5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to jobs
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-4 pb-10 flex gap-6 items-start">

        {/* ─── MAIN ─── */}
        <article className="flex-1 min-w-0 space-y-5">

          {/* Header card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <div className="flex gap-4 items-start">
              <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                {logoUrl
                  ? <img src={logoUrl} alt={job.company_name} className="w-full h-full object-cover" />
                  : <Building2 className="w-8 h-8 text-gray-300" />}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold text-slate-900 leading-tight">{job.title}</h1>
                <p className="text-slate-500 text-sm mt-0.5 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {job.company_name}
                  {job.website && (
                    <a href={job.website} target="_blank" rel="noopener noreferrer"
                      className="ml-1 text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-0.5">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={handleShare} title="Copy link"
                  className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors relative">
                  <Share2 className="w-4 h-4 text-slate-500" />
                  {shareToast && (
                    <span className="toast absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap">
                      Link copied!
                    </span>
                  )}
                </button>
                <button onClick={toggleSave} title={saved ? 'Unsave' : 'Save job'}
                  className={`p-2 border rounded-lg transition-colors ${saved ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                  {saved
                    ? <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                    : <Bookmark className="w-4 h-4 text-slate-500" />}
                </button>
              </div>
            </div>

            {/* meta grid */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {job.location && (
                <MetaItem icon={<MapPin />} label="Location" value={job.location} />
              )}
              {job.job_type && (
                <MetaItem icon={<Briefcase />} label="Type" value={job.job_type} />
              )}
              {job.salary_min && (
                <MetaItem icon={<IndianRupee />} label="Salary"
                  value={`₹${fmt(job.salary_min)} – ₹${fmt(job.salary_max)}/mo`} />
              )}
              {job.experience_level && (
                <MetaItem icon={<Users />} label="Experience"
                  value={EXP_LABELS[job.experience_level] || job.experience_level} />
              )}
              {job.remote_type && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Work Mode</span>
                  <span className={`text-xs font-semibold border rounded-full px-2.5 py-0.5 inline-block capitalize w-fit ${REMOTE_COLORS[job.remote_type] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                    {job.remote_type}
                  </span>
                </div>
              )}
              {deadline && (
                <MetaItem icon={<Calendar />} label="Apply By"
                  value={<span className={isExpired ? 'text-red-600' : ''}>{deadline}{isExpired && ' (Closed)'}</span>} />
              )}
            </div>
          </div>

          {/* Description */}
          <section className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-800 mb-3">Job Description</h2>
            <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {job.description || <span className="text-slate-400 italic">No description provided.</span>}
            </div>
          </section>

          {/* Skills */}
          {job.skills && job.skills.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-600" /> Required Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map(s => (
                  <Link key={s.id} to={`/jobs?skill_ids=${s.id}`}
                    className="skill-tag text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
                    {s.name}
                    {s.is_required === 0 && (
                      <span className="text-[10px] text-emerald-400">(optional)</span>
                    )}
                    {s.proficiency && (
                      <span className="text-[10px] bg-emerald-100 px-1.5 py-0.5 rounded capitalize">{s.proficiency}</span>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Apply status feedback */}
          {applyStatus === 'success' && (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl p-4 text-green-700 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              Application submitted successfully! You can track it in your dashboard.
            </div>
          )}
          {applyStatus === 'error' && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {applyErrorMessage || 'Something went wrong. Please try again.'}
            </div>
          )}
          {applyStatus === 'duplicate' && (
            <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-700 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              You've already applied for this job.
            </div>
          )}
          {applyStatus === 'login' && (
            <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 text-blue-700 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 text-blue-500" />
              Please <Link to="/login" className="underline font-semibold">log in</Link> as a candidate to apply.
            </div>
          )}

          {/* Related jobs */}
          {related.length > 0 && (
            <section>
              <h2 className="text-base font-bold text-gray-800 mb-3">Similar Jobs</h2>
              <div className="space-y-2">
                {related.map(r => (
                  <Link key={r.id} to={`/jobs/${r.id}`}
                    className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-4 hover:border-blue-200 hover:shadow-sm transition-all group">
                    <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                      {r.logo
                        ? <img src={buildCompanyLogoUrl(r.logo)} alt="" className="w-full h-full object-cover" />
                        : <Building2 className="w-4 h-4 text-gray-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors truncate">{r.title}</p>
                      <p className="text-xs text-gray-500 truncate">{r.company_name} · {r.location}</p>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{r.salary_min ? `₹${fmt(r.salary_min)}` : ''}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* ─── STICKY APPLY SIDEBAR ─── */}
        <aside className="w-64 shrink-0 hidden lg:block sticky top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-500 mb-3">
              Posted {fmtDate(job.created_at)}
            </p>

            {isExpired ? (
              <div className="w-full py-3 bg-gray-100 text-gray-400 text-sm font-semibold rounded-xl text-center">
                Applications Closed
              </div>
            ) : applyStatus === 'success' ? (
              <div className="w-full py-3 bg-green-50 text-green-700 text-sm font-semibold rounded-xl text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Applied!
              </div>
            ) : (
              <button onClick={handleApply} disabled={applying}
                className="apply-btn w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait">
                {applying
                  ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <><Send className="w-4 h-4" /> Apply Now</>}
              </button>
            )}

            <button onClick={toggleSave}
              className={`mt-2 w-full py-2.5 border text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors ${saved ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {saved ? <><BookmarkCheck className="w-4 h-4" /> Saved</> : <><Bookmark className="w-4 h-4" /> Save Job</>}
            </button>

            {deadline && (
              <p className={`text-xs mt-3 text-center ${isExpired ? 'text-red-500' : 'text-gray-400'}`}>
                Deadline: {deadline}
              </p>
            )}
          </div>

          {/* Quick info */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Quick Info</h3>
            {job.job_type && <QuickRow label="Job Type" value={job.job_type} />}
            {job.experience_level && <QuickRow label="Level" value={EXP_LABELS[job.experience_level]} />}
            {job.remote_type && <QuickRow label="Mode" value={<span className="capitalize">{job.remote_type}</span>} />}
            {job.salary_min && <QuickRow label="Salary" value={`₹${fmt(job.salary_min)}–${fmt(job.salary_max)}`} />}
            {job.category_id && <QuickRow label="Category ID" value={job.category_id} />}
          </div>
        </aside>
      </div>

      {/* Mobile sticky apply */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 flex gap-3">
        {!isExpired && applyStatus !== 'success' && (
          <button onClick={handleApply} disabled={applying}
            className="apply-btn flex-1 py-3 bg-blue-600 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-70">
            {applying ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Send className="w-4 h-4" /> Apply Now</>}
          </button>
        )}
        <button onClick={toggleSave}
          className={`py-3 px-4 border rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors ${saved ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600'}`}>
          {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

function MetaItem({ icon, label, value }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">{label}</span>
      <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
        {React.cloneElement(icon, { className: 'w-3.5 h-3.5 text-gray-400 shrink-0' })}
        {value}
      </span>
    </div>
  );
}

function QuickRow({ label, value }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-400 text-xs">{label}</span>
      <span className="text-gray-700 font-medium text-xs text-right">{value}</span>
    </div>
  );
}