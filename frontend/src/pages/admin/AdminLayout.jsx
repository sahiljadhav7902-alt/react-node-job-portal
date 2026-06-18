import React, { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import AdminNavbar from "../../component/admin/AdminNavbar";
import AdminSidebar from "../../component/admin/AdminSidebar";
import AdminFooter from "../../component/admin/AdminFooter";

const AdminLayout = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-white to-slate-100 text-gray-800">
      {/* Navbar */}
      <AdminNavbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

      {/* Body */}
      <div className="flex pt-16 min-h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Content */}
        <main className="flex-1 ml-0 lg:ml-72 p-6 transition-all duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
