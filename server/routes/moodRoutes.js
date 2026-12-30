import express from "express";
import { collection } from "../db/store.js";
import { moodToStress, dailySeries, predictTomorrow, summarize } from "../services/analytics.js";
import { addPoints } from "../services/points.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { mood, stressLevel, confidence, source } = req.body || {};
  if (!mood) return res.status(400).json({ success: false, message: "mood is required" });
  const entry = await collection("moods").create({
    userId: req.user.id, mood,
    stressLevel: Number.isFinite(+stressLevel) ? Math.min(100, Math.max(0, +stressLevel)) : moodToStress(mood),
    confidence: Number.isFinite(+confidence) ? +confidence : 80,
    source: source || "self-report",
  });
  const wallet = await addPoints(req.user.id, source === "scan" ? "scan" : "mood");
  res.status(201).json({ success: true, data: entry, points: wallet.points });
});

router.get("/", async (req, res) => {
  const data = await collection("moods").find({ userId: req.user.id }, { limit: 100 });
  res.json({ success: true, data });
});

router.get("/latest", async (req, res) => {
  const [latest] = await collection("moods").find({ userId: req.user.id }, { limit: 1 });
  res.json({ success: true, data: latest || null });
});

// Weekly series + summary + tomorrow's prediction in one call (powers History, Dashboard, Digital Twin)
router.get("/analytics", async (req, res) => {
  const moods = await collection("moods").find({ userId: req.user.id }, { limit: 500 });
  const series = dailySeries(moods, 7);
  res.json({ success: true, series, summary: summarize(moods), prediction: predictTomorrow(series) });
});

export default router;
