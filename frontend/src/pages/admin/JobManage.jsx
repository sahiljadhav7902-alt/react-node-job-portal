import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Search, Filter } from "lucide-react";

const JobManage = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingJobId, setUpdatingJobId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  useEffect(() => {
    const fetchAllJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${API}/api/admin/jobs`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setJobs(Array.isArray(res.data) ? res.data : []);
      } catch {
        setError("API placeholder: connect GET /api/admin/jobs to load all jobs.");
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllJobs();
  }, [API, token]);

  const jobStatus = async (jobId, currentStatus) => {
    try {
      setUpdatingJobId(jobId);
      setError("");
      setSuccess("");

      const res = await axios.patch(
        `${API}/api/admin/job/${jobId}/status`,
        { status: currentStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local state from response when available, otherwise apply new status
      const newStatus = res?.data?.status || currentStatus;
      setJobs((prev) =>
        prev.map((job) => (job.job_id === jobId ? { ...job, status: newStatus } : job))
      );

      setSuccess(`Job status updated to "${newStatus}".`);
      // auto-clear success after 4s
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message ||
        "Failed to update job status. Ensure backend endpoint is available.";
      setError(msg);
      // auto-clear error after 6s
      setTimeout(() => setError(""), 6000);
    } finally {
      setUpdatingJobId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading all jobs...</p>
      </div>
    );
  }

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-700">Job Management</h2>
          <p className="text-sm text-gray-500">View and manage job postings across the platform.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">{filteredJobs.length} Jobs</span>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-red-800 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-md border border-green-300 bg-green-50 p-3 text-green-800 text-sm">
          {success}
        </div>
      )}

      <div className="mb-4 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by title or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="text-center text-gray-500 mt-16">No jobs found</div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-md bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="px-6 py-3 text-left">Title</th>
                <th className="px-6 py-3 text-left">Company</th>
                <th className="px-6 py-3 text-left">Location</th>
                <th className="px-6 py-3 text-left">Type</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Created</th>
                <th className="px-6 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job) => (
                <tr key={job.job_id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-800">{job.title || "-"}</td>
                  <td className="px-6 py-4 text-gray-700">{job.company_name || "-"}</td>
                  <td className="px-6 py-4 text-gray-700">{job.location || "-"}</td>
                  <td className="px-6 py-4 text-gray-700">{job.job_type || "-"}</td>
                  <td className="px-6 py-4 text-gray-700">{job.status || "-"}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {job.created_at ? new Date(job.created_at).toLocaleDateString() : "-"}
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={job.status}
                      onChange={(e) => jobStatus(job.job_id, e.target.value)}
                      disabled={updatingJobId === job.job_id}
                      className="px-3 py-2 rounded-lg text-xs font-medium bg-blue-600 text-white shadow hover:bg-blue-700 disabled:bg-gray-400 transition cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default JobManage;
