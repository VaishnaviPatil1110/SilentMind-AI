import express from "express";
import { collection } from "../db/store.js";

// All routes here are behind requireAuth + requireAdmin (see server.js).
// Privacy: admins only see aggregates (counts, stress, minutes). Journal text and chat
// messages are NOT exposed.
const router = express.Router();
const DAY = 86400000;
const avg = (a) => (a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null);
const since = (list, days) => list.filter((x) => Date.now() - new Date(x.createdAt) < days * DAY);

async function loadAll() {
  const [users, moods, journals, music, exercises] = await Promise.all([
    collection("users").find({}), collection("moods").find({}),
    collection("journals").find({}), collection("music_sessions").find({}),
    collection("exercise_sessions").find({}),
  ]);
  return { users, moods, journals, music, exercises };
}
const by = (list) => list.reduce((m, x) => ((m[x.userId] ||= []).push(x), m), {});

router.get("/stats", async (req, res) => {
  const { users, moods, journals, music, exercises } = await loadAll();
  const week = since(moods, 7), mByUser = by(week);
  const dist = {};
  moods.forEach((m) => (dist[m.mood] = (dist[m.mood] || 0) + 1));
  const highStress = Object.values(mByUser).filter((l) => avg(l.map((m) => m.stressLevel)) >= 70).length;

  const daily = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const items = moods.filter((m) => new Date(m.createdAt).toISOString().slice(0, 10) === key);
    daily.push({ day: d.toLocaleDateString("en-US", { weekday: "short" }), entries: items.length, stress: avg(items.map((m) => m.stressLevel)) });
  }
  res.json({
    success: true,
    totals: {
      users: users.length, admins: users.filter((u) => u.role === "admin").length,
      disabled: users.filter((u) => u.disabled).length, newThisWeek: since(users, 7).length,
      activeThisWeek: Object.keys(mByUser).length, moodEntries: moods.length, journalEntries: journals.length,
      avgStress: avg(moods.map((m) => m.stressLevel)), highStressUsers: highStress,
      musicSessions: music.length, exerciseSessions: exercises.length, exerciseMinutes: Math.round(exercises.reduce((a, x) => a + (x.durationSec || 0), 0) / 60), musicSeconds: music.reduce((s, x) => s + (x.durationSec || 0), 0),
    },
    moodDistribution: Object.entries(dist).map(([mood, count]) => ({ mood, count })).sort((a, b) => b.count - a.count),
    daily,
    popularTracks: Object.values(music.reduce((m, s) => {
      (m[s.trackId] ||= { title: s.trackTitle, emoji: s.trackEmoji, plays: 0, seconds: 0 });
      m[s.trackId].plays++; m[s.trackId].seconds += s.durationSec || 0; return m;
    }, {})).sort((a, b) => b.seconds - a.seconds).slice(0, 5),
  });
});

router.get("/users", async (req, res) => {
  const { users, moods, journals, music } = await loadAll();
  const m = by(moods), j = by(journals), mu = by(music);
  const rows = users.map((u) => {
    const um = m[u._id] || [], recent = since(um, 7);
    return {
      id: u._id, name: u.name, email: u.email, role: u.role || "user", disabled: !!u.disabled, joined: u.createdAt,
      moodEntries: um.length, journalEntries: (j[u._id] || []).length,
      avgStress7d: avg(recent.map((x) => x.stressLevel)), lastMood: um[0]?.mood || null, lastActive: um[0]?.createdAt || null,
      musicSessions: (mu[u._id] || []).length, musicSeconds: (mu[u._id] || []).reduce((s, x) => s + (x.durationSec || 0), 0),
    };
  }).sort((a, b) => new Date(b.joined) - new Date(a.joined));
  res.json({ success: true, users: rows });
});

// Change role and/or disable/enable an account.
router.patch("/users/:id", async (req, res) => {
  const { role, disabled } = req.body || {};
  const users = collection("users");
  const target = await users.findOne({ _id: req.params.id });
  if (!target) return res.status(404).json({ success: false, message: "User not found" });
  const self = String(target._id) === String(req.admin._id);
  const patch = {};
  if (role !== undefined) {
    if (!["user", "admin"].includes(role)) return res.status(400).json({ success: false, message: "role must be user or admin" });
    patch.role = role;
  }
  if (disabled !== undefined) patch.disabled = !!disabled;
  if (self && (patch.role === "user" || patch.disabled)) return res.status(400).json({ success: false, message: "You cannot demote or disable your own account" });
  res.json({ success: true, user: await users.update({ _id: target._id }, patch) });
});

// Delete a user and all of their data.
router.delete("/users/:id", async (req, res) => {
  const target = await collection("users").findOne({ _id: req.params.id });
  if (!target) return res.status(404).json({ success: false, message: "User not found" });
  if (String(target._id) === String(req.admin._id)) return res.status(400).json({ success: false, message: "You cannot delete your own account" });
  const userId = String(target._id);
  for (const c of ["moods", "journals", "chats", "contacts", "wallets", "music_sessions", "exercise_sessions"]) await collection(c).remove({ userId });
  await collection("users").remove({ _id: target._id });
  res.json({ success: true });
});

