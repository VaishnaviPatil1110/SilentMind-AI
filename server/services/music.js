import { moodToStress } from "./analytics.js";

// Stress level bands -> used to choose the *type* of music.
export function stressBand(stress) {
  if (stress >= 70) return { key: "high", label: "High", color: "#dd333b", advice: "Slow, low-frequency sounds to calm your nervous system." };
  if (stress >= 45) return { key: "moderate", label: "Moderate", color: "#e8912d", advice: "Soft, steady sounds to ease tension and refocus." };
  return { key: "low", label: "Low", color: "#39974f", advice: "Gentle, brighter music to keep your good mood going." };
}

// The audio is generated live in the browser (Web Audio API), so no audio files
// or copyrighted tracks are needed. `engine` + `params` tell the player what to synthesize.
export const TRACKS = [
  { id: "ocean-calm", title: "Deep Ocean Calm", emoji: "🌊", bands: ["high"], moods: ["Stressed", "Worried", "Very Sad"],
    desc: "Slow rolling waves to bring heart rate down.", engine: "noise", params: { type: "brown", cutoff: 500, lfo: 0.09, depth: 350 } },
  { id: "breath-drone", title: "Slow Breath Drone", emoji: "🫁", bands: ["high"], moods: ["Stressed", "Sad", "Very Sad"],
    desc: "A low warm drone paced for slow breathing.", engine: "pad", params: { notes: [55, 82.4, 110], filter: 400, lfo: 0.07, wave: "sine" } },
  { id: "soft-rain", title: "Soft Rain", emoji: "🌧️", bands: ["high", "moderate"], moods: ["Stressed", "Worried", "Sad"],
    desc: "Steady rainfall that masks racing thoughts.", engine: "noise", params: { type: "pink", cutoff: 3200, lfo: 0.03, depth: 400 } },
  { id: "gentle-pads", title: "Gentle Pads", emoji: "☁️", bands: ["moderate"], moods: ["Worried", "Neutral", "Sad"],
    desc: "Warm floating chords for easing tension.", engine: "pad", params: { notes: [130.8, 164.8, 196, 246.9], filter: 1100, lfo: 0.1, wave: "triangle" } },
  { id: "forest-night", title: "Forest Night", emoji: "🌲", bands: ["moderate"], moods: ["Worried", "Neutral"],
    desc: "Night air with soft, sparse chimes.", engine: "arp", params: { scale: [261.6, 293.7, 329.6, 392, 440], bpm: 38, noise: true, wave: "sine" } },
  { id: "floating-keys", title: "Floating Keys", emoji: "🎹", bands: ["moderate", "low"], moods: ["Neutral", "Happy"],
    desc: "Slow pentatonic notes for focus and clarity.", engine: "arp", params: { scale: [261.6, 293.7, 329.6, 392, 440, 523.3], bpm: 56, wave: "triangle" } },
  { id: "sunrise", title: "Sunrise Arpeggio", emoji: "🌅", bands: ["low"], moods: ["Happy", "Very Happy"],
    desc: "Bright, uplifting notes to carry your good mood.", engine: "arp", params: { scale: [329.6, 392, 440, 523.3, 587.3, 659.3], bpm: 96, wave: "triangle" } },
  { id: "happy-bells", title: "Happy Bells", emoji: "🔔", bands: ["low"], moods: ["Very Happy", "Happy"],
    desc: "Light, playful bell tones.", engine: "arp", params: { scale: [523.3, 587.3, 659.3, 784, 880], bpm: 80, wave: "sine" } },
];

// Decide the stress level: blend the mood just chosen/logged with the recent 7-day average,
// because a single mood tap is noisy.
export function decideStress({ mood, recentAvg }) {
  const moodStress = moodToStress(mood);
  const stress = recentAvg == null ? moodStress : Math.round(moodStress * 0.7 + recentAvg * 0.3);
  return { stress, band: stressBand(stress), moodStress };
}

export function recommendTracks(mood, band) {
  return TRACKS
    .map((t) => ({ ...t, score: (t.bands.includes(band.key) ? 2 : 0) + (t.moods.includes(mood) ? 1 : 0) }))
    .filter((t) => t.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function historyStats(sessions) {
  const totalSeconds = sessions.reduce((s, x) => s + (x.durationSec || 0), 0);
  const dayKey = (d) => new Date(d).toISOString().slice(0, 10);
  const today = dayKey(new Date());

  const perDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const sec = sessions.filter((s) => dayKey(s.createdAt) === key).reduce((a, s) => a + (s.durationSec || 0), 0);
    perDay.push({ date: key, day: d.toLocaleDateString("en-US", { weekday: "short" }), seconds: sec });
  }

  const byTrack = {};
  for (const s of sessions) {
    const k = s.trackId;
    byTrack[k] ||= { trackId: k, title: s.trackTitle, emoji: s.trackEmoji, seconds: 0, plays: 0 };
    byTrack[k].seconds += s.durationSec || 0; byTrack[k].plays += 1;
  }

  const rated = sessions.filter((s) => s.stressAfter != null);
  const avgRelief = rated.length ? Math.round(rated.reduce((a, s) => a + (s.stressBefore - s.stressAfter), 0) / rated.length) : null;

  return {
    totalSeconds, sessions: sessions.length,
    todaySeconds: sessions.filter((s) => dayKey(s.createdAt) === today).reduce((a, s) => a + (s.durationSec || 0), 0),
    perDay,
    topTracks: Object.values(byTrack).sort((a, b) => b.seconds - a.seconds).slice(0, 5),
    avgRelief,
  };
}
