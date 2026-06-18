import { useNavigate } from "react-router-dom";
import { BriefcaseBusiness, LogOut } from "lucide-react";

const RecruiterNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();    
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 h-16 flex items-center justify-between px-6 border-b border-slate-200 bg-white/90 backdrop-blur shadow-sm shadow-slate-200/60">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
          <BriefcaseBusiness size={18} />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-slate-900 leading-none">
            Recruiter Console
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Manage jobs, applicants, and company verification
          </p>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-sm font-medium text-rose-600 ring-1 ring-rose-200 hover:bg-rose-100"
      >
        <LogOut size={14} />
        Logout
      </button>
    </header>
  );
};

export default RecruiterNavbar;
