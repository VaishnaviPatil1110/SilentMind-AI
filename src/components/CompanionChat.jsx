import React, { useEffect, useRef, useState } from "react";
import { Send, X, Trash2 } from "lucide-react";
import { api } from "../api";

const GREETING = { _id: "greeting", role: "bot", text: "Hello! I'm here to listen. What's on your mind?" };

export default function CompanionChat({ onClose }) {
  const [messages, setMessages] = useState([GREETING]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    api.chatHistory().then((r) => r.data.length && setMessages([GREETING, ...r.data])).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send(e) {
    e.preventDefault();
    const msg = text.trim();
    if (!msg || busy) return;
    setText(""); setError(""); setBusy(true);
    setMessages((m) => [...m, { _id: "u" + Date.now(), role: "user", text: msg }]);
    try {
      const r = await api.chatSend(msg);
      setMessages((m) => [...m, r.data]);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  async function clear() {
    await api.chatClear();
    setMessages([GREETING]);
  }

  const S = {
    overlay: { position: "fixed", inset: 0, background: "rgba(20,10,50,.45)", display: "grid", placeItems: "center", zIndex: 50, padding: 16 },
    box: { background: "#fff", borderRadius: 16, width: "100%", maxWidth: 480, height: "min(620px, 90vh)", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.25)" },
    head: { padding: "14px 18px", background: "linear-gradient(90deg,#633ad0,#7b4ee5)", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" },
    list: { flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10, background: "#faf9ff" },
    row: (user) => ({ alignSelf: user ? "flex-end" : "flex-start", maxWidth: "82%", padding: "10px 14px", borderRadius: 14, fontSize: 14, lineHeight: 1.5, background: user ? "#6b46c1" : "#fff", color: user ? "#fff" : "#16173d", border: user ? "none" : "1px solid #e2e0f0" }),
    form: { display: "flex", gap: 8, padding: 12, borderTop: "1px solid #eee" },
    input: { flex: 1, padding: "10px 12px", border: "1px solid #ddd9ef", borderRadius: 10, font: "inherit", fontSize: 14 },
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.box} onClick={(e) => e.stopPropagation()}>
        <div style={S.head}>
          <div><b>AI Companion</b><div style={{ fontSize: 11, opacity: 0.85 }}>Supportive chat. Not a replacement for professional help.</div></div>
          <div style={{ display: "flex", gap: 12 }}>
            <Trash2 size={18} style={{ cursor: "pointer" }} title="Clear chat" onClick={clear} />
            <X size={20} style={{ cursor: "pointer" }} title="Close" onClick={onClose} />
          </div>
        </div>

        <div style={S.list}>
          {messages.map((m) => (
            <div key={m._id} style={S.row(m.role === "user")}>
              {m.text}
              {m.suggestion && (
                <div><a href={m.suggestion.path} style={{ color: "#6b46c1", fontWeight: 700, fontSize: 13 }}>Try: {m.suggestion.title} →</a></div>
              )}
              {m.crisis && (
                <div style={{ marginTop: 8, padding: 8, background: "#fdecea", borderRadius: 8, fontSize: 13 }}>
                  {m.crisis.helplines.map((h) => <div key={h.name}>{h.name}: <b>{h.number}</b></div>)}
                </div>
              )}
            </div>
          ))}
          {busy && <div style={{ ...S.row(false), opacity: 0.6 }}>Typing...</div>}
          <div ref={endRef} />
        </div>

        {error && <div style={{ color: "#c0392b", fontSize: 13, padding: "0 14px" }}>{error}</div>}
        <form style={S.form} onSubmit={send}>
          <input style={S.input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type how you feel..." maxLength={1000} autoFocus />
          <button className="primary-btn" style={{ width: 48, padding: 0 }} disabled={busy} aria-label="Send"><Send size={18} /></button>
        </form>
      </div>
    </div>
  );
}
