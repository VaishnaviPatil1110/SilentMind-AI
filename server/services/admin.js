import bcrypt from "bcryptjs";
import { collection } from "../db/store.js";

// Creates the admin account from .env on startup (or promotes it if the email already exists).
export async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password) return console.log("No ADMIN_EMAIL/ADMIN_PASSWORD in .env - skipping admin seed.");
  const users = collection("users");
  const existing = await users.findOne({ email });
  if (existing) {
    if (existing.role !== "admin") await users.update({ _id: existing._id }, { role: "admin", disabled: false });
    return console.log(`Admin ready: ${email}`);
  }
  await users.create({ name: process.env.ADMIN_NAME || "Administrator", email, passwordHash: await bcrypt.hash(password, 10), role: "admin", disabled: false });
  console.log(`Admin account created: ${email}`);
}
