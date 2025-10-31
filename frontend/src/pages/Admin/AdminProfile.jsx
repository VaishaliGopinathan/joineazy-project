import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaUserShield, FaEnvelope, FaClock, FaCrown } from "react-icons/fa";

const AdminProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("No token found. Please log in as admin again.");
          setLoading(false);
          return;
        }

        const res = await axios.get("http://localhost:5000/api/admin/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        setProfile(res.data);
      } catch (err) {
        console.error("❌ Error fetching admin profile:", err);
        setError("Failed to load admin profile. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-purple-400 text-lg animate-pulse">
            Loading Admin Data...
          </p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="bg-gray-800 border border-red-600 rounded-xl p-6 text-center">
          <p className="text-red-400 font-medium">{error}</p>
        </div>
      </div>
    );

  if (!profile)
    return (
      <p className="text-center text-gray-400 mt-10">
        No admin profile data available.
      </p>
    );

  return (
    <div className="p-6 md:p-10 bg-gray-900 min-h-screen text-white">
      <div className="max-w-2xl mx-auto bg-gray-800 rounded-2xl border border-purple-700 shadow-lg p-8 space-y-6 transition-all duration-500 hover:shadow-purple-500/30">
        {/* Profile Header */}
        <div className="flex flex-col items-center space-y-3">
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center shadow-lg">
            <FaUserShield className="text-3xl" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
            {profile.name}
          </h2>
          <p className="text-gray-400">Admin Profile Overview</p>
        </div>

        {/* Profile Details */}
        <div className="space-y-4">
          <ProfileField
            icon={<FaEnvelope className="text-pink-400" />}
            label="Email"
            value={profile.email}
          />
          <ProfileField
            icon={<FaCrown className="text-yellow-400" />}
            label="Role"
            value={profile.role}
          />
          <ProfileField
            icon={<FaClock className="text-purple-400" />}
            label="Created At"
            value={new Date(profile.created_at).toLocaleString()}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center pt-6 gap-4">
          <button className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold shadow-lg hover:scale-105 transition-all">
            Edit Profile
          </button>
          <button
            className="px-5 py-2 bg-gray-700 rounded-lg font-semibold text-gray-300 hover:bg-gray-600 hover:scale-105 transition-all"
            onClick={() => {
              localStorage.removeItem("token");
              window.location.reload();
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

/* ✅ Reusable Field Component */
const ProfileField = ({ icon, label, value }) => (
  <div className="flex items-center gap-3 bg-gray-900 p-4 rounded-xl border border-gray-700 hover:border-purple-600 transition-all">
    <div className="text-2xl">{icon}</div>
    <div>
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-lg font-medium">{value}</p>
    </div>
  </div>
);

export default AdminProfile;
