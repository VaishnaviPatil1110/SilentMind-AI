import { Router } from "express";
import bcrypt from "bcryptjs";
import { collection } from "../db/store.js";
import { signToken, requireAuth } from "../middleware/auth.js";

const router = Router();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role || "user",
  joined: u.createdAt,
});

// Create an account. It does NOT log the person in; the app sends them to the login page.
router.post("/register", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!name || name.length > 60)
    return res.status(400).json({ success: false, message: "Please enter your name (up to 60 characters)." });
  if (!EMAIL.test(email) || email.length > 120)
    return res.status(400).json({ success: false, message: "Please enter a valid email address." });
  if (password.length < 6 || password.length > 72)
    return res.status(400).json({ success: false, message: "Password must be 6 to 72 characters." });

  const users = collection("users");
  if (await users.findOne({ email }))
    return res.status(409).json({ success: false, message: "An account with this email already exists." });

  const user = await users.create({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "user",
    disabled: false,
  });
  res.status(201).json({ success: true, user: publicUser(user) });
});

// Log in. `panel` is "user" or "admin" (the two tabs on the login page).
router.post("/login", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const panel = req.body?.panel === "admin" ? "admin" : "user";

  const user = email ? await collection("users").findOne({ email }) : null;
  const valid = user && (await bcrypt.compare(password, user.passwordHash || ""));
  if (!valid) return res.status(401).json({ success: false, message: "Invalid email or password." });
  if (user.disabled) return res.status(403).json({ success: false, message: "This account has been disabled." });

  const isAdmin = user.role === "admin";
  if (panel === "admin" && !isAdmin)
    return res.status(403).json({ success: false, message: "This account does not have administrator access." });
  if (panel === "user" && isAdmin)
    return res.status(403).json({ success: false, message: "Administrators must log in from the Admin Panel tab." });

  res.json({ success: true, token: signToken(user), user: publicUser(user) });
});

// Who am I? Used on page load to restore the session from the saved token.
router.get("/me", requireAuth, async (req, res) => {
  const user = await collection("users").findOne({ _id: req.user.id });
  if (!user || user.disabled) return res.status(401).json({ success: false, message: "Session is no longer valid." });
  res.json({ success: true, user: publicUser(user) });
});

export default router;
