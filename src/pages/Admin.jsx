import React, { useEffect, useMemo, useState } from "react";
import { ShieldCheck, Users, Activity, Music, AlertTriangle, Search } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../AuthContext";

const mins = (s) => `${Math.round((s || 0) / 60)} min`;
const date = (d) => (d ? new Date(d).toLocaleDateString([], { dateStyle: "medium" }) : "–");

function Stat({ icon: Icon, label, value, sub, color = "#5a35ca" }) {
  return (
    <div className="card admin-stat">
      <Icon size={20} style={{ color }} />
      <strong>{value}</strong>
      <span>{label}</span>
      {sub && <small>{sub}</small>}
    </div>
  );
}

export default function Admin() {
  const { user: me } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const [s, u] = await Promise.all([api.adminStats(), api.adminUsers()]);
      setStats(s); setUsers(u.users);
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function act(fn) { setError(""); try { await fn(); await load(); } catch (e) { setError(e.message); } }

  const shown = useMemo(
    () => users.filter((u) => (u.name + u.email).toLowerCase().includes(q.toLowerCase())),
    [users, q]
  );
  const t = stats?.totals;
  const maxDaily = Math.max(1, ...(stats?.daily || []).map((d) => d.entries));
  const maxMood = Math.max(1, ...(stats?.moodDistribution || []).map((d) => d.count));

  return (
    <div className="page">
      <div className="page-header">
        <div><h1>Overview & Users</h1><p>Platform overview and user management. Journal and chat content is private and not shown here.</p></div>
        <ShieldCheck size={45} />
      </div>

      {error && <div className="card" style={{ minHeight: 0, marginBottom: 10, color: "#dd333b" }}>{error}</div>}

      {t && (
        <div className="admin-stats">
          <Stat icon={Users} label="Total users" value={t.users} sub={`${t.newThisWeek} new this week · ${t.disabled} disabled`} />
          <Stat icon={Activity} label="Active this week" value={t.activeThisWeek} sub={`${t.moodEntries} mood entries total`} />
          <Stat icon={AlertTriangle} color="#dd333b" label="High-stress users (7d)" value={t.highStressUsers} sub={`Platform avg stress: ${t.avgStress ?? "–"}`} />
          <Stat icon={Music} color="#39974f" label="Music & exercise" value={mins(t.musicSeconds)} sub={`${t.musicSessions} music · ${t.exerciseSessions ?? 0} exercise sessions`} />
        </div>
      )}

      {stats && (
        <div className="admin-two">
          <div className="card" style={{ minHeight: 0 }}>
            <h3>Mood check-ins · last 7 days</h3>
            <div className="week-bars">
              {stats.daily.map((d) => (
                <div key={d.day} className="wb">
                  <span style={{ height: `${Math.max(4, (d.entries / maxDaily) * 100)}%` }} title={`${d.entries} entries`} />
                  <small>{d.day}</small>
                </div>
              ))}
            </div>
          </div>
          <div className="card" style={{ minHeight: 0 }}>
            <h3>Mood distribution</h3>
            {stats.moodDistribution.length === 0 && <p className="muted">No data yet.</p>}
            {stats.moodDistribution.map((m) => (
              <div key={m.mood} className="dist-row">
                <small>{m.mood}</small>
                <div className="mini-progress"><span style={{ width: `${(m.count / maxMood) * 100}%` }} /></div>
                <small>{m.count}</small>
              </div>
            ))}
            {stats.popularTracks.length > 0 && (
              <p className="muted" style={{ marginTop: 12 }}>Top music: {stats.popularTracks.map((p) => `${p.emoji} ${p.title}`).join(" · ")}</p>
            )}
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 12, minHeight: 0 }}>
        <div className="section-heading">
          <h2>Users ({shown.length})</h2>
          <div className="admin-search"><Search size={14} /><input placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="music-table">
            <thead><tr><th>User</th><th>Role</th><th>Joined</th><th>Moods</th><th>Stress 7d</th><th>Journals</th><th>Music</th><th>Last active</th><th>Actions</th></tr></thead>
            <tbody>
              {shown.map((u) => {
                const self = u.id === me.id;
                return (
                  <tr key={u.id} style={u.disabled ? { opacity: 0.55 } : undefined}>
                    <td><b>{u.name}</b><br /><small className="muted">{u.email}</small></td>
                    <td><span className={`pill ${u.role}`}>{u.role}</span>{u.disabled && <span className="pill off">disabled</span>}</td>
                    <td>{date(u.joined)}</td>
                    <td>{u.moodEntries}{u.lastMood && <small className="muted"> · {u.lastMood}</small>}</td>
                    <td style={{ color: u.avgStress7d >= 70 ? "#dd333b" : undefined, fontWeight: u.avgStress7d >= 70 ? 700 : 400 }}>{u.avgStress7d ?? "–"}</td>
                    <td>{u.journalEntries}</td>
                    <td>{mins(u.musicSeconds)}</td>
                    <td>{date(u.lastActive)}</td>
                    <td className="admin-actions">
                      {self ? <small className="muted">You</small> : (
                        <>
                          <button className="outline-btn" onClick={() => act(() => api.adminUpdateUser(u.id, { role: u.role === "admin" ? "user" : "admin" }))}>
                            {u.role === "admin" ? "Remove admin" : "Make admin"}
                          </button>
                          <button className="outline-btn" onClick={() => act(() => api.adminUpdateUser(u.id, { disabled: !u.disabled }))}>
                            {u.disabled ? "Enable" : "Disable"}
                          </button>
                          <button className="outline-btn danger" onClick={() => confirm(`Delete ${u.name} and ALL their data? This cannot be undone.`) && act(() => api.adminDeleteUser(u.id))}>
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
