import React, { useEffect, useState } from "react";
import axios from "axios";

const GroupProgress = () => {
  const [groupData, setGroupData] = useState([]);
  const [individualData, setIndividualData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        const token = localStorage.getItem("token");
        console.log("🔑 Token found:", token);

        if (!token) {
          console.error("❌ No token found — please login again.");
          return;
        }

        // ===== GROUP PROGRESS =====
        const groupRes = await axios.get(
          "http://localhost:5000/api/student/group-progress",
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const groupArr = Array.isArray(groupRes.data) ? groupRes.data : [];
        const formattedGroup = groupArr.map((item) => {
          const total = item.total_assignments || 0;
          const completed = item.confirmed_submissions || 0;
          const percent = total > 0 ? ((completed / total) * 100).toFixed(1) : 0;

          return {
            group: item.group_name || "Unnamed Group",
            Completed: Number(percent),
            Pending: 100 - Number(percent),
          };
        });

        // ===== INDIVIDUAL PROGRESS =====
        const individualRes = await axios.get(
          "http://localhost:5000/api/student/individual-progress",
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = individualRes.data || {};
        const total = data.total_assignments || 0;
        const completed = data.submissions_done || 0;
        const pending = total - completed;
        const percent = data.progress_percent || 0;

        const formattedIndiv = [
          {
            name: data.student_name || "You",
            group: data.group_name || "-",
            total,
            completed,
            pending,
            progress: Number(percent),
          },
        ];

        setGroupData(formattedGroup);
        setIndividualData(formattedIndiv);
      } catch (err) {
        console.error("❌ Error fetching progress:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProgressData();
  }, []);

  const getBadge = (percent) => {
    if (percent >= 90)
      return <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full">🏆 Excellent</span>;
    if (percent >= 70)
      return <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full">💪 Good</span>;
    if (percent >= 40)
      return <span className="bg-yellow-500 text-black text-xs px-3 py-1 rounded-full">⚙️ Average</span>;
    return <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full">🚧 Needs Work</span>;
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-purple-400 text-lg animate-pulse">
          Loading progress data...
        </p>
      </div>
    );

  if (!groupData.length && !individualData.length)
    return (
      <p className="text-center text-gray-400 mt-10 text-lg">
        🚫 No progress data available yet.
      </p>
    );

  return (
    <div className="p-8 space-y-12 text-gray-100 bg-gradient-to-b from-gray-900 via-black to-gray-900 min-h-screen">
      {/* 🌐 GROUP PROGRESS */}
      <section>
        <h2 className="text-3xl font-bold text-center text-purple-400 mb-8">
          🕸️ Group Assignment Progress
        </h2>

        <div className="bg-gray-900/70 p-6 rounded-2xl border border-purple-700 shadow-xl overflow-x-auto backdrop-blur-sm">
          <h3 className="text-lg text-purple-300 mb-4 text-center">
            Group Progress Overview
          </h3>
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-800 text-purple-400">
                <th className="py-3 px-4 text-left">Group</th>
                <th className="py-3 px-4 text-center">Progress</th>
                <th className="py-3 px-4 text-center">Completed</th>
                <th className="py-3 px-4 text-center">Pending</th>
                <th className="py-3 px-4 text-center">Badge</th>
              </tr>
            </thead>
            <tbody>
              {groupData.map((g, i) => (
                <tr
                  key={i}
                  className="border-b border-gray-800 hover:bg-gray-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-semibold text-purple-300">
                    {g.group}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-3 rounded-full transition-all duration-700 ${
                          g.Completed >= 80
                            ? "bg-gradient-to-r from-green-400 to-green-600"
                            : g.Completed >= 50
                            ? "bg-gradient-to-r from-yellow-400 to-yellow-600"
                            : "bg-gradient-to-r from-red-500 to-red-700"
                        }`}
                        style={{
                          width: `${g.Completed}%`,
                          animation: "progressAnim 2s ease-in-out",
                        }}
                      ></div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center text-green-400 font-medium">
                    {g.Completed}%
                  </td>
                  <td className="py-3 px-4 text-center text-red-400 font-medium">
                    {g.Pending}%
                  </td>
                  <td className="py-3 px-4 text-center">{getBadge(g.Completed)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 👤 INDIVIDUAL PROGRESS */}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-purple-400 mb-4 flex items-center">
          <i className="fas fa-user mr-2"></i> Your Progress
        </h2>

        <div className="bg-gray-900/70 rounded-2xl p-6 border border-gray-800 shadow-md backdrop-blur-sm">
          {individualData.length > 0 ? (
            <table className="w-full text-sm border-collapse text-gray-200">
              <thead>
                <tr className="bg-gray-800 text-purple-400">
                  <th className="p-3 text-left">Student</th>
                  <th className="p-3 text-center">Total</th>
                  <th className="p-3 text-center">Completed</th>
                  <th className="p-3 text-center">Pending</th>
                  <th className="p-3 text-center">Progress</th>
                  <th className="p-3 text-center">Badge</th>
                </tr>
              </thead>
              <tbody>
                {individualData.map((ind, idx) => (
                  <tr key={idx} className="hover:bg-gray-800/40 transition-all">
                    <td className="p-3 font-medium text-purple-300">{ind.name}</td>
                    <td className="p-3 text-center">{ind.total}</td>
                    <td className="p-3 text-center text-green-400">{ind.completed}</td>
                    <td className="p-3 text-center text-red-400">{ind.pending}</td>
                    <td className="p-3 text-center">
                      <div className="w-full bg-gray-700 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-purple-400 to-purple-600 h-2.5 rounded-full transition-all duration-700"
                          style={{
                            width: `${ind.progress}%`,
                            animation: "progressAnim 2s ease-in-out",
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {ind.progress}% complete
                      </p>
                    </td>
                    <td className="p-3 text-center">{getBadge(ind.progress)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500 text-center">
              No individual progress data available yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default GroupProgress;
