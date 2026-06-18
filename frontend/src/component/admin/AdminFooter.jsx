import React from "react";
import { Heart } from "lucide-react";

const AdminFooter = () => {
  return (
    <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 text-gray-600 text-sm py-4 px-6">
      <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          <span>© {new Date().getFullYear()} Admin Portal.</span>
          <span className="hidden sm:inline">All rights reserved.</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-blue-600 transition">Privacy Policy</a>
          <a href="#" className="hover:text-blue-600 transition">Terms of Service</a>
          <a href="#" className="hover:text-blue-600 transition">Help</a>
        </div>
        <div className="flex items-center gap-1 text-gray-500">
          <span>Made with</span>
          <Heart size={14} className="text-red-500 fill-red-500" />
          <span>for admins</span>
        </div>
      </div>
    </footer>
  );
};

export default AdminFooter;
