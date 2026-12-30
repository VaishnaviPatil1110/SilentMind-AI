import express from "express";
import { collection } from "../db/store.js";
import { companionReply } from "../services/companion.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const msgs = await collection("chats").find({ userId: req.user.id }, { sort: "createdAt", limit: 100 });
  res.json({ success: true, data: msgs });
});

router.post("/", async (req, res) => {
  const text = String(req.body?.message || "").trim();
  if (!text) return res.status(400).json({ success: false, message: "message is required" });
  if (text.length > 1000) return res.status(400).json({ success: false, message: "message is too long (max 1000 characters)" });

  const history = await collection("chats").find({ userId: req.user.id }, { limit: 100 });
  const out = companionReply(text, history.filter((m) => m.role === "user").length);

  await collection("chats").create({ userId: req.user.id, role: "user", text });
  const bot = await collection("chats").create({ userId: req.user.id, role: "bot", text: out.reply, suggestion: out.suggestion, crisis: out.crisis || null });
  // Conversation also feeds the mood timeline (only when something emotional was detected).
  if (out.analysis.confidence > 40) {
    await collection("moods").create({ userId: req.user.id, mood: out.analysis.mood, stressLevel: out.analysis.stressLevel, confidence: out.analysis.confidence, source: "chat" });
  }
  res.status(201).json({ success: true, data: bot });
});

router.delete("/", async (req, res) => {
  await collection("chats").remove({ userId: req.user.id });
  res.json({ success: true });
});

export default router;
