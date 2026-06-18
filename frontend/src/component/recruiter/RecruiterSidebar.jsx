import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `block rounded-xl px-3 py-2 text-sm transition-all ${
    isActive
      ? "bg-blue-50 text-blue-700 ring-1 ring-blue-100"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

const RecruiterSidebar = () => {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 p-5">
      <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <h2 className="text-lg font-bold text-slate-900">Recruiter Panel</h2>
        <p className="mt-1 text-xs text-slate-500">Quick access to recruiter workflows</p>
      </div>

      <nav className="space-y-2">
         <NavLink to="/recruiter/profile" className={linkClass}>
          profile
        </NavLink>

        <NavLink to="/recruiter/dashboard" className={linkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/recruiter/company" className={linkClass}>
          Company
        </NavLink>

        <NavLink to="/recruiter/post-job" className={linkClass}>
          Post Job
        </NavLink>

        <NavLink to="/recruiter/jobs" className={linkClass}>
          My Jobs
        </NavLink>

        <NavLink to="/recruiter/applicants" className={linkClass}>
          Applicants
        </NavLink>

         
      </nav>
    </aside>
  );
};

export default RecruiterSidebar;
