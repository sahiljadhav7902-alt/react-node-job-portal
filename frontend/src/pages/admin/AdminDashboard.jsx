import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Briefcase,
  FileCheck,
  Building2,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  AlertCircle,
  UserCheck,
  Building,
  ChevronRight,

} from "lucide-react";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    axios
      .get(`${API}/api/admin/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setDashboardData(res.data);
        setLoading(false);
        // console.log("Dashboard Data:", res.data);
      })
      .catch(() => {
        localStorage.clear();
        navigate("/login");
      });
  }, [navigate, API]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  const statsCards = [
    {
      title: "Total Users",
      value: dashboardData.totalUsers,
      icon: <Users size={24} />,
      color: "from-blue-500 to-cyan-500",
      
      trendUp: true,
    },
    {
      title: "Total Jobs",
      value: dashboardData.totalJobs,
      icon: <Briefcase size={24} />,
      color: "from-purple-500 to-pink-500",
    
      trendUp: true,
    },
    {
      title: "Applications",
      value: dashboardData.totalApplications,
      icon: <FileCheck size={24} />,
      color: "from-orange-500 to-red-500",
      
      trendUp: true,
    },
    {
      title: "Companies",
      value: dashboardData.approvedCompanies,
      icon: <Building2 size={24} />,
      color: "from-green-500 to-emerald-500",
    
      trendUp: true,
    },
  ];

  const quickActions = [
    { label: "Verify Candidates", to: "/admin/candidate-verification", icon: <UserCheck size={20} />, color: "bg-blue-500" },
    { label: "Verify Recruiters", to: "/admin/recruiter-verification", icon: <Users size={20} />, color: "bg-purple-500" },
    { label: "Verify Jobs", to: "/admin/job-verification", icon: <Briefcase size={20} />, color: "bg-orange-500" },
    { label: "Verify Companies", to: "/admin/company-verification", icon: <Building size={20} />, color: "bg-green-500" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            Welcome back,{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {dashboardData.userData.full_name}
            </span>
          </h2>
          <p className="text-gray-500 mt-1">Here's what's happening today</p>
        </div>
        
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm font-medium">{stat.title}</p>
                <h3 className="text-3xl font-bold mt-2 text-gray-800">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} text-white`}>
                {stat.icon}
              </div>
            </div>
     
          </div>
        ))}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.to)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition group"
              >
                <div className={`${action.color} text-white p-2 rounded-lg group-hover:scale-110 transition-transform`}>
                  {action.icon}
                </div>
                <span className="font-medium text-gray-700">{action.label}</span>
                <ChevronRight className="ml-auto text-gray-400 group-hover:text-gray-600" size={18} />
              </button>
            ))}
          </div>
        </div>

        {/* Pending Items */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Pending Approvals</h3>
          <div className="space-y-3">
            <PendingItem
              type="Jobs"
              count={dashboardData.totalPendingJobs}
              icon={<Briefcase size={18} />}
              color="text-orange-500"
              bgColor="bg-orange-50"
              to="/admin/job-verification"
            />
            <PendingItem
              type="Candidates"
              count={dashboardData.totalPendingUsers }
              icon={<UserCheck size={18} />}
              color="text-blue-500"
              bgColor="bg-blue-50"
              to="/admin/candidate-verification"
            />
            <PendingItem
              type="Companies"
              count={dashboardData.totalPendingCompanies}
              icon={<Building size={18} />}
              color="text-green-500"
              bgColor="bg-green-50"
              to="/admin/company-verification"
            />
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
        <div className="space-y-4">
          <ActivityItem
            icon={<CheckCircle size={18} />}
            color="text-green-500"
            title="Job Approved"
            description="Senior Developer position at Tech Corp was approved"
            time="5 minutes ago"
          />
          <ActivityItem
            icon={<AlertCircle size={18} />}
            color="text-yellow-500"
            title="New Verification Pending"
            description="3 new candidate documents need review"
            time="15 minutes ago"
          />
          <ActivityItem
            icon={<Users size={18} />}
            color="text-blue-500"
            title="New User Registered"
            description="John Doe completed profile setup"
            time="1 hour ago"
          />
          <ActivityItem
            icon={<Building size={18} />}
            color="text-purple-500"
            title="Company Verified"
            description="Innovate Inc. has been successfully verified"
            time="2 hours ago"
          />
        </div>
      </div>
    </div>
  );
};

const PendingItem = ({ type, count, icon, color, bgColor, to }) => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(to)}
      className="w-full flex items-center gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition group"
    >
      <div className={`${bgColor} ${color} p-3 rounded-xl`}>
        {icon}
      </div>
      <div className="flex-1 text-left">
        <p className="font-medium text-gray-700">{type} Pending</p>
        <p className="text-sm text-gray-500">{count} items awaiting approval</p>
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-2xl font-bold ${color}`}>{count}</span>
        <ChevronRight size={18} className="text-gray-400 group-hover:text-gray-600" />
      </div>
    </button>
  );
};

const ActivityItem = ({ icon, color, title, description, time }) => {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition">
      <div className={`text-${color} p-2 rounded-lg bg-gray-50 ${color}`}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-medium text-gray-800">{title}</p>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>
      <span className="text-xs text-gray-400 whitespace-nowrap">{time}</span>
    </div>
  );
};

export default AdminDashboard;
