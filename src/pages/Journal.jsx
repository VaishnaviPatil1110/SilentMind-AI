import React, { useEffect, useState } from "react";
import { BookOpen, Save, Sparkles, Trash2 } from "lucide-react";
import { api } from "../api";

export default function Journal() {
  const [text, setText] = useState("");
  const [entries, setEntries] = useState([]);
  const [result, setResult] = useState(null); // { analysis, recommendations, crisis }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => api.journals().then((r) => setEntries(r.data)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function reflect() {
    if (!text.trim()) return setError("Please write something first.");
    setError(""); setBusy(true);
    try { setResult(await api.analyzeText(text)); } catch (e) { setError(e.message); }
    setBusy(false);
  }

  async function save() {
    if (!text.trim()) return setError("Please write something first.");
    setError(""); setBusy(true);
    try {
      const r = await api.saveJournal(text);
      setResult({ analysis: { mood: r.data.mood, stressLevel: r.data.stressLevel, trigger: r.data.trigger }, recommendations: [{ title: r.data.suggestion }], crisis: r.crisis });
      setText("");
      load();
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  const a = result?.analysis;
  return (
    <div className="page">
      <div className="page-header">
        <div><h1>AI Mood Journal</h1><p>Write freely. Reflect honestly. Grow gently.</p></div>
        <BookOpen size={45} />
      </div>

      <div className="journal-layout">
        <div className="card journal-editor">
          <h2>How are you feeling today?</h2>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your thoughts here..." />
          {error && <div style={{ color: "#c0392b" }}>{error}</div>}
          <div className="journal-actions">
            <button className="primary-btn" onClick={save} disabled={busy}><Save size={18} /> Save Journal</button>
            <button className="outline-btn" onClick={reflect} disabled={busy}><Sparkles size={18} /> AI Reflection</button>
          </div>
        </div>

        <div className="card">
          <h2>Today's Reflection</h2>
          {a ? (
            <div className="reflection">
              <div><span>Mood</span><strong>{a.mood}</strong></div>
              <div><span>Stress level</span><strong>{a.stressLevel}%</strong></div>
              <div><span>Possible Trigger</span><strong>{a.trigger || "Not detected"}</strong></div>
              <div><span>Suggested Activity</span><strong>{result.recommendations?.[0]?.title}</strong></div>
            </div>
          ) : <p className="subtitle">Write something and tap AI Reflection.</p>}

          {result?.crisis && (
            <div className="ai-message" style={{ background: "#fdecea", display: "block" }}>
              <b>{result.crisis.message}</b>
              {result.crisis.helplines.map((h) => <p key={h.name}>{h.name}: <b>{h.number}</b></p>)}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2>Past entries</h2>
        {entries.length === 0 && <p className="subtitle">No entries yet.</p>}
        {entries.map((e) => (
          <div key={e._id} style={{ borderTop: "1px solid #eee", padding: "10px 0", display: "flex", justifyContent: "space-between", gap: 12 }}>
            <div>
              <small>{new Date(e.createdAt).toLocaleString()} · {e.mood} · {e.stressLevel}%</small>
              <p>{e.content}</p>
            </div>
            <Trash2 size={18} style={{ cursor: "pointer", flexShrink: 0 }} onClick={() => api.deleteJournal(e._id).then(load)} />
          </div>
        ))}
      </div>
    </div>
  );
}
