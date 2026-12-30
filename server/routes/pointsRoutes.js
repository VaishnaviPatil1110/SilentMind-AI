import express from "express";
import { getWallet, addPoints, badgesFor, levelProgress, POINT_RULES } from "../services/points.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const w = await getWallet(req.user.id);
  res.json({ success: true, points: w.points, badges: badgesFor(w.points), progress: levelProgress(w.points), history: (w.history || []).slice(0, 10) });
});

// Only known activity names are accepted so the client cannot award arbitrary points.
router.post("/", async (req, res) => {
  const { activity } = req.body || {};
  if (!POINT_RULES[activity]) return res.status(400).json({ success: false, message: `activity must be one of: ${Object.keys(POINT_RULES).join(", ")}` });
  const w = await addPoints(req.user.id, activity);
  res.json({ success: true, points: w.points, badges: badgesFor(w.points), progress: levelProgress(w.points) });
});

export default router;
