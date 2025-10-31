import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  User,
  Mail,
  Award,
  Loader2,
  Users,
  CheckCircle2,
  Calendar,
  Hash,
} from "lucide-react";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("⚠️ Please login to view your profile.");
          setLoading(false);
          return;
        }

        const res = await axios.get("http://localhost:5000/api/student/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProfile(res.data);
      } catch (err) {
        console.error("❌ Error fetching profile:", err);
        setError("Failed to load profile. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen bg-black">
        <Loader2 className="animate-spin text-purple-500" size={42} />
      </div>
    );

  if (error)
    return (
      <div className="text-center mt-10 text-red-400 font-medium bg-gray-900 border border-red-600/50 py-4 px-6 rounded-xl w-fit mx-auto shadow-lg">
        {error}
      </div>
    );

  if (!profile)
    return (
      <p className="text-center mt-10 text-gray-400">No profile data found.</p>
    );

  const firstLetter = profile.name ? profile.name.charAt(0).toUpperCase() : "?";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-black via-gray-950 to-black text-white p-6">
      <div className="bg-gradient-to-br from-purple-900/60 to-pink-900/50 backdrop-blur-xl border border-purple-700/40 rounded-2xl p-8 w-full max-w-md shadow-2xl transition-transform hover:scale-[1.02] duration-300">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center text-4xl font-bold shadow-lg mb-3">
            {firstLetter}
          </div>
          <h2 className="text-2xl font-semibold flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            <User className="w-5 h-5 text-purple-400" /> {profile.name || "Unknown"}
          </h2>
          <p className="flex items-center gap-2 text-gray-300 mt-1 text-sm">
            <Mail className="w-4 h-4 text-pink-400" /> {profile.email}
          </p>
          <p className="flex items-center gap-2 text-gray-400 mt-1 capitalize text-sm">
            <Award className="w-4 h-4 text-yellow-400" /> {profile.role || "Student"}
          </p>
        </div>

        {/* Divider */}
        <div className="h-[1px] bg-gradient-to-r from-purple-500 to-pink-600 w-full mb-6" />

        {/* Stats Section */}
        <div className="grid grid-cols-2 gap-6 text-center">
          <div className="bg-gradient-to-b from-gray-900/80 to-black/60 border border-purple-700 rounded-xl p-4 hover:shadow-[0_0_20px_rgba(168,85,247,0.5)] transition">
            <Users className="w-6 h-6 text-purple-400 mx-auto mb-2" />
            <p className="text-lg font-bold text-white">
              {profile.groups_joined ?? 0}
            </p>
            <p className="text-sm text-gray-400">Groups Joined</p>
          </div>

          <div className="bg-gradient-to-b from-gray-900/80 to-black/60 border border-pink-700 rounded-xl p-4 hover:shadow-[0_0_20px_rgba(236,72,153,0.5)] transition">
            <CheckCircle2 className="w-6 h-6 text-pink-400 mx-auto mb-2" />
            <p className="text-lg font-bold text-white">
              {profile.submissions_made ?? 0}
            </p>
            <p className="text-sm text-gray-400">Submissions</p>
          </div>
        </div>

        {/* Extra Info */}
        <div className="mt-6 text-sm text-gray-400 space-y-2 border-t border-purple-800 pt-4">
          {profile.student_id && (
            <p className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-purple-400" />{" "}
              <span className="text-gray-300">Student ID:</span>{" "}
              {profile.student_id}
            </p>
          )}
          {profile.created_at && (
            <p className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-pink-400" />{" "}
              <span className="text-gray-300">Joined:</span>{" "}
              {new Date(profile.created_at).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 text-xs text-gray-500 text-center">
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};

export default Profile;
