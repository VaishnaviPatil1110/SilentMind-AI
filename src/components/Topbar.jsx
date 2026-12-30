import React from "react";
import { Bell, ChevronDown, LogOut } from "lucide-react";
import { useAuth } from "../AuthContext";

export default function Topbar() {
  const { user, logout } = useAuth();
  return (
    <header className="topbar">
      <div className="top-message">
        <b>Understand • Support • Heal • Grow</b>
        <span>AI-Powered. Student-Focused. Emotion-Aware.</span>
      </div>

      <div className="profile-area">
        <Bell size={22} />

        <div className="profile-card">
          <div className="avatar">👩🏻</div>

          <div>
            <b>Hi, {user?.name} 👋</b>
            <small>Stay positive, stay strong!</small>
          </div>

          <ChevronDown size={17} />
          <LogOut size={17} style={{ cursor: "pointer" }} title="Log out" onClick={logout} />
        </div>
      </div>
    </header>
  );
}