import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

const STATUS_META = {
  complete: {
    label: "Verified",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  approved: {
    label: "Approved",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  pending_review: {
    label: "Pending review",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  pending: {
    label: "Pending review",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
  },
  incomplete: {
    label: "Incomplete",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

const StatusPill = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.incomplete;
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${meta.badge}`}>
      {meta.label}
    </span>
  );
};

export default function RecruiterCompanyPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [activeTab, setActiveTab] = useState("view");
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMore, setShowMore] = useState(false);
  const [isDocOpen, setIsDocOpen] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    website: "",
    location: "",
  });

  const [logo, setLogo] = useState(null);
  const [companyDocs, setCompanyDocs] = useState({
    registration: null,
    tax: null,
    address_proof: null,
  });
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [resubmitFiles, setResubmitFiles] = useState({});
  const [success, setSuccess] = useState("");

  const overallStatus = company?.profileStatus || company?.summary_status || company?.status || "incomplete";
  const approvedDocs = company?.documents?.filter((doc) => doc.status === "approved").length || 0;
  const pendingDocs = company?.documents?.filter((doc) => doc.status === "pending").length || 0;
  const rejectedDocs = company?.documents?.filter((doc) => doc.status === "rejected").length || 0;

  /* ================= TOKEN CHECK ================= */
  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  /* ================= FETCH COMPANY ================= */
  const fetchCompany = async () => {
    try {
      setError("");
      const res = await axios.get(`${API}/api/recruiter/company`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // backend now returns a single object (or 404). Accept object directly
      setCompany(res.data || null);
      console.log("Fetched company data:", res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load company data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (company) {
      setFormData({
        company_name: company.company_name || "",
        website: company.website || "",
        location: company.location || "",
      });
    }
  }, [company]);

  useEffect(() => {
    fetchCompany();
  }, []);

  const handleDocChange = (type, file) => {
    setCompanyDocs((prev) => ({ ...prev, [type]: file }));
  };

  const handleResubmitChange = (documentId, file) => {
    setResubmitFiles((prev) => ({ ...prev, [documentId]: file }));
  };

  const handleResubmit = async (documentId) => {
    const file = resubmitFiles[documentId];
    if (!file) return;

    setSaving(true);
    setError("");

    try {
      const data = new FormData();
      data.append('company_document', file);

      await axios.patch(
        `${API}/api/recruiter/company/document/${documentId}/resubmit`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setSuccess('Document resubmitted successfully.');
      setResubmitFiles((prev) => ({ ...prev, [documentId]: null }));
      await fetchCompany();
    } catch (err) {
      setError(err.response?.data?.message || 'Resubmission failed');
    } finally {
      setSaving(false);
    }
  };

  /* ================= SUBMIT FORM ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const data = new FormData();
      data.append("company_name", formData.company_name);
      data.append("website", formData.website);
      data.append("location", formData.location);
      if (logo) data.append("logo", logo);

      const documentTypes = Object.keys(companyDocs);
      documentTypes.forEach((type) => {
        const file = companyDocs[type];
        if (file) {
          data.append("company_documents", file);
          data.append("company_document_type", type);
        }
      });

      await axios.post(`${API}/api/recruiter/addCompany`, data, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });

      setSuccess("Company submitted for verification");
      setCompanyDocs({ registration: null, tax: null, address_proof: null });
      await fetchCompany();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };


  if (loading) return <p className="text-white">Loading...</p>;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* ================= TABS ================= */}
      <div className="mb-6 flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("view")}
          className={`px-4 py-2 font-medium ${activeTab === "view"
            ? "border-b-2 border-blue-600 text-blue-700"
            : "text-slate-500"
            }`}
        >
          Company Details
        </button>

        <button
          onClick={() => setActiveTab("form")}
          className={`px-4 py-2 font-medium ${activeTab === "form"
            ? "border-b-2 border-blue-600 text-blue-700"
            : "text-slate-500"
            }`}
        >
          Add / Update Company
        </button>
      </div>

      {/* ================= VIEW TAB ================= */}


      {activeTab === "view" && (
        <div className="space-y-4">
          {!company ? (
            <p className="text-slate-500">No company added yet.</p>
          ) : (
            <>
              {/* ===== MAIN DETAILS ===== */}
              <div className="flex items-center gap-4">
                {company.logo && (
                  <img
                    src={`${API}/uploads/recruiter/documents/${company.logo}`}
                    alt="logo"
                    className="h-16 w-16 object-cover rounded"
                  />
                )}
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    {company.company_name}
                  </h2>
                  <p className="text-slate-500">{company.location}</p>
                </div>
              </div>

              <p className="text-slate-700">
                <span className="font-medium">Website:</span>{" "}
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600"
                >
                  {company.website}
                </a>
              </p>

              <p>
                <span className="font-medium">Status:</span>{" "}
                <StatusPill status={overallStatus} />
              </p>

              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Approved docs</p>
                  <p className="mt-1 text-lg font-semibold text-emerald-700">{approvedDocs}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Pending docs</p>
                  <p className="mt-1 text-lg font-semibold text-amber-700">{pendingDocs}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-400">Rejected docs</p>
                  <p className="mt-1 text-lg font-semibold text-rose-700">{rejectedDocs}</p>
                </div>
              </div>

              {overallStatus === "complete" && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  All required company documents are approved.
                </div>
              )}

              {overallStatus === "rejected" && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  One or more company documents were rejected. Replace only the rejected document(s) below and resubmit.
                </div>
              )}

              {overallStatus === "pending_review" && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                  Your company is under review. Once every document is approved, the status will switch to verified.
                </div>
              )}

              <div className="mt-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="mb-3 text-sm font-semibold text-slate-900">Company Documents</h3>
                {company.documents && company.documents.length > 0 ? (
                  <div className="space-y-3">
                    {company.documents.map((doc) => (
                      <div key={doc.document_id} className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-medium text-slate-900">{doc.document_type}</p>
                            <div className="mt-1">
                              <StatusPill status={doc.status} />
                            </div>
                            {doc.verified_at && doc.status === "approved" && (
                              <p className="mt-2 text-xs text-emerald-600">
                                Approved on {new Date(doc.verified_at).toLocaleString()}
                              </p>
                            )}
                            {doc.rejection_reason && (
                              <p className="mt-2 text-sm text-rose-600">Rejection reason: {doc.rejection_reason}</p>
                            )}
                          </div>
                          <a
                            href={`${API}/uploads/recruiter/documents/${doc.document_url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 text-sm hover:underline"
                          >
                            View document
                          </a>
                        </div>

                        {doc.status === 'rejected' && (
                          <div className="mt-3 space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Upload replacement</label>
                            <input
                              type="file"
                              accept=".pdf,image/*"
                              onChange={(e) => handleResubmitChange(doc.document_id, e.target.files[0])}
                              className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white hover:file:bg-blue-700"
                            />
                            <p className="text-xs text-slate-500">
                              Upload a corrected version for this rejected document only.
                            </p>
                            <button
                              type="button"
                              onClick={() => handleResubmit(doc.document_id)}
                              disabled={!resubmitFiles[doc.document_id] || saving}
                              className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                              Resubmit document
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No company documents uploaded yet.</p>
                )}
              </div>

              {/* ===== MORE DETAILS BUTTON ===== */}
              <button
                onClick={() => setShowMore(!showMore)}
                className="font-medium text-blue-600 hover:underline"
              >
                {showMore ? "Hide details ▲" : "More details ▼"}
              </button>

              {/* ===== EXTRA DETAILS ===== */}
              {showMore && (
                <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 text-sm text-slate-700 md:grid-cols-2">
                  <p>
                    <span className="font-medium">Company ID:</span>{" "}
                    {company.company_id}
                  </p>

                  <p>
                    <span className="font-medium">Recruiter ID:</span>{" "}
                    {company.recruiter_id}
                  </p>

                  <p>
                    <span className="font-medium">Registered At:</span>{" "}
                    {new Date(company.registered_at).toLocaleString()}
                  </p>

                  <p>
                    <span className="font-medium">Verified At:</span>{" "}
                    {company.verified_at
                      ? new Date(company.verified_at).toLocaleString()
                      : "Not verified"}
                  </p>

                  <p>
                    <span className="font-medium">Verified By:</span>{" "}
                    {company.verified_by ?? "N/A"}
                  </p>

                </div>
              )}
            </>
          )}
        </div>
      )}

      {isDocOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">

          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-black/20">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
                  <h3 className="text-lg font-semibold text-slate-900">Company Document</h3>
              <button
                onClick={() => {
                  setIsDocOpen(false);
                  setSelectedDoc(null);
                }}
                className="text-xl text-slate-400 hover:text-rose-500"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="h-[70vh] bg-slate-50 p-4">
              <iframe
                src={selectedDoc ? `${API}/uploads/recruiter/documents/${selectedDoc.document_url}` : ""}
                title={selectedDoc ? selectedDoc.document_type : "Company Document"}
                className="h-full w-full rounded-lg border border-slate-200 bg-white"
              />
            </div>

            {/* Footer */}
            <div className="flex justify-end border-t border-slate-200 p-4">
              <button
                onClick={() => setIsDocOpen(false)}
                className="rounded-full bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ================= FORM TAB ================= */}
      {activeTab === "form" && (
        <form onSubmit={handleSubmit} className="space-y-4 text-slate-900">

          {/* Company Name */}
          <input
            type="text"
            placeholder="Company Name"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-900 placeholder:text-slate-400"
            value={formData.company_name}
            onChange={(e) =>
              setFormData({ ...formData, company_name: e.target.value })
            }
            required
          />

          {/* Website */}
          <input
            type="url"
            placeholder="Website"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-900 placeholder:text-slate-400"
            value={formData.website}
            onChange={(e) =>
              setFormData({ ...formData, website: e.target.value })
            }
          />

          {/* Location */}
          <input
            type="text"
            placeholder="Location"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-900 placeholder:text-slate-400"
            value={formData.location}
            onChange={(e) =>
              setFormData({ ...formData, location: e.target.value })
            }
          />

          {/* Company Logo */}
          <div>
            <label className="mb-1 block font-medium text-slate-700">Company Logo</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogo(e.target.files[0])}
              className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white hover:file:bg-blue-700"
            />
          </div>

          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">Company Documents</h3>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Registration Document</label>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => handleDocChange('registration', e.target.files[0])}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white hover:file:bg-blue-700"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Tax Document</label>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => handleDocChange('tax', e.target.files[0])}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white hover:file:bg-blue-700"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Address Proof Document</label>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => handleDocChange('address_proof', e.target.files[0])}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white hover:file:bg-blue-700"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-blue-600 px-6 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Company"}
          </button>

          {success && <p className="text-sm text-emerald-600">{success}</p>}
          {error && <p className="text-sm text-rose-600">{error}</p>}
        </form>
      )}

    </div>
  );
}