// ---------- ALL HISTORY (every user, newest first) ----------
// Journal text / chat messages are never included - only type, mood, stress and timing.
router.get("/history", async (req, res) => {
  const { users, moods, journals, music, exercises } = await loadAll();
  const name = Object.fromEntries(users.map((u) => [u._id, { name: u.name, email: u.email }]));
  const who = (id) => name[id] || { name: "(deleted user)", email: "" };
  const rows = [
    ...moods.map((m) => ({ id: m._id, type: "mood", at: m.createdAt, userId: m.userId, ...who(m.userId), title: m.mood, stress: m.stressLevel, detail: `via ${m.source || "self-report"}` })),
    ...journals.map((j) => ({ id: j._id, type: "journal", at: j.createdAt, userId: j.userId, ...who(j.userId), title: `Journal - ${j.mood || "n/a"}`, stress: j.stressLevel, detail: j.crisis ? "Crisis keywords detected" : "Entry text is private" })),
    ...music.map((x) => ({ id: x._id, type: "music", at: x.createdAt, userId: x.userId, ...who(x.userId), title: x.trackTitle, stress: x.stressBefore, detail: `${Math.round((x.durationSec || 0) / 60)} min${x.feeling ? `, felt ${x.feeling}` : ""}` })),
    ...exercises.map((x) => ({ id: x._id, type: "exercise", at: x.createdAt, userId: x.userId, ...who(x.userId), title: x.title, stress: null, detail: `${Math.round((x.durationSec || 0) / 60 * 10) / 10} min${x.feeling ? `, felt ${x.feeling}` : ""}` })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at));
  const { type, userId, limit = 300 } = req.query;
  const out = rows.filter((r) => (!type || r.type === type) && (!userId || r.userId === userId)).slice(0, Math.min(1000, +limit || 300));
  res.json({ success: true, total: rows.length, history: out });
});

// ---------- GENERATED REPORTS ----------
function buildReport(user, moods, journals, music, exercises, days) {
  const win = (l) => since(l, days);
  const m = win(moods), j = win(journals), mu = win(music), ex = win(exercises);
  const stress = m.map((x) => x.stressLevel);
  const avgStress = avg(stress);
  const half = Math.floor(m.length / 2); // m is newest-first
  const recent = avg(m.slice(0, half).map((x) => x.stressLevel)), older = avg(m.slice(half).map((x) => x.stressLevel));
  const trend = m.length < 4 || recent === null || older === null ? "not enough data" : recent - older > 5 ? "rising" : recent - older < -5 ? "improving" : "stable";
  const dist = {};
  m.forEach((x) => (dist[x.mood] = (dist[x.mood] || 0) + 1));
  const risk = m.length === 0 ? "No data" : avgStress >= 70 || j.some((x) => x.crisis) ? "High" : avgStress >= 55 ? "Moderate" : "Low";
  const notes = [];
  if (m.length === 0) notes.push("No mood check-ins in this period - encourage the user to check in.");
  if (risk === "High") notes.push("Average stress is high. Consider a supportive follow-up and share professional-help resources.");
  if (j.some((x) => x.crisis)) notes.push("A journal entry contained crisis-related keywords. Please review welfare urgently.");
  if (trend === "rising") notes.push("Stress is trending upward over this period.");
  if (trend === "improving") notes.push("Stress is trending downward - current activities appear to help.");
  if (ex.length + mu.length === 0 && m.length) notes.push("User has not used relaxation activities (music/exercise) in this period.");
  if (ex.length + mu.length > 0) notes.push(`User completed ${ex.length} exercise and ${mu.length} music session(s).`);
  return {
    user: { id: user._id, name: user.name, email: user.email, joined: user.createdAt },
    periodDays: days, generatedAt: new Date(),
    moodEntries: m.length, journalEntries: j.length, avgStress, trend, risk,
    peakStress: stress.length ? Math.max(...stress) : null, lowestStress: stress.length ? Math.min(...stress) : null,
    moodDistribution: Object.entries(dist).map(([mood, count]) => ({ mood, count })).sort((a, b) => b.count - a.count),
    music: { sessions: mu.length, minutes: Math.round(mu.reduce((s, x) => s + (x.durationSec || 0), 0) / 60) },
    exercise: { sessions: ex.length, minutes: Math.round(ex.reduce((s, x) => s + (x.durationSec || 0), 0) / 60), favourites: [...new Set(ex.map((x) => x.title))].slice(0, 3) },
    activeDays: new Set([...m, ...j, ...mu, ...ex].map((x) => new Date(x.createdAt).toISOString().slice(0, 10))).size,
    notes,
  };
}

// One user's report  GET /api/admin/reports/:userId?days=30
router.get("/reports/:userId", async (req, res) => {
  const { users, moods, journals, music, exercises } = await loadAll();
  const user = users.find((u) => u._id === req.params.userId);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  const days = Math.min(365, Math.max(1, +req.query.days || 30));
  const mine = (l) => l.filter((x) => x.userId === user._id);
  res.json({ success: true, report: buildReport(user, mine(moods), mine(journals), mine(music), mine(exercises), days) });
});

// Reports for everyone (summary table)  GET /api/admin/reports?days=30
router.get("/reports", async (req, res) => {
  const { users, moods, journals, music, exercises } = await loadAll();
  const days = Math.min(365, Math.max(1, +req.query.days || 30));
  const m = by(moods), j = by(journals), mu = by(music), ex = by(exercises);
  const reports = users.filter((u) => u.role !== "admin")
    .map((u) => buildReport(u, m[u._id] || [], j[u._id] || [], mu[u._id] || [], ex[u._id] || [], days));
  const order = { High: 0, Moderate: 1, Low: 2, "No data": 3 };
  reports.sort((a, b) => order[a.risk] - order[b.risk]);
  res.json({ success: true, days, reports });
});

export default router;
