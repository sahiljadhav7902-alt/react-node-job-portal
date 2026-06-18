import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import CandidateNavbar from "../../component/candidate/CandidateNavbar";
import CandidateSidebar from "../../component/candidate/CandidateSidebar";


const CandidateLayout  = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <CandidateNavbar />
      <div className="flex">
        <CandidateSidebar />
        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CandidateLayout;
