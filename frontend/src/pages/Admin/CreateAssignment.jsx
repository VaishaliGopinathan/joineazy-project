import React, { useEffect, useState } from "react";
import api from "../../api/api";

export default function CreateAssignment() {
  const [groups, setGroups] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    due_date: "",
    onedrive_link: "",
    assign_to_all: true,
    groupIds: [],
  });
  const [daysLeft, setDaysLeft] = useState(null);
  const [notify, setNotify] = useState({ message: "", type: "" });

  useEffect(() => {
    api.get("/student/groups").then((res) => setGroups(res.data));
  }, []);

  // Auto-calculate days left
  useEffect(() => {
    if (form.due_date) {
      const diff =
        (new Date(form.due_date).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24);
      setDaysLeft(diff > 0 ? Math.ceil(diff) : 0);
    } else {
      setDaysLeft(null);
    }
  }, [form.due_date]);

  const showNotification = (message, type = "success") => {
    setNotify({ message, type });
    setTimeout(() => setNotify({ message: "", type: "" }), 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/assignments", form);
      showNotification("✅ Assignment created successfully!", "success");
      setForm({
        title: "",
        description: "",
        due_date: "",
        onedrive_link: "",
        assign_to_all: true,
        groupIds: [],
      });
      setDaysLeft(null);
    } catch (err) {
      console.error("Assignment creation failed:", err);
      showNotification(
        err.response?.data?.error || "⚠️ Server error occurred.",
        "error"
      );
    }
  };

  const toggleGroup = (gid) => {
    setForm((prev) => ({
      ...prev,
      groupIds: prev.groupIds.includes(gid)
        ? prev.groupIds.filter((id) => id !== gid)
        : [...prev.groupIds, gid],
    }));
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-purple-950 via-black to-black overflow-hidden p-6">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-radial from-purple-800/40 via-black to-black blur-3xl opacity-60"></div>

      {/* Notification Popup */}
      {notify.message && (
        <div
          className={`fixed top-6 right-6 px-5 py-3 rounded-lg shadow-lg text-white text-sm font-medium animate-slideIn z-50
          ${
            notify.type === "success"
              ? "bg-gradient-to-r from-green-500 to-emerald-600"
              : "bg-gradient-to-r from-red-500 to-pink-600"
          }`}
        >
          {notify.message}
        </div>
      )}

      {/* Assignment Form */}
      <form
        onSubmit={handleSubmit}
        className="relative bg-gray-900 text-white shadow-2xl rounded-3xl p-8 w-full max-w-lg border border-purple-700/60 backdrop-blur-md z-10 animate-fadeIn"
      >
        <h2 className="text-4xl font-extrabold text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
          ✏️ Create Assignment
        </h2>

        <div className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-purple-300 mb-1 font-medium">
              Assignment Title
            </label>
            <input
              placeholder="Enter title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full p-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-700 transition"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-purple-300 mb-1 font-medium">
              Description
            </label>
            <textarea
              placeholder="Enter description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full p-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-700 transition"
              rows={3}
            />
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-purple-300 mb-1 font-medium">
              📅 Due Date
            </label>
            <input
              type="datetime-local"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              className="w-full p-3 rounded-lg bg-gray-800 text-white border border-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-700 transition"
              required
            />
            {daysLeft !== null && (
              <p
                className={`text-sm mt-1 ${
                  daysLeft > 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {daysLeft > 0
                  ? `🕒 ${daysLeft} day${daysLeft > 1 ? "s" : ""} left`
                  : "⚠️ Past due date!"}
              </p>
            )}
          </div>

          {/* OneDrive Link */}
          <div>
            <label className="block text-purple-300 mb-1 font-medium">
              OneDrive Link
            </label>
            <input
              placeholder="Enter OneDrive URL"
              value={form.onedrive_link}
              onChange={(e) =>
                setForm({ ...form, onedrive_link: e.target.value })
              }
              className="w-full p-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-700 transition"
            />
          </div>

          {/* Assign to all */}
          <label className="flex items-center gap-3 text-gray-300 mt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.assign_to_all}
              onChange={(e) =>
                setForm({ ...form, assign_to_all: e.target.checked })
              }
              className="accent-purple-500 w-5 h-5"
            />
            Assign to all groups
          </label>

          {/* Group selection */}
          {!form.assign_to_all && (
            <div className="bg-gray-800 p-4 rounded-lg border border-purple-700 mt-3">
              <h3 className="font-semibold text-purple-400 mb-3">
                Select Groups
              </h3>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {groups.length === 0 ? (
                  <p className="text-sm text-gray-400">
                    No groups available yet.
                  </p>
                ) : (
                  groups.map((g) => (
                    <label
                      key={g.id}
                      className="flex items-center gap-2 text-gray-300 hover:text-white transition"
                    >
                      <input
                        type="checkbox"
                        checked={form.groupIds.includes(g.id)}
                        onChange={() => toggleGroup(g.id)}
                        className="accent-purple-500 w-5 h-5"
                      />
                      <span>{g.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="mt-8 w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 rounded-lg shadow-lg transition-transform transform hover:scale-105"
        >
          🚀 Create Assignment
        </button>
      </form>

      {/* Animation styles */}
      <style jsx>{`
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-in-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.5s ease, fadeOut 0.5s ease 3.5s forwards;
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes fadeOut {
          to {
            opacity: 0;
            transform: translateX(50px);
          }
        }
      `}</style>
    </div>
  );
}
