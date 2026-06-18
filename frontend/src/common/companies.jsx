import { Building2, ChevronRight, Briefcase, MapPin, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const Companies = ({ companies = [], activeCompanyId = null, onCompanyClick }) => {
  const API = import.meta.env.VITE_API_URL;

  if (companies.length === 0) return null;

  return (
    <section className="py-12 bg-slate-50 border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-600 mb-2">
              Companies
            </p>
            <h2 className="text-xl font-bold text-slate-900">Top companies hiring now</h2>
          </div>
          <Link
            to="/companies"
            className="text-sm font-semibold text-emerald-700 hover:underline inline-flex items-center gap-0.5"
          >
            View all
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {companies.map((c) => {
            const isActive = activeCompanyId === c.id;

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onCompanyClick?.(c)}
                className={`shrink-0 w-56 rounded-2xl p-4 text-left border transition-all ${
                  isActive
                    ? "border-emerald-500 bg-emerald-50/70 shadow-md shadow-emerald-100"
                    : "bg-white border-slate-200 hover:border-emerald-200 hover:shadow-md"
                }`}
              >
                <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-white border border-slate-100 flex items-center justify-center overflow-hidden shadow-sm">
                  {c.logo ? (
                    <img
                      src={`${API}/uploads/recruiter/documents/${c.logo}`}
                      alt={c.company_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="w-6 h-6 text-slate-300" />
                  )}
                </div>
                <p className="font-semibold text-sm text-slate-900 truncate">{c.company_name}</p>
                <p className="text-xs text-slate-500 mt-0.5 truncate inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {c.location || "India"}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-semibold">
                    <Briefcase className="w-3 h-3" />
                    Verified employer
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    Open
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Companies;
