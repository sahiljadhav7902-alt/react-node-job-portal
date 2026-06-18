import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Edit3, RefreshCw, Search, Trash2, Plus, X } from "lucide-react";

const SkillsManage = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: "", slug: "", category: "" });

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${API}/api/admin/skills`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSkills(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load skills.");
      setSkills([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, [API, token]);

  const resetForm = () => {
    setEditingId(null);
    setFormData({ name: "", slug: "", category: "" });
    setFormError("");
  };

  const handleEdit = (skill) => {
    setEditingId(skill.id);
    setFormData({
      name: skill.name || "",
      slug: skill.slug || "",
      category: skill.category || "",
    });
    setFormError("");
    setFormSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (skill) => {
    const ok = window.confirm(`Delete skill \"${skill.name}\"?`);
    if (!ok) return;

    try {
      setError("");
      setFormError("");
      setFormSuccess("");
      await axios.delete(`${API}/api/admin/skills/${skill.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFormSuccess("Skill deleted successfully.");
      if (editingId === skill.id) resetForm();
      await fetchSkills();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to delete skill.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFormError("");
      setFormSuccess("");

      const payload = {
        name: formData.name,
        slug: formData.slug,
        category: formData.category,
      };

      if (editingId) {
        await axios.put(`${API}/api/admin/skills/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFormSuccess("Skill updated successfully.");
      } else {
        await axios.post(`${API}/api/admin/skills`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFormSuccess("Skill created successfully.");
      }

      resetForm();
      await fetchSkills();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save skill.");
    } finally {
      setSaving(false);
    }
  };

  const filteredSkills = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return skills;

    return skills.filter((skill) =>
      [skill.name, skill.slug, skill.category]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(q))
    );
  }, [skills, searchTerm]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading skills...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-gray-800">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Skills</h2>
          <p className="text-sm text-gray-500">
            Manage the master skill list used across jobs and profiles.
          </p>
        </div>
        <button
          onClick={fetchSkills}
          className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              {editingId ? "Edit Skill" : "Add Skill"}
            </h3>
            <p className="text-sm text-gray-500">Create, update, or remove skills.</p>
          </div>
          {editingId && (
            <button
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <X size={16} /> Cancel
            </button>
          )}
        </div>

        {formError && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        {formSuccess && (
          <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {formSuccess}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              placeholder="React"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Slug</label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              placeholder="react"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              placeholder="Frontend"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Plus size={16} /> {saving ? "Saving..." : editingId ? "Update Skill" : "Add Skill"}
            </button>
          </div>
        </form>
      </div>

      <div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search skills by name, slug, or category"
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow">
        <table className="w-full table-auto text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Name</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Slug</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Category</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Created</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSkills.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-4 py-10 text-center text-gray-500">
                  No skills found.
                </td>
              </tr>
            ) : (
              filteredSkills.map((skill) => (
                <tr key={skill.id} className="border-t">
                  <td className="px-4 py-3 text-gray-800">{skill.name}</td>
                  <td className="px-4 py-3 text-gray-600">{skill.slug}</td>
                  <td className="px-4 py-3 text-gray-600">{skill.category || "-"}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {skill.created_at ? new Date(skill.created_at).toLocaleDateString() : "-"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(skill)}
                        className="inline-flex items-center gap-2 rounded-md border px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <Edit3 size={14} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(skill)}
                        className="inline-flex items-center gap-2 rounded-md border px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SkillsManage;
