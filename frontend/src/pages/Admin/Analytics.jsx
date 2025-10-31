import React, { useEffect, useState } from "react";
import api from "../../api/api";
import { Bar, Line, Doughnut, Radar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
);

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [visibleChart, setVisibleChart] = useState(null);

  useEffect(() => {
    api
      .get("/admin/analytics")
      .then((res) => setStats(res.data))
      .catch((err) => console.error("Analytics fetch error:", err));
  }, []);

  if (!stats)
    return (
      <div className="p-4 text-gray-400 text-center mt-10 bg-black min-h-screen">
        Loading analytics...
      </div>
    );

  const chartLabels = ["Assignments", "Groups", "Students", "Submissions"];
  const chartValues = [
    stats.total_assignments,
    stats.total_groups,
    stats.total_students,
    stats.total_confirmations,
  ];

  const baseColors = ["#A855F7", "#EC4899", "#22D3EE", "#FACC15"];

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: "Count",
        data: chartValues,
        backgroundColor: baseColors,
        borderColor: "#9333EA",
        borderWidth: 2,
        tension: 0.4,
      },
    ],
  };

  const commonOptions = {
    responsive: true,
    animation: {
      duration: 1000,
      easing: "easeOutQuart",
    },
    plugins: {
      legend: { display: true, labels: { color: "#E9D5FF" } },
      title: { display: false },
    },
    scales: {
      x: { ticks: { color: "#E9D5FF" }, grid: { color: "#4B5563" } },
      y: { ticks: { color: "#E9D5FF" }, grid: { color: "#4B5563" } },
    },
  };

  const toggleChart = (chartType) => {
    setVisibleChart(visibleChart === chartType ? null : chartType);
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 flex flex-col items-center">
      <div className="w-full max-w-5xl bg-gray-900 p-8 rounded-2xl shadow-2xl border border-purple-700 transition-all duration-500">
        <h2 className="text-3xl font-bold mb-10 text-purple-400 text-center">
          📊 Admin Analytics Dashboard
        </h2>

        {/* ===== SUMMARY CARDS ===== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          <SummaryCard
            title="Assignments"
            value={stats.total_assignments}
            color="bg-purple-600"
          />
          <SummaryCard
            title="Groups"
            value={stats.total_groups}
            color="bg-pink-500"
          />
          <SummaryCard
            title="Students"
            value={stats.total_students}
            color="bg-cyan-500"
          />
          <SummaryCard
            title="Submissions"
            value={stats.total_confirmations}
            color="bg-yellow-500"
          />
        </div>

        {/* ===== CHARTS ===== */}
        <div className="space-y-8">
          <ChartSection
            title="📦 Bar Chart"
            chartKey="bar"
            visibleChart={visibleChart}
            onClick={() => toggleChart("bar")}
          >
            <Bar data={chartData} options={commonOptions} />
          </ChartSection>

          <ChartSection
            title="📈 Line Chart"
            chartKey="line"
            visibleChart={visibleChart}
            onClick={() => toggleChart("line")}
          >
            <Line data={chartData} options={commonOptions} />
          </ChartSection>

          <ChartSection
            title="🍩 Doughnut Chart"
            chartKey="doughnut"
            visibleChart={visibleChart}
            onClick={() => toggleChart("doughnut")}
          >
            <Doughnut data={chartData} options={commonOptions} />
          </ChartSection>

          <ChartSection
            title="🎯 Radar Chart"
            chartKey="radar"
            visibleChart={visibleChart}
            onClick={() => toggleChart("radar")}
          >
            <Radar data={chartData} options={commonOptions} />
          </ChartSection>
        </div>
      </div>

      {/* ===== FADE-IN ANIMATION ===== */}
      <style jsx>{`
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-in-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}

/* ===== SUMMARY CARD COMPONENT ===== */
function SummaryCard({ title, value, color }) {
  return (
    <div
      className={`${color} bg-opacity-90 text-white rounded-xl shadow-lg p-4 flex flex-col items-center justify-center transition transform hover:scale-105`}
    >
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

/* ===== REUSABLE CHART SECTION COMPONENT ===== */
function ChartSection({ title, chartKey, visibleChart, onClick, children }) {
  const active = visibleChart === chartKey;
  return (
    <div
      onClick={onClick}
      className={`p-4 border border-purple-700 rounded-lg cursor-pointer transition-all duration-300 ${
        active ? "bg-purple-950" : "hover:bg-gray-800"
      }`}
    >
      <h3 className="text-xl font-semibold flex justify-between items-center text-purple-300">
        {title}
        <span className="text-gray-400 text-sm">
          {active ? "▼ Hide" : "▶ Show"}
        </span>
      </h3>

      {active && <div className="mt-6 animate-fadeIn">{children}</div>}
    </div>
  );
}
