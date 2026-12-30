const MOOD_STRESS = { "Very Happy": 15, Happy: 25, Calm: 30, Neutral: 45, Okay: 45, Worried: 62, Sad: 70, Stressed: 75, "Very Sad": 85 };
export const moodToStress = (mood) => MOOD_STRESS[mood] ?? 50;

export function dailySeries(moods, days = 7) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayItems = moods.filter((m) => new Date(m.createdAt).toISOString().slice(0, 10) === key);
    const avg = dayItems.length ? Math.round(dayItems.reduce((s, m) => s + m.stressLevel, 0) / dayItems.length) : null;
    out.push({ date: key, day: d.toLocaleDateString("en-US", { weekday: "short" }), stress: avg, entries: dayItems.length });
  }
  return out;
}

// Least-squares linear regression on recent daily stress -> predict tomorrow.
export function predictTomorrow(series) {
  const pts = series.map((s, i) => ({ x: i, y: s.stress })).filter((p) => p.y !== null);
  if (pts.length < 3) return { available: false, message: "Log mood for at least 3 days to unlock predictions." };
  const n = pts.length;
  const sx = pts.reduce((a, p) => a + p.x, 0), sy = pts.reduce((a, p) => a + p.y, 0);
  const sxy = pts.reduce((a, p) => a + p.x * p.y, 0), sxx = pts.reduce((a, p) => a + p.x * p.x, 0);
  const denom = n * sxx - sx * sx;
  const slope = denom === 0 ? 0 : (n * sxy - sx * sy) / denom;
  const intercept = (sy - slope * sx) / n;
  const predicted = Math.round(Math.min(100, Math.max(0, intercept + slope * series.length)));
  const trend = slope > 2 ? "rising" : slope < -2 ? "falling" : "stable";
  return {
    available: true, predictedStress: predicted, trend, slope: Number(slope.toFixed(2)),
    label: predicted >= 70 ? "Stressed" : predicted >= 55 ? "Worried" : predicted <= 35 ? "Calm" : "Okay",
    method: "Linear regression over last 7 days",
  };
}

export function summarize(moods) {
  if (!moods.length) return { entries: 0, averageStress: 0, bestMood: null, daysTracked: 0 };
  const avg = Math.round(moods.reduce((s, m) => s + m.stressLevel, 0) / moods.length);
  const best = [...moods].sort((a, b) => a.stressLevel - b.stressLevel)[0].mood;
  const days = new Set(moods.map((m) => new Date(m.createdAt).toISOString().slice(0, 10))).size;
  return { entries: moods.length, averageStress: avg, bestMood: best, daysTracked: days };
}
