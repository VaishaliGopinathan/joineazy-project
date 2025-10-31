import React, { useEffect, useState } from "react";
import api from "../../api/api";

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [emails, setEmails] = useState("");
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState(null);

  async function loadGroups() {
    try {
      setLoading(true);
      const { data } = await api.get("/student/groups");
      setGroups(data);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Failed to load groups." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGroups();
  }, []);

  const createGroup = async () => {
    if (!groupName.trim()) {
      return setMessage({ type: "error", text: "Please enter a group name." });
    }
    if (!emails.trim()) {
      return setMessage({ type: "error", text: "Please enter at least one member email." });
    }

    const memberEmails = emails.split(",").map(e => e.trim()).filter(Boolean);

    setCreating(true);
    setMessage(null);
    try {
      await api.post("/student/groups", { name: groupName, memberEmails });
      setGroupName("");
      setEmails("");
      setMessage({ type: "success", text: "Group created successfully!" });
      loadGroups();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.error || "Error creating group."
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-6 bg-gray-900 text-white rounded-xl shadow-xl space-y-6 border border-purple-700">
      <h2 className="text-2xl font-bold text-purple-400">👥 Manage Groups</h2>

      {message && (
        <p
          className={`p-2 rounded-md text-sm ${
            message.type === "success"
              ? "bg-green-700/30 text-green-400 border border-green-600"
              : "bg-red-700/30 text-red-400 border border-red-600"
          }`}
        >
          {message.text}
        </p>
      )}

      {/* Create Group Section */}
      <div className="space-y-3">
        <h3 className="font-semibold text-lg text-purple-300">Create New Group</h3>
        <input
          placeholder="Group Name"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          className="w-full bg-gray-800 border border-purple-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none"
        />
        <textarea
          placeholder="Member Emails (comma-separated)"
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          className="w-full bg-gray-800 border border-purple-600 rounded-md p-2 h-24 resize-none focus:ring-2 focus:ring-purple-500 outline-none"
        />
        <button
          onClick={createGroup}
          disabled={creating}
          className={`px-4 py-2 rounded-md font-medium transition-all ${
            creating
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-90"
          }`}
        >
          {creating ? "Creating..." : "Create Group"}
        </button>
      </div>

      {/* Groups List */}
      <div className="pt-6 border-t border-gray-700">
        <h3 className="text-xl font-semibold text-purple-300 mb-3">My Groups</h3>

        {loading ? (
          <p className="text-gray-400 text-sm">Loading groups...</p>
        ) : groups.length === 0 ? (
          <p className="text-gray-500 italic">No groups created yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {groups.map((g) => (
              <div
                key={g.id}
                className="bg-gray-800 border border-purple-700 rounded-lg p-4 hover:shadow-lg hover:shadow-purple-700/30 transition-all duration-300"
              >
                <h4 className="text-lg font-semibold text-purple-400 mb-1">{g.name}</h4>
                <p className="text-gray-300 text-sm">
                  Members:{" "}
                  {g.members?.length
                    ? g.members.map((m) => m.email).join(", ")
                    : "No members"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
