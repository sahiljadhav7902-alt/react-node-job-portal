import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Users,
  BadgeCheck,
  RefreshCcw,
  Building2,
  PlusCircle,
  ClipboardList,
  ArrowRight,
} from "lucide-react";

const RecruiterDashboard = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role"); // recruiter

  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
 

  useEffect(() => {
    if (!token) {
      navigate("/login");
    } else if (role !== "recruiter") {
      navigate("/unauthorized");
    }
  }, [token, role, navigate]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setError("");
        const res = await axios.get(`${API}/api/recruiter/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard stats.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [API, token]);

  const cards = [
    { label: "Total Jobs", value: stats.totalJobs ?? 0, icon: Briefcase, accent: "from-blue-500 to-cyan-400" },
    { label: "Active Jobs", value: stats.activeJobs ?? 0, icon: BadgeCheck, accent: "from-emerald-500 to-teal-400" },
    { label: "Applicants", value: stats.totalApplicants ?? 0, icon: Users, accent: "from-violet-500 to-fuchsia-400" },
  ];

  const quickActions = [
    { label: "Post a Job", to: "/recruiter/post-job", icon: PlusCircle, color: "from-blue-600 to-cyan-500" },
    { label: "Manage Jobs", to: "/recruiter/jobs", icon: Briefcase, color: "from-violet-600 to-fuchsia-500" },
    { label: "View Applicants", to: "/recruiter/applicants", icon: ClipboardList, color: "from-emerald-600 to-teal-500" },
    { label: "Company Profile", to: "/recruiter/company", icon: Building2, color: "from-orange-500 to-rose-500" },
  ];

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">
        Loading recruiter dashboard...
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="mb-2 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
              Recruiter overview
            </p>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-500">
              Track your jobs and applicants at a glance, then jump straight into the next action.
            </p>
          </div>

          <button className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
            <RefreshCcw size={14} /> Refresh
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                onClick={() => navigate(action.to)}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-slate-300 hover:bg-white"
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br ${action.color} text-white shadow-sm`}>
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{action.label}</p>
                  <p className="text-xs text-slate-500">Open this workspace</p>
                </div>
                <ArrowRight size={16} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-linear-to-br from-blue-600 to-cyan-500 p-5 text-white shadow-sm md:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Next step</p>
          <h2 className="mt-2 text-xl font-bold">Post a new job and start collecting applicants</h2>
          <p className="mt-2 max-w-2xl text-sm text-white/85">
            Use the quick actions above to move faster. The dashboard is set up to keep your main workflow one click away.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/recruiter/post-job")}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              Create Job
            </button>
            <button
              type="button"
              onClick={() => navigate("/recruiter/applicants")}
              className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
            >
              Review Applicants
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Status</p>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
              <span className="text-slate-600">Jobs live</span>
              <span className="font-semibold text-slate-900">{stats.activeJobs ?? 0}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
              <span className="text-slate-600">Pending applicants</span>
              <span className="font-semibold text-slate-900">{stats.totalApplicants ?? 0}</span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-slate-500">{card.label}</p>
                <div className={`h-10 w-10 rounded-2xl bg-linear-to-br ${card.accent} flex items-center justify-center text-white`}>
                  <Icon size={18} />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900">{card.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecruiterDashboard;
