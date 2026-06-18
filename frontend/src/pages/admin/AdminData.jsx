import { Link } from "react-router-dom";
import { BarChart3, BookOpen, Search, Sparkles } from "lucide-react";

const cards = [
  {
    title: "Skills",
    description: "Manage the master skill list used by candidates and job matching.",
    to: "/admin/skills",
    icon: BarChart3,
  },
  {
    title: "Categories",
    description: "Organize job categories for cleaner posting and discovery.",
    to: "/admin/categories",
    icon: BookOpen,
  },
  {
    title: "Search Logs",
    description: "Review what users are searching for across the platform.",
    to: "/admin/search-logs",
    icon: Search,
  },
];

const AdminData = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6 text-gray-800">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-sm font-medium text-rose-700">
            <Sparkles size={16} /> Data Module
          </div>
          <h2 className="text-3xl font-bold text-gray-700">Data Management</h2>
          <p className="mt-1 text-sm text-gray-500">
            Central place for platform metadata and search analytics.
          </p>
        </div>
        <div className="rounded-xl bg-white px-4 py-3 shadow-sm border border-gray-100">
          <p className="text-xs uppercase tracking-wider text-gray-400">Module</p>
          <p className="text-lg font-semibold text-gray-800">Skills • Categories • Logs</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              key={card.title}
              to={card.to}
              className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 inline-flex rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 p-3 text-white">
                <Icon size={22} />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 group-hover:text-rose-600">
                {card.title}
              </h3>
              <p className="mt-2 text-sm text-gray-500">{card.description}</p>
              <div className="mt-4 text-sm font-medium text-rose-600">Open section →</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default AdminData;
