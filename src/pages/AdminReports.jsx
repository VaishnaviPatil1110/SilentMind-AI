import React, { useEffect, useState } from "react";
import { FileText, Printer, ArrowLeft } from "lucide-react";
import { api } from "../api";

const RISK = { High: "#dd333b", Moderate: "#e08a1e", Low: "#39974f", "No data": "#888" };
const day = (d) => new Date(d).toLocaleDateString([], { dateStyle: "medium" });

function Detail({ id, days, onBack }) {
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api.adminReport(id, days).then((x) => setR(x.report)).catch((e) => setErr(e.message)); }, [id, days]);
  if (err) return <div className="card" style={{ color: "#dd333b" }}>{err}</div>;
  if (!r) return <p>Loading report…</p>;
  const max = Math.max(1, ...r.moodDistribution.map((m) => m.count));
  return (
    <div className="report-sheet">
      <div className="no-print" style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button className="outline-btn" onClick={onBack}><ArrowLeft size={14} /> Back</button>
        <button className="primary-btn" onClick={() => window.print()}><Printer size={15} /> Print / Save as PDF</button>
      </div>
      <div className="card" style={{ minHeight: 0 }}>
        <h1 style={{ margin: 0 }}>Wellness Report</h1>
        <p className="muted">{r.user.name} · {r.user.email} · member since {day(r.user.joined)}<br />Last {r.periodDays} days · generated {new Date(r.generatedAt).toLocaleString()}</p>
        <div className="admin-stats" style={{ marginTop: 10 }}>
          <div className="card admin-stat"><strong style={{ color: RISK[r.risk] }}>{r.risk}</strong><span>Risk level</span></div>
          <div className="card admin-stat"><strong>{r.avgStress ?? "–"}</strong><span>Average stress</span><small>Peak {r.peakStress ?? "–"} · Low {r.lowestStress ?? "–"}</small></div>
          <div className="card admin-stat"><strong style={{ textTransform: "capitalize" }}>{r.trend}</strong><span>Stress trend</span></div>
          <div className="card admin-stat"><strong>{r.activeDays}</strong><span>Active days</span></div>
        </div>
        <div className="admin-two">
          <div className="card" style={{ minHeight: 0 }}>
            <h3>Mood breakdown ({r.moodEntries} check-ins)</h3>
            {r.moodDistribution.length === 0 && <p className="muted">No mood data.</p>}
            {r.moodDistribution.map((m) => (
              <div key={m.mood} className="dist-row"><small>{m.mood}</small><div className="mini-progress"><span style={{ width: `${(m.count / max) * 100}%` }} /></div><small>{m.count}</small></div>
            ))}
          </div>
          <div className="card" style={{ minHeight: 0 }}>
            <h3>Activities to relax</h3>
            <p>🧘 Exercises: <b>{r.exercise.sessions}</b> sessions · {r.exercise.minutes} min</p>
            {r.exercise.favourites.length > 0 && <p className="muted">Tried: {r.exercise.favourites.join(", ")}</p>}
            <p>🎵 Music: <b>{r.music.sessions}</b> sessions · {r.music.minutes} min</p>
            <p>📓 Journal entries: <b>{r.journalEntries}</b></p>
          </div>
        </div>
        <div className="card" style={{ minHeight: 0, marginTop: 10 }}>
          <h3>Observations</h3>
          <ul>{r.notes.map((n, i) => <li key={i} style={{ marginBottom: 4 }}>{n}</li>)}</ul>
          <small className="muted">Automatically generated from activity data. This is a wellbeing indicator, not a medical diagnosis.</small>
        </div>
      </div>
    </div>
  );
}

export default function AdminReports() {
  const [days, setDays] = useState(30);
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.adminReports(days).then((r) => setList(r.reports)).catch((e) => setError(e.message)); }, [days]);

  if (open) return <div className="page"><Detail id={open} days={days} onBack={() => setOpen(null)} /></div>;
  return (
    <div className="page">
      <div className="page-header">
        <div><h1>Generated Reports</h1><p>Automatic wellness report for each user, highest risk first.</p></div>
        <FileText size={45} />
      </div>
      {error && <div className="card" style={{ minHeight: 0, color: "#dd333b" }}>{error}</div>}
      <div className="card" style={{ minHeight: 0 }}>
        <div className="section-heading">
          <h2>Users ({list.length})</h2>
          <select className="sm-field" style={{ width: "auto" }} value={days} onChange={(e) => setDays(+e.target.value)}>
            <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
          </select>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="music-table">
            <thead><tr><th>User</th><th>Risk</th><th>Avg stress</th><th>Trend</th><th>Check-ins</th><th>Exercises</th><th>Music</th><th></th></tr></thead>
            <tbody>
              {list.length === 0 && <tr><td colSpan="8" className="muted">No users yet.</td></tr>}
              {list.map((r) => (
                <tr key={r.user.id}>
                  <td><b>{r.user.name}</b><br /><small className="muted">{r.user.email}</small></td>
                  <td><b style={{ color: RISK[r.risk] }}>{r.risk}</b></td>
                  <td>{r.avgStress ?? "–"}</td><td style={{ textTransform: "capitalize" }}>{r.trend}</td>
                  <td>{r.moodEntries}</td><td>{r.exercise.sessions}</td><td>{r.music.sessions}</td>
                  <td><button className="outline-btn" onClick={() => setOpen(r.user.id)}>View report</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
