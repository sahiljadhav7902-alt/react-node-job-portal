import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AdminUser = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(8);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setError("");
        const res = await axios.get(`${API}/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load users. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [API, token]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter, statusFilter]);

  const toggleStatus = async (id, is_active) => {
    const nextStatus = is_active ? 0 : 1;

    try {
      setUpdatingUserId(id);
      setError("");
      setMessage("");

      await axios.patch(
        `${API}/api/admin/user/${id}/status`,
        { is_active: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, is_active: nextStatus } : u))
      );
      setMessage(
        `User ${nextStatus === 1 ? "activated" : "deactivated"} successfully.`
      );
    } catch (err) {
      console.error(err);
      setError("Status update failed. Please try again.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch =
      query.length === 0 ||
      u.email?.toLowerCase().includes(query) ||
      u.role?.toLowerCase().includes(query) ||
      String(u.id).includes(query);

    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesStatus =
      statusFilter === "all" || String(u.is_active) === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  );

  const hasNoUsers = users.length === 0;
  const hasNoFilteredUsers = filteredUsers.length === 0;

  const getProfileStatus = (user) => {
    if (user.role === "candidate") {
      return user.candidate_profile_status || "incomplete";
    }

    if (user.role === "recruiter") {
      return user.recruiter_profile_status || "incomplete";
    }

    return "incomplete";
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "complete":
        return "bg-green-100 text-green-700 border-green-200";
      case "pending_review":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "rejected":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  if (loading) return <p className="text-gray-600 p-6">Loading...</p>;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-2">
      <h2 className="text-3xl font-bold mb-6 text-gray-700">User Management</h2>

      <div className="mb-4 flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 md:flex-row">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by email, role, or user ID"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 md:max-w-md"
          />

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 md:w-40"
          >
            <option value="all">All Roles</option>
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 md:w-40"
          >
            <option value="all">All Status</option>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </div>

        <div className="text-sm text-gray-500 md:text-right">
          Showing {filteredUsers.length} of {users.length} users
        </div>
      </div>

      {message && (
        <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {hasNoUsers ? (
        <div className="text-center text-gray-500 mt-16">
          No users found
        </div>
      ) : hasNoFilteredUsers ? (
        <div className="text-center text-gray-500 mt-16 rounded-lg border border-dashed border-gray-300 bg-white py-12">
          No users match your search or filter.
        </div>
      ) : (
        <div className="space-y-3">
          {paginatedUsers.map((u) => (
            <div
              key={u.id}
              className="bg-white px-4 py-3 rounded-lg flex justify-between items-center shadow-sm border border-gray-200"
            >
              <div>
                <p className="text-sm font-medium text-gray-800 leading-5">{u.email}</p>
                <p className="text-xs text-gray-500 capitalize leading-4">{u.role}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className={`inline-flex items-center rounded-full border px-2 py-1 font-medium ${getStatusClass(getProfileStatus(u))}`}>
                    {getProfileStatus(u)}
                  </span>

                  {u.role === "candidate" && u.full_name && (
                    <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2 py-1 font-medium text-blue-700">
                      {u.full_name}
                    </span>
                  )}

                  {u.role === "recruiter" && u.company_name && (
                    <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2 py-1 font-medium text-indigo-700">
                      {u.company_name}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => toggleStatus(u.id, u.is_active)}
                disabled={updatingUserId === u.id}
                className={`px-3 py-1.5 rounded text-white text-xs font-medium shadow ${
                  u.is_active ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
                } disabled:cursor-not-allowed disabled:bg-gray-400`}
              >
                {updatingUserId === u.id
                  ? "Updating..."
                  : u.is_active
                  ? "Deactivate"
                  : "Activate"}
              </button>
            </div>
          ))}

          {totalPages > 1 && (
            <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Page {safeCurrentPage} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={safeCurrentPage === 1}
                  className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={safeCurrentPage === totalPages}
                  className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminUser;
