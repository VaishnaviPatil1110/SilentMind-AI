import express from "express";
import { collection } from "../db/store.js";
import { dailySeries, moodToStress } from "../services/analytics.js";
import { addPoints } from "../services/points.js";
import { TRACKS, decideStress, recommendTracks, historyStats } from "../services/music.js";

const router = express.Router();
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// Mood -> stress level -> recommended music.  GET /api/music/recommend?mood=Sad
router.get("/recommend", async (req, res) => {
  const moods = await collection("moods").find({ userId: req.user.id }, { limit: 500 });
  const mood = req.query.mood || moods[0]?.mood || "Neutral";
  const days = dailySeries(moods, 7).filter((d) => d.stress !== null);
  const recentAvg = days.length ? Math.round(days.reduce((s, d) => s + d.stress, 0) / days.length) : null;
  const { stress, band } = decideStress({ mood, recentAvg });
  res.json({ success: true, mood, stress, level: band, recentAvg, tracks: recommendTracks(mood, band) });
});

router.get("/tracks", (req, res) => res.json({ success: true, tracks: TRACKS }));

// Save one listening session (called when the user stops / the track ends).
router.post("/sessions", async (req, res) => {
  const { trackId, mood, stressBefore, durationSec, feeling } = req.body || {};
  const track = TRACKS.find((t) => t.id === trackId);
  if (!track) return res.status(400).json({ success: false, message: "Unknown track" });
  const duration = clamp(Math.round(+durationSec || 0), 0, 6 * 3600);
  if (duration < 5) return res.status(400).json({ success: false, message: "Session too short to save" });

  const before = Number.isFinite(+stressBefore) ? clamp(+stressBefore, 0, 100) : moodToStress(mood);
  // Optional self-report after listening: better / same / worse -> stress after
  const delta = { better: -20, same: 0, worse: 10 }[feeling];
  const session = await collection("music_sessions").create({
    userId: req.user.id, trackId, trackTitle: track.title, trackEmoji: track.emoji,
    mood: mood || "Neutral", stressBefore: before,
    stressAfter: delta === undefined ? null : clamp(before + delta, 0, 100),
    feeling: delta === undefined ? null : feeling, durationSec: duration,
  });
  const wallet = duration >= 60 ? await addPoints(req.user.id, "music") : null;
  res.status(201).json({ success: true, data: session, points: wallet?.points ?? null });
});

// Add feeling after the session was saved.
router.post("/sessions/:id/feeling", async (req, res) => {
  const { feeling } = req.body || {};
  const delta = { better: -20, same: 0, worse: 10 }[feeling];
  if (delta === undefined) return res.status(400).json({ success: false, message: "feeling must be better, same or worse" });
  const s = await collection("music_sessions").findOne({ _id: req.params.id });
  if (!s || s.userId !== req.user.id) return res.status(404).json({ success: false, message: "Session not found" });
  const updated = await collection("music_sessions").update({ _id: s._id }, { feeling, stressAfter: clamp(s.stressBefore + delta, 0, 100) });
  res.json({ success: true, data: updated });
});

// Listening history + totals  GET /api/music/history
router.get("/history", async (req, res) => {
  const sessions = await collection("music_sessions").find({ userId: req.user.id }, { limit: 500 });
  res.json({ success: true, sessions: sessions.slice(0, 30), stats: historyStats(sessions) });
});

router.delete("/history", async (req, res) => {
  const n = await collection("music_sessions").remove({ userId: req.user.id });
  res.json({ success: true, removed: n });
});

export default router;
