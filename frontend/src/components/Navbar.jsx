import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <nav className="bg-blue-600 text-white p-3 flex justify-between">
      <h1 className="font-bold">Joineazy</h1>
      {user ? (
        <div className="flex items-center gap-3">
          <span>{user.name}</span>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="bg-white text-blue-600 px-2 py-1 rounded"
          >
            Logout
          </button>
        </div>
      ) : (
        <Link to="/" className="text-white">Login</Link>
      )}
    </nav>
  );
}
