import jwt from "jsonwebtoken";
import { config } from "../config.js";

export const signToken = (user) =>
  jwt.sign({ id: String(user._id), name: user.name }, config.jwtSecret, { expiresIn: "7d" });

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ success: false, message: "Login required" });
  try {
    req.user = jwt.verify(token, config.jwtSecret);
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
}

// Admin guard: re-checks the role in the database on every request (not from the token),
// so removing someone's admin role or disabling them takes effect immediately.
import { collection } from "../db/store.js";
export async function requireAdmin(req, res, next) {
  const user = await collection("users").findOne({ _id: req.user.id });
  if (!user || user.disabled || user.role !== "admin")
    return res.status(403).json({ success: false, message: "Admin access required" });
  req.admin = user;
  next();
}
