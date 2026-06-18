import { useNavigate } from "react-router-dom";
import { User, LogOut, Search } from "lucide-react";

const CandidateNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 h-16 flex items-center justify-between px-6 border-b border-slate-200 bg-white/90 backdrop-blur shadow-sm shadow-slate-200/60">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-linear-to-br from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-400/20">
          <User size={18} />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-slate-900 leading-none">Candidate Portal</h1>
          <p className="mt-0.5 text-xs text-slate-500">Find jobs, apply, and manage your profile</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-700 ring-1 ring-blue-100 hover:bg-blue-100"
        >
          <Search size={14} />
          Public
        </button>

        <button
          onClick={() => navigate('/jobs')}
          className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-100 hover:bg-slate-100"
        >
          <Search size={14} />
          Jobs
        </button>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-sm font-medium text-rose-600 ring-1 ring-rose-200 hover:bg-rose-100"
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </header>
  );
};

export default CandidateNavbar;
