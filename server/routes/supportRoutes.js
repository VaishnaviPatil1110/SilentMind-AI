import express from "express";
import fs from "fs";
import { collection } from "../db/store.js";

const router = express.Router();
const PHONE_RE = /^[+()\d][\d\s\-()+]{2,19}$/;

// Verified directory, edited by the project owner in server/data/professionals.json
router.get("/professionals", (req, res) => {
  const file = new URL("../data/professionals.json", import.meta.url);
  const { professionals } = JSON.parse(fs.readFileSync(file, "utf8"));
  res.json({ success: true, data: professionals });
});

// Each user's own trusted contacts (their doctor, counsellor, family member)
router.get("/contacts", async (req, res) => {
  const data = await collection("contacts").find({ userId: req.user.id }, { sort: "createdAt" });
  res.json({ success: true, data });
});

router.post("/contacts", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const phone = String(req.body?.phone || "").trim();
  const role = String(req.body?.role || "").trim().slice(0, 60);
  if (!name || name.length > 80) return res.status(400).json({ success: false, message: "Name is required (max 80 characters)" });
  if (!PHONE_RE.test(phone)) return res.status(400).json({ success: false, message: "Enter a valid phone number" });
  const entry = await collection("contacts").create({ userId: req.user.id, name, phone, role });
  res.status(201).json({ success: true, data: entry });
});

router.delete("/contacts/:id", async (req, res) => {
  const removed = await collection("contacts").remove({ _id: req.params.id, userId: req.user.id });
  res.status(removed ? 200 : 404).json({ success: !!removed });
});

export default router;
