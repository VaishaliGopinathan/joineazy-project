import React, { useEffect, useState } from "react";
import api from "../../api/api";

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  // 🔹 Load Assignments + Groups on mount
  useEffect(() => {
    async function loadData() {
      try {
        const [aRes, gRes] = await Promise.all([
          api.get("/student/assignments"),
          api.get("/student/groups"),
        ]);
        setAssignments(aRes.data || []);
        setGroups(gRes.data || []);
      } catch (err) {
        console.error("❌ Error fetching data:", err);
        setMessage({
          type: "error",
          text: "Failed to load assignments or groups.",
        });
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // 🔹 Handle PDF submission
  const handleSubmit = async (assignmentId, type, groupId, file) => {
    if (type === "group" && !groupId) {
      alert("Please select a group before submitting!");
      return;
    }
    if (!file) {
      alert("Please upload your PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("type", type);
    if (groupId) formData.append("groupId", groupId);
    formData.append("file", file);

    try {
      setSubmitting(true);
      const res = await api.post(
        `/student/assignments/${assignmentId}/submit`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      // Update that assignment with submission link if returned
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === assignmentId
            ? { ...a, submission_link: res.data.submission_link || null }
            : a
        )
      );

      setMessage({ type: "success", text: res.data.message });
    } catch (err) {
      console.error("❌ Submission Error:", err);
      setMessage({
        type: "error",
        text: err.response?.data?.error || "Submission failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-gray-900 text-white rounded-xl border border-purple-700 space-y-6 shadow-xl">
      <h2 className="text-2xl font-bold text-purple-400 mb-2">📚 Assignments</h2>

      {message && (
        <div
          className={`p-3 rounded-md ${
            message.type === "success"
              ? "bg-green-800/30 text-green-400 border border-green-600"
              : "bg-red-800/30 text-red-400 border border-red-600"
          }`}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <p className="text-gray-400">Loading assignments...</p>
      ) : assignments.length === 0 ? (
        <p className="text-gray-500 italic">No assignments found.</p>
      ) : (
        <div className="space-y-6">
          {assignments.map((a) => (
            <div
              key={a.id}
              className="bg-gray-800 border border-purple-600 rounded-lg p-5 shadow-md hover:shadow-purple-700/30 transition-all duration-300"
            >
              <div className="flex flex-col md:flex-row justify-between md:items-center mb-3">
                <div>
                  <h3 className="text-xl font-semibold text-purple-400">
                    {a.title}
                  </h3>
                  <p className="text-gray-300 text-sm">{a.description}</p>
                  {a.due_date && (
                    <p className="text-gray-400 text-xs mt-1">
                      ⏰ Due: {new Date(a.due_date).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <div className="flex flex-col md:flex-row gap-2 mt-2 md:mt-0 text-sm">
                  {a.onedrive_link && (
                    <a
                      href={a.onedrive_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-pink-400 hover:underline"
                    >
                      🔗 View Instructions
                    </a>
                  )}
                  {a.submission_link && (
                    <a
                      href={a.submission_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-400 hover:underline"
                    >
                      📂 View Submission
                    </a>
                  )}
                </div>
              </div>

              {!a.submission_link && (
                <SubmissionForm
                  a={a}
                  groups={groups}
                  onSubmit={handleSubmit}
                  submitting={submitting}
                />
              )}
              {a.submission_link && (
                <p className="text-sm text-green-400 mt-2">
                  ✅ Submitted successfully!
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SubmissionForm({ a, groups, onSubmit, submitting }) {
  const [type, setType] = useState("individual");
  const [groupId, setGroupId] = useState("");
  const [file, setFile] = useState(null);

  // 🔹 2-Step Confirmation Handler
  const handleConfirmSubmit = () => {
    if (!file) {
      alert("Please upload your PDF file before submitting.");
      return;
    }

    const confirmSubmit = window.confirm(
      `⚠️ Are you sure you want to submit "${a.title}"?\n\nOnce submitted, you cannot edit it.`
    );

    if (confirmSubmit) {
      const secondConfirm = window.confirm(
        "✅ Final Confirmation: Do you really want to submit your assignment?"
      );
      if (secondConfirm) {
        onSubmit(a.id, type, groupId, file);
      } else {
        alert("❌ Submission cancelled.");
      }
    } else {
      alert("❌ Submission cancelled.");
    }
  };

  return (
    <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
      <div className="flex flex-wrap gap-4 items-center mb-3">
        <label className="text-sm text-gray-300">Submission Type:</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-gray-800 border border-purple-600 rounded-md p-2 text-sm"
        >
          <option value="individual">Individual</option>
          <option value="group">Group</option>
        </select>

        {type === "group" && (
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="bg-gray-800 border border-purple-600 rounded-md p-2 text-sm"
          >
            <option value="">Select Group</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        )}

        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
          className="block text-sm text-gray-300 file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-purple-700 file:text-white hover:file:bg-purple-600"
        />
      </div>

      <button
        onClick={handleConfirmSubmit}
        disabled={submitting}
        className={`px-4 py-2 rounded-md font-medium transition-all ${
          submitting
            ? "bg-gray-600 cursor-not-allowed"
            : "bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-90"
        }`}
      >
        {submitting ? "Submitting..." : "Submit Assignment"}
      </button>
    </div>
  );
}
