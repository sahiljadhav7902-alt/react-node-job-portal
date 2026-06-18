import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle, XCircle, Clock, Eye, AlertCircle,
  Search, RefreshCw, FileText, User,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL;

const STATUS_META = {
  approved: {
    label: "Approved",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    row: "border-emerald-100 bg-emerald-50/40",
    icon: CheckCircle,
    icon_cls: "text-emerald-600",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    row: "border-rose-100 bg-rose-50/40",
    icon: XCircle,
    icon_cls: "text-rose-500",
  },
  pending: {
    label: "Pending",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    row: "border-amber-100 bg-amber-50/40",
    icon: Clock,
    icon_cls: "text-amber-500",
  },
};

const DOC_TYPE_LABELS = {
  resume: "Resume / CV",
  id_proof: "ID Proof",
  certificate: "Certificate",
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
export default function VerificationCandidate() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  /* filter / search */
  const [filterTab, setFilterTab] = useState("pending"); // "all" | "pending" | "approved" | "rejected"
  const [search, setSearch] = useState("");

  /* toast */
  const [toast, setToast] = useState({ type: "", text: "" });
  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: "", text: "" }), 4000);
  };

  /* in-progress approvals */
  const [approving, setApproving] = useState(null);

  /* reject modal */
  const [rejectModal, setRejectModal] = useState(null); // { documentId, candidateName, docType }
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  /* doc preview */
  const [preview, setPreview] = useState(null); // { url, docType }

  /* auth guard */
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  /* ── fetch ── */
  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/admin/candidates/pending`, { headers });
      setCandidates(res.data?.data || res.data || []);
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to load candidates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCandidates(); }, []);

  /* ── update doc status in local state ── */
  const updateDocStatus = (documentId, newStatus, rejectionReason = null) => {
    setCandidates((prev) =>
      prev.map((user) => ({
        ...user,
        documents: user.documents.map((doc) =>
          doc.document_id === documentId
            ? { ...doc, status: newStatus, rejection_reason: rejectionReason ?? doc.rejection_reason }
            : doc
        ),
      }))
    );
  };

  /* ── approve ── */
  const handleApprove = async (documentId) => {
    setApproving(documentId);
    try {
      const res = await axios.patch(
        `${API}/api/admin/candidate/document/${documentId}/approve`,
        {},
        { headers }
      );
      updateDocStatus(documentId, res.data?.status || "approved");
      showToast("success", "Document approved.");
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to approve.");
    } finally {
      setApproving(null);
    }
  };

  /* ── reject (open modal) ── */
  const openRejectModal = (doc, candidateName) => {
    setRejectModal({
      documentId: doc.document_id,
      candidateName,
      docType: DOC_TYPE_LABELS[doc.document_type] || doc.document_type,
    });
    setRejectionReason("");
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) return;
    setRejecting(true);
    try {
      const res = await axios.patch(
        `${API}/api/admin/candidate/document/${rejectModal.documentId}/reject`,
        { rejection_reason: rejectionReason },
        { headers }
      );
      updateDocStatus(
        rejectModal.documentId,
        res.data?.status || "rejected",
        rejectionReason
      );
      showToast("success", "Document rejected.");
      setRejectModal(null);
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to reject.");
    } finally {
      setRejecting(false);
    }
  };

  /* ── counts for tab badges ── */
  const allDocs = candidates.flatMap((c) => c.documents || []);
  const docCounts = {
    all: allDocs.length,
    pending: allDocs.filter((d) => d.status === "pending").length,
    approved: allDocs.filter((d) => d.status === "approved").length,
    rejected: allDocs.filter((d) => d.status === "rejected").length,
  };

  /* ── filter candidates ── */
  const filteredCandidates = candidates
    .map((c) => ({
      ...c,
      documents: (c.documents || []).filter((doc) => {
        const matchTab = filterTab === "all" || doc.status === filterTab;
        const matchSearch =
          !search ||
          c.full_name?.toLowerCase().includes(search.toLowerCase()) ||
          c.email?.toLowerCase().includes(search.toLowerCase()) ||
          doc.document_type?.toLowerCase().includes(search.toLowerCase());
        return matchTab && matchSearch;
      }),
    }))
    .filter((c) => c.documents.length > 0);

  /* ════ RENDER ════ */
  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Candidate Verification</h1>
          <p className="text-sm text-slate-500">Review and approve candidate-uploaded documents.</p>
        </div>
        <button
          onClick={fetchCandidates}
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
                {docCounts[t]}
              </span>
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search candidate or document type…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-4 text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* ── List ── */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((i) => <div key={i} className="h-36 rounded-2xl bg-slate-100" />)}
        </div>
      ) : filteredCandidates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">
          <FileText size={28} className="mx-auto mb-2 text-slate-300" />
          <p className="text-sm text-slate-500">No documents match this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCandidates.map((user) => (
            <div
              key={user.user_id}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              {/* Candidate header */}
              <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
                  {(user.full_name?.[0] || user.email?.[0] || "?").toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 truncate">
                    {user.full_name || "—"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {user.email}
                    {user.phone ? ` · ${user.phone}` : ""}
                  </p>
                </div>
                <span className="text-xs text-slate-400 flex-shrink-0">
                  {user.documents.length} doc{user.documents.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Documents */}
              <div className="divide-y divide-slate-100">
                {user.documents.map((doc) => {
                  const meta = STATUS_META[doc.status] || STATUS_META.pending;
                  const Icon = meta.icon;
                  const typeLabel = DOC_TYPE_LABELS[doc.document_type] || doc.document_type;
                  const docUrl = `${API}/uploads/candidate/documents/${doc.document_url}`;

                  return (
                    <div key={doc.document_id} className="px-5 py-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        {/* Doc info */}
                        <div className="flex items-start gap-3">
                          <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${meta.row} border`}>
                            <FileText size={15} className={meta.icon_cls} />
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">{typeLabel}</p>
                            <p className="text-xs text-slate-400">{doc.document_url}</p>
                            {doc.status === "rejected" && doc.rejection_reason && (
                              <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                                <AlertCircle size={11} /> {doc.rejection_reason}
                              </p>
                            )}
                            {doc.status === "approved" && doc.verified_at && (
                              <p className="mt-1 text-xs text-emerald-600">
                                Verified {new Date(doc.verified_at).toLocaleDateString("en-IN", {
                                  day: "numeric", month: "short", year: "numeric",
                                })}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
                          <StatusBadge status={doc.status} />

                          <button
                            onClick={() => setPreview({ url: docUrl, docType: typeLabel })}
                            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            <Eye size={13} /> View
                          </button>

                          {doc.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleApprove(doc.document_id)}
                                disabled={approving === doc.document_id}
                                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle size={13} />
                                {approving === doc.document_id ? "Approving…" : "Approve"}
                              </button>
                              <button
                                onClick={() => openRejectModal(doc, user.full_name)}
                                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                              >
                                <XCircle size={13} /> Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ════ DOC PREVIEW MODAL ════ */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">{preview.docType} preview</h3>
              <button
                onClick={() => setPreview(null)}
                className="text-xl font-bold text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <div className="h-[70vh] bg-slate-50 p-4">
              {preview.url.endsWith(".pdf") ? (
                <iframe
                  src={preview.url}
                  title="Document preview"
                  className="h-full w-full rounded-lg border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={preview.url}
                  alt="Document preview"
                  className="h-full w-full rounded-lg object-contain"
                />
              )}
            </div>
            <div className="flex justify-end border-t border-slate-200 px-5 py-4">
              <button
                onClick={() => setPreview(null)}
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
              <h3 className="font-semibold text-slate-900">Reject document</h3>
              <p className="mt-0.5 text-sm text-slate-500">
                {rejectModal.candidateName} · {rejectModal.docType}
              </p>
            </div>
            <div className="px-5 py-5 space-y-3">
              <label className="text-sm font-medium text-slate-700">
                Rejection reason{" "}
                <span className="font-normal text-slate-400">(required — shown to candidate)</span>
              </label>
              <textarea
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. The document is blurry and the ID number is not legible. Please upload a clear scan."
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