import express from "express";
import { collection } from "../db/store.js";
import { analyzeText, CRISIS_RESOURCES } from "../services/sentiment.js";
import { getRecommendations } from "../recommendationEngine.js";
import { addPoints } from "../services/points.js";

const router = express.Router();

// Analyse text without saving (used by the "AI Reflection" button)
router.post("/analyze", (req, res) => {
  const { text } = req.body || {};
  if (!text?.trim()) return res.status(400).json({ success: false, message: "text is required" });
  const a = analyzeText(text);
  res.json({ success: true, analysis: a, recommendations: getRecommendations({ stress: a.stressLevel }), crisis: a.crisis ? CRISIS_RESOURCES : null });
});

router.post("/", async (req, res) => {
  const { content, title } = req.body || {};
  if (!content?.trim()) return res.status(400).json({ success: false, message: "content is required" });
  const a = analyzeText(content);
  const [top] = getRecommendations({ stress: a.stressLevel });
  const entry = await collection("journals").create({
    userId: req.user.id, title: title || "My Journal", content: content.trim(),
    mood: a.mood, stressLevel: a.stressLevel, trigger: a.trigger, suggestion: top?.title || "2-Minute Breathing", crisis: a.crisis,
  });
  // A journal entry also feeds the mood timeline, so the Digital Twin learns from text.
  await collection("moods").create({ userId: req.user.id, mood: a.mood, stressLevel: a.stressLevel, confidence: a.confidence, source: "journal" });
  const wallet = await addPoints(req.user.id, "journal");
  res.status(201).json({ success: true, data: entry, points: wallet.points, crisis: a.crisis ? CRISIS_RESOURCES : null });
});

router.get("/", async (req, res) => {
  res.json({ success: true, data: await collection("journals").find({ userId: req.user.id }, { limit: 50 }) });
});

router.delete("/:id", async (req, res) => {
  const removed = await collection("journals").remove({ _id: req.params.id, userId: req.user.id });
  res.status(removed ? 200 : 404).json({ success: !!removed });
});

export default router;
