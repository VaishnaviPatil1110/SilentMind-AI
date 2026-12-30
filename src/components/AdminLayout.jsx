import React from "react";
import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import { ShieldCheck, LayoutDashboard, ScrollText, FileText, LogOut } from "lucide-react";
import { useAuth } from "../AuthContext";
import Admin from "../pages/Admin";
import AdminHistory from "../pages/AdminHistory";
import AdminReports from "../pages/AdminReports";

const links = [
  { title: "Overview & Users", sub: "Platform insights", path: "/admin", Icon: LayoutDashboard, end: true },
  { title: "All History", sub: "Every user activity", path: "/admin/history", Icon: ScrollText },
  { title: "Generated Reports", sub: "Per-user wellness reports", path: "/admin/reports", Icon: FileText },
];

// Completely separate shell for administrators - none of the user menu is shown here.
export default function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell admin-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brain-logo"><ShieldCheck size={26} /></div>
          <div>
            <div className="brand-title">SilentMind <span>Admin</span></div>
            <div className="brand-subtitle">Administration Console</div>
          </div>
        </div>
        <nav className="side-nav">
          {links.map(({ title, sub, path, Icon, end }) => (
            <NavLink key={path} to={path} end={end} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <Icon size={21} strokeWidth={2.2} />
              <div><strong>{title}</strong><small>{sub}</small></div>
            </NavLink>
          ))}
        </nav>
        <section className="side-mood">
          <div className="stat-label">Signed in as</div>
          <b>{user.name}</b>
          <small className="muted" style={{ display: "block", marginBottom: 10 }}>{user.email}</small>
          <button className="outline-btn" onClick={logout}><LogOut size={14} /> Log out</button>
        </section>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="top-message"><b>Administrator Panel</b><span>Monitor users, activity history and wellness reports</span></div>
          <div className="profile-area"><span className="pill admin">admin</span></div>
        </header>
        <main className="page-content">
          <Routes>
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/history" element={<AdminHistory />} />
            <Route path="/admin/reports" element={<AdminReports />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
