// Adaptive rule engine: picks activities from current stress, trend and what the user already did today.
const CATALOG = [
  { id: "breathing", title: "2-Minute Breathing", description: "Slow down and relax your body.", type: "breathing", path: "/breathing", minStress: 0, weight: 3 },
  { id: "journal", title: "Write in Journal", description: "Put your thoughts into words.", type: "journal", path: "/journal", minStress: 40, weight: 2 },
  { id: "puzzle", title: "Memory Puzzle", description: "Redirect your attention gently.", type: "puzzle", path: "/games", minStress: 0, weight: 2 },
  { id: "art", title: "Mood-to-Art", description: "Express feelings through colour.", type: "art", path: "/draw", minStress: 30, weight: 1 },
  { id: "support", title: "Talk to Someone", description: "Connect with a counsellor or friend.", type: "support", path: "/support", minStress: 75, weight: 4 },
];

export function getRecommendations({ stress = 50, trend = "stable", doneToday = [] } = {}) {
  return CATALOG
    .filter((a) => stress >= a.minStress)
    .map((a) => {
      let score = a.weight;
      if (stress >= 70 && ["breathing", "support"].includes(a.type)) score += 3;
      if (stress < 40 && ["puzzle", "art"].includes(a.type)) score += 2;
      if (trend === "rising" && a.type === "breathing") score += 1;
      if (doneToday.includes(a.type)) score -= 3;
      return { ...a, score, reason: `Matched to stress ${stress}%${trend === "rising" ? " and rising trend" : ""}` };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export const getMindReset = () => [
  { title: "Breathing", duration: "45 sec", type: "breathing" },
  { title: "Puzzle", duration: "60 sec", type: "puzzle" },
  { title: "Mood Art", duration: "30 sec", type: "art" },
  { title: "Journal", duration: "60 sec", type: "journal" },
];
