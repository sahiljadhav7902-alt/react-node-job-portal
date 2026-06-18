import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  FileCheck,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Building,
  FileX,
} from "lucide-react";

const AdminSidebar = ({ isOpen, onClose }) => {
  const location = useLocation();

  const [openSections, setOpenSections] = useState({
    jobs: location.pathname.includes("/admin/job-"),
    company: location.pathname.includes("/admin/company"),
    verification: location.pathname.includes("/admin/verification"),
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const menuItems = [
    {
      to: "/admin/dashboard",
      icon: <LayoutDashboard size={20} />,
      label: "Dashboard",
      color: "from-blue-500 to-cyan-500",
    },
    {
      to: "/admin/users",
      icon: <Users size={20} />,
      label: "User Management",
      color: "from-purple-500 to-pink-500",
    },
    {
      type: "section",
      icon: <Briefcase size={20} />,
      label: "Jobs",
      color: "from-orange-500 to-red-500",
      key: "jobs",
      children: [
        { to: "/admin/job-verification", icon: <FileCheck size={16} />, label: "Job Verification" },
        { to: "/admin/job-manage", icon: <Briefcase size={16} />, label: "Job Management" },
       
      ],
    },
    {
      type: "section",
      icon: <Building2 size={20} />,
      label: "Companies",
      color: "from-green-500 to-emerald-500",
      key: "company",
      children: [
        { to: "/admin/company-verification", icon: <UserCheck size={16} />, label: "Company Verification" },
        { to: "/admin/company-manage", icon: <Building size={16} />, label: "Company Management" },
      ],
    },
    {
      type: "section",
      icon: <UserCheck size={20} />,
      label: "Verifications",
      color: "from-indigo-500 to-purple-500",
      key: "verification",
      children: [
        { to: "/admin/candidate-verification", icon: <UserCheck size={16} />, label: "Candidate Verification" },
        { to: "/admin/recruiter-verification", icon: <Users size={16} />, label: "Recruiter Verification" },
      ],
    },
    {
      to: "/admin/reports",
      icon: <BarChart3 size={20} />,
      label: "Reports & Analytics",
      color: "from-teal-500 to-blue-500",
    },
    {
      type: "section",
      icon: <FileX size={20} />,
      label: "Data",
      color: "from-rose-500 to-pink-500",
      key: "data",
      children: [
        { to: "/admin/data", icon: <FileX size={16} />, label: "Data Dashboard" },
        { to: "/admin/skills", icon: <Briefcase size={16} />, label: "Skills" },
        { to: "/admin/categories", icon: <Building size={16} />, label: "Categories" },
        { to: "/admin/search-logs", icon: <BarChart3 size={16} />, label: "Search Logs" },
      ],
    },
    // {
    //   to: "/admin/settings",
    //   icon: <Settings size={20} />,
    //   label: "Settings",
    //   color: "from-gray-500 to-slate-500",
    // },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-16 bottom-0 w-72 bg-white border-r border-gray-200 shadow-xl overflow-y-auto transition-transform duration-300 z-40 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 space-y-2">
          <div className="pb-4 mb-4 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Main Menu
            </p>
          </div>

          {menuItems.map((item) => {
            if (item.type === "section") {
              return (
                <div key={item.key} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleSection(item.key)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm transition-all hover:bg-gray-50"
                  >
                    <span className="flex items-center gap-3">
                      <span className={`p-2 rounded-lg bg-gradient-to-r ${item.color} text-white`}>
                        {item.icon}
                      </span>
                      <span className="font-medium text-gray-700">{item.label}</span>
                    </span>

                    {openSections[item.key] ? (
                      <ChevronUp size={16} className="text-gray-400" />
                    ) : (
                      <ChevronDown size={16} className="text-gray-400" />
                    )}
                  </button>

                  {openSections[item.key] && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-100 pl-2">
                      {item.children.map((child) => (
                        <SubSideItem
                          key={child.to}
                          to={child.to}
                          icon={child.icon}
                          label={child.label}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <SideItem
                key={item.to}
                to={item.to}
                icon={item.icon}
                label={item.label}
                color={item.color}
              />
            );
          })}
        </div>
      </aside>
    </>
  );
};

/* =========================
   SIDE ITEM
========================= */
const SideItem = ({ to, icon, label, color }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all mb-1 ${
          isActive
            ? `bg-gradient-to-r ${color} text-white shadow-lg`
            : "hover:bg-gray-50 text-gray-600"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className={`p-2 rounded-lg ${isActive ? "bg-white/20" : "bg-gray-100"}`}>
            {icon}
          </span>
          <span className="font-medium">{label}</span>
        </>
      )}
    </NavLink>
  );
};

/* =========================
   SUB ITEM
========================= */
const SubSideItem = ({ to, icon, label }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
          isActive
            ? "bg-blue-50 text-blue-600 font-medium"
            : "hover:bg-gray-50 text-gray-600"
        }`
      }
    >
      <span className="text-gray-400">{icon}</span>
      <span>{label}</span>
    </NavLink>
  );
};

export default AdminSidebar;