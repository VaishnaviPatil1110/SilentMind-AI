import React, { useEffect, useRef, useState } from "react";
import { Music as MusicIcon, Play, Square, Volume2, Clock, Trash2 } from "lucide-react";
import { api } from "../api";
import { createPlayer } from "../data/audioEngine";

const MOODS = [["😊", "Very Happy"], ["🙂", "Happy"], ["😐", "Neutral"], ["😟", "Worried"], ["😔", "Sad"], ["😣", "Stressed"]];

const fmt = (s) => {
  s = Math.round(s || 0);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}h ${m}m` : m ? `${m}m ${String(r).padStart(2, "0")}s` : `${r}s`;
};

export default function Music() {
  const player = useRef(null);
  const elapsedRef = useRef(0);
  const ctxRef = useRef({});
  const [mood, setMood] = useState(null);
  const [rec, setRec] = useState(null);
  const [current, setCurrent] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [history, setHistory] = useState(null);
  const [lastSession, setLastSession] = useState(null);
  const [error, setError] = useState("");

  if (!player.current) player.current = createPlayer();

  async function loadRec(m) {
    try { const r = await api.musicRecommend(m); setRec(r); setMood(r.mood); } catch (e) { setError(e.message); }
  }
  async function loadHistory() {
    try { setHistory(await api.musicHistory()); } catch (e) { setError(e.message); }
  }
  useEffect(() => { loadRec(); loadHistory(); }, []);

  // Count listening seconds while a track is playing.
  useEffect(() => {
    if (!current) return;
    const t = setInterval(() => { elapsedRef.current += 1; setElapsed(elapsedRef.current); }, 1000);
    return () => clearInterval(t);
  }, [current]);

  // Save the session if the user leaves the page while music plays.
  useEffect(() => () => {
    const { track, stress, mood: m } = ctxRef.current;
    player.current.stop();
    if (track && elapsedRef.current >= 5)
      api.musicSave({ trackId: track.id, mood: m, stressBefore: stress, durationSec: elapsedRef.current }).catch(() => {});
  }, []);

  function play(track) {
    if (current) return;
    setError(""); setLastSession(null);
    elapsedRef.current = 0; setElapsed(0);
    ctxRef.current = { track, stress: rec?.stress, mood };
    player.current.start(track, volume);
    setCurrent(track);
  }

  async function stop() {
    const track = current;
    player.current.stop(); setCurrent(null);
    const seconds = elapsedRef.current;
    ctxRef.current = {};
    if (seconds < 5) { setError("Listen for at least 5 seconds to save a session."); return; }
    try {
      const r = await api.musicSave({ trackId: track.id, mood, stressBefore: rec?.stress, durationSec: seconds });
      setLastSession(r.data); loadHistory();
    } catch (e) { setError(e.message); }
  }

  async function feeling(f) {
    try { await api.musicFeeling(lastSession._id, f); setLastSession(null); loadHistory(); } catch (e) { setError(e.message); }
  }

  const stats = history?.stats;
  const maxDay = Math.max(60, ...(stats?.perDay || []).map((d) => d.seconds));

  return (
    <div className="page">
      <div className="page-header">
        <div><h1>Mood Music</h1><p>Pick how you feel. We estimate your stress level and play calming sounds that match.</p></div>
        <MusicIcon size={45} />
      </div>

      {error && <div className="card" style={{ minHeight: 0, marginBottom: 10, color: "#dd333b" }}>{error}</div>}

      <div className="music-layout">
        <div className="card music-mood">
          <h3>How are you feeling?</h3>
          <div className="music-moods">
            {MOODS.map(([e, name]) => (
              <button key={name} disabled={!!current} className={`mood-choice ${mood === name ? "selected" : ""}`} onClick={() => loadRec(name)}>
                <span>{e}</span><small>{name}</small>
              </button>
            ))}
          </div>

          {rec && (
            <div className="stress-meter">
              <div className="stress-head">
                <b>Stress level: <span style={{ color: rec.level.color }}>{rec.level.label}</span></b>
                <strong style={{ color: rec.level.color }}>{rec.stress}/100</strong>
              </div>
              <div className="mini-progress"><span style={{ width: `${rec.stress}%`, background: rec.level.color }} /></div>
              <small>{rec.level.advice}{rec.recentAvg != null && ` (Based on "${rec.mood}" and your 7-day average of ${rec.recentAvg}.)`}</small>
            </div>
          )}
        </div>

        <div className="card music-player">
          <h3>Now playing</h3>
          {current ? (
            <>
              <div className="now-emoji">{current.emoji}</div>
              <b>{current.title}</b>
              <div className="now-time">{fmt(elapsed)}</div>
              <div className="vol"><Volume2 size={16} />
                <input type="range" min="0" max="1" step="0.05" value={volume}
                  onChange={(e) => { const v = +e.target.value; setVolume(v); player.current.setVolume(v); }} />
              </div>
              <button className="primary-btn" onClick={stop}><Square size={15} /> Stop & save session</button>
            </>
          ) : lastSession ? (
            <>
              <div className="now-emoji">🌿</div>
              <b>Saved {fmt(lastSession.durationSec)} of listening</b>
              <p className="muted">How do you feel now?</p>
              <div className="feel-row">
                <button className="outline-btn" onClick={() => feeling("better")}>😌 Better</button>
                <button className="outline-btn" onClick={() => feeling("same")}>😐 Same</button>
                <button className="outline-btn" onClick={() => feeling("worse")}>😟 Worse</button>
              </div>
            </>
          ) : (
            <p className="muted">Choose a track below to start. Use headphones for best effect.</p>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12, minHeight: 0 }}>
        <h3>Recommended for you {mood && `· ${mood}`}</h3>
        <div className="track-grid">
          {(rec?.tracks || []).map((t) => (
            <div key={t.id} className={`track ${current?.id === t.id ? "playing" : ""}`}>
              <span className="track-emoji">{t.emoji}</span>
              <div><b>{t.title}</b><p>{t.desc}</p></div>
              <button className="primary-btn small-btn" disabled={!!current} onClick={() => play(t)}><Play size={14} /> Play</button>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12, minHeight: 0 }}>
        <div className="section-heading">
          <h2><Clock size={16} style={{ verticalAlign: -2 }} /> Listening history</h2>
          {history?.sessions?.length > 0 && (
            <button className="outline-btn" onClick={async () => { if (confirm("Delete all listening history?")) { await api.musicClear(); loadHistory(); } }}>
              <Trash2 size={13} /> Clear
            </button>
          )}
        </div>

        {stats && (
          <>
            <div className="music-stats">
              <div><strong>{fmt(stats.totalSeconds)}</strong><small>Total listening</small></div>
              <div><strong>{fmt(stats.todaySeconds)}</strong><small>Today</small></div>
              <div><strong>{stats.sessions}</strong><small>Sessions</small></div>
              <div><strong>{stats.avgRelief == null ? "–" : `${stats.avgRelief > 0 ? "-" : "+"}${Math.abs(stats.avgRelief)}`}</strong><small>Avg stress change</small></div>
            </div>

            <div className="week-bars">
              {stats.perDay.map((d) => (
                <div key={d.date} className="wb">
                  <span style={{ height: `${Math.max(4, (d.seconds / maxDay) * 100)}%` }} title={fmt(d.seconds)} />
                  <small>{d.day}</small>
                </div>
              ))}
            </div>

            {stats.topTracks.length > 0 && (
              <p className="muted">Most played: {stats.topTracks.map((t) => `${t.emoji} ${t.title} (${fmt(t.seconds)})`).join(" · ")}</p>
            )}

            {history.sessions.length === 0 ? <p className="muted">No sessions yet. Play a track to start your history.</p> : (
              <table className="music-table">
                <thead><tr><th>Date</th><th>Track</th><th>Mood</th><th>Stress</th><th>Time</th></tr></thead>
                <tbody>
                  {history.sessions.map((s) => (
                    <tr key={s._id}>
                      <td>{new Date(s.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</td>
                      <td>{s.trackEmoji} {s.trackTitle}</td>
                      <td>{s.mood}</td>
                      <td>{s.stressBefore}{s.stressAfter != null && ` → ${s.stressAfter}`}</td>
                      <td>{fmt(s.durationSec)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  );
}
