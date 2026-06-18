import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AdminJob = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingJobId, setUpdatingJobId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  /* ================= AUTH ================= */
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  /* ================= FETCH JOBS ================= */
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setError("");
        const res = await axios.get(`${API}/api/admin/jobs/pending`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setJobs(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load pending jobs. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [API, token]);

  /* ================= ACTIONS ================= */
  const approveJob = async (jobId) => {
    try {
      setUpdatingJobId(jobId);
      setError("");

      await axios.patch(
        `${API}/api/admin/job/${jobId}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setJobs((prev) => prev.filter((j) => j.job_id !== jobId));
      setSelectedJob((prev) => (prev?.job_id === jobId ? null : prev));
    } catch (err) {
      console.error(err);
      setError("Unable to approve this job. Please try again.");
    } finally {
      setUpdatingJobId(null);
    }
  };

  const rejectJob = async (jobId) => {
    try {
      setUpdatingJobId(jobId);
      setError("");

      await axios.patch(
        `${API}/api/admin/job/${jobId}/reject`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setJobs((prev) => prev.filter((j) => j.job_id !== jobId));
      setSelectedJob((prev) => (prev?.job_id === jobId ? null : prev));
    } catch (err) {
      console.error(err);
      setError("Unable to reject this job. Please try again.");
    } finally {
      setUpdatingJobId(null);
    }
  };

  const closeModal = () => {
    setSelectedJob(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading jobs...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-700">Job Verification</h2>
          <p className="mt-1 text-sm text-gray-500">
            Review pending jobs before they go live.
          </p>
        </div>
        <span className="text-sm text-gray-500">Pending: {jobs.length}</span>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="mt-16 rounded-lg border border-dashed border-gray-300 bg-white py-14 text-center text-gray-500">
          No pending jobs
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.job_id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {job.title}
                    </h3>
                    <span className="rounded-full border border-yellow-200 bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700">
                      Pending
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    {job.company_name} • {job.location}
                  </p>

                  <div className="mt-4 grid gap-3 text-sm text-gray-600 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-lg bg-gray-50 px-3 py-2">
                      <p className="text-xs uppercase tracking-wide text-gray-400">
                        Job Type
                      </p>
                      <p className="mt-1 font-medium text-gray-800">{job.job_type}</p>
                    </div>
                    <div className="rounded-lg bg-gray-50 px-3 py-2">
                      <p className="text-xs uppercase tracking-wide text-gray-400">
                        Salary
                      </p>
                      <p className="mt-1 font-medium text-gray-800">
                        ₹{job.salary_min} - ₹{job.salary_max}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-50 px-3 py-2">
                      <p className="text-xs uppercase tracking-wide text-gray-400">
                        Category
                      </p>
                      <p className="mt-1 font-medium text-gray-800">
                        {job.category_name || "-"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-50 px-3 py-2">
                      <p className="text-xs uppercase tracking-wide text-gray-400">
                        Deadline
                      </p>
                      <p className="mt-1 font-medium text-gray-800">
                        {job.application_deadline || "-"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                  <button
                    onClick={() => setSelectedJob(job)}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-blue-300 hover:text-blue-600"
                  >
                    View Details
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={() => approveJob(job.job_id)}
                  disabled={updatingJobId === job.job_id}
                  className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {updatingJobId === job.job_id ? "Updating..." : "Approve"}
                </button>
                <button
                  onClick={() => rejectJob(job.job_id)}
                  disabled={updatingJobId === job.job_id}
                  className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {updatingJobId === job.job_id ? "Updating..." : "Reject"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  Job Details
                </p>
                <h3 className="text-xl font-bold text-gray-900">{selectedJob.title}</h3>
              </div>
              <button
                onClick={closeModal}
                className="rounded-full border border-gray-300 px-3 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <div className="grid gap-6 px-5 py-5 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-5">
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <p className="text-sm font-semibold text-gray-700">Description</p>
                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {selectedJob.description}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-400">Category</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {selectedJob.category_name || "-"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-400">Application Deadline</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {selectedJob.application_deadline || "-"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-400">Recruiter</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {selectedJob.recruiter_email || "-"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-400">Company Website</p>
                    <p className="mt-1 text-sm font-medium text-gray-800 break-all">
                      {selectedJob.website || "-"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                <h4 className="text-sm font-semibold text-gray-800">Summary</h4>
                <p><span className="text-gray-500">Job ID:</span> {selectedJob.job_id}</p>
                <p><span className="text-gray-500">Company:</span> {selectedJob.company_name || "-"}</p>
                <p><span className="text-gray-500">Location:</span> {selectedJob.location || "-"}</p>
                <p><span className="text-gray-500">Job Type:</span> {selectedJob.job_type || "-"}</p>
                <p><span className="text-gray-500">Salary:</span> ₹{selectedJob.salary_min} - ₹{selectedJob.salary_max}</p>
                <p><span className="text-gray-500">Company ID:</span> {selectedJob.company_id || "-"}</p>
                <p><span className="text-gray-500">Company Location:</span> {selectedJob.company_location || "-"}</p>
                <p><span className="text-gray-500">Created At:</span> {selectedJob.created_at || "-"}</p>
                <p><span className="text-gray-500">Expires At:</span> {selectedJob.expires_at || "-"}</p>
                <p><span className="text-gray-500">Approved By:</span> {selectedJob.approved_by_email || "-"}</p>
                <p><span className="text-gray-500">Approved At:</span> {selectedJob.approved_at || "-"}</p>

                {selectedJob.logo && (
                  <div className="rounded-lg border border-gray-200 bg-white p-3">
                    <p className="text-xs uppercase tracking-wide text-gray-400">Logo</p>
                    <p className="mt-1 break-all text-xs text-gray-600">{selectedJob.logo}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJob;
