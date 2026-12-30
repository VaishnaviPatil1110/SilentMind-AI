// Generates a NEW puzzle every time a game starts, and remembers each
// user's level in the browser (key includes the user id, so every user
// has their own progress and their own difficulty).

const MEMORY_POOL = ["🌸", "🌙", "⭐", "🌱", "🦋", "🍀", "🌈", "🐢", "☀️", "🍎", "🐬", "🎈"];
const SHAPE_POOL = ["🔴", "🔵", "🟢", "🟡", "🟣", "🟠", "⚫", "🔶"];

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
// Fisher-Yates shuffle (Durstenfeld version): every order is equally likely.
// (sort(() => Math.random() - 0.5) is NOT a fair shuffle.)
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- per-user level storage ----------
const storeKey = (userId) => `silentmind-games-${userId || "guest"}`;

function readStore(userId) {
  try {
    return JSON.parse(localStorage.getItem(storeKey(userId))) || {};
  } catch {
    return {};
  }
}

// Level 1 at start, +1 after every 3 wins in that game, max level 3.
export function getLevel(userId, gameId) {
  const wins = readStore(userId)[gameId] || 0;
  return Math.min(3, 1 + Math.floor(wins / 3));
}

export function recordWin(userId, gameId) {
  try {
    const data = readStore(userId);
    data[gameId] = (data[gameId] || 0) + 1;
    localStorage.setItem(storeKey(userId), JSON.stringify(data));
  } catch {
    /* storage blocked: game still works, level just won't be saved */
  }
}

// ---------- Memory Match ----------
// Level 1 = 4 pairs, level 2 = 5 pairs, level 3 = 6 pairs.
// Different emojis are picked at random each time, then shuffled.
export function makeMemoryCards(level) {
  const pairs = 3 + level;
  const chosen = shuffle(MEMORY_POOL).slice(0, pairs);
  return shuffle([...chosen, ...chosen]);
}

// ---------- Pattern Puzzle ----------
// Each template is a full sequence; the LAST item is hidden and is the answer.
const PATTERN_TEMPLATES = {
  1: ["ABABA", "AABAAB", "ABBABB"],
  2: ["ABCABC", "AABBAAB", "ABABAB"],
  3: ["ABCDABCD", "AABBCCAABB", "ABCCABCC"],
};

export function makePattern(level) {
  const pool = [];
  for (let l = 1; l <= level; l++) pool.push(...PATTERN_TEMPLATES[l]);
  const template = pool[randInt(0, pool.length - 1)];

  const letters = [...new Set(template)];
  const symbols = shuffle(SHAPE_POOL).slice(0, letters.length);
  const map = Object.fromEntries(letters.map((l, i) => [l, symbols[i]]));

  const full = [...template].map((l) => map[l]);
  const answer = full[full.length - 1];
  const shown = [...full.slice(0, -1), "?"];

  // 1 correct answer + 3 wrong ones (other used symbols first, then unused ones)
  const others = shuffle(symbols.filter((s) => s !== answer));
  const extras = shuffle(SHAPE_POOL.filter((s) => !symbols.includes(s)));
  const wrong = [...others, ...extras].slice(0, 3);
  const choices = shuffle([answer, ...wrong]);

  return { shown, answer, choices };
}

// ---------- Calm Numbers ----------
// Level 1: a + b + c      Level 2: add/subtract or small multiply
// Level 3: multiply then add/subtract, or brackets
export function makeMath(level) {
  let text;
  let answer;

  if (level === 1) {
    const a = randInt(2, 9), b = randInt(2, 9), c = randInt(2, 9);
    text = `${a} + ${b} + ${c}`;
    answer = a + b + c;
  } else if (level === 2) {
    const type = randInt(1, 3);
    if (type === 1) {
      const a = randInt(10, 30), b = randInt(5, 20), c = randInt(2, 9);
      text = `${a} + ${b} - ${c}`;
      answer = a + b - c;
    } else if (type === 2) {
      const a = randInt(2, 9), b = randInt(2, 6);
      text = `${a} × ${b}`;
      answer = a * b;
    } else {
      const a = randInt(20, 50), b = randInt(5, 19);
      text = `${a} - ${b}`;
      answer = a - b;
    }
  } else {
    const type = randInt(1, 2);
    if (type === 1) {
      const a = randInt(2, 9), b = randInt(2, 6), c = randInt(2, 15);
      text = `${a} × ${b} + ${c}`;
      answer = a * b + c;
    } else {
      const a = randInt(2, 9), b = randInt(2, 9), c = randInt(2, 5);
      text = `(${a} + ${b}) × ${c}`;
      answer = (a + b) * c;
    }
  }
  return { text, answer };
}