import React from "react";
import { Link, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Groups from "./Groups";
import Assignments from "./Assignments";
import GroupProgress from "./GroupProgress";
import Profile from "./Profile";

export default function StudentDashboard() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row">
      {/* ===== SIDEBAR ===== */}
      <aside className="w-full md:w-72 bg-gray-900 border-r border-purple-700 flex flex-col p-6 space-y-6 shadow-2xl">
        {/* Profile Section (Removed Image) */}
        <div className="flex flex-col items-center text-center border-b border-gray-700 pb-6">
          <h1 className="text-2xl font-bold text-purple-400 tracking-wide">
            Student Portal
          </h1>
          <p className="text-gray-400 text-sm mt-1">Welcome back 👋</p>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-3">
          <NavLink
            to="profile"
            label="👤 My Profile"
            active={location.pathname.includes("profile")}
          />
          <NavLink
            to="groups"
            label="👥 My Groups"
            active={location.pathname.includes("groups")}
          />
          <NavLink
            to="assignments"
            label="📝 My Assignments"
            active={location.pathname.includes("assignments")}
          />
          <NavLink
            to="progress"
            label="📊 Group Progress"
            active={location.pathname.includes("progress")}
          />
        </nav>

        {/* Footer */}
        <div className="mt-auto pt-6 text-center text-sm text-gray-400 border-t border-gray-700">
          <p>Student Dashboard © 2025</p>
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto transition-all duration-500">
        <div className="bg-gray-900 rounded-2xl shadow-2xl border border-purple-700 p-6 md:p-10 backdrop-blur-lg">
          <h2 className="text-3xl font-semibold mb-6 text-purple-400 text-center md:text-left">
            {location.pathname.includes("profile")
              ? "My Profile"
              : location.pathname.includes("groups")
              ? "Your Groups"
              : location.pathname.includes("assignments")
              ? "Your Assignments"
              : location.pathname.includes("progress")
              ? "Group Progress"
              : ""}
          </h2>

          <Routes>
            {/* Redirect default route → /profile */}
            <Route index element={<Navigate to="profile" replace />} />

            <Route path="profile" element={<Profile />} />
            <Route path="groups" element={<Groups />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="progress" element={<GroupProgress />} />
          </Routes>
        </div>
      </main>

      {/* ===== BACKGROUND EFFECT ===== */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-purple-950/60 via-black to-black blur-3xl opacity-70"></div>
    </div>
  );
}

/* ===== REUSABLE NAV LINK COMPONENT ===== */
function NavLink({ to, label, active }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 font-medium text-base
        ${
          active
            ? "bg-gradient-to-r from-purple-700 to-pink-600 text-white shadow-lg scale-105"
            : "bg-gray-800 text-gray-300 hover:bg-purple-600 hover:text-white hover:scale-105"
        }`}
    >
      {label}
    </Link>
  );
}
