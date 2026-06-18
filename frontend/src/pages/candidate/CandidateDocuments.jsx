import { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Upload, FileText, Trash2, ExternalLink,
  CheckCircle, Clock, XCircle, AlertCircle, RefreshCw,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL;

const VERIFY_META = {
  approved: {
    icon: CheckCircle,
    label: "Approved",
    card: "border-emerald-200 bg-emerald-50",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    icon_cls: "text-emerald-600",
  },
  pending: {
    icon: Clock,
    label: "Pending review",
    card: "border-amber-100 bg-amber-50",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    icon_cls: "text-amber-500",
  },
  rejected: {
    icon: XCircle,
    label: "Rejected",
    card: "border-rose-200 bg-rose-50",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    icon_cls: "text-rose-500",
  },
};

const DOC_TYPES = [
  { value: "resume",      label: "Resume / CV" },
  { value: "id_proof",   label: "ID Proof" },
  { value: "certificate", label: "Certificate" },
];

export default function CandidateDocuments() {
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  /* upload-new state */
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState("resume");
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  /* per-doc resubmit state */
  const [resubState, setResubState] = useState({}); // { [doc_id]: { file, submitting, error } }
  const resubRefs = useRef({});

  /* delete state */
  const [deleting, setDeleting] = useState(null);

  /* preview modal */
  const [preview, setPreview] = useState(null); // { url, type }

  /* ─── load docs ─── */
  const load = async () => {
    try {
      const res = await axios.get(`${API}/api/candidate/documents`, { headers });
      setDocs(res.data || []);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  /* ─── upload new doc ─── */
  const handleUpload = async () => {
    if (!file) { setUploadError("Please select a file first."); return; }
    setUploadError("");
    setUploading(true);
    const fd = new FormData();
    fd.append("document", file);
    fd.append("document_type", docType);
    try {
      await axios.post(`${API}/api/candidate/documents`, fd, {
        headers: { ...headers, "Content-Type": "multipart/form-data" },
      });
      setFile(null);
      await load();
    } catch (err) {
      setUploadError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  /* ─── delete ─── */
  const handleDelete = async (id) => {
    if (!confirm("Delete this document?")) return;
    setDeleting(id);
    try {
      await axios.delete(`${API}/api/candidate/documents/${id}`, { headers });
      setDocs((prev) => prev.filter((d) => d.document_id !== id));
    } catch {
      alert("Could not delete document.");
    } finally {
      setDeleting(null);
    }
  };

  /* ─── resubmit rejected doc ─── */
  const setResubFile = (id, f) =>
    setResubState((prev) => ({ ...prev, [id]: { ...prev[id], file: f, error: "" } }));

  const handleResubmit = async (doc) => {
    const state = resubState[doc.document_id] || {};
    if (!state.file) {
      setResubState((prev) => ({
        ...prev,
        [doc.document_id]: { ...prev[doc.document_id], error: "Please select a corrected file." },
      }));
      return;
    }
    setResubState((prev) => ({
      ...prev,
      [doc.document_id]: { ...prev[doc.document_id], submitting: true, error: "" },
    }));
    const fd = new FormData();
    fd.append("document", state.file);
    try {
      const res = await axios.patch(
        `${API}/api/candidate/documents/${doc.document_id}/resubmit`,
        fd,
        { headers: { ...headers, "Content-Type": "multipart/form-data" } }
      );
      const updated = res.data;
      setDocs((prev) =>
        prev.map((d) =>
          d.document_id === doc.document_id
            ? { ...d, verification_status: updated.status || "pending", rejection_reason: null }
            : d
        )
      );
      setResubState((prev) => ({ ...prev, [doc.document_id]: {} }));
    } catch (err) {
      setResubState((prev) => ({
        ...prev,
        [doc.document_id]: {
          ...prev[doc.document_id],
          submitting: false,
          error: err.response?.data?.message || "Resubmission failed.",
        },
      }));
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  /* ── summary banner ── */
  const rejectedCount = docs.filter((d) => d.verification_status === "rejected").length;

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-40 rounded-2xl bg-slate-100" />
        {[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-xl bg-slate-100" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Documents</h1>
        <p className="text-sm text-slate-500">
          Upload your documents for verification. Max 5 MB · PDF, JPG, PNG.
        </p>
      </div>

      {/* ── Rejection banner ── */}
      {rejectedCount > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle size={16} className="flex-shrink-0" />
          <span>
            <strong>{rejectedCount} document{rejectedCount > 1 ? "s were" : " was"} rejected.</strong>{" "}
            Review the rejection reason below and resubmit a corrected file.
          </span>
        </div>
      )}

      {/* ════ UPLOAD ZONE ════ */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-700">Upload new document</h2>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`mb-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition cursor-pointer
            ${dragOver ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-slate-50 hover:border-slate-300"}`}
          onClick={() => document.getElementById("new-doc-input").click()}
        >
          <Upload size={24} className={`mb-2 ${dragOver ? "text-blue-500" : "text-slate-400"}`} />
          <p className="text-sm font-medium text-slate-600">
            {file ? file.name : "Drag & drop or click to select"}
          </p>
          <p className="mt-1 text-xs text-slate-400">PDF, JPG, PNG up to 5 MB</p>
          <input
            id="new-doc-input"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            onChange={(e) => { setFile(e.target.files[0]); setUploadError(""); }}
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            {DOC_TYPES.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
          <button
            onClick={handleUpload}
            disabled={uploading || !file}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={14} />
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </div>

        {uploadError && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
            <AlertCircle size={14} /> {uploadError}
          </div>
        )}
      </div>

      {/* ════ DOCUMENT LIST ════ */}
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Your documents ({docs.length})
        </h2>

        {docs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
            <FileText size={28} className="mx-auto mb-2 text-slate-300" />
            <p className="text-sm text-slate-500">No documents uploaded yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {docs.map((doc) => {
              const meta = VERIFY_META[doc.verification_status] || VERIFY_META.pending;
              const Icon = meta.icon;
              const typeLabel =
                DOC_TYPES.find((t) => t.value === doc.document_type)?.label ||
                doc.document_type;
              const previewUrl = `${API}/uploads/candidate/documents/${doc.document_url}`;
              const rsState = resubState[doc.document_id] || {};

              return (
                <div
                  key={doc.document_id}
                  className={`rounded-2xl border p-4 shadow-sm ${meta.card}`}
                >
                  {/* ── Top row ── */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                        <FileText size={18} className="text-slate-500" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{typeLabel}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(doc.uploaded_at).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short", year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-shrink-0 items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badge}`}>
                        <Icon size={11} /> {meta.label}
                      </span>
                      <button
                        onClick={() => setPreview({ url: previewUrl, type: doc.document_type })}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"
                        title="Preview"
                      >
                        <ExternalLink size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(doc.document_id)}
                        disabled={deleting === doc.document_id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-white text-rose-400 transition hover:bg-rose-50 disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* ── REJECTION SECTION ── */}
                  {doc.verification_status === "rejected" && (
                    <div className="mt-4 space-y-3">
                      {/* Reason box */}
                      <div className="rounded-xl border border-rose-200 bg-white px-4 py-3">
                        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                          <AlertCircle size={12} /> Rejection reason
                        </p>
                        <p className="text-sm text-rose-800">
                          {doc.rejection_reason ||
                            "Document was rejected. Please upload a clear, valid version."}
                        </p>
                      </div>

                      {/* Resubmit area */}
                      <div className="rounded-xl border border-dashed border-rose-300 bg-white p-4 space-y-3">
                        <p className="text-sm font-semibold text-slate-700">
                          Upload corrected document
                        </p>
                        <div
                          onClick={() => {
                            if (!resubRefs.current[doc.document_id])
                              resubRefs.current[doc.document_id] = document.getElementById(
                                `resub-${doc.document_id}`
                              );
                            resubRefs.current[doc.document_id]?.click();
                          }}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 hover:bg-slate-100"
                        >
                          <Upload size={15} className="text-slate-400" />
                          <span className="text-sm text-slate-600">
                            {rsState.file ? rsState.file.name : "Click to select corrected file"}
                          </span>
                          <input
                            id={`resub-${doc.document_id}`}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            onChange={(e) => setResubFile(doc.document_id, e.target.files[0])}
                          />
                        </div>
                        <p className="text-xs text-slate-400">PDF, JPG, PNG · Max 5 MB</p>

                        {rsState.error && (
                          <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
                            <AlertCircle size={12} /> {rsState.error}
                          </div>
                        )}

                        <div className="flex justify-end">
                          <button
                            onClick={() => handleResubmit(doc)}
                            disabled={rsState.submitting || !rsState.file}
                            className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <RefreshCw size={13} />
                            {rsState.submitting ? "Resubmitting…" : "Resubmit"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── APPROVED: verified date ── */}
                  {doc.verification_status === "approved" && doc.verified_at && (
                    <p className="mt-3 text-xs text-emerald-700">
                      Verified on{" "}
                      {new Date(doc.verified_at).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ════ PREVIEW MODAL ════ */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900 capitalize">
                {preview.type?.replace("_", " ")} preview
              </h3>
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
    </div>
  );
}