// Rule-based supportive companion. No external AI service needed.
// It reflects the user's feelings, names a possible trigger, and offers ONE small next step.
import { analyzeText, CRISIS_RESOURCES } from "./sentiment.js";
import { getRecommendations } from "../recommendationEngine.js";

const OPENERS = {
  Stressed: ["That sounds really heavy, and it makes sense that you feel stressed.", "I can hear how much pressure you're under right now."],
  Worried: ["It sounds like a lot is on your mind.", "Worrying can be exhausting. Thank you for putting it into words."],
  Neutral: ["Thanks for sharing that with me.", "I'm listening."],
  Calm: ["I'm glad you're feeling steady.", "That sounds like a calmer moment. Nice."],
  Happy: ["That's lovely to hear!", "I'm glad something is going well for you."],
};

const TRIGGER_LINES = {
  Exams: "Exams can weigh on anyone. Breaking revision into small 25-minute blocks often helps.",
  Deadlines: "Deadlines feel smaller once you pick just the very next step.",
  Sleep: "Poor sleep makes everything feel harder. A wind-down routine tonight may help.",
  Relationships: "Relationships matter a lot. It's okay to take time to sort out how you feel.",
  Career: "Career worries are common. Which one small thing could you do this week?",
  Health: "If physical symptoms continue, please consider speaking to a doctor.",
};

const POSITIVE_FOLLOW_UPS = [
  "What made today feel good?",
  "Is there something you'd like to hold on to from today?",
];

const FOLLOW_UPS = [
  "Would you like to tell me more about what happened?",
  "What do you think is weighing on you the most?",
  "How long have you been feeling this way?",
];

const pick = (arr, seed) => arr[seed % arr.length];

export function companionReply(message, turn = 0) {
  const a = analyzeText(message);

  if (a.crisis) {
    return {
      reply: CRISIS_RESOURCES.message + " I'm an app, not a person, so please call one of the numbers below or go to someone you trust.",
      crisis: CRISIS_RESOURCES,
      analysis: a,
      suggestion: null,
    };
  }

  const lower = message.trim().toLowerCase();
  if (/^(hi|hello|hey|hii|namaste)\b/.test(lower) && lower.split(/\s+/).length <= 3) {
    return { reply: "Hello! I'm here to listen. How are you feeling today?", analysis: a, suggestion: null };
  }

  const parts = [pick(OPENERS[a.mood] || OPENERS.Neutral, turn)];
  if (a.trigger && TRIGGER_LINES[a.trigger]) parts.push(TRIGGER_LINES[a.trigger]);

  // Skip "support": the user is already chatting here.
  const [top] = getRecommendations({ stress: a.stressLevel }).filter((r) => r.type !== "support");
  let suggestion = null;
  if (a.stressLevel >= 58 && top) {
    suggestion = { title: top.title, path: top.path };
    parts.push(`If you'd like, you could try "${top.title}" for a few minutes.`);
  }
  parts.push(pick(["Happy", "Calm"].includes(a.mood) ? POSITIVE_FOLLOW_UPS : FOLLOW_UPS, turn));

  return { reply: parts.join(" "), analysis: a, suggestion };
}
