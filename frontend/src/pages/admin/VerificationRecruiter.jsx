import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle, XCircle, Clock, Eye, AlertCircle,
  Search, RefreshCw,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL;

const STATUS_META = {
  approved: {
    label: "Approved",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    icon: CheckCircle,
    icon_cls: "text-emerald-600",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    icon: XCircle,
    icon_cls: "text-rose-500",
  },
  pending: {
    label: "Pending",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    icon: Clock,
    icon_cls: "text-amber-500",
  },
};

const StatusBadge = ({ status }) => {
  const m = STATUS_META[status] || STATUS_META.pending;
  const Icon = m.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${m.badge}`}>
      <Icon size={11} /> {m.label}
    </span>
  );
};

/* ════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════ */
export default function VerificationRecruiter() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState("pending"); // "all" | "pending" | "approved" | "rejected"
  const [search, setSearch] = useState("");

  /* action feedback */
  const [toast, setToast] = useState({ type: "", text: "" });
  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: "", text: "" }), 4000);
  };

  /* doc preview modal */
  const [previewUrl, setPreviewUrl] = useState(null);

  /* reject-reason modal */
  const [rejectModal, setRejectModal] = useState(null); // { verificationId, email }
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  /* approve in-progress */
  const [approving, setApproving] = useState(null);

  /* ── auth guard ── */
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  /* ── fetch ── */
  const fetchRecruiters = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/admin/recruiters/pending`, { headers });
      setRecruiters(res.data || []);
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to load recruiters.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRecruiters(); }, []);

  /* ── approve ── */
  const handleApprove = async (verificationId) => {
    setApproving(verificationId);
    try {
      const res = await axios.patch(
        `${API}/api/admin/recruiter/${verificationId}/approve`,
        {},
        { headers }
      );
      setRecruiters((prev) =>
        prev.map((r) =>
          r.verification_id === verificationId
            ? { ...r, status: res.data?.status || "approved" }
            : r
        )
      );
      showToast("success", "Recruiter approved successfully.");
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to approve.");
    } finally {
      setApproving(null);
    }
  };

  /* ── reject (opens modal) ── */
  const openRejectModal = (r) => {
    setRejectModal({ verificationId: r.verification_id, email: r.email });
    setRejectionReason("");
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) return;
    setRejecting(true);
    try {
      const res = await axios.patch(
        `${API}/api/admin/recruiter/${rejectModal.verificationId}/reject`,
        { rejection_reason: rejectionReason },
        { headers }
      );
      setRecruiters((prev) =>
        prev.map((r) =>
          r.verification_id === rejectModal.verificationId
            ? { ...r, status: res.data?.status || "rejected", rejection_reason: rejectionReason }
            : r
        )
      );
      showToast("success", "Recruiter rejected.");
      setRejectModal(null);
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to reject.");
    } finally {
      setRejecting(false);
    }
  };

  /* ── filter + search ── */
  const filtered = recruiters.filter((r) => {
    const matchTab = filterTab === "all" || r.status === filterTab;
    const matchSearch =
      !search ||
      r.email?.toLowerCase().includes(search.toLowerCase()) ||
      r.company_name?.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const counts = {
    all: recruiters.length,
    pending: recruiters.filter((r) => r.status === "pending").length,
    approved: recruiters.filter((r) => r.status === "approved").length,
    rejected: recruiters.filter((r) => r.status === "rejected").length,
  };

  /* ════ RENDER ════ */
  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Recruiter Verification</h1>
          <p className="text-sm text-slate-500">Review and approve recruiter identity documents.</p>
        </div>
        <button
          onClick={fetchRecruiters}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ── Toast ── */}
      {toast.text && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-600"
          }`}
        >
          {toast.type === "success" ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {toast.text}
        </div>
      )}

      {/* ── Filter tabs + search ── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {["all", "pending", "approved", "rejected"].map((t) => (
            <button
              key={t}
              onClick={() => setFilterTab(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                filterTab === t
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {t}{" "}
              <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] ${
                filterTab === t ? "bg-white/20" : "bg-slate-100"
              }`}>
                {counts[t]}
              </span>
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by email or company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-4 text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* ── List ── */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-2xl bg-slate-100" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">
          <Clock size={28} className="mx-auto mb-2 text-slate-300" />
          <p className="text-sm text-slate-500">No recruiters found for this filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div
              key={r.verification_id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                {/* Left: info */}
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-base font-bold text-blue-700">
                    {(r.email?.[0] || "?").toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{r.email}</p>
                    <p className="text-sm text-slate-500">
                      {r.company_name || "No company yet"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Doc: {r.document_url || "—"}
                    </p>
                    {r.status === "rejected" && r.rejection_reason && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                        <AlertCircle size={11} />
                        {r.rejection_reason}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: status + actions */}
                <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
                  <StatusBadge status={r.status} />

                  {/* View doc button — always shown if doc exists */}
                  {r.document_url && (
                    <button
                      onClick={() =>
                        setPreviewUrl(
                          `${API}/uploads/recruiter/documents/${r.document_url}`
                        )
                      }
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      <Eye size={13} /> View doc
                    </button>
                  )}

                  {/* Approve / Reject — only for pending */}
                  {r.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleApprove(r.verification_id)}
                        disabled={approving === r.verification_id}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle size={13} />
                        {approving === r.verification_id ? "Approving…" : "Approve"}
                      </button>
                      <button
                        onClick={() => openRejectModal(r)}
                        className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                      >
                        <XCircle size={13} /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ════ DOC PREVIEW MODAL ════ */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">Recruiter document preview</h3>
              <button
                onClick={() => setPreviewUrl(null)}
                className="text-xl font-bold text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <div className="h-[70vh] bg-slate-50 p-4">
              {previewUrl.endsWith(".pdf") ? (
                <iframe
                  src={previewUrl}
                  title="Document preview"
                  className="h-full w-full rounded-lg border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Document preview"
                  className="h-full w-full rounded-lg object-contain"
                />
              )}
            </div>
            <div className="flex justify-end border-t border-slate-200 px-5 py-4">
              <button
                onClick={() => setPreviewUrl(null)}
                className="rounded-xl bg-slate-100 px-5 py-2 text-sm text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════ REJECT REASON MODAL ════ */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">Reject recruiter verification</h3>
              <p className="mt-0.5 text-sm text-slate-500">{rejectModal.email}</p>
            </div>
            <div className="px-5 py-5 space-y-3">
              <label className="text-sm font-medium text-slate-700">
                Rejection reason{" "}
                <span className="font-normal text-slate-400">(required — shown to recruiter)</span>
              </label>
              <textarea
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. The uploaded document is blurry. Please upload a clear, valid government-issued ID."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 resize-none"
              />
              {!rejectionReason.trim() && (
                <p className="text-xs text-rose-500">Please enter a reason before rejecting.</p>
              )}
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 px-5 py-4">
              <button
                onClick={() => setRejectModal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={rejecting || !rejectionReason.trim()}
                className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <XCircle size={14} />
                {rejecting ? "Rejecting…" : "Confirm reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}