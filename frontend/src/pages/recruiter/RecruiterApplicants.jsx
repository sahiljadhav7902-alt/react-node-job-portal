import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const RecruiterApplicants = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  // Resume modal states
  const [isDocOpen, setIsDocOpen] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  // Fetch applicants
  useEffect(() => {
    const fetchApplicants = async () => {
      try {
        setError("");
        const res = await axios.get(
          `${API}/api/recruiter/job/applicants`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setApplicants(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch applicants");
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, [API, token]);

  // Update application status
  const updateStatus = async (applicationId, status) => {
    try {
      await axios.patch(
        `${API}/api/recruiter/applications/${applicationId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setApplicants((prev) =>
        prev.map((a) =>
          a.application_id === applicationId
            ? { ...a, status }
            : a
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Status update failed");
    }
  };

  // Filter applicants
  const filteredApplicants = applicants.filter((a) =>
    filter === "all" ? true : a.status === filter
  );

  if (loading) return <p className="p-6 text-slate-300">Loading applicants...</p>;

  return (
    <div className="p-6 space-y-4 text-slate-900">
      <div>
        <h2 className="text-2xl font-semibold">Applicants</h2>
        <p className="text-sm text-slate-500">Review resumes and move candidates through your pipeline.</p>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Filter */}
      <select
        className="w-48 rounded-xl border border-slate-200 bg-white p-2 text-slate-900"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">All</option>
        <option value="applied">Applied</option>
        <option value="shortlisted">Shortlisted</option>
        <option value="rejected">Rejected</option>
        <option value="hired">Hired</option>
      </select>

      {/* Applicants List */}
      {filteredApplicants.length === 0 ? (
        <p className="text-slate-400">No applicants found</p>
      ) : (
        <ul className="space-y-4">
          {filteredApplicants.map((app) => (
            <li
              key={app.application_id}
              className="rounded-3xl border border-slate-200 bg-white p-4 space-y-2 shadow-sm"
            >
              <p>
                <b>Candidate:</b>{" "}
                {app.full_name || app.candidate_email}
              </p>
              <p>
                <b>Job:</b> {app.job_title}
              </p>
              <p>
                <b>Status:</b>{" "}
                <span className="capitalize text-blue-700">{app.status}</span>
              </p>

              <div className="flex gap-3 flex-wrap items-center">
                {/* Resume Button */}
                {app.resume_url && (
                  <button
                    onClick={() => {
                      setSelectedResume(app.resume_url);
                      setSelectedCandidate(
                        app.full_name || app.candidate_email
                      );
                      setIsDocOpen(true);
                    }}
                    className="rounded-full bg-blue-600 px-3 py-1 text-white hover:bg-blue-700"
                  >
                    View Resume
                  </button>
                )}

                {/* Status Dropdown */}
                <select
                  value={app.status}
                  onChange={(e) =>
                    updateStatus(app.application_id, e.target.value)
                  }
                    className="rounded-xl border border-slate-200 bg-white px-2 py-1 text-slate-900"
                >
                  <option value="applied">Applied</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="rejected">Rejected</option>
                  <option value="hired">Hired</option>
                </select>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Resume Modal */}
      {isDocOpen && selectedResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-black/20">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Resume – {selectedCandidate}
              </h3>
              <button
                onClick={() => {
                  setIsDocOpen(false);
                  setSelectedResume(null);
                }}
                className="text-xl text-slate-400 hover:text-rose-500"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="h-[70vh] bg-slate-50 p-4">
              <iframe
                src={`${API}/uploads/candidate/documents/${selectedResume}`}
                title="Candidate Resume"
                className="w-full h-full rounded-lg border border-slate-200 bg-white"
              />
            </div>

            {/* Footer */}
            <div className="flex justify-between border-t border-slate-200 p-4">
              <a
                href={`${API}/uploads/candidate/documents/${selectedResume}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
              >
                Download
              </a>

              <button
                onClick={() => {
                  setIsDocOpen(false);
                  setSelectedResume(null);
                }}
                className="rounded-full bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterApplicants;
