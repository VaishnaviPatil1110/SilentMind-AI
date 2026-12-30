import express from "express";
import { collection } from "../db/store.js";
import { addPoints } from "../services/points.js";

const router = express.Router();
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const EXERCISES = {
  "neck-shoulder": "Neck & Shoulder Release",
  "muscle-relax": "Progressive Muscle Relaxation",
  grounding: "5-4-3-2-1 Grounding",
  "eye-rest": "Eye Relaxation",
  "body-stretch": "Gentle Full-Body Stretch",
  "box-breathing": "Box Breathing",
};

// Save a completed exercise session.
router.post("/", async (req, res) => {
  const { exerciseId, durationSec, feeling } = req.body || {};
  if (!EXERCISES[exerciseId]) return res.status(400).json({ success: false, message: "Unknown exercise" });
  const duration = clamp(Math.round(+durationSec || 0), 0, 3600);
  if (duration < 10) return res.status(400).json({ success: false, message: "Session too short to save" });
  const delta = { better: -15, same: 0, worse: 5 }[feeling];
  const session = await collection("exercise_sessions").create({
    userId: req.user.id, exerciseId, title: EXERCISES[exerciseId], durationSec: duration,
    feeling: delta === undefined ? null : feeling,
  });
  const wallet = await addPoints(req.user.id, "exercise");
  res.status(201).json({ success: true, data: session, points: wallet.points });
});

export default router;
