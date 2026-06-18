import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, MapPin, Search, ShieldCheck, Briefcase } from "lucide-react";
import Companies from "./companies";

const API = import.meta.env.VITE_API_URL;

const CompaniesPage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    axios
      .get(`${API}/api/public/home`)
      .then((res) => {
        setData(res.data);
        setSelectedCompany(res.data?.companies?.[0] || null);
      })
      .catch((err) => console.error("Companies page error:", err))
      .finally(() => setLoading(false));
  }, []);

  const activeCompany = selectedCompany || data?.companies?.[0] || null;
  const openingCount = activeCompany
    ? (data?.jobs || []).filter((job) => job.company_name === activeCompany.company_name).length
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-[3px] border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-600 mb-3">
            Companies
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
                Browse companies with a clean candidate view.
              </h1>
              <p className="mt-4 text-slate-600 text-base sm:text-lg">
                Use the same verified company data from the home page, then jump straight into jobs from the employer you want.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/jobs")}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-700"
            >
              <Search className="w-4 h-4" />
              Search jobs
            </button>
          </div>
        </div>
      </section>

      <Companies
        companies={data?.companies || []}
        activeCompanyId={activeCompany?.id}
        onCompanyClick={setSelectedCompany}
      />

      {activeCompany && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
              <div className="rounded-3xl border border-slate-200 bg-slate-900 p-8 text-white">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                    {activeCompany.logo ? (
                      <img
                        src={`${API}/uploads/recruiter/documents/${activeCompany.logo}`}
                        alt={activeCompany.company_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Building2 className="w-7 h-7 text-white/40" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-300 mb-2">
                      Normal company info
                    </p>
                    <h2 className="text-2xl font-bold">{activeCompany.company_name}</h2>
                    <p className="mt-1 text-sm text-slate-300 inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      {activeCompany.location || "Location not available"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Open jobs</p>
                    <p className="mt-1 text-2xl font-bold">{openingCount}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Profile type</p>
                    <p className="mt-1 text-2xl font-bold">Verified</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Search path</p>
                    <p className="mt-1 text-2xl font-bold">Fast</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={`/jobs?q=${encodeURIComponent(activeCompany.company_name)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-400"
                  >
                    Browse this company’s jobs
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-slate-200">
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                    Candidate-first profile view
                  </span>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-600 mb-2">
                    What you can do
                  </p>
                  <p className="text-sm leading-6 text-slate-600">
                    Click a company card to see a normal company summary, then jump into the jobs page with the company name already loaded into search.
                  </p>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm mb-3">
                    <Briefcase className="w-4 h-4" />
                    Company browser
                  </div>
                  <p className="text-sm text-slate-600 leading-6">
                    The public navbar and footer links now land here, so the companies route feels complete instead of empty.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default CompaniesPage;