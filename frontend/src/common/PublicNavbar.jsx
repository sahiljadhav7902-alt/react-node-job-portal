import { Link, useLocation, useNavigate } from "react-router-dom";
import { Briefcase, Menu, X, ChevronDown } from "lucide-react";
import { useState } from "react";

const PublicNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null;

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-emerald-100 bg-white/90 shadow-sm backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded bg-emerald-600 flex items-center justify-center shadow-sm shadow-emerald-600/20">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">
              new<span className="text-emerald-600">journey</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6 ml-10">
            <Link
              to="/jobs"
              className={`text-[13px] font-semibold py-4 border-b-2 transition-colors ${
                location.pathname === "/jobs"
                  ? "text-emerald-600 border-emerald-600"
                  : "text-slate-700 border-transparent hover:text-emerald-600"
              }`}
            >
              Jobs
            </Link>
            <Link
              to="/companies"
              className={`text-[13px] font-semibold py-4 border-b-2 transition-colors ${
                location.pathname === "/companies"
                  ? "text-emerald-600 border-emerald-600"
                  : "text-slate-700 border-transparent hover:text-emerald-600"
              }`}
            >
              Companies
            </Link>
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-4 ml-auto">
            {!token ? (
              <>
                <Link to="/login" className="text-[13px] font-semibold text-emerald-700 hover:text-emerald-800">Login</Link>
                <Link to="/register" className="text-[13px] font-semibold px-5 py-2 rounded-full bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700">Register</Link>
              </>
            ) : (
              <>
                <Link to={role === 'recruiter' ? '/recruiter' : role === 'admin' ? '/admin' : '/candidate'} className="text-[13px] font-semibold text-slate-700 hover:text-emerald-600">Dashboard</Link>
                <button onClick={handleLogout} className="text-[13px] font-semibold px-4 py-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200">Logout</button>
              </>
            )}
          </div>

          {/* Mobile */}
          <button
            className="md:hidden p-2 text-slate-600 cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-emerald-100 bg-white/95 px-4 pb-4 pt-2 backdrop-blur">
          <Link to="/jobs" onClick={() => setMobileOpen(false)} className="block border-b border-emerald-50 py-3 text-sm font-medium text-slate-700">Jobs</Link>
          <Link to="/companies" onClick={() => setMobileOpen(false)} className="block border-b border-emerald-50 py-3 text-sm font-medium text-slate-700">Companies</Link>
          <div className="mt-3 flex gap-2">
            {!token ? (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full border border-emerald-200 py-2.5 text-center text-sm font-semibold text-emerald-700">Login</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full bg-emerald-600 py-2.5 text-center text-sm font-semibold text-white">Register</Link>
              </>
            ) : (
              <>
                <Link to={role === 'recruiter' ? '/recruiter' : role === 'admin' ? '/admin' : '/candidate'} onClick={() => setMobileOpen(false)} className="flex-1 rounded-full border border-emerald-100 py-2.5 text-center text-sm font-semibold text-slate-700">Dashboard</Link>
                <button onClick={() => { setMobileOpen(false); localStorage.clear(); navigate('/'); }} className="flex-1 rounded-full bg-slate-100 py-2.5 text-center text-sm font-semibold text-slate-700">Logout</button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default PublicNavbar;
