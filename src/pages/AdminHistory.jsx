import React, { useEffect, useMemo, useState } from "react";
import { ScrollText, Search } from "lucide-react";
import { api } from "../api";

const TYPES = ["all", "mood", "journal", "music", "exercise"];
const ICON = { mood: "🙂", journal: "📓", music: "🎵", exercise: "🧘" };
const when = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function AdminHistory() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.adminHistory(type === "all" ? "?limit=500" : `?limit=500&type=${type}`)
      .then((r) => { setRows(r.history); setTotal(r.total); })
      .catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [type]);

  const shown = useMemo(() => rows.filter((r) => (r.name + r.email + r.title).toLowerCase().includes(q.toLowerCase())), [rows, q]);

  return (
    <div className="page">
      <div className="page-header">
        <div><h1>All History</h1><p>Every user's check-ins, journals, music and exercise sessions. Journal and chat text stays private.</p></div>
        <ScrollText size={45} />
      </div>
      {error && <div className="card" style={{ minHeight: 0, color: "#dd333b" }}>{error}</div>}
      <div className="card" style={{ minHeight: 0 }}>
        <div className="section-heading">
          <div className="filter-tabs">
            {TYPES.map((t) => <button key={t} className={`outline-btn ${type === t ? "tab-on" : ""}`} onClick={() => setType(t)}>{t === "all" ? "All" : `${ICON[t]} ${t}`}</button>)}
          </div>
          <div className="admin-search"><Search size={14} /><input placeholder="Search user or activity" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        </div>
        <p className="muted">Showing {shown.length} of {total} records</p>
        <div style={{ overflowX: "auto" }}>
          <table className="music-table">
            <thead><tr><th>When</th><th>User</th><th>Type</th><th>Activity</th><th>Stress</th><th>Details</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="6">Loading…</td></tr>}
              {!loading && shown.length === 0 && <tr><td colSpan="6" className="muted">No history yet.</td></tr>}
              {shown.map((r) => (
                <tr key={r.type + r.id}>
                  <td>{when(r.at)}</td>
                  <td><b>{r.name}</b><br /><small className="muted">{r.email}</small></td>
                  <td>{ICON[r.type]} {r.type}</td>
                  <td>{r.title}</td>
                  <td style={{ color: r.stress >= 70 ? "#dd333b" : undefined, fontWeight: r.stress >= 70 ? 700 : 400 }}>{r.stress ?? "–"}</td>
                  <td><small>{r.detail}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
