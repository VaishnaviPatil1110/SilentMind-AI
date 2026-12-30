import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import { api } from "../api";

const SILENT_SECONDS = 60;
const QUOTES = [
  "Quiet the mind, and the soul will speak.",
  "You don't have to control your thoughts. You just have to stop letting them control you.",
  "Peace begins with a single deep breath.",
  "Small calm moments add up to a calmer life.",
];

const css = `
@keyframes sm-breathe { 0%,100% { transform: scale(.78); } 50% { transform: scale(1.12); } }
@keyframes sm-glow { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
@keyframes sm-rise { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
@keyframes sm-twinkle { 0%,100% { opacity: .2; } 50% { opacity: .9; } }
.sm-w-rise { animation: sm-rise .8s ease both; }
.sm-w-orb { animation: sm-breathe 8s ease-in-out infinite; }
.sm-w-btn { border: 0; cursor: pointer; font: inherit; font-weight: 700; border-radius: 14px; padding: 14px 26px; font-size: 15px; transition: transform .15s, box-shadow .15s; }
.sm-w-btn:hover { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce) { .sm-w-orb, .sm-w-rise { animation: none; } }
`;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Welcome() {
  const { user, dismissWelcome } = useAuth();
  const [phase, setPhase] = useState("intro"); // intro -> silent -> done
  const [elapsed, setElapsed] = useState(0);
  const [earned, setEarned] = useState(null);
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  useEffect(() => {
    if (phase !== "silent") return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "silent" && elapsed >= SILENT_SECONDS) finish();
  }, [elapsed, phase]);

  async function finish() {
    setPhase("done");
    try { await api.earn("breathing"); setEarned(15); } catch { /* points are a bonus; ignore errors */ }
  }

  const inhale = Math.floor(elapsed / 4) % 2 === 0;
  const left = Math.max(0, SILENT_SECONDS - elapsed);

  const stars = Array.from({ length: 26 }, (_, i) => ({ left: (i * 37) % 100, top: (i * 53) % 100, delay: (i % 7) * 0.6, size: 2 + (i % 3) }));
  const primary = { background: "#fff", color: "#4a2fb8", boxShadow: "0 10px 30px rgba(0,0,0,.25)" };
  const ghost = { background: "rgba(255,255,255,.14)", color: "#fff", border: "1px solid rgba(255,255,255,.35)" };

  return (
    <div role="dialog" aria-label="Welcome to SilentMind" style={{ position: "fixed", inset: 0, zIndex: 100, display: "grid", placeItems: "center", padding: 20, overflow: "auto", color: "#fff", textAlign: "center", background: "radial-gradient(circle at 50% 30%,#6c47d9 0%,#3a2aa6 45%,#1b1457 100%)" }}>
      <style>{css}</style>
      {stars.map((s, i) => <span key={i} style={{ position: "absolute", left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, borderRadius: "50%", background: "#fff", animation: `sm-twinkle 4s ${s.delay}s infinite` }} />)}

      <div style={{ position: "relative", maxWidth: 560, width: "100%" }}>
        <div style={{ position: "relative", width: 220, height: 220, margin: "0 auto 26px", display: "grid", placeItems: "center" }}>
          <div className="sm-w-orb" style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%,#d9c9ff,#8f6bf0 55%,#4930c9)", boxShadow: "0 0 70px 14px rgba(167,139,250,.55)" }} />
          <div style={{ position: "relative", fontSize: phase === "silent" ? 22 : 52, fontWeight: 800, color: phase === "silent" ? "#2a1d7a" : "#fff", animation: phase === "silent" ? "none" : "sm-glow 4s infinite" }}>
            {phase === "silent" ? (inhale ? "Breathe in…" : "Breathe out…") : phase === "done" ? "✓" : "🧘"}
          </div>
        </div>

        {phase === "intro" && (
          <div className="sm-w-rise">
            <p style={{ margin: 0, opacity: 0.8, letterSpacing: 2, fontSize: 12, textTransform: "uppercase" }}>Welcome to SilentMind</p>
            <h1 style={{ margin: "8px 0 12px", fontSize: 34, lineHeight: 1.2 }}>{greeting()}, {user?.name} 👋</h1>
            <p style={{ margin: "0 auto 28px", maxWidth: 420, opacity: 0.88, lineHeight: 1.6, fontStyle: "italic" }}>“{quote}”</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="sm-w-btn" style={primary} onClick={() => setPhase("silent")}>✨ Try a Silent Minute</button>
              <button className="sm-w-btn" style={ghost} onClick={dismissWelcome}>Go to Dashboard</button>
            </div>
            <p style={{ marginTop: 20, fontSize: 12, opacity: 0.65 }}>60 seconds of slow breathing. Earn 15 Calm Points.</p>
          </div>
        )}

        {phase === "silent" && (
          <div className="sm-w-rise">
            <h2 style={{ margin: "0 0 6px", fontSize: 26 }}>Silence your mind</h2>
            <p style={{ margin: "0 0 18px", opacity: 0.85 }}>Follow the glowing circle. Let your thoughts pass by.</p>
            <div style={{ fontSize: 40, fontWeight: 800, marginBottom: 18 }}>{left}s</div>
            <button className="sm-w-btn" style={ghost} onClick={finish}>End early</button>
          </div>
        )}

        {phase === "done" && (
          <div className="sm-w-rise">
            <h2 style={{ margin: "0 0 8px", fontSize: 28 }}>Well done, {user?.name}</h2>
            <p style={{ margin: "0 0 22px", opacity: 0.88 }}>
              {earned ? `You earned +${earned} Calm Points. ` : ""}Carry this calm with you.
            </p>
            <button className="sm-w-btn" style={primary} onClick={dismissWelcome}>Enter SilentMind →</button>
          </div>
        )}
      </div>
    </div>
  );
}
