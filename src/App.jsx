import React from "react";
import { Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import MoodToArt from "./components/MoodToArt";

import Dashboard from "./pages/Dashboard";
import DigitalTwin from "./pages/DigitalTwin";
import Scan from "./pages/Scan";
import Breathing from "./pages/Breathing";
import MoodHistory from "./pages/MoodHistory";
import Journal from "./pages/Journal";
import GamesPage from "./pages/GamesPage";
import Support from "./pages/Support";
import AdminLayout from "./components/AdminLayout";
import Exercises from "./pages/Exercises";
import { Navigate } from "react-router-dom";
import Music from "./pages/Music";
import Login from "./pages/Login";
import Welcome from "./pages/Welcome";
import { useAuth } from "./AuthContext";

export default function App() {
  const { user, loading, showWelcome } = useAuth();
  if (loading) return <p style={{ padding: 40 }}>Loading...</p>;
  if (!user) return <Login />;
  // Administrators get their own separate panel; they never see the user app.
  if (user.role === "admin") return <AdminLayout />;
  if (showWelcome) return <Welcome />;

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="main-area">
        <Topbar />

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/scan" element={<Scan />} />
            <Route path="/breathing" element={<Breathing />} />

            <Route path="/history" element={<MoodHistory />} />
            <Route path="/mood-history" element={<MoodHistory />} />

            <Route path="/journal" element={<Journal />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/support" element={<Support />} />

            <Route path="/exercises" element={<Exercises />} />
            <Route path="/admin/*" element={<Navigate to="/" replace />} />
            <Route path="/music" element={<Music />} />
            <Route path="/draw" element={<MoodToArt />} />
            <Route path="/digital-twin" element={<DigitalTwin />} />
          </Routes>
        </main>

        <footer className="footer-note">
          <span className="footer-lotus">✦</span>
          Remember: It's okay to not be okay. You are stronger than you think.
          SilentMind AI is always here for you.
          <span>♥</span>
        </footer>
      </div>
    </div>
  );
}