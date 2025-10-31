import React from "react";
import { Link, Routes, Route, useLocation } from "react-router-dom";
import CreateAssignment from "./CreateAssignment";
import Analytics from "./Analytics";
import AdminAnalytics from "../../components/AdminAnalytics";
import AdminProfile from "./AdminProfile"; // ✅ Added profile page

export default function AdminDashboard() {
  const location = useLocation();

  // Determine dynamic title based on route
  const getPageTitle = () => {
    if (location.pathname.includes("profile")) return "Admin Profile";
    if (location.pathname.includes("create")) return "Create New Assignment";
    if (location.pathname.includes("analytics")) return "Analytics Overview";
    return "Admin Dashboard";
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row">
      {/* ===== SIDEBAR ===== */}
      <aside className="w-full md:w-64 bg-gray-900 border-r border-purple-700 flex flex-col p-6 space-y-6 shadow-xl">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 tracking-wide mb-6 text-center">
          Admin Panel
        </h1>

        <nav className="flex flex-col gap-3">
          {/* ✅ Profile link */}
          <NavLink
            to="profile"
            label="👤 Profile"
            active={location.pathname.includes("profile")}
          />
          <NavLink
            to="create"
            label="➕ Create Assignment"
            active={location.pathname.includes("create")}
          />
          <NavLink
            to="analytics"
            label="📊 Analytics Dashboard"
            active={location.pathname.includes("analytics")}
          />
        </nav>

        <div className="mt-auto pt-6 text-center text-sm text-gray-400 border-t border-gray-700">
          <p>Admin Portal © 2025</p>
        </div>
      </aside>

      {/* ===== MAIN CONTENT AREA ===== */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto transition-all duration-500">
        <div className="bg-gray-900 rounded-2xl shadow-2xl border border-purple-700 p-6 md:p-10">
          <h2 className="text-3xl font-semibold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 text-center md:text-left">
            {getPageTitle()}
          </h2>

          <Routes>
            <Route path="profile" element={<AdminProfile />} /> {/* ✅ Added */}
            <Route path="create" element={<CreateAssignment />} />
            <Route
              path="analytics"
              element={
                <div className="space-y-8">
                  <Analytics />
                  <AdminAnalytics />
                </div>
              }
            />
          </Routes>
        </div>
      </main>

      {/* ===== BACKGROUND GLOW EFFECT ===== */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-purple-950/60 via-black to-black blur-3xl opacity-70"></div>
    </div>
  );
}

/* ====== REUSABLE NAV LINK COMPONENT ====== */
function NavLink({ to, label, active }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-300 
        ${
          active
            ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-105"
            : "bg-gray-800 text-gray-300 hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-600 hover:text-white hover:scale-105"
        }`}
    >
      {label}
    </Link>
  );
}
