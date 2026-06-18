import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  CircleDollarSign,
  Sparkles,
} from "lucide-react";

const RecruiterPostJob = () => {
  const API = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    job_type: "Full-time",
    remote_type: "",
    experience_level: "",
    category_id: "",
    salary_min: "",
    salary_max: "",
    application_deadline: "",
    skill_ids: [],
  });
  const [skillQuery, setSkillQuery] = useState("");
  const [skillOptions, setSkillOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [companyStatus, setCompanyStatus] = useState("loading");
  const [companyStatusError, setCompanyStatusError] = useState("");
  const [loadingJob, setLoadingJob] = useState(Boolean(jobId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const res = await axios.get(`${API}/api/public/skills`);
        setSkillOptions(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to load skills", err);
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API}/api/public/categories`);
        setCategoryOptions(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to load categories", err);
      }
    };

    const fetchCompanyStatus = async () => {
      try {
        const res = await axios.get(`${API}/api/recruiter/company`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCompanyStatus(res.data.profileStatus || res.data.status || "incomplete");
        setCompanyStatusError("");
      } catch (err) {
        if (err.response?.status === 404) {
          setCompanyStatus("incomplete");
        } else {
          console.error("Failed to load company status", err);
          setCompanyStatusError(err.response?.data?.message || "Failed to load company status");
        }
      }
    };

    fetchSkills();
    fetchCategories();
    fetchCompanyStatus();
  }, [API, token]);

  useEffect(() => {
    if (!jobId) return;

    const fetchJob = async () => {
      try {
        setError("");
        const res = await axios.get(`${API}/api/recruiter/jobs/${jobId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setForm({
          title: res.data?.title || "",
          description: res.data?.description || "",
          location: res.data?.location || "",
          job_type: res.data?.job_type || "Full-time",
          remote_type: res.data?.remote_type || "",
          experience_level: res.data?.experience_level || "",
          category_id: res.data?.category_id ?? "",
          salary_min: res.data?.salary_min ?? "",
          salary_max: res.data?.salary_max ?? "",
          application_deadline: res.data?.application_deadline
            ? String(res.data.application_deadline).slice(0, 10)
            : "",
          skill_ids: res.data?.skill_ids || [],
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load job.");
      } finally {
        setLoadingJob(false);
      }
    };

    fetchJob();
  }, [API, jobId, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addSkill = (skillId) => {
    setForm((prev) => {
      const current = Array.isArray(prev.skill_ids) ? prev.skill_ids : [];
      if (current.includes(skillId)) return prev;
      return { ...prev, skill_ids: [...current, skillId] };
    });
    setSkillQuery("");
  };

  const removeSkill = (skillId) => {
    setForm((prev) => ({
      ...prev,
      skill_ids: (prev.skill_ids || []).filter((s) => s !== skillId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jobId && companyStatus !== "complete") {
      setError(
        "You must add and verify your company before posting new jobs. Visit the company page to submit documentation."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (jobId) {
        await axios.put(`${API}/api/recruiter/jobs/${jobId}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post(`${API}/api/recruiter/jobs`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      navigate("/recruiter/jobs");
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Failed to save job.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingJob) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">
        Loading job form...
      </div>
    );
  }

  const summarySalary =
    form.salary_min || form.salary_max
      ? `${form.salary_min || "?"} - ${form.salary_max || "?"}`
      : "Set a salary range";

  return (
    <div className="max-w-6xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            {jobId ? "Edit Job" : "Post New Job"}
          </h2>
          <p className="text-sm text-slate-500">
            Build the job in a simple flow, then publish it for review.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/recruiter/jobs")}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to Jobs
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow-sm">
          {error}
        </div>
      )}

      {companyStatusError && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow-sm">
          {companyStatusError}
        </div>
      )}

      {!jobId && companyStatus && companyStatus !== "complete" && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 shadow-sm">
          <div className="mb-2">
            {companyStatus === "loading" ? (
              "Checking company verification status..."
            ) : companyStatus === "incomplete" ? (
              "You need to add your company and submit it for verification before posting jobs."
            ) : companyStatus === "pending_review" ? (
              "Your company is pending verification. Jobs can be posted once the company is approved."
            ) : companyStatus === "rejected" ? (
              "Your company verification was rejected. Please update your company documentation and resubmit."
            ) : (
              "Your company is not approved for job posting yet."
            )}
          </div>
          {companyStatus !== "loading" && (
            <button
              type="button"
              onClick={() => navigate("/recruiter/company")}
              className="rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
            >
              View company details
            </button>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_0.9fr]">
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-6 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Job Details</h3>
              <p className="text-sm text-slate-500">
                Keep the title, description, and location clear and specific.
              </p>
            </div>
            <div className="rounded-2xl bg-blue-50 p-3 text-blue-700">
              <BriefcaseBusiness size={20} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">Job Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300 focus:bg-white"
                placeholder="Senior Frontend Developer"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="6"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300 focus:bg-white"
                placeholder="Describe responsibilities, tech stack, and what success looks like..."
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Location</label>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-blue-300 focus-within:bg-white">
                <MapPin size={16} className="text-slate-400" />
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  className="w-full bg-transparent text-slate-900 outline-none"
                  placeholder="Remote / Mumbai / Hybrid"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Job Type</label>
              <select
                name="job_type"
                value={form.job_type}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300 focus:bg-white"
                required
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Remote Type</label>
              <select
                name="remote_type"
                value={form.remote_type}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300 focus:bg-white"
              >
                <option value="">Select remote type</option>
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Experience Level</label>
              <select
                name="experience_level"
                value={form.experience_level}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300 focus:bg-white"
              >
                <option value="">Select experience level</option>
                <option value="entry">Entry</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
                <option value="lead">Lead</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Category</label>
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300 focus:bg-white"
                required
              >
                <option value="">Select category</option>
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">Required Skills</label>
              <p className="mb-3 text-xs text-slate-500">
                Click a skill to add it. Click again on a selected skill to remove it.
              </p>

              <div className="mb-3 flex items-center gap-2">
                <input
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="Filter skills..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-slate-900 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSkillQuery("")}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                >
                  Clear
                </button>
              </div>

              <div className="mb-3 flex flex-wrap items-center gap-2">
                {(form.skill_ids || []).map((sid) => {
                  const skill = skillOptions.find((option) => option.id === sid) || {
                    id: sid,
                    name: `#${sid}`,
                  };
                  return (
                    <span
                      key={sid}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm"
                    >
                      <span>{skill.name}</span>
                        <button
                        type="button"
                        onClick={() => removeSkill(sid)}
                        className="text-rose-600"
                      >
                        ✕
                      </button>
                    </span>
                  );
                })}
              </div>

              <div className="max-h-56 overflow-auto rounded-2xl border border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Click to add
                  </p>
                  <p className="text-xs text-slate-400">
                    {skillOptions.length} skills available
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {skillOptions
                    .filter((skill) =>
                      skill.name.toLowerCase().includes(skillQuery.trim().toLowerCase())
                    )
                    .map((skill) => {
                      const selected = (form.skill_ids || []).includes(skill.id);
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => (selected ? removeSkill(skill.id) : addSkill(skill.id))}
                          className={`rounded-full border px-3 py-2 text-sm transition ${
                            selected
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                          }`}
                        >
                          {skill.name}
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Application Deadline</label>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-blue-300 focus-within:bg-white">
                <CalendarDays size={16} className="text-slate-400" />
                <input
                  name="application_deadline"
                  value={form.application_deadline}
                  onChange={handleChange}
                  type="date"
                  className="w-full bg-transparent text-slate-900 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-3xl bg-slate-50 p-5">
            <div className="mb-3 flex items-center gap-2">
              <CircleDollarSign size={18} className="text-blue-600" />
              <h4 className="font-semibold text-slate-900">Salary Range</h4>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Min Salary</label>
                <input
                  name="salary_min"
                  value={form.salary_min}
                  onChange={handleChange}
                  type="number"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300"
                  placeholder="500000"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Max Salary</label>
                <input
                  name="salary_max"
                  value={form.salary_max}
                  onChange={handleChange}
                  type="number"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-300"
                  placeholder="900000"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={saving || (!jobId && companyStatus !== "complete")}
              className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : jobId ? "Update Job" : "Submit Job"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/recruiter/jobs")}
              className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>

        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 rounded-3xl bg-linear-to-br from-blue-50 to-cyan-50 p-5">
            <div className="mb-3 flex items-center gap-2 text-blue-700">
              <Sparkles size={18} />
              <h3 className="font-semibold">Posting tips</h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-600">
              <li>Use a title that matches the search phrase candidates would type.</li>
              <li>Keep the description specific: stack, responsibilities, and location.</li>
              <li>Use the backend-loaded category list so the job is classified correctly.</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <h4 className="mb-3 font-semibold text-slate-900">Preview</h4>
            <div className="space-y-3 text-sm text-slate-700">
              <div>
                <p className="text-slate-500">Title</p>
                <p className="font-medium text-slate-900">{form.title || "Your job title"}</p>
              </div>
              <div>
                <p className="text-slate-500">Category</p>
                <p className="font-medium text-slate-900">
                  {categoryOptions.find((category) => String(category.id) === String(form.category_id))?.name || "Select a category"}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Location</p>
                <p className="font-medium text-slate-900">{form.location || "Location"}</p>
              </div>
              <div>
                <p className="text-slate-500">Type</p>
                <p className="font-medium text-slate-900">{form.job_type}</p>
              </div>
              <div>
                <p className="text-slate-500">Salary</p>
                <p className="font-medium text-slate-900">{summarySalary}</p>
              </div>
              <div>
                <p className="text-slate-500">Deadline</p>
                <p className="font-medium text-slate-900">
                  {form.application_deadline || "Not selected"}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default RecruiterPostJob;
