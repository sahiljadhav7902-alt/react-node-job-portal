import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const STATUS_CONFIG = {
  complete:       { label: "Verified",       bg: "#DCFCE7", color: "#166534", dot: "#22C55E" },
  pending_review: { label: "Pending review", bg: "#FEF9C3", color: "#854D0E", dot: "#EAB308" },
  rejected:       { label: "Rejected",       bg: "#FEE2E2", color: "#991B1B", dot: "#EF4444" },
  incomplete:     { label: "Incomplete",     bg: "#F1F5F9", color: "#475569", dot: "#94A3B8" },
};

const DOC_STATUS_CONFIG = {
  approved: { label: "Approved", bg: "#DCFCE7", color: "#166534", dot: "#22C55E" },
  pending:  { label: "Pending review", bg: "#FEF9C3", color: "#854D0E", dot: "#EAB308" },
  rejected: { label: "Rejected", bg: "#FEE2E2", color: "#991B1B", dot: "#EF4444" },
  incomplete:{ label: "Incomplete", bg: "#F1F5F9", color: "#475569", dot: "#94A3B8" },
};

const PROFICIENCY = ["beginner", "intermediate", "advanced", "expert"];

const Avatar = ({ name, size = 56 }) => {
  const parts = (name || "").trim().split(" ").filter(Boolean);
  const initials = parts.length >= 2
    ? parts[0][0] + parts[1][0]
    : parts[0] ? parts[0][0] : "?";
  const hue = [...(name || "")].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `hsl(${hue},55%,88%)`,
      color: `hsl(${hue},55%,32%)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 600, flexShrink: 0,
      border: `2px solid hsl(${hue},55%,76%)`,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {initials.toUpperCase()}
    </div>
  );
};

const SkillChip = ({ name, active, proficiency, onClick, onProfChange }) => (
  <div style={{
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: active ? "4px 6px 4px 10px" : "4px 12px",
    borderRadius: 20,
    background: active ? "#EEF2FF" : "#F8FAFC",
    border: `1.5px solid ${active ? "#818CF8" : "#E2E8F0"}`,
    color: active ? "#3730A3" : "#64748B",
    fontSize: 12, fontWeight: 500, cursor: "pointer",
    transition: "all 0.15s ease",
    userSelect: "none",
  }}
    onClick={onClick}
  >
    {active && (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <circle cx="6" cy="6" r="6" fill="#818CF8" />
        <path d="M3.5 6l2 2 3-3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
    {name}
    {active && (
      <select
        value={proficiency}
        onChange={e => { e.stopPropagation(); onProfChange(e.target.value); }}
        onClick={e => e.stopPropagation()}
        style={{
          border: "none", background: "#C7D2FE", color: "#3730A3",
          borderRadius: 10, padding: "1px 6px", fontSize: 10, fontWeight: 600,
          cursor: "pointer", outline: "none",
        }}
      >
        {PROFICIENCY.map(p => <option key={p} value={p}>{p}</option>)}
      </select>
    )}
  </div>
);

const FileUploadBox = ({ label, name, accept, preview, error, onChange }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 12, fontWeight: 600, color: "#64748B", letterSpacing: "0.05em", textTransform: "uppercase" }}>
      {label}
    </label>
    <label style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      gap: 6, padding: "18px 12px",
      border: `2px dashed ${error ? "#FCA5A5" : "#CBD5E1"}`,
      borderRadius: 12, cursor: "pointer", background: "#F8FAFC",
      transition: "border-color 0.15s",
    }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.5">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ fontSize: 12, color: "#94A3B8" }}>Click to upload</span>
      <input type="file" name={name} accept={accept} onChange={onChange} style={{ display: "none" }} />
    </label>
    {error && <p style={{ fontSize: 11, color: "#EF4444", margin: 0 }}>{error}</p>}
    {preview && name !== "resume" && (
      <img src={preview} alt="preview" style={{ height: 64, borderRadius: 8, objectFit: "cover", border: "1px solid #E2E8F0" }} />
    )}
    {preview && name === "resume" && (
      <a href={preview} target="_blank" rel="noreferrer"
        style={{ fontSize: 12, color: "#6366F1", textDecoration: "underline" }}>
        View resume ↗
      </a>
    )}
  </div>
);

const DocRow = ({ doc, apiBase }) => {
  const s = doc.verification_status || "pending";
  const cfg = DOC_STATUS_CONFIG[s] || DOC_STATUS_CONFIG.incomplete;
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "1fr auto auto", alignItems: "center", gap: 12,
      padding: "10px 14px", borderRadius: 10,
      background: "#F8FAFC", border: "1px solid #E2E8F0",
    }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#1E293B", textTransform: "capitalize" }}>{doc.document_type}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
          <span style={{ fontSize: 11, color: cfg.color, fontWeight: 500 }}>{cfg.label}</span>
        </div>
      </div>
      <a href={`${apiBase}/uploads/candidate/documents/${doc.document_url}`} target="_blank" rel="noreferrer"
        style={{ fontSize: 12, color: "#6366F1", fontWeight: 500, textDecoration: "none" }}>View</a>
      <a href={`${apiBase}/uploads/candidate/documents/${doc.document_url}`} download
        style={{ fontSize: 12, color: "#64748B", fontWeight: 500, textDecoration: "none" }}>↓</a>
    </div>
  );
};

const Field = ({ label, name, value, onChange, error, multiline, placeholder }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: 12, fontWeight: 600, color: "#64748B", letterSpacing: "0.05em", textTransform: "uppercase" }}>
      {label}
    </label>
    {multiline ? (
      <textarea
        name={name} value={value} onChange={onChange} placeholder={placeholder}
        rows={3}
        style={{
          padding: "10px 12px", borderRadius: 10,
          border: `1.5px solid ${error ? "#FCA5A5" : "#E2E8F0"}`,
          fontSize: 14, color: "#1E293B", resize: "vertical", lineHeight: 1.6,
          fontFamily: "'DM Sans', sans-serif", outline: "none",
          background: error ? "#FFF5F5" : "#fff",
        }}
      />
    ) : (
      <input
        name={name} value={value} onChange={onChange} placeholder={placeholder}
        style={{
          padding: "10px 12px", borderRadius: 10,
          border: `1.5px solid ${error ? "#FCA5A5" : "#E2E8F0"}`,
          fontSize: 14, color: "#1E293B",
          fontFamily: "'DM Sans', sans-serif", outline: "none",
          background: error ? "#FFF5F5" : "#fff",
        }}
      />
    )}
    {error && <p style={{ fontSize: 11, color: "#EF4444", margin: 0 }}>{error}</p>}
  </div>
);

const InfoRow = ({ label, value }) => (
  <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 12, padding: "8px 0", borderBottom: "1px solid #F1F5F9" }}>
    <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", alignSelf: "start", paddingTop: 1 }}>{label}</span>
    <span style={{ fontSize: 14, color: "#1E293B", lineHeight: 1.5 }}>{value || <span style={{ color: "#CBD5E1" }}>—</span>}</span>
  </div>
);

const CandidateProfilePage = () => {
  const API = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [skillSearch, setSkillSearch] = useState("");

  const [form, setForm] = useState({ full_name: "", phone: "", experience: "", education: "" });
  const [availableSkills, setAvailableSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState({});
  const [documents, setDocuments] = useState({ id_proof: null, certificate: null, resume: null });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [previews, setPreviews] = useState({ id_proof: null, certificate: null, resume: null });

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    axios.get(`${API}/api/candidate/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setProfile(res.data);
        setForm({
          full_name: res.data.full_name || "",
          phone: res.data.phone || "",
          experience: res.data.experience || "",
          education: res.data.education || "",
        });
        if (Array.isArray(res.data.skill_ids)) {
          const map = {};
          res.data.skill_ids.forEach(id => { map[id] = res.data.skill_proficiency?.[id] || "intermediate"; });
          setSelectedSkills(map);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [API, token, navigate]);

  useEffect(() => {
    axios.get(`${API}/api/public/skills`)
      .then(r => setAvailableSkills(r.data || []))
      .catch(() => setAvailableSkills([]));
  }, [API]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = e => {
    const { name, files } = e.target;
    const file = files[0];
    if (!file) return;
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) { setErrors(p => ({ ...p, [name]: "Only PDF, JPG, PNG allowed" })); return; }
    if (file.size > 2 * 1024 * 1024) { setErrors(p => ({ ...p, [name]: "Max 2MB" })); return; }
    setErrors(p => ({ ...p, [name]: "" }));
    setDocuments(p => ({ ...p, [name]: file }));
    setPreviews(p => ({ ...p, [name]: URL.createObjectURL(file) }));
  };

  const toggleSkill = id => {
    setSelectedSkills(prev => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = "intermediate";
      return next;
    });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const newErrors = {};
    if (!form.full_name.trim()) newErrors.full_name = "Required";
    if (form.phone && !/^\d{10}$/.test(form.phone)) newErrors.phone = "Must be 10 digits";
    if (!form.experience.trim()) newErrors.experience = "Required";
    if (!form.education.trim()) newErrors.education = "Required";
    if (Object.keys(newErrors).length) { setErrors(newErrors); return; }

    const fd = new FormData();
    Object.keys(form).forEach(k => fd.append(k, form[k]));
    Object.keys(selectedSkills).forEach(id => fd.append("skill_ids", id));
    if (documents.id_proof) { fd.append("documents", documents.id_proof); fd.append("document_type", "id_proof"); }
    if (documents.certificate) { fd.append("documents", documents.certificate); fd.append("document_type", "certificate"); }
    if (documents.resume) { fd.append("documents", documents.resume); fd.append("document_type", "resume"); }

    try {
      setSaving(true); setSubmitError("");
      await axios.post(`${API}/api/candidate/profile`, fd, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      window.location.reload();
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const filteredSkills = availableSkills.filter(s =>
    s.name.toLowerCase().includes(skillSearch.toLowerCase())
  );

  const rejectedDocs = (profile?.documents || []).filter((d) => d.verification_status === "rejected");
  const pendingDocs = (profile?.documents || []).filter((d) => d.verification_status === "pending");
  const uploadedCount = profile?.documents?.length || 0;
  const statusCfg = STATUS_CONFIG[profile?.profileStatus] || STATUS_CONFIG.incomplete;
  const isComplete = profile?.profileCompleted && !editMode;

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <div style={{ width: 32, height: 32, border: "3px solid #E2E8F0", borderTopColor: "#6366F1", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 680, margin: "40px auto", padding: "0 16px 60px", fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />

      {/* Header card */}
      <div style={{
        background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0",
        padding: "24px 28px", marginBottom: 16,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Avatar name={profile?.full_name || form.full_name} size={56} />
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "#0F172A" }}>
              {profile?.full_name || "Your profile"}
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: statusCfg.dot, display: "inline-block" }} />
              <span style={{
                fontSize: 12, fontWeight: 600, color: statusCfg.color,
                background: statusCfg.bg, padding: "2px 10px", borderRadius: 20,
              }}>
                {statusCfg.label}
              </span>
            </div>
          </div>
        </div>
        {isComplete && (
          <button onClick={() => setEditMode(true)} style={{
            padding: "9px 20px", borderRadius: 10, border: "1.5px solid #E2E8F0",
            background: "#fff", color: "#1E293B", fontSize: 13, fontWeight: 600,
            cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Edit profile
          </button>
        )}
      </div>

      {profile?.profileStatus === "rejected" && (
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          gap: 12, background: "#FEF2F2", border: "1px solid #FECACA",
          borderRadius: 16, padding: "18px 22px", marginBottom: 16,
        }}>
          <div>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#B91C1C" }}>
              One of your uploaded documents was rejected.
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "#991B1B" }}>
              Please resubmit the rejected document from your Documents page so admin can re-review it.
            </p>
          </div>
          <button
            onClick={() => navigate('/candidate/documents')}
            style={{
              padding: "10px 18px", borderRadius: 12, border: "1.5px solid #FCA5A5",
              background: "#FFFFFF", color: "#B91C1C", fontSize: 13, fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Go to Documents
          </button>
        </div>
      )}

      {!isComplete && (
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          flexWrap: "wrap", gap: 12, background: "#EFF6FF", border: "1px solid #BFDBFE",
          borderRadius: 16, padding: "18px 22px", marginBottom: 16,
        }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#1E3A8A" }}>
              Your profile is not complete yet.
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "#1D4ED8" }}>
              Manage uploaded documents on the Documents page. Upload or resubmit rejected files there so admin can verify your profile.
            </p>
            {uploadedCount > 0 && (
              <p style={{ margin: "8px 0 0", fontSize: 13, color: "#1E3A8A" }}>
                You have {uploadedCount} uploaded document{uploadedCount > 1 ? "s" : ""}.
              </p>
            )}
          </div>
          <button
            onClick={() => navigate('/candidate/documents')}
            style={{
              padding: "10px 18px", borderRadius: 12, border: "1.5px solid #93C5FD",
              background: "#FFFFFF", color: "#1D4ED8", fontSize: 13, fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Open Documents
          </button>
        </div>
      )}

      {isComplete ? (
        /* ── VIEW MODE ── */
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Personal info</h3>
            <InfoRow label="Email" value={profile.email} />
            <InfoRow label="Phone" value={profile.phone} />
          </div>

          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Experience</h3>
            <p style={{ margin: 0, fontSize: 14, color: "#334155", lineHeight: 1.7 }}>{profile.experience}</p>
          </div>

          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Education</h3>
            <p style={{ margin: 0, fontSize: 14, color: "#334155", lineHeight: 1.7 }}>{profile.education}</p>
          </div>

          {profile.skills && (
            <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Skills</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {profile.skills.split(",").map(s => s.trim()).filter(Boolean).map(s => (
                  <span key={s} style={{ padding: "4px 12px", borderRadius: 20, background: "#EEF2FF", color: "#3730A3", fontSize: 13, fontWeight: 500, border: "1px solid #C7D2FE" }}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {profile.documents?.length > 0 && (
            <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Documents</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {profile.documents.map(doc => <DocRow key={doc.document_id} doc={doc} apiBase={API} />)}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ── EDIT / CREATE MODE ── */
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Personal info</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="Full name *" name="full_name" value={form.full_name} onChange={handleChange} error={errors.full_name} placeholder="e.g. Rohan Sharma" />
              <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} placeholder="10-digit number" />
            </div>
          </div>

          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Experience *</h3>
            <Field label="" name="experience" value={form.experience} onChange={handleChange} error={errors.experience} multiline placeholder="Describe your roles, companies, and years of experience..." />
          </div>

          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Education *</h3>
            <Field label="" name="education" value={form.education} onChange={handleChange} error={errors.education} multiline placeholder="e.g. B.Tech CSE, XYZ University, 2023" />
          </div>

          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Skills</h3>
            <input
              value={skillSearch} onChange={e => setSkillSearch(e.target.value)}
              placeholder="Search skills..."
              style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, marginBottom: 12, fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box" }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {filteredSkills.map(sk => (
                <SkillChip
                  key={sk.id}
                  name={sk.name}
                  active={!!selectedSkills[sk.id]}
                  proficiency={selectedSkills[sk.id] || "intermediate"}
                  onClick={() => toggleSkill(sk.id)}
                  onProfChange={val => setSelectedSkills(p => ({ ...p, [sk.id]: val }))}
                />
              ))}
            </div>
            {Object.keys(selectedSkills).length > 0 && (
              <p style={{ marginTop: 10, fontSize: 12, color: "#94A3B8" }}>
                {Object.keys(selectedSkills).length} skill{Object.keys(selectedSkills).length > 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #E2E8F0", padding: "20px 28px" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Documents</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
              <FileUploadBox label="ID proof" name="id_proof" accept="image/*,application/pdf" preview={previews.id_proof} error={errors.id_proof} onChange={handleFileChange} />
              <FileUploadBox label="Certificate" name="certificate" accept="image/*,application/pdf" preview={previews.certificate} error={errors.certificate} onChange={handleFileChange} />
              <FileUploadBox label="Resume (PDF)" name="resume" accept="application/pdf" preview={previews.resume} error={errors.resume} onChange={handleFileChange} />
            </div>
          </div>

          {submitError && (
            <div style={{ padding: "12px 16px", borderRadius: 10, background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: 13 }}>
              {submitError}
            </div>
          )}

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            {profile?.profileCompleted && (
              <button type="button" onClick={() => setEditMode(false)} style={{
                padding: "10px 22px", borderRadius: 10, border: "1.5px solid #E2E8F0",
                background: "#fff", color: "#64748B", fontSize: 13, fontWeight: 600, cursor: "pointer",
              }}>
                Cancel
              </button>
            )}
            <button type="submit" disabled={saving} style={{
              padding: "10px 28px", borderRadius: 10, border: "none",
              background: saving ? "#A5B4FC" : "#6366F1", color: "#fff",
              fontSize: 13, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", gap: 8,
            }}>
              {saving && <div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />}
              {saving ? "Saving..." : "Save profile"}
            </button>
          </div>

        </form>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        input:focus, textarea:focus { border-color: #818CF8 !important; box-shadow: 0 0 0 3px rgba(129,140,248,0.15); }
        button:hover { opacity: 0.88; }
      `}</style>
    </div>
  );
};

export default CandidateProfilePage;
