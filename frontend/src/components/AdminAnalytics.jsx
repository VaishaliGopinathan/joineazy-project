import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function AdminAnalytics() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/admin/submissions");
        const grouped = res.data.reduce((acc, s) => {
          acc[s.group_name] = (acc[s.group_name] || 0) + 1;
          return acc;
        }, {});
        const chartData = Object.entries(grouped).map(([group, count]) => ({
          group,
          submissions: count,
        }));
        setData(chartData);
      } catch (err) {
        console.error("Chart fetch error:", err);
      }
    };
    fetchStats();
  }, []);

  if (!data.length)
    return (
      <p className="text-gray-500 text-center mt-6">
        No submission data available.
      </p>
    );

  const max = Math.max(...data.map((d) => d.submissions));

  return (
    <div className="bg-white shadow rounded-2xl p-6 mt-6">
      <h2 className="text-2xl font-semibold mb-4 text-purple-700 text-center">
        📊 Group-wise Submission Analytics
      </h2>

      <div className="space-y-4">
        {data.map((d) => (
          <div key={d.group}>
            <div className="flex justify-between mb-1 text-sm text-gray-700">
              <span>{d.group}</span>
              <span>{d.submissions}</span>
            </div>
            <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden">
              <div
                className="bg-purple-500 h-4 transition-all duration-500"
                style={{ width: `${(d.submissions / max) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}