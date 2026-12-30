// Lightweight rule-based text analysis (lexicon + negation + intensifiers).
// Deliberately explainable: good for viva questions, and swappable for an ML model later.
const NEGATIVE = {
  stress: 2, stressed: 3, anxious: 3, anxiety: 3, worried: 2, worry: 2, nervous: 2,
  panic: 4, overwhelmed: 3, exhausted: 2, tired: 1, sad: 2, depressed: 4, lonely: 3,
  angry: 2, upset: 2, afraid: 3, scared: 3, fear: 2, hopeless: 4, failed: 3, fail: 2,
  pressure: 2, deadline: 1, exam: 1, cry: 2, crying: 2, hate: 2, bad: 1, terrible: 3,
  sleepless: 2, headache: 1, burnout: 3, tension: 2, confused: 1,
};
const POSITIVE = {
  happy: 2, calm: 2, relaxed: 2, good: 1, great: 2, excited: 2, grateful: 2, proud: 2,
  peaceful: 2, better: 1, love: 2, hopeful: 2, confident: 2, fine: 1, motivated: 2,
};
const NEGATIONS = new Set(["not", "no", "never", "dont", "don't", "cant", "can't", "isnt", "isn't"]);
const INTENSIFIERS = { very: 1.5, really: 1.5, so: 1.4, extremely: 2, too: 1.3 };
const TRIGGERS = {
  Exams: ["exam", "test", "viva", "marks", "result", "semester"],
  Deadlines: ["deadline", "submission", "assignment", "project"],
  Sleep: ["sleep", "sleepless", "insomnia", "tired"],
  Relationships: ["friend", "family", "relationship", "breakup", "parents"],
  Career: ["job", "placement", "interview", "career", "internship"],
  Health: ["sick", "headache", "illness", "pain"],
};

// Self-harm language -> the app must surface help instead of a normal tip.
const CRISIS = ["suicide", "kill myself", "end my life", "want to die", "self harm", "hurt myself", "no reason to live"];

export function analyzeText(text = "") {
  const lower = text.toLowerCase();
  const words = lower.replace(/[^a-z'\s]/g, " ").split(/\s+/).filter(Boolean);
  let neg = 0, pos = 0;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const prev2 = words[i - 2];
    const negated = NEGATIONS.has(prev) || NEGATIONS.has(prev2);
    const boost = INTENSIFIERS[prev] || 1;
    if (NEGATIVE[w]) (negated ? (pos += NEGATIVE[w] * 0.5) : (neg += NEGATIVE[w] * boost));
    if (POSITIVE[w]) (negated ? (neg += POSITIVE[w] * 0.5) : (pos += POSITIVE[w] * boost));
  });

  const total = neg + pos;
  const stressLevel = total === 0 ? 40 : Math.round(Math.min(95, Math.max(5, 50 + ((neg - pos) / total) * 40 + Math.min(neg, 10) * 1.5)));
  let mood = "Neutral";
  if (stressLevel >= 70) mood = "Stressed";
  else if (stressLevel >= 58) mood = "Worried";
  else if (stressLevel <= 30) mood = "Happy";
  else if (stressLevel <= 42) mood = "Calm";

  const trigger = Object.entries(TRIGGERS).find(([, keys]) => keys.some((k) => lower.includes(k)))?.[0] || "";
  const crisis = CRISIS.some((p) => lower.includes(p));
  return { mood, stressLevel, trigger, crisis, confidence: total === 0 ? 40 : Math.min(92, 55 + total * 4) };
}

export const CRISIS_RESOURCES = {
  message: "You're not alone, and what you're feeling matters. Please talk to someone right now.",
  helplines: [
    { name: "Tele-MANAS (India, 24x7)", number: "14416" },
    { name: "Emergency", number: "112" },
  ],
  note: "Verify helpline numbers for your region before final deployment.",
};
