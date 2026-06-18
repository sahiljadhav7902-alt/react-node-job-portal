import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Building2,
  MapPin,
  Globe,
  Mail,
  X,
  Tag,
} from "lucide-react";

const CompanyManage = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /* ================= AUTH GUARD ================= */
  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  /* ================= FETCH ALL COMPANIES ================= */
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API}/api/admin/companies`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCompanies(res.data);
      } catch (err) {
          console.error("Error fetching companies:", err);
          setErrorMessage(err?.response?.data?.message || "Failed to load companies.");
          setTimeout(() => setErrorMessage(""), 6000);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, [API, token]);

  /* ================= UPDATE STATUS ================= */
  const updateStatus = async (companyId, newStatus) => {
    try {
      setUpdatingId(companyId);
      setErrorMessage("");
      setSuccessMessage("");

      const res = await axios.patch(
        `${API}/api/admin/company/${companyId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedStatus = res?.data?.status || newStatus;
      setCompanies((prev) =>
        prev.map((c) => (c.company_id === companyId ? { ...c, status: updatedStatus } : c))
      );

      setSuccessMessage(`Company status updated to "${updatedStatus}".`);
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Failed to update company status.";
      console.error("Error updating status:", err);
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(""), 6000);
    } finally {
      setUpdatingId(null);
    }
  };

  /* ================= VIEW COMPANY ================= */
  const openModal = (company) => {
    setSelectedCompany(company);
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelectedCompany(null);
    setModalOpen(false);
  };

  /* ================= FILTER COMPANIES ================= */
  const filteredCompanies = companies.filter((company) => {
    const matchesSearch =
      company.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.recruiter_email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || company.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700 border-green-300";
      case "rejected":
        return "bg-red-100 text-red-700 border-red-300";
      default:
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <CheckCircle size={14} />;
      case "rejected":
        return <XCircle size={14} />;
      default:
        return <Clock size={14} />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading companies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Company Management</h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage and verify company registrations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
            {filteredCompanies.length} Companies
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by company name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            />
          </div>
          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      {filteredCompanies.length === 0 ? (
        <div className="bg-white rounded-xl p-16 text-center shadow-sm border border-gray-100">
          <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No companies found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
              
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCompanies.map((company) => (
                  <tr
                    key={company.company_id}
                    className="hover:bg-gray-50 transition"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {company.logo ? (
                          <img
                            src={`${API}/uploads/company/logos/${company.logo}`}
                            alt={company.company_name}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                            {company.company_name?.charAt(0) || "C"}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-800">
                            {company.company_name || "-"}
                          </p>
                          <p className="text-sm text-gray-500">{company.recruiter_email || "-"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin size={14} className="text-gray-400" />
                        {company.company_location || "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-600">
                        {company.industry || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {company.website && (
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:underline"
                        >
                          <Globe size={14} />
                          <span className="truncate max-w-[150px]">{company.website}</span>
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                          company.status || "pending"
                        )}`}
                      >
                        {getStatusIcon(company.status || "pending")}
                        {company.status || "pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openModal(company)}
                          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <select
                          value={company.status || "pending"}
                          onChange={(e) =>
                            updateStatus(company.company_id, e.target.value)
                          }
                          disabled={updatingId === company.company_id}
                          className="px-3 py-2 rounded-lg text-xs font-medium bg-blue-600 text-white shadow hover:bg-blue-700 disabled:bg-gray-400 transition cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODAL ================= */}
      {modalOpen && selectedCompany && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full relative shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">Company Details</h3>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-xl transition"
              >
                <X size={24} className="text-gray-400" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Company Logo & Name */}
              <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                {selectedCompany.logo ? (
                  <img
                    src={`${API}/uploads/company/logos/${selectedCompany.logo}`}
                    alt={selectedCompany.company_name}
                    className="w-20 h-20 rounded-xl object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                    {selectedCompany.company_name?.charAt(0) || "C"}
                  </div>
                )}
                <div>
                  <h4 className="text-2xl font-bold text-gray-800">
                    {selectedCompany.company_name}
                  </h4>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                      selectedCompany.status || "pending"
                    )}`}
                  >
                    {getStatusIcon(selectedCompany.status || "pending")}
                    {selectedCompany.status || "pending"}
                  </span>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailRow
                  icon={<Building2 size={18} className="text-gray-400" />}
                  label="Company Name"
                  value={selectedCompany.company_name}
                />
                <DetailRow
                  icon={<MapPin size={18} className="text-gray-400" />}
                  label="Location"
                  value={selectedCompany.company_location}
                />
                <DetailRow
                  icon={<Globe size={18} className="text-gray-400" />}
                  label="Website"
                  value={
                    selectedCompany.website ? (
                      <a
                        href={selectedCompany.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {selectedCompany.website}
                      </a>
                    ) : (
                      "-"
                    )
                  }
                />
                <DetailRow
                  icon={<Mail size={18} className="text-gray-400" />}
                  label="Recruiter Email"
                  value={selectedCompany.recruiter_email}
                />
                <DetailRow
                  icon={<Clock size={18} className="text-gray-400" />}
                  label="Registered At"
                  value={
                    selectedCompany.created_at
                      ? new Date(selectedCompany.created_at).toLocaleDateString()
                      : "-"
                  }
                />
              </div>

              {/* Verification Info */}
              {selectedCompany.verification_id && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <p className="text-sm font-semibold text-blue-700 mb-2">Verification Info</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-600">Verification ID:</span>
                      <span className="text-blue-900">{selectedCompany.verification_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-600">Verification Status:</span>
                      <span className="text-blue-900 capitalize">{selectedCompany.status}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    updateStatus(selectedCompany.company_id, "approved");
                    closeModal();
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition"
                >
                  <CheckCircle size={18} />
                  Approve
                </button>
                <button
                  onClick={() => {
                    updateStatus(selectedCompany.company_id, "rejected");
                    closeModal();
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition"
                >
                  <XCircle size={18} />
                  Reject
                </button>
              </div>
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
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

const DetailRow = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition">
    <div className="mt-0.5">{icon}</div>
    <div>
      <p className="text-xs text-gray-500 font-medium">{label}</p>
      <p className="text-gray-800 font-semibold">{value || "-"}</p>
    </div>
  </div>
);

export default CompanyManage;
