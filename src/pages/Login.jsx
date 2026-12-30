import React, { useState } from "react";
import { useAuth } from "../AuthContext";

const css = `
@keyframes sm-float { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-14px) scale(1.06); } }
@keyframes sm-fade { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.sm-login-card { animation: sm-fade .6s ease both; }
.sm-orb-bg { animation: sm-float 7s ease-in-out infinite; }
.sm-field { width: 100%; padding: 12px 14px; border: 1px solid #ddd9ef; border-radius: 10px; font: inherit; font-size: 14px; outline: none; background: #fff; }
.sm-field:focus { border-color: #8060dc; box-shadow: 0 0 0 3px #8060dc22; }
@media (prefers-reduced-motion: reduce) { .sm-login-card, .sm-orb-bg { animation: none; } }
`;

export default function Login() {
  const { login, register } = useAuth();
  const [panel, setPanel] = useState("user"); // "user" | "admin"
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const switchMode = (m) => { setMode(m); setError(""); setNotice(""); };
  const switchPanel = (p) => { setPanel(p); setMode("login"); setError(""); setNotice(""); setForm({ name: "", email: "", password: "" }); };
  const isAdmin = panel === "admin";

  async function submit(e) {
    e.preventDefault();
    setError(""); setNotice(""); setBusy(true);
    try {
      if (mode === "register") {
        await register(form.name, form.email, form.password);
        // Go to the login page, keep the email, clear the password.
        setForm({ name: "", email: form.email, password: "" });
        setMode("login");
        setNotice("Account created successfully! Please log in to continue.");
      } else {
        await login(form.email, form.password, panel);
      }
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 16, position: "relative", background: "linear-gradient(135deg,#2f2398 0%,#5a35ca 55%,#8f6bf0 100%)" }}>
      <style>{css}</style>
      {/* Decorative layer is clipped on its own so it can never make the page scroll */}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div className="sm-orb-bg" style={{ position: "absolute", width: 420, height: 420, borderRadius: "50%", top: -120, left: -100, background: "radial-gradient(circle,#ffffff30,transparent 70%)" }} />
        <div className="sm-orb-bg" style={{ position: "absolute", width: 360, height: 360, borderRadius: "50%", bottom: -110, right: -80, background: "radial-gradient(circle,#ffd9a855,transparent 70%)", animationDelay: "2s" }} />
      </div>

      <form onSubmit={submit} className="sm-login-card" style={{ position: "relative", width: "100%", maxWidth: 400, background: "rgba(255,255,255,.97)", borderRadius: 22, padding: "32px 28px", boxShadow: "0 25px 70px rgba(20,10,70,.4)", display: "grid", gap: 12 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 64, height: 64, margin: "0 auto 10px", borderRadius: 20, background: "linear-gradient(145deg,#a16df5,#4930c9)", display: "grid", placeItems: "center", fontSize: 34, boxShadow: "0 8px 20px #7851d54d" }}>🧠</div>
          <h2 style={{ margin: 0, fontSize: 26, color: "#2a1d7a", letterSpacing: -0.5 }}>Silent<span style={{ color: "#8055e9" }}>Mind</span> AI</h2>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: "#777" }}>{isAdmin ? "Administrator login" : mode === "login" ? "Welcome back. Breathe in, log in." : "Create your private, calm space."}</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, background: "#efecfb", padding: 4, borderRadius: 12 }}>
          {[["user", "👤 User Panel"], ["admin", "🛡️ Admin Panel"]].map(([id, label]) => (
            <button key={id} type="button" onClick={() => switchPanel(id)} style={{ border: 0, padding: "10px 6px", borderRadius: 9, cursor: "pointer", font: "inherit", fontSize: 13, fontWeight: 700, background: panel === id ? "#fff" : "transparent", color: panel === id ? "#4a2fb8" : "#777", boxShadow: panel === id ? "0 2px 8px #5a35ca26" : "none" }}>{label}</button>
          ))}
        </div>

        {notice && <div role="status" style={{ background: "#e8f7ee", color: "#1e7a46", padding: "10px 12px", borderRadius: 10, fontSize: 13, textAlign: "center" }}>✓ {notice}</div>}

        {mode === "register" && <input className="sm-field" placeholder="Your name" value={form.name} onChange={set("name")} required maxLength={60} />}
        <input className="sm-field" type="email" placeholder="Email" value={form.email} onChange={set("email")} required autoFocus={mode === "login" && !!notice} />
        <input className="sm-field" type="password" placeholder="Password (6+ characters)" value={form.password} onChange={set("password")} minLength={6} required />

        {error && <div style={{ color: "#c0392b", fontSize: 13, textAlign: "center" }}>{error}</div>}

        <button className="primary-btn" disabled={busy} style={{ padding: 13, fontSize: 15, borderRadius: 10 }}>
          {busy ? "Please wait..." : isAdmin ? "Admin log in" : mode === "login" ? "Log in" : "Create account"}
        </button>
        {!isAdmin && <button type="button" onClick={() => switchMode(mode === "login" ? "register" : "login")} style={{ background: "none", border: 0, color: "#6b46c1", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>}
        <small style={{ textAlign: "center", color: "#999", fontSize: 11 }}>Your data stays private. This app supports wellbeing and is not medical advice.</small>
      </form>
    </div>
  );
}
