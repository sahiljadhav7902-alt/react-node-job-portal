import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import RecruiterNavbar from "../../component/recruiter/RecruiterNavbar";
import RecruiterSidebar from "../../component/recruiter/RecruiterSidebar";

const RecruiterLayout = () => {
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
      {/* TOP NAVBAR */}
      <RecruiterNavbar />

      <div className="flex">
        {/* SIDEBAR */}
        <RecruiterSidebar />

        {/* PAGE CONTENT */}
        <main className="flex-1 p-6 md:p-8 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.08),transparent_34%),linear-gradient(180deg,rgba(248,250,252,1)_0%,rgba(241,245,249,1)_100%)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default RecruiterLayout;
