import React from "react";
import Navbar from "./components/Navbar";
import AppRouter from "./router/Router";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* <Navbar /> */}
      <AppRouter />
    </div>
  );
}