import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Briefcase, SlidersHorizontal, X, ChevronLeft,
  ChevronRight, Bookmark, BookmarkCheck, Clock, IndianRupee,
  Layers, Tag, Building2, Zap, RotateCcw, Filter
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

/* ─── tiny helpers ─── */
const fmt = (n) => n ? new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n) : null;
const timeAgo = (d) => {
  const diff = Date.now() - new Date(d);
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
};

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const EXP_LEVELS = ['entry', 'mid', 'senior', 'lead'];
const EXP_LABELS = { entry: 'Entry Level', mid: 'Mid Level', senior: 'Senior', lead: 'Lead / Manager' };
const REMOTE_TYPES = ['onsite', 'hybrid', 'remote'];

const buildCompanyLogoUrl = (logo) => {
  if (!logo) return null;
  const API = import.meta.env.VITE_API_URL;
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

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();

  /* filters */
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('category_id') || '');
  const [skillIds, setSkillIds] = useState(
    searchParams.get('skill_ids') ? searchParams.get('skill_ids').split(',') : []
  );
  const [jobType, setJobType] = useState(searchParams.get('job_type') || '');
  const [expLevel, setExpLevel] = useState(searchParams.get('experience_level') || '');
  const [remoteType, setRemoteType] = useState(searchParams.get('remote_type') || '');
  const [salaryMin, setSalaryMin] = useState(searchParams.get('salary_min') || '');
  const [salaryMax, setSalaryMax] = useState(searchParams.get('salary_max') || '');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  /* data */
  const [jobs, setJobs] = useState([]);
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [savedJobs, setSavedJobs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nj_saved') || '[]'); } catch { return []; }
  });
  const [skillSearch, setSkillSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSugg, setShowSugg] = useState(false);
  const [trending, setTrending] = useState([]);
  const qRef = useRef();
  const PER_PAGE = 10;

  /* load meta */
  useEffect(() => {
    axios.get(`${API}/api/public/skills`).then(r => setSkills(r.data)).catch(() => {});
    axios.get(`${API}/api/public/categories`).then(r => setCategories(r.data)).catch(() => {});
    // trending keywords from search_logs — endpoint: GET /api/public/trending-keywords
    axios.get(`${API}/api/public/trending-keywords`).then(r => setTrending(r.data || [])).catch(() => {});
  }, []);

  /* suggestions on q change */
  useEffect(() => {
    if (!q || q.length < 2) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      // endpoint: GET /api/public/suggest?q=...
      axios.get(`${API}/api/public/suggest`, { params: { q } })
        .then(r => setSuggestions(r.data || []))
        .catch(() => setSuggestions([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [q]);

  /* persist saved */
  useEffect(() => {
    localStorage.setItem('nj_saved', JSON.stringify(savedJobs));
  }, [savedJobs]);

  const buildParams = useCallback((p = 1) => {
    const params = { page: p, per_page: PER_PAGE };
    if (q) params.q = q;
    if (location) params.location = location;
    if (categoryId) params.category_id = categoryId;
    if (skillIds.length) params.skill_ids = skillIds.join(',');
    if (jobType) params.job_type = jobType;
    if (expLevel) params.experience_level = expLevel;
    if (remoteType) params.remote_type = remoteType;
    if (salaryMin) params.salary_min = salaryMin;
    if (salaryMax) params.salary_max = salaryMax;
    return params;
  }, [q, location, categoryId, skillIds, jobType, expLevel, remoteType, salaryMin, salaryMax]);

  const fetchJobs = useCallback(async (p = 1, doLog = false) => {
    setLoading(true);
    const params = buildParams(p);
    try {
      const res = await axios.get(`${API}/api/public/jobs`, { params });
      setJobs(res.data.jobs || []);
      setTotal(res.data.pagination?.total || 0);
      setPage(res.data.pagination?.page || p);
      setSearchParams(params);

      if (doLog) {
        axios.post(`${API}/api/public/search-logs`, {
          keyword: q || null,
          location: location || null,
          category_id: categoryId || null,
          skill_ids: skillIds.length ? skillIds : null,
        }).catch(() => {});
      }
    } catch {
      setJobs([]); setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [buildParams, q, location, categoryId, skillIds]);

  useEffect(() => { fetchJobs(1, false); }, []); // initial load

  const onSearch = (e) => { e?.preventDefault(); setShowSugg(false); fetchJobs(1, true); };
  const onReset = () => {
    setQ(''); setLocation(''); setCategoryId(''); setSkillIds([]);
    setJobType(''); setExpLevel(''); setRemoteType(''); setSalaryMin(''); setSalaryMax('');
    setTimeout(() => fetchJobs(1, false), 0);
  };

  const toggleSkill = (id) => {
    const sid = String(id);
    setSkillIds(prev => prev.includes(sid) ? prev.filter(x => x !== sid) : [...prev, sid]);
  };
  const toggleSave = (id) => {
    setSavedJobs(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const activeFilterCount = [categoryId, jobType, expLevel, remoteType, salaryMin, salaryMax, ...skillIds].filter(Boolean).length;
  const pages = Math.ceil(total / PER_PAGE);
  const filteredSkills = skills.filter(s => s.name.toLowerCase().includes(skillSearch.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#f4f8f7] font-['DM_Sans',sans-serif] text-slate-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap');
        .job-card { transition: box-shadow .18s, transform .18s; }
        .job-card:hover { box-shadow: 0 8px 32px rgba(16,185,129,.12); transform: translateY(-2px); }
        .skill-pill { cursor:pointer; transition: background .15s, color .15s; }
        .skill-pill:hover { background:#059669; color:#fff; }
        .skill-pill.active { background:#059669; color:#fff; }
        .filter-tag { animation: fadeIn .15s ease; }
        @keyframes fadeIn { from{opacity:0;transform:scale(.95)} to{opacity:1;transform:scale(1)} }
        .sugg-item:hover { background:#ecfdf5; }
        .page-btn:not(:disabled):hover { background:#059669; color:#fff; }
        .save-btn:hover .bookmark-icon { color:#059669; }
      `}</style>

      {/* ═══ SEARCH BAR HERO ═══ */}
      <div className="bg-white border-b border-emerald-100 shadow-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <form onSubmit={onSearch} className="flex gap-2 items-center">
            {/* main q */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                ref={qRef}
                value={q}
                onChange={e => { setQ(e.target.value); setShowSugg(true); }}
                onFocus={() => setShowSugg(true)}
                onBlur={() => setTimeout(() => setShowSugg(false), 180)}
                className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="Job title, skills, company…"
              />
              {/* autocomplete dropdown */}
              {showSugg && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-1 max-h-52 overflow-y-auto">
                  {suggestions.map((s, i) => (
                    <button key={i} type="button"
                      className="sugg-item w-full text-left px-4 py-2 text-sm text-slate-700 flex items-center gap-2"
                      onMouseDown={() => { setQ(s.text || s); setShowSugg(false); }}>
                      <Zap className="w-3 h-3 text-emerald-500" /> {s.text || s}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* location */}
            <div className="relative hidden sm:block w-44">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={location} onChange={e => setLocation(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="Location" />
            </div>
            <button type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors">
              Search
            </button>
            <button type="button" onClick={() => setShowFilters(p => !p)}
              className={`relative px-3 py-2.5 border rounded-lg text-sm flex items-center gap-1.5 transition-colors ${showFilters || activeFilterCount > 0 ? 'border-emerald-500 text-emerald-700 bg-emerald-50' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-1 bg-emerald-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </form>

          {/* trending keywords */}
          {trending.length > 0 && (
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <span className="text-xs text-gray-400 flex items-center gap-1"><TrendingIcon /> Trending:</span>
              {trending.slice(0, 6).map((t, i) => (
                <button key={i} onClick={() => { setQ(t.keyword); setTimeout(() => fetchJobs(1, true), 0); }}
                  className="text-xs px-2.5 py-0.5 bg-gray-100 hover:bg-blue-100 hover:text-blue-700 rounded-full text-gray-600 transition-colors">
                  {t.keyword}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ─── EXPANDED FILTERS PANEL ─── */}
        {showFilters && (
          <div className="border-t border-emerald-100 bg-[#f4f8f7]">
            <div className="max-w-6xl mx-auto px-4 py-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">

              {/* Category */}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Category</label>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-emerald-400">
                  <option value="">All categories</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              {/* Job Type */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Job Type</label>
                <select value={jobType} onChange={e => setJobType(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-400">
                  <option value="">Any type</option>
                  {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Experience */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Experience</label>
                <select value={expLevel} onChange={e => setExpLevel(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-400">
                  <option value="">Any level</option>
                  {EXP_LEVELS.map(l => <option key={l} value={l}>{EXP_LABELS[l]}</option>)}
                </select>
              </div>

              {/* Remote */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Work Mode</label>
                <select value={remoteType} onChange={e => setRemoteType(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-400">
                  <option value="">Any mode</option>
                  {REMOTE_TYPES.map(r => <option key={r} value={r} className="capitalize">{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                </select>
              </div>

              {/* Salary Range */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Salary (₹/mo)</label>
                <div className="flex gap-1">
                  <input value={salaryMin} onChange={e => setSalaryMin(e.target.value)} type="number" min="0"
                    placeholder="Min" className="w-full text-sm border border-gray-200 rounded-lg px-2 py-2 bg-white focus:outline-none focus:border-blue-400" />
                  <input value={salaryMax} onChange={e => setSalaryMax(e.target.value)} type="number" min="0"
                    placeholder="Max" className="w-full text-sm border border-gray-200 rounded-lg px-2 py-2 bg-white focus:outline-none focus:border-blue-400" />
                </div>
              </div>

              {/* Location (mobile) */}
              <div className="sm:hidden col-span-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Location</label>
                <input value={location} onChange={e => setLocation(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-400"
                  placeholder="City or area" />
              </div>
            </div>

            {/* Skills multi-select */}
            <div className="max-w-6xl mx-auto px-4 pb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Skills
                </span>
                <input value={skillSearch} onChange={e => setSkillSearch(e.target.value)}
                  placeholder="Filter skills…"
                  className="text-xs border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:border-blue-400 w-36" />
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {filteredSkills.map(s => (
                  <button key={s.id} type="button" onClick={() => toggleSkill(s.id)}
                    className={`skill-pill text-xs px-2.5 py-1 rounded-full border font-medium ${skillIds.includes(String(s.id)) ? 'active border-blue-600' : 'border-gray-200 bg-white text-gray-600'}`}>
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            {/* apply / reset */}
            <div className="max-w-6xl mx-auto px-4 pb-4 flex gap-2">
              <button onClick={() => fetchJobs(1, true)}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
                Apply Filters
              </button>
              <button onClick={onReset}
                className="px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-100 flex items-center gap-1.5 transition-colors">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ═══ MAIN CONTENT ═══ */}
      <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">

        {/* ─── RESULTS ─── */}
        <main className="flex-1 min-w-0">
          {/* Active filter tags */}
          {activeFilterCount > 0 && (
            <div className="mb-4 flex flex-wrap gap-2 items-center">
              <span className="text-xs text-gray-500">Active filters:</span>
              {categoryId && <FilterTag label={categories.find(c => String(c.id) === String(categoryId))?.name || 'Category'} onRemove={() => setCategoryId('')} />}
              {jobType && <FilterTag label={jobType} onRemove={() => setJobType('')} />}
              {expLevel && <FilterTag label={EXP_LABELS[expLevel]} onRemove={() => setExpLevel('')} />}
              {remoteType && <FilterTag label={remoteType} onRemove={() => setRemoteType('')} />}
              {salaryMin && <FilterTag label={`Min ₹${fmt(salaryMin)}`} onRemove={() => setSalaryMin('')} />}
              {salaryMax && <FilterTag label={`Max ₹${fmt(salaryMax)}`} onRemove={() => setSalaryMax('')} />}
              {skillIds.map(id => (
                <FilterTag key={id} label={skills.find(s => String(s.id) === id)?.name || id} onRemove={() => toggleSkill(id)} />
              ))}
            </div>
          )}

          {/* Count row */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">
              {loading ? 'Searching…' : <><span className="font-semibold text-gray-800">{total}</span> jobs found</>}
            </p>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-2/3" />
                      <div className="h-3 bg-gray-100 rounded w-1/3" />
                      <div className="flex gap-2 mt-2">
                        <div className="h-6 bg-gray-100 rounded-full w-16" />
                        <div className="h-6 bg-gray-100 rounded-full w-20" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
              <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No jobs found</p>
              <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or search terms</p>
              <button onClick={onReset} className="mt-4 text-sm text-blue-600 hover:underline">Clear all filters</button>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map(job => <JobCard key={job.id} job={job} saved={savedJobs.includes(job.id)} onSave={() => toggleSave(job.id)} skills={skills} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-1">
              <button disabled={page <= 1} onClick={() => fetchJobs(page - 1)}
                className="page-btn p-2 border border-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {[...Array(Math.min(5, pages))].map((_, i) => {
                const pg = page <= 3 ? i + 1 : page + i - 2;
                if (pg < 1 || pg > pages) return null;
                return (
                  <button key={pg} onClick={() => fetchJobs(pg)}
                    className={`page-btn w-9 h-9 text-sm font-medium border rounded-lg transition-colors ${pg === page ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-700'}`}>
                    {pg}
                  </button>
                );
              })}
              <button disabled={page >= pages} onClick={() => fetchJobs(page + 1)}
                className="page-btn p-2 border border-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>

        {/* ─── RIGHT SIDEBAR: Skill popularity cloud ─── */}
        <aside className="w-60 shrink-0 hidden lg:block space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Popular Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {skills.slice(0, 14).map(s => (
                <button key={s.id} onClick={() => { toggleSkill(s.id); setTimeout(() => fetchJobs(1, true), 0); }}
                  className={`skill-pill text-xs px-2 py-0.5 rounded-full border font-medium ${skillIds.includes(String(s.id)) ? 'active border-blue-600' : 'border-gray-200 bg-gray-50 text-gray-600'}`}>
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> Categories
            </h3>
            <div className="space-y-1">
              {categories.slice(0, 8).map(c => (
                <button key={c.id} onClick={() => { setCategoryId(String(c.id) === categoryId ? '' : String(c.id)); setTimeout(() => fetchJobs(1, true), 0); }}
                  className={`w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${String(c.id) === categoryId ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {savedJobs.length > 0 && (
            <div className="bg-blue-50 rounded-xl border border-blue-100 p-4">
              <h3 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <BookmarkCheck className="w-3.5 h-3.5" /> Saved Jobs
              </h3>
              <p className="text-2xl font-extrabold text-blue-700">{savedJobs.length}</p>
              <Link to="/candidate/saved-jobs" className="text-xs text-blue-600 hover:underline">View saved →</Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ─── Job Card ─── */
function JobCard({ job, saved, onSave, skills }) {
  const navigate = useNavigate();
  const jobId = job?.id ?? job?.job_id;

  const salary = job.salary_min
    ? `₹${fmt(job.salary_min)} – ₹${fmt(job.salary_max)}/mo`
    : 'Salary not disclosed';

  const logoUrl = buildCompanyLogoUrl(job.logo);

  const goToDetails = () => {
    if (!jobId) return;
    navigate(`/jobs/${jobId}`);
  };

  return (
    <div
      className="job-card bg-white rounded-xl border border-gray-100 p-5 flex gap-4 relative cursor-pointer"
      role="link"
      tabIndex={0}
      onClick={goToDetails}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToDetails();
        }
      }}
    >
      {/* logo */}
      <div className="w-12 h-12 shrink-0 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
        {logoUrl
          ? <img src={logoUrl} alt={job.company_name} className="w-full h-full object-cover" />
          : <Building2 className="w-6 h-6 text-gray-300" />}
      </div>

      {/* body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link to={jobId ? `/jobs/${jobId}` : '/jobs'} className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors leading-tight">
              {job.title}
            </Link>
            <div className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
              <Building2 className="w-3 h-3" /> {job.company_name}
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSave();
            }}
            className="save-btn p-1.5 rounded-lg hover:bg-blue-50 transition-colors shrink-0"
            title={saved ? 'Unsave' : 'Save job'}
          >
            {saved
              ? <BookmarkCheck className="bookmark-icon w-4 h-4 text-blue-600" />
              : <Bookmark className="bookmark-icon w-4 h-4 text-gray-400" />}
          </button>
        </div>

        {/* meta pills */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {job.location && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-full">
              <MapPin className="w-3 h-3" /> {job.location}
            </span>
          )}
          {job.job_type && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-full">
              <Briefcase className="w-3 h-3" /> {job.job_type}
            </span>
          )}
          {job.remote_type && (
            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${
              job.remote_type === 'remote' ? 'bg-green-50 text-green-700 border-green-100' :
              job.remote_type === 'hybrid' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' :
              'bg-gray-50 text-gray-600 border-gray-100'}`}>
              {job.remote_type.charAt(0).toUpperCase() + job.remote_type.slice(1)}
            </span>
          )}
          {job.experience_level && (
            <span className="inline-flex items-center gap-1 text-xs text-purple-600 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-full">
              {EXP_LABELS[job.experience_level] || job.experience_level}
            </span>
          )}
        </div>

        {/* skills */}
        {job.skills && job.skills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {job.skills.slice(0, 5).map(s => (
              <span key={s.id} className="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium">{s.name}</span>
            ))}
            {job.skills.length > 5 && <span className="text-[11px] text-gray-400">+{job.skills.length - 5} more</span>}
          </div>
        )}
      </div>

      {/* right: salary + date */}
      <div className="shrink-0 text-right hidden sm:flex flex-col items-end justify-between">
        <span className="text-sm font-semibold text-gray-800 flex items-center gap-0.5">
          <IndianRupee className="w-3.5 h-3.5" />
          {job.salary_min ? `${fmt(job.salary_min)}–${fmt(job.salary_max)}` : 'N/A'}
        </span>
        <span className="text-xs text-gray-400 flex items-center gap-1">
          <Clock className="w-3 h-3" /> {timeAgo(job.created_at)}
        </span>
      </div>
    </div>
  );
}

function FilterTag({ label, onRemove }) {
  return (
    <span className="filter-tag inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-1 rounded-full font-medium">
      {label}
      <button onClick={onRemove} className="hover:text-red-500 transition-colors"><X className="w-3 h-3" /></button>
    </span>
  );
}

function TrendingIcon() {
  return (
    <svg className="w-3 h-3 text-orange-400" viewBox="0 0 16 16" fill="currentColor">
      <path d="M13.5 2L9 6.5 6.5 4 2 8.5l1 1L6.5 6l2.5 2.5L14.5 3l-1-1z"/>
    </svg>
  );
}