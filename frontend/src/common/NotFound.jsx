import React from 'react'
import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#f4f8f7] flex items-center justify-center px-4">
      <div className="max-w-lg rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-600">404</p>
        <h1 className="mt-3 text-3xl font-black text-slate-900">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The page you tried to open doesn’t exist on the public candidate view.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back home
          </Link>
          <Link
            to="/jobs"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Search className="w-4 h-4" />
            Browse jobs
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound
