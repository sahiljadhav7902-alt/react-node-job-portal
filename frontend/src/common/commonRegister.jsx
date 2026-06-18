import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import PublicNavbar from './PublicNavbar';

const CommonRegister = () => {
  const API = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/api/auth/register`, form);
      console.log(res.data);
      alert("Registered successfully");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8f7]">
      <PublicNavbar />
      <div className="bg-linear-to-b from-emerald-50 via-white to-teal-50 px-4 py-10">
        <div className="mx-auto grid min-h-[calc(100vh-8rem)] w-full max-w-6xl items-center gap-8 rounded-[2rem] bg-white p-4 shadow-[0_20px_60px_rgba(16,185,129,0.12)] ring-1 ring-emerald-100 lg:grid-cols-[1.05fr_0.95fr] lg:p-6">
          <section className="rounded-[1.75rem] bg-[#f4f8f7] p-8 ring-1 ring-emerald-100 lg:p-10">
            <div className="mb-5 inline-flex items-center rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-emerald-700">
            Create account
          </div>
            <h1 className="max-w-xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Build your hiring profile in a few clean steps.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-500 sm:text-lg">
              Registration should feel like part of the same product, not a separate screen.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["Recruiter", "Post jobs and manage applicants"],
                ["Candidate", "Apply, save jobs, and track progress"],
                ["One account", "Quick access to the right area"],
              ].map(([title, description]) => (
                <div key={title} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="text-sm font-semibold text-slate-900">{title}</div>
                  <div className="mt-2 text-sm leading-6 text-slate-500">{description}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[1.75rem] bg-white p-6 shadow-lg shadow-emerald-100/50 ring-1 ring-emerald-100 sm:p-8">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Start here
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Register
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Choose your role and create your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Role
                </label>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  required
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                >
                  <option value="">Select a role</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="candidate">Candidate</option>
                </select>
              </div>

              <button
                type="submit"
                className="group inline-flex w-full items-center justify-center rounded-2xl bg-emerald-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/20"
              >
                Register
                <span className="ml-2 transition group-hover:translate-x-0.5">→</span>
              </button>

              <p className="text-center text-sm text-slate-500">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-emerald-700 hover:underline"
                >
                  Login
                </Link>
              </p>
            </form>
          </section>
        </div>
        
      </div>
    </div>
  );
};

export default CommonRegister;
