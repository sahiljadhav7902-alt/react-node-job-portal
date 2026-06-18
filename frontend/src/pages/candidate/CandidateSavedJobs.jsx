import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Bookmark, Building2, MapPin, Briefcase, Wifi, Trash2 } from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const REMOTE_BADGE = {
  remote:  'bg-violet-50 text-violet-700 border-violet-200',
  hybrid:  'bg-amber-50  text-amber-700  border-amber-200',
  onsite:  'bg-slate-50  text-slate-600  border-slate-200',
};

export default function CandidateSavedJobs() {
  const token = localStorage.getItem('token');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);

  const headers = { Authorization: `Bearer ${token}` };

  const load = async () => {
    try {
      const res = await axios.get(`${API}/api/candidate/saved-jobs`, { headers });
      setJobs(res.data || []);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRemove = async (jobId) => {
    setRemoving(jobId);
    try {
      await axios.delete(`${API}/api/candidate/saved-jobs/${jobId}`, { headers });
      setJobs(prev => prev.filter(j => j.job_id !== jobId));
    } catch {
      alert('Could not remove saved job.');
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1,2,3].map(i => <div key={i} className="h-24 rounded-2xl bg-slate-100" />)}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Saved Jobs</h1>
        <p className="text-sm text-slate-500">{jobs.length} saved job{jobs.length !== 1 ? 's' : ''}</p>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-12 text-center">
          <Bookmark size={30} className="mx-auto text-slate-300 mb-3" />
          <p className="text-sm font-medium text-slate-500">No saved jobs yet.</p>
          <p className="text-xs text-slate-400 mt-1">Bookmark jobs while browsing and they'll appear here.</p>
          <Link
            to="/jobs"
            className="mt-4 inline-block rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <div key={job.job_id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md">
              <div className="flex items-start gap-3 min-w-0">
                {job.logo ? (
                  <img src={`${API}/uploads/${job.logo}`} alt="" className="h-11 w-11 rounded-xl border border-slate-100 object-cover shrink-0" />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 shrink-0">
                    <Building2 size={18} className="text-slate-400" />
                  </div>
                )}
                <div className="min-w-0">
                  <Link to={`/jobs/${job.job_id}`} className="font-semibold text-slate-900 hover:text-blue-600 block truncate">
                    {job.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    {job.company_name && (
                      <span className="flex items-center gap-1"><Building2 size={11} />{job.company_name}</span>
                    )}
                    {job.location && (
                      <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>
                    )}
                    {job.job_type && (
                      <span className="flex items-center gap-1"><Briefcase size={11} />{job.job_type}</span>
                    )}
                    {job.remote_type && (
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${REMOTE_BADGE[job.remote_type] || REMOTE_BADGE.onsite}`}>
                        {job.remote_type}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/jobs/${job.job_id}`}
                  className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  View
                </Link>
                <button
                  onClick={() => handleRemove(job.job_id)}
                  disabled={removing === job.job_id}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-100 text-rose-400 hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
