import { collection } from "../db/store.js";

export const POINT_RULES = { mood: 5, journal: 10, breathing: 15, game: 10, scan: 10, reset: 15, music: 10, exercise: 15 };
const BADGES = [
  { id: "first", name: "First Calm Day", icon: "🌱", at: 100 },
  { id: "week", name: "7-Day Mindfulness", icon: "🧘", at: 500 },
  { id: "puzzle", name: "Puzzle Master", icon: "🧩", at: 1000 },
  { id: "champ", name: "Consistency Champion", icon: "⭐", at: 1500 },
];

export async function getWallet(userId) {
  const col = collection("wallets");
  return (await col.findOne({ userId })) || (await col.create({ userId, points: 0, history: [] }));
}

export async function addPoints(userId, reason, amount) {
  const wallet = await getWallet(userId);
  const gain = amount ?? POINT_RULES[reason] ?? 5;
  const history = [{ reason, amount: gain, at: new Date() }, ...(wallet.history || [])].slice(0, 50);
  return collection("wallets").update({ userId }, { points: wallet.points + gain, history });
}

export const badgesFor = (points) => BADGES.map((b) => ({ ...b, unlocked: points >= b.at }));
export const levelProgress = (points) => ({ next: Math.ceil((points + 1) / 500) * 500, percent: Math.round(((points % 500) / 500) * 100) });
