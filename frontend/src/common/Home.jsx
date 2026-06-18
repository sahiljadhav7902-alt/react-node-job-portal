import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Companies from "./companies";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Briefcase,
  Building2,
  ChevronRight,
  Clock,
  Code,
  FileText,
  GraduationCap,
  HeartPulse,
  IndianRupee,
  Landmark,
  MapPin,
  Megaphone,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

const Home = () => {
  const API = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    axios
      .get(`${API}/api/public/home`)
      .then((res) => {
        setData(res.data);
        setSelectedCompany(res.data?.companies?.[0] || null);
      })
      .catch((err) => console.error("Home API error:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();

    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("q", searchTerm.trim());
    if (searchLocation.trim()) params.set("location", searchLocation.trim());
    if (experienceLevel) params.set("experience_level", experienceLevel);

    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ""}`);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-[3px] border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const trendingSearches = ["Remote", "MNC", "Fresher", "React", "Data Science", "Banking", "HR", "Sales"];
  const categories = [
    { icon: <Code className="w-5 h-5" />, name: "IT & Software", jobs: "1.2k+" },
    { icon: <BarChart3 className="w-5 h-5" />, name: "Data Science", jobs: "800+" },
    { icon: <Megaphone className="w-5 h-5" />, name: "Marketing", jobs: "650+" },
    { icon: <Palette className="w-5 h-5" />, name: "Design", jobs: "420+" },
    { icon: <Landmark className="w-5 h-5" />, name: "Finance", jobs: "900+" },
    { icon: <HeartPulse className="w-5 h-5" />, name: "Healthcare", jobs: "510+" },
    { icon: <GraduationCap className="w-5 h-5" />, name: "Education", jobs: "380+" },
    { icon: <Briefcase className="w-5 h-5" />, name: "Sales", jobs: "750+" },
  ];

  const features = [
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      title: "Verified employers",
      desc: "See approved companies first and keep the candidate flow focused on trusted listings.",
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: "Cleaner search",
      desc: "Use the search bar to jump directly into jobs by skill, company, role, or location.",
    },
    {
      icon: <BadgeCheck className="w-5 h-5" />,
      title: "Normal company info",
      desc: "Click a company card to preview a straightforward company summary before you browse jobs.",
    },
  ];

  const selectedCompanyInfo = selectedCompany || data?.companies?.[0] || null;
  const companyOpenings = selectedCompanyInfo
    ? (data?.jobs || []).filter((job) => job.company_name === selectedCompanyInfo.company_name).length
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50">
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-emerald-100/70 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-12 lg:pt-16 lg:pb-16">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-xs font-semibold text-emerald-700 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                Candidate-first hiring platform
              </span>
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight text-slate-950 leading-[1.02]">
                Find your next role with a cleaner candidate-first experience
              </h1>
              <p className="mt-4 max-w-2xl mx-auto lg:mx-0 text-base sm:text-lg text-slate-600">
                Search jobs, explore verified employers, and apply with confidence.
                {" "}
                {data?.stats?.total_jobs ?? "5,000"}+ opportunities are ready for you.
              </p>

              <form onSubmit={handleSearch} className="mt-8 max-w-4xl mx-auto lg:mx-0">
                <div className="grid gap-3 rounded-3xl border border-emerald-100 bg-white p-3 shadow-[0_18px_60px_rgba(16,185,129,0.12)] lg:grid-cols-[1.35fr_0.8fr_0.7fr_auto] lg:items-stretch">
                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left">
                    <Search className="w-5 h-5 text-emerald-500 shrink-0" />
                    <input
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                      placeholder="Enter skills, designations, or companies"
                    />
                  </label>

                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left">
                    <MapPin className="w-5 h-5 text-emerald-500 shrink-0" />
                    <input
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                      placeholder="Location"
                    />
                  </label>

                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left">
                    <Target className="w-5 h-5 text-emerald-500 shrink-0" />
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full appearance-none bg-transparent text-sm outline-none text-slate-700"
                    >
                      <option value="">Experience</option>
                      <option value="entry">Fresher</option>
                      <option value="mid">1-3 years</option>
                      <option value="senior">3-5 years</option>
                      <option value="lead">5+ years</option>
                    </select>
                  </label>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-emerald-700"
                  >
                    Search jobs
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>

              <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 mr-1">Trending</span>
                {trendingSearches.map((tag) => (
                  <Link
                    to={`/jobs?q=${encodeURIComponent(tag)}`}
                    key={tag}
                    className="rounded-full border border-emerald-100 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-emerald-300 hover:text-emerald-700"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">About</p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">Candidate-first hiring</h2>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  NewJourney keeps the focus on verified companies, clearer job cards, and faster discovery so candidates can move from search to apply quickly.
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-950 p-5 text-white shadow-sm sm:col-span-2 lg:col-span-1 xl:col-span-1">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Live stats</p>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-2xl font-black text-white">{data?.stats?.total_jobs ?? 0}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-wide text-slate-300">Jobs</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-2xl font-black text-white">{data?.stats?.total_companies ?? 0}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-wide text-slate-300">Companies</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-2xl font-black text-white">{data?.stats?.total_candidates ?? 0}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-wide text-slate-300">Candidates</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2 text-sm text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  Better signal, less clutter, more relevant matches.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-y border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center px-4">
              <p className="text-2xl sm:text-3xl font-black text-slate-900">{data?.stats?.total_jobs ?? 0}</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wide">Live Jobs</p>
            </div>
            <div className="text-center px-4">
              <p className="text-2xl sm:text-3xl font-black text-slate-900">{data?.stats?.total_companies ?? 0}</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wide">Companies</p>
            </div>
            <div className="text-center px-4">
              <p className="text-2xl sm:text-3xl font-black text-slate-900">{data?.stats?.total_candidates ?? 0}</p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wide">Candidates</p>
            </div>
          </div>
        </div>
      </section>

      <Companies
        companies={data?.companies || []}
        activeCompanyId={selectedCompanyInfo?.id}
        onCompanyClick={setSelectedCompany}
      />

      {selectedCompanyInfo && (
        <section className="py-6 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center">
                    {selectedCompanyInfo.logo ? (
                      <img
                        src={`${API}/uploads/recruiter/documents/${selectedCompanyInfo.logo}`}
                        alt={selectedCompanyInfo.company_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Building2 className="w-7 h-7 text-slate-300" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">Company info</p>
                    <h3 className="mt-1 text-2xl font-black text-slate-900">{selectedCompanyInfo.company_name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{selectedCompanyInfo.location || "Location not shared yet"}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/jobs?q=${encodeURIComponent(selectedCompanyInfo.company_name || "")}`}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    View company jobs
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedCompany(null)}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Focus</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">Verified hiring and candidate-friendly roles</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Search</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">Open jobs for this company in one click</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Action</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">Use the jobs page for a normal list view</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-12 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-600 mb-2">Explore</p>
              <h2 className="text-xl font-bold text-slate-900">Browse by category</h2>
            </div>
            <Link to="/jobs" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-0.5">
              See all jobs
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {categories.map((cat) => (
              <Link
                to="/jobs"
                key={cat.name}
                className="group flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-4 hover:border-emerald-300 hover:shadow-sm transition-all"
              >
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700 shrink-0 group-hover:bg-emerald-100 transition-colors">
                  {cat.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-emerald-700 transition-colors">{cat.name}</p>
                  <p className="text-xs text-slate-500">{cat.jobs} jobs</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-4">
            {features.map((item) => (
              <div key={item.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  {item.icon}
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-600 mb-2">Latest</p>
              <h2 className="text-xl font-bold text-slate-900">Latest jobs on NewJourney</h2>
            </div>
            <Link to="/jobs" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-0.5">
              View all
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {(data?.jobs || []).length > 0 ? (
            <div className="space-y-3">
              {(data?.jobs || []).map((job) => (
                <Link
                  to={`/jobs/${job.id}`}
                  key={job.id}
                  className="group flex flex-col sm:flex-row sm:items-center gap-4 bg-white border border-slate-200 rounded-2xl p-5 hover:border-emerald-300 hover:shadow-sm transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                    {job.logo ? (
                      <img
                        src={`${API}/uploads/recruiter/documents/${job.logo}`}
                        alt={job.company_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Building2 className="w-5 h-5 text-slate-300" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors truncate">{job.title}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">{job.company_name}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {job.job_type}
                      </span>
                      {(job.salary_min || job.salary_max) && (
                        <span className="inline-flex items-center gap-1">
                          <IndianRupee className="w-3 h-3" />
                          {job.salary_min && job.salary_max
                            ? `${job.salary_min} - ${job.salary_max}`
                            : job.salary_min || job.salary_max}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 px-5 py-2 text-sm font-semibold text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                    View
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-center py-16">
              <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No jobs posted yet</p>
              <p className="text-slate-400 text-sm mt-1">Check back soon for new opportunities</p>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-black text-slate-900 mb-8">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              {
                num: "1",
                icon: <FileText className="w-6 h-6" />,
                title: "Create profile",
                desc: "Register and add your skills, experience, and resume.",
              },
              {
                num: "2",
                icon: <Search className="w-6 h-6" />,
                title: "Find jobs",
                desc: "Search and filter verified jobs that match your profile.",
              },
              {
                num: "3",
                icon: <Briefcase className="w-6 h-6" />,
                title: "Get hired",
                desc: "Apply with one click and hear back from recruiters.",
              },
            ].map((step) => (
              <div key={step.num} className="flex flex-col items-center">
                <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mb-4 shadow-lg shadow-emerald-200">
                  {step.icon}
                </div>
                <h3 className="font-bold text-slate-900">{step.title}</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-xs">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center rounded-3xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50 p-8 shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">About NewJourney</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900 leading-tight">A cleaner job portal that helps candidates move faster</h2>
              <p className="mt-4 text-sm sm:text-base leading-7 text-slate-600 max-w-2xl">
                The home page now gives you more than a search box: it shows live job activity, quick company info, category shortcuts, and a clearer path into verified openings.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "Verified employers",
                "Direct job search",
                "Candidate-friendly design",
                "Fast apply flow",
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-emerald-100 bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    {item}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-emerald-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Ready to start your journey?</h2>
            <p className="text-emerald-50 text-sm mt-1">Create a free account and apply to jobs today.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/register" className="bg-white text-emerald-700 hover:bg-emerald-50 font-bold px-7 py-3 rounded-full text-sm transition-colors">
              Register Now
            </Link>
            <Link to="/jobs" className="bg-white/10 hover:bg-white/20 text-white font-bold px-7 py-3 rounded-full text-sm transition-colors border border-white/20">
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 bg-emerald-600 rounded flex items-center justify-center">
                  <Briefcase className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-white">newjourney</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                India&apos;s candidate-first job portal connecting verified employers, practical job search, and a cleaner apply experience.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Job Seekers</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/jobs" className="hover:text-white">Browse Jobs</Link></li>
                <li><Link to="/register" className="hover:text-white">Create Account</Link></li>
                <li><button type="button" onClick={() => setSelectedCompany(data?.companies?.[0] || null)} className="hover:text-white">Top Companies</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Employers</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/register" className="hover:text-white">Post a Job</Link></li>
                <li><Link to="/register" className="hover:text-white">Register Company</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">About</h4>
              <ul className="space-y-2 text-xs">
                <li><span className="hover:text-white cursor-pointer">Who we are</span></li>
                <li><span className="hover:text-white cursor-pointer">How it works</span></li>
                <li><span className="hover:text-white cursor-pointer">Safety & trust</span></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">Legal</h4>
              <ul className="space-y-2 text-xs">
                <li><span className="hover:text-white cursor-pointer">Privacy Policy</span></li>
                <li><span className="hover:text-white cursor-pointer">Terms of Use</span></li>
                <li><span className="hover:text-white cursor-pointer">Contact</span></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} NewJourney. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;