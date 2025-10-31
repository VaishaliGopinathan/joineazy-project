import React, { useState, useContext } from "react";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    student_id: "",
  });
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(url, form);
      login(data.user, data.token);
      navigate(data.user.role === "admin" ? "/admin" : "/student");
    } catch (err) {
      alert(err.response?.data?.error || "Server error");
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* ===== LEFT SIDE (Form) ===== */}
      <div className="w-full md:w-1/2 bg-black flex items-center justify-center">
        <div className="w-10/12 md:w-8/12 lg:w-7/12 text-white">
          <h2 className="text-4xl font-extrabold mb-6 text-center bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
            {mode === "login" ? "Welcome 👋" : "Create Your Account 🚀"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full p-3 bg-gray-800 rounded focus:ring-2 focus:ring-purple-500 outline-none"
              />
            )}
            <input
              required
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full p-3 bg-gray-800 rounded focus:ring-2 focus:ring-purple-500 outline-none"
            />
            <input
              required
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full p-3 bg-gray-800 rounded focus:ring-2 focus:ring-purple-500 outline-none"
            />

            {mode === "register" && (
              <>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full p-3 bg-gray-800 rounded focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>

                {form.role === "student" && (
                  <input
                    placeholder="Student ID"
                    value={form.student_id}
                    onChange={(e) =>
                      setForm({ ...form, student_id: e.target.value })
                    }
                    className="w-full p-3 bg-gray-800 rounded focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                )}
              </>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all p-3 rounded font-semibold shadow-lg hover:scale-105"
            >
              {mode === "login" ? "Login" : "Register"}
            </button>
          </form>

          <div className="text-center mt-4">
            {mode === "login" ? (
              <p>
                Don’t have an account?{" "}
                <button
                  onClick={() => setMode("register")}
                  className="text-purple-400 hover:underline"
                >
                  Sign up
                </button>
              </p>
            ) : (
              <p>
                Already registered?{" "}
                <button
                  onClick={() => setMode("login")}
                  className="text-purple-400 hover:underline"
                >
                  Login
                </button>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ===== RIGHT SIDE (Welcome Section) ===== */}
      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-purple-600 via-pink-600 to-purple-900 text-white items-center justify-center flex-col text-center p-10 relative overflow-hidden">
        {/* Background glow effect */}
        <div className="absolute inset-0 bg-gradient-radial from-white/10 to-transparent blur-3xl"></div>

        <h1 className="text-5xl font-extrabold mb-4 leading-tight z-10 drop-shadow-lg">
          Student, Group & Assignment Management System
        </h1>
        <p className="max-w-md text-lg opacity-90 z-10">
          Manage your assignments, collaborate with peers, and track your progress —
          all in one dashboard.  
          <span className="block mt-2 text-purple-200 font-medium">
            Join today and simplify your workflow!
          </span>
        </p>
      </div>
    </div>
  );
}
