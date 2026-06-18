import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, Briefcase } from "lucide-react";

const RecruiterJobs = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ================= AUTH GUARD ================= */
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  /* ================= FETCH JOBS ================= */
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setError("");
        const res = await axios.get(
          `${API}/api/recruiter/jobs`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setJobs(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load jobs.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [API, token]);

  /* ================= DELETE JOB ================= */
  const deleteJob = async (id) => {
    if (!confirm("Are you sure you want to delete this job?")) return;

    await axios.delete(
      `${API}/api/recruiter/jobs/${id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    setJobs((prev) => prev.filter((job) => job.id !== id));
  };

  if (loading) return <p className="text-slate-300 p-6">Loading jobs...</p>;

  return (
    <div className="min-h-screen text-slate-900">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">My Jobs</h2>
          <p className="text-sm text-slate-500">Review, edit, or remove posted jobs.</p>
        </div>
        <button
          onClick={() => navigate("/recruiter/post-job")}
          className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={14} /> Post Job
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center text-slate-500 shadow-sm">
          <Briefcase className="mx-auto mb-3 text-slate-400" size={28} />
          No jobs posted yet 📭
        </div>
      ) : (
        jobs.map((job) => (
          <div
            key={job.id}
            className="mb-3 flex items-center justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <p className="font-semibold text-slate-900">{job.title}</p>
              <p className="text-sm text-slate-500">
                Status: {job.status}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() =>
                  navigate(`/recruiter/jobs/edit/${job.id}`)
                }
                className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
              >
                <Pencil size={14} />
                Edit
              </button>

              <button
                onClick={() => deleteJob(job.id)}
                className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1.5 text-sm text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default RecruiterJobs;
