import { Routes, Route, Navigate } from "react-router-dom";

/* ================= PUBLIC ================= */
import Home from "./common/Home.jsx";
import CompaniesPage from "./common/CompaniesPage.jsx";
import JobList from "./common/Jobs.jsx";
import JobDetails from "./common/JobDetails.jsx";
import CommonLogin from "./common/commonLogin.jsx";
import CommonRegister from "./common/commonRegister.jsx";

/* ================= PROTECTION ================= */
import ProtectedRoute from "./component/common/ProtectedRoute.jsx";

/* ================= ADMIN ================= */
import AdminLayout from "./pages/admin/AdminLayout.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUser from "./pages/admin/AdminUser.jsx";
import VerificationJob from "./pages/admin/VerificationJob.jsx";
import VerificationCompany from "./pages/admin/VerificationCompany.jsx";
import VerificationCandidate from "./pages/admin/VerificationCandidate.jsx";
import VerificationRecruiter from "./pages/admin/VerificationRecruiter.jsx";
import Areport from "./pages/admin/Areport.jsx";
import JobManage from "./pages/admin/JobManage.jsx";
import SkillsManage from "./pages/admin/SkillsManage.jsx";
import CategoriesManage from "./pages/admin/CategoriesManage.jsx";
import SearchLogs from "./pages/admin/SearchLogs.jsx";
import AdminData from "./pages/admin/AdminData.jsx";

/* ================= CANDIDATE ================= */
import CandidateLayout from "./pages/candidate/CandidateLayout.jsx";
import CandidateProfile from "./pages/candidate/CCompleProfile.jsx";
import CandidateDashboard from "./pages/candidate/CandidateDashboard.jsx";
import CandidateDocuments from "./pages/candidate/CandidateDocuments.jsx";
import CandidateApplications from "./pages/candidate/CandidateApplications.jsx";
import CandidateSavedJobs from "./pages/candidate/CandidateSavedJobs.jsx";
/* ================= RECRUITER ================= */
import RecruiterLayout from "./pages/recruiter/RecruiterLayout.jsx";
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard.jsx";
import RecruiterProfile from "./pages/recruiter/RecruiterProfile.jsx";
import RecruiterCompany from "./pages/recruiter/RecruiterCompany.jsx";
import RecruiterPostJob from "./pages/recruiter/RecruiterPostJob.jsx";
import RecruiterJobs from "./pages/recruiter/RecruiterJobs.jsx";
import RecruiterApplicants from "./pages/recruiter/RecruiterApplicants.jsx";
import PublicLayout from "./common/PublicLayout.jsx";
import CompanyManage from "./pages/admin/CompanyManage.jsx";

function App() {
  return (
    <Routes>
      {/* ================= PUBLIC / SEO ================= */}
      {/* ================= PUBLIC ================= */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route path="/jobs" element={<JobList />} />
        <Route path="/jobs/:jobId" element={<JobDetails />} />
      </Route>

      <Route path="/login" element={<CommonLogin />} />
      <Route path="/register" element={<CommonRegister />} />


      {/* ================= ADMIN ================= */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUser />} />
        <Route path="job-manage" element={<JobManage />} />
        <Route path="job-verification" element={<VerificationJob />} />
        <Route path="company-manage" element={<CompanyManage />} />
        <Route path="company-verification" element={<VerificationCompany />} />
        <Route path="candidate-verification" element={<VerificationCandidate />} />
        <Route path="recruiter-verification" element={<VerificationRecruiter />} />
        <Route path="reports" element={<Areport />} />
        <Route path="data" element={<AdminData />} />
        <Route path="skills" element={<SkillsManage />} />
        <Route path="categories" element={<CategoriesManage />} />
        <Route path="search-logs" element={<SearchLogs />} />
      </Route>

      {/* ================= CANDIDATE ================= */}
      <Route
        path="/candidate"
        element={
          <ProtectedRoute allowedRoles={["candidate"]}>
            <CandidateLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<CandidateDashboard />} />
        <Route path="profile" element={<CandidateProfile />} />
        <Route path="applications" element={<CandidateApplications />} />
        <Route path="documents" element={<CandidateDocuments />} />
        <Route path="saved-jobs" element={<CandidateSavedJobs />} />
      </Route>

      {/* ================= RECRUITER ================= */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute allowedRoles={["recruiter"]}>
            <RecruiterLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="profile" element={<RecruiterProfile />} />
        <Route path="dashboard" element={<RecruiterDashboard />} />
        <Route path="company" element={<RecruiterCompany />} />
        <Route path="post-job" element={<RecruiterPostJob />} />
        <Route path="jobs" element={<RecruiterJobs />} />
        <Route path="jobs/edit/:jobId" element={<RecruiterPostJob />} />
        <Route path="applicants" element={<RecruiterApplicants />} />
      </Route>

      {/* ================= FALLBACK ================= */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
