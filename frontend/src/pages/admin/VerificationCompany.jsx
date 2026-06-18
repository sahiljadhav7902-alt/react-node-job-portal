import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
// icons not required here

const VerificationCompany = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCompanyId, setOpenCompanyId] = useState(null);
  // Candidate & Recruiter embedded management
  
  const [actionMessage, setActionMessage] = useState("");

  /* ================= AUTH ================= */
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  /* ================= FETCH PENDING COMPANIES ================= */
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await axios.get(
          `${API}/api/admin/companies/pending`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setCompanies(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, [API, token]);

  /* ================= ACTIONS ================= */
  const approveCompanyDocument = async (documentId, companyId) => {
    try {
      await axios.patch(
        `${API}/api/admin/company/document/${documentId}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCompanies((prev) =>
        prev
          .map((c) => {
            if (c.company_id !== companyId) return c;
            return {
              ...c,
              documents: c.documents.filter((d) => d.document_id !== documentId),
            };
          })
          .filter((c) => c.documents.length > 0)
      );
      setActionMessage('Document approved successfully');
      setTimeout(() => setActionMessage(''), 4000);
    } catch (err) {
      console.error(err);
      setActionMessage('Failed to approve document');
      setTimeout(() => setActionMessage(''), 6000);
    }
  };

  const rejectCompanyDocument = async (documentId, companyId) => {
    const reason = window.prompt('Enter rejection reason');
    if (!reason) return;

    try {
      await axios.patch(
        `${API}/api/admin/company/document/${documentId}/reject`,
        { rejection_reason: reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCompanies((prev) =>
        prev
          .map((c) => {
            if (c.company_id !== companyId) return c;
            return {
              ...c,
              documents: c.documents.filter((d) => d.document_id !== documentId),
            };
          })
          .filter((c) => c.documents.length > 0)
      );
      setActionMessage('Document rejected successfully');
      setTimeout(() => setActionMessage(''), 4000);
    } catch (err) {
      console.error(err);
      setActionMessage('Failed to reject document');
      setTimeout(() => setActionMessage(''), 6000);
    }
  };

  const toggleDetails = (companyId) => {
    setOpenCompanyId(
      openCompanyId === companyId ? null : companyId
    );
  };



  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading companies...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-6">
      <h2 className="text-3xl font-bold mb-6 text-gray-700">
        Company Verification
      </h2>

      {companies.length === 0 ? (
        <div className="text-center text-gray-500 mt-16">
          🎉 No companies pending for verification
        </div>
      ) : (
        <div className="space-y-6">
          {companies.map((company) => (
            <div
              key={company.company_id}
              className="bg-white border border-gray-200 rounded-lg p-5 shadow-md"
            >
              {/* HEADER */}
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">
                    {company.company_name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {company.company_location}
                  </p>
                </div>

                <span className="px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-700 border border-yellow-300">
                  Pending
                </span>
              </div>

              {/* SUMMARY */}
              <div className="mt-3 text-sm text-gray-700">
                <p>
                  <span className="text-gray-500">Website:</span>{" "}
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {company.website}
                  </a>
                </p>
                <p>
                  <span className="text-gray-500">Recruiter Email:</span>{" "}
                  {company.recruiter_email}
                </p>
              </div>

              <div className="mt-4 space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">Pending Documents</h4>
                {company.documents.map((doc) => (
                  <div key={doc.document_id} className="rounded-xl border border-gray-200 p-3 bg-gray-50">
                    <p className="text-sm font-medium text-gray-800">{doc.document_type}</p>
                    <p className="text-sm text-gray-500 mb-2">
                      Status: <span className="font-semibold">{doc.status}</span>
                    </p>
                    <a
                      href={`${API}/uploads/recruiter/documents/${doc.document_url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 text-sm hover:underline"
                    >
                      View document
                    </a>
                    {doc.rejection_reason && (
                      <p className="mt-2 text-sm text-rose-600">Reason: {doc.rejection_reason}</p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => approveCompanyDocument(doc.document_id, company.company_id)}
                        className="px-3 py-1 bg-green-600 text-white rounded"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => rejectCompanyDocument(doc.document_id, company.company_id)}
                        className="px-3 py-1 bg-red-600 text-white rounded"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* TOGGLE */}
              <button
                onClick={() => toggleDetails(company.company_id)}
                className="mt-3 text-sm text-blue-600 hover:text-blue-800"
              >
                {openCompanyId === company.company_id
                  ? "Hide Full Details ▲"
                  : "View Full Details ▼"}
              </button>

              {/* FULL DETAILS */}
              {openCompanyId === company.company_id && (
                <div className="mt-4 border-t border-gray-200 pt-4 text-sm space-y-2">
                  <p>
                    <span className="text-gray-500">Company ID:</span>{" "}
                    <span className="text-gray-800">{company.company_id}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">Registered At:</span>{" "}
                    <span className="text-gray-800">{company.registered_at}</span>
                  </p>
                  {company.logo && (
                    <div className="mt-3">
                      <p className="text-gray-500 mb-1">Logo:</p>
                      <img
                        src={`${API}/uploads/recruiter/${company.logo}`}
                        alt="Company Logo"
                        className="w-32 h-32 object-contain bg-gray-100 p-2 rounded border border-gray-200"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {/* Action messages */}
      {actionMessage && (
        <div className="mt-6 rounded-md bg-green-50 border border-green-200 p-3 text-green-800 text-sm">
          {actionMessage}
        </div>
      )}


      
    </div>
  );
};

export default VerificationCompany;
