import express from "express";
import { collection } from "../db/store.js";
import { getRecommendations, getMindReset } from "../recommendationEngine.js";
import { dailySeries, predictTomorrow } from "../services/analytics.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const moods = await collection("moods").find({ userId: req.user.id }, { limit: 200 });
  const stress = moods[0]?.stressLevel ?? 50;
  const trend = predictTomorrow(dailySeries(moods, 7)).trend || "stable";
  const wallet = await collection("wallets").findOne({ userId: req.user.id });
  const today = new Date().toDateString();
  const doneToday = (wallet?.history || []).filter((h) => new Date(h.at).toDateString() === today).map((h) => (h.reason === "mood" ? "mood" : h.reason === "game" ? "puzzle" : h.reason));
  res.json({ success: true, stress, trend, recommendations: getRecommendations({ stress, trend, doneToday }) });
});

router.get("/mind-reset", (req, res) => res.json({ success: true, data: getMindReset() }));

export default router;
