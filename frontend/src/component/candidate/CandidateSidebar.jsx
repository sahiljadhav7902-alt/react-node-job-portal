import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `block rounded-xl px-3 py-2 text-sm transition-all ${
    isActive
      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

const CandidateSidebar = () => {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 p-5">
      <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <h2 className="text-lg font-bold text-slate-900">Candidate Panel</h2>
        <p className="mt-1 text-xs text-slate-500">Profile, applications, saved jobs</p>
      </div>

      <nav className="space-y-2">
        <NavLink to="/" className={linkClass}>
          Public Home
        </NavLink>

        <NavLink to="/candidate/dashboard" className={linkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/candidate/profile" className={linkClass}>
          Profile
        </NavLink>

        <NavLink to="/candidate/applications" className={linkClass}>
          Applications
        </NavLink>

        <NavLink to="/jobs" className={linkClass}>
          Browse Jobs
        </NavLink>

        <NavLink to="/candidate/saved-jobs" className={linkClass}>
          Saved Jobs
        </NavLink>
      </nav>
    </aside>
  );
};

export default CandidateSidebar;
