import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  User, Phone, Mail, FileText, Upload, CheckCircle,
  Clock, XCircle, AlertCircle, ExternalLink, RefreshCw,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL;

/* ─── status badge config ─── */
const STATUS_META = {
  complete: {
    icon: CheckCircle,
    label: "Complete",
    card: "border-emerald-200 bg-emerald-50",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    icon_cls: "text-emerald-600",
  },
  approved: {
    icon: CheckCircle,
    label: "Approved",
    card: "border-emerald-200 bg-emerald-50",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    icon_cls: "text-emerald-600",
  },
  pending_review: {
    icon: Clock,
    label: "Pending review",
    card: "border-amber-200 bg-amber-50",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    icon_cls: "text-amber-500",
  },
  pending: {
    icon: Clock,
    label: "Pending review",
    card: "border-amber-200 bg-amber-50",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    icon_cls: "text-amber-500",
  },
  incomplete: {
    icon: Clock,
    label: "Incomplete",
    card: "border-slate-200 bg-slate-50",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
    icon_cls: "text-slate-500",
  },
  rejected: {
    icon: XCircle,
    label: "Rejected",
    card: "border-rose-200 bg-rose-50",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    icon_cls: "text-rose-500",
  },
};

/* ─── small helpers ─── */
const Avatar = ({ name }) => {
  const parts = (name || "").trim().split(" ").filter(Boolean);
  const initials =
    parts.length >= 2
      ? parts[0][0] + parts[1][0]
      : parts[0]
      ? parts[0][0]
      : "?";
  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-xl font-bold text-blue-700 flex-shrink-0">
      {initials.toUpperCase()}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const m = STATUS_META[status] || STATUS_META.pending_review;
  const Icon = m.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${m.badge}`}
    >
      <Icon size={11} />
      {m.label}
    </span>
  );
};

/* ════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════ */
export default function RecruiterProfile() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  /* ── tabs ── */
  const [tab, setTab] = useState("profile"); // "profile" | "verification"

  /* ── profile state ── */
  const [profile, setProfile] = useState({
    full_name: "",
    phone: "",
    email: "",
    profile_status: "incomplete",
  });
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  /* ── verification state ── */
  const [verification, setVerification] = useState(null); // null = not submitted yet
  const [verLoading, setVerLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resubmitting, setResubmitting] = useState(false);
  const [resubFile, setResubFile] = useState(null);
  const [verMsg, setVerMsg] = useState({ type: "", text: "" });
  const [docPreviewOpen, setDocPreviewOpen] = useState(false);
  const fileRef = useRef();
  const resubRef = useRef();

  /* ── auth guard ── */
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  /* ── fetch profile ── */
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API}/api/recruiter/profile`, { headers });
        setProfile({
          full_name: res.data.full_name || "",
          phone: res.data.phone || "",
          email: res.data.email || "",
          profile_status: res.data.profile_status || "incomplete",
        });
        console.log("Profile data:", res.data);
      } catch {
        /* ignore */
      } finally {
        setProfileLoading(false);
      }
    };
    load();
  }, []);

  /* ── fetch recruiter verification ── */
  useEffect(() => {
    const load = async () => {
      try {
        // Returns: { verification_id, document_url, status, rejection_reason, verified_at }
        const res = await axios.get(`${API}/api/recruiter/verification`, { headers });
        setVerification(res.data || null);
      } catch (err) {
        if (err.response?.status === 404) setVerification(null);
      } finally {
        setVerLoading(false);
      }
    };
    load();
  }, []);

  /* ── save profile ── */
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg({ type: "", text: "" });
    try {
      await axios.post(
        `${API}/api/recruiter/profile`,
        { full_name: profile.full_name, phone: profile.phone },
        { headers }
      );
      setProfileMsg({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setProfileMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to save profile.",
      });
    } finally {
      setProfileSaving(false);
      setTimeout(() => setProfileMsg({ type: "", text: "" }), 4000);
    }
  };

  /* ── submit verification document ── */
  const handleVerSubmit = async () => {
    if (!file) {
      setVerMsg({ type: "error", text: "Please select a document first." });
      return;
    }
    setSubmitting(true);
    setVerMsg({ type: "", text: "" });
    const fd = new FormData();
    fd.append("document", file);
    try {
      const res = await axios.post(`${API}/api/recruiter/verification`, fd, {
        headers: { ...headers, "Content-Type": "multipart/form-data" },
      });
      setVerification(res.data);
      setFile(null);
      setVerMsg({ type: "success", text: "Document submitted for review." });
    } catch (err) {
      setVerMsg({
        type: "error",
        text: err.response?.data?.message || "Upload failed. Try again.",
      });
    } finally {
      setSubmitting(false);
      setTimeout(() => setVerMsg({ type: "", text: "" }), 5000);
    }
  };

  /* ── resubmit after rejection ── */
  const handleResubmit = async () => {
    if (!resubFile) {
      setVerMsg({ type: "error", text: "Please select a corrected document." });
      return;
    }
    setResubmitting(true);
    setVerMsg({ type: "", text: "" });
    const fd = new FormData();
    fd.append("document", resubFile);
    try {
      const res = await axios.patch(
        `${API}/api/recruiter/verification/${verification.verification_id}/resubmit`,
        fd,
        { headers: { ...headers, "Content-Type": "multipart/form-data" } }
      );
      setVerification(res.data);
      setResubFile(null);
      setVerMsg({
        type: "success",
        text: "Corrected document submitted. Awaiting admin review.",
      });
    } catch (err) {
      setVerMsg({
        type: "error",
        text: err.response?.data?.message || "Resubmission failed.",
      });
    } finally {
      setResubmitting(false);
      setTimeout(() => setVerMsg({ type: "", text: "" }), 5000);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const docUrl = verification?.document_url
    ? `${API}/uploads/recruiter/documents/${verification.document_url}`
    : null;

  /* ════ RENDER ════ */
  return (
    <div className="space-y-6">
      {/* ── Page header ── */}
      <div className="flex items-center gap-4">
        {!profileLoading && <Avatar name={profile.full_name} />}
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {profile.full_name || "Your Profile"}
          </h1>
          <p className="text-sm text-slate-500">{profile.email}</p>
          <div className="mt-1">
            {!profileLoading && (
              <StatusBadge status={profile.profile_status || "incomplete"} />
            )}
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex border-b border-slate-200">
        {[
          { id: "profile", label: "Profile", icon: User },
          { id: "verification", label: "Verification", icon: FileText },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-colors ${
              tab === id
                ? "border-b-2 border-blue-600 text-blue-700"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* ════════════ PROFILE TAB ════════════ */}
      {tab === "profile" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {profileLoading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <form onSubmit={handleProfileSave} className="space-y-5">
              {/* Full name */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <User size={12} /> Full name
                </label>
                <input
                  type="text"
                  value={profile.full_name}
                  onChange={(e) =>
                    setProfile({ ...profile, full_name: e.target.value })
                  }
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Phone size={12} /> Phone
                </label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value })
                  }
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Email (read-only) */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Mail size={12} /> Email
                </label>
                <input
                  type="email"
                  value={profile.email}
                  readOnly
                  className="w-full rounded-xl border border-slate-100 bg-slate-100 px-4 py-2.5 text-sm text-slate-400 cursor-not-allowed"
                />
              </div>

              {/* Feedback */}
              {profileMsg.text && (
                <div
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${
                    profileMsg.type === "success"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-rose-50 text-rose-600 border border-rose-200"
                  }`}
                >
                  {profileMsg.type === "success" ? (
                    <CheckCircle size={14} />
                  ) : (
                    <AlertCircle size={14} />
                  )}
                  {profileMsg.text}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {profileSaving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ════════════ VERIFICATION TAB ════════════ */}
      {tab === "verification" && (
        <div className="space-y-4">
          {verLoading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-32 rounded-2xl bg-slate-100" />
            </div>
          ) : (
            <>
              {/* ── Global feedback banner ── */}
              {verMsg.text && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
                    verMsg.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-rose-200 bg-rose-50 text-rose-600"
                  }`}
                >
                  {verMsg.type === "success" ? (
                    <CheckCircle size={15} />
                  ) : (
                    <AlertCircle size={15} />
                  )}
                  {verMsg.text}
                </div>
              )}

              {/* ══ NOT SUBMITTED YET ══ */}
              {!verification && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                  <div>
                    <h2 className="font-semibold text-slate-800">
                      Submit verification document
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Upload a government-issued ID or business registration
                      document. Accepted: PDF, JPG, PNG · Max 5 MB.
                    </p>
                  </div>

                  {/* Drag-drop zone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={onDrop}
                    onClick={() => fileRef.current?.click()}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition ${
                      dragOver
                        ? "border-blue-400 bg-blue-50"
                        : "border-slate-200 bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <Upload
                      size={24}
                      className={`mb-2 ${
                        dragOver ? "text-blue-500" : "text-slate-400"
                      }`}
                    />
                    <p className="text-sm font-medium text-slate-600">
                      {file ? file.name : "Drag & drop or click to select"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      PDF, JPG, PNG up to 5 MB
                    </p>
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => setFile(e.target.files[0])}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleVerSubmit}
                      disabled={submitting || !file}
                      className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Upload size={14} />
                      {submitting ? "Submitting…" : "Submit for review"}
                    </button>
                  </div>
                </div>
              )}

              {/* ══ SUBMITTED — show status card ══ */}
              {verification && (
                <div
                  className={`rounded-2xl border p-5 shadow-sm ${
                    (STATUS_META[verification.status] || STATUS_META.pending_review)
                      .card
                  }`}
                >
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const m =
                          STATUS_META[verification.status] ||
                          STATUS_META.pending_review;
                        const Icon = m.icon;
                        return (
                          <Icon size={22} className={m.icon_cls} />
                        );
                      })()}
                      <div>
                        <p className="font-semibold text-slate-800">
                          Verification document
                        </p>
                        <p className="text-xs text-slate-500">
                          {verification.document_url}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <StatusBadge status={verification.status} />
                      {docUrl && (
                        <button
                          onClick={() => setDocPreviewOpen(true)}
                          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          <ExternalLink size={12} /> View
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Verified at */}
                  {verification.status === "approved" &&
                    verification.verified_at && (
                      <p className="mt-3 text-xs text-emerald-700">
                        Verified on{" "}
                        {new Date(verification.verified_at).toLocaleString()}
                      </p>
                    )}

                  {/* ── REJECTION section ── */}
                  {verification.status === "rejected" && (
                    <div className="mt-4 space-y-3">
                      {/* Rejection reason box */}
                      <div className="rounded-xl border border-rose-200 bg-white px-4 py-3">
                        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                          <AlertCircle size={12} /> Rejection reason
                        </p>
                        <p className="text-sm text-rose-800">
                          {verification.rejection_reason ||
                            "Your document was rejected. Please upload a clearer, valid document."}
                        </p>
                      </div>

                      {/* Resubmit area */}
                      <div className="rounded-xl border border-rose-300 border-dashed bg-white p-4 space-y-3">
                        <p className="text-sm font-semibold text-slate-700">
                          Upload corrected document
                        </p>
                        <div
                          onClick={() => resubRef.current?.click()}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 hover:bg-slate-100"
                        >
                          <Upload size={16} className="text-slate-400" />
                          <span className="text-sm text-slate-600">
                            {resubFile
                              ? resubFile.name
                              : "Click to select corrected document"}
                          </span>
                          <input
                            ref={resubRef}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            onChange={(e) => setResubFile(e.target.files[0])}
                          />
                        </div>
                        <p className="text-xs text-slate-400">
                          PDF, JPG, PNG · Max 5 MB
                        </p>
                        <div className="flex justify-end">
                          <button
                            onClick={handleResubmit}
                            disabled={resubmitting || !resubFile}
                            className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <RefreshCw size={14} />
                            {resubmitting ? "Resubmitting…" : "Resubmit"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ════ DOCUMENT PREVIEW MODAL ════ */}
      {docPreviewOpen && docUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-slate-900">
                Verification document
              </h3>
              <button
                onClick={() => setDocPreviewOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold"
              >
                ✕
              </button>
            </div>
            <div className="h-[70vh] bg-slate-50 p-4">
              {docUrl.endsWith(".pdf") ? (
                <iframe
                  src={docUrl}
                  title="Document preview"
                  className="h-full w-full rounded-lg border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={docUrl}
                  alt="Document preview"
                  className="h-full w-full rounded-lg object-contain"
                />
              )}
            </div>
            <div className="flex justify-end border-t border-slate-200 px-5 py-4">
              <button
                onClick={() => setDocPreviewOpen(false)}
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