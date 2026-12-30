// Offline "Mood to Art" generator.
// Paints a calm SVG landscape from the chosen mood plus any scene words the person typed
// (sunset, lake, mountains, night, rain, flowers, forest...).
// Everything runs in the browser: no server call, no API key, no internet needed.
// The same mood + words + variation number always produce the same picture.

const W = 800;
const H = 800;

const PALETTES = {
  Calm:     { bg: ["#e6f4f7", "#b9dfe8"], colors: ["#7fc4d4", "#a8d8c9", "#8fb3d9", "#6fb0c4", "#9ccbd6"], orb: "#fff3c9" },
  Peaceful: { bg: ["#efe9fb", "#cfc3f0"], colors: ["#b8a6ea", "#9fc5e8", "#a9d6d0", "#9c8fe0", "#8fb8e0"], orb: "#fff0d6" },
  Happy:    { bg: ["#fff3c4", "#ffd49a"], colors: ["#ffb347", "#ff8c69", "#9bdc9b", "#f7a8b8", "#ffd166"], orb: "#fffbe0" },
  Excited:  { bg: ["#ffd6e8", "#ffb26b"], colors: ["#ff5c8a", "#ffa62b", "#7b5cff", "#2ec4b6", "#ffd23f"], orb: "#fff7d6" },
  Sad:      { bg: ["#cdd8ea", "#8c9cc0"], colors: ["#6f82b3", "#8fa3cc", "#5b6b99", "#7d8fb8", "#4f5f8a"], orb: "#e9edf7" },
  Stressed: { bg: ["#f2d9c9", "#c98b78"], colors: ["#b5654d", "#d98f6a", "#8c4a3d", "#c4775f", "#7a3d33"], orb: "#ffe8d1" },
  Anxious:  { bg: ["#e3dcec", "#a79bc2"], colors: ["#8a78b0", "#b4a3d3", "#6f6194", "#9c8cc0", "#5f5385"], orb: "#f3edfa" },
  Angry:    { bg: ["#f6c6bd", "#a8322f"], colors: ["#d9463b", "#8f1d1d", "#ff7a59", "#b02a2a", "#5c1414"], orb: "#ffd9b8" },
};

// jag: sharp ridges instead of soft waves | amp: ridge height | dots: floating lights | layers: ridge layers
const STYLES = {
  Calm:     { jag: false, amp: 0.035, dots: 10, layers: 4 },
  Peaceful: { jag: false, amp: 0.045, dots: 14, layers: 4 },
  Happy:    { jag: false, amp: 0.07,  dots: 26, layers: 4 },
  Excited:  { jag: false, amp: 0.11,  dots: 46, layers: 5 },
  Sad:      { jag: false, amp: 0.035, dots: 8,  layers: 4, rain: true },
  Stressed: { jag: true,  amp: 0.08,  dots: 22, layers: 5 },
  Anxious:  { jag: true,  amp: 0.05,  dots: 30, layers: 4 },
  Angry:    { jag: true,  amp: 0.12,  dots: 34, layers: 5 },
};

const NIGHT_MOODS = ["Sad", "Anxious", "Peaceful"];
const SOFT_MOODS = ["Calm", "Peaceful", "Happy", "Excited"];

export const MOODS = Object.keys(PALETTES);

// ---------- seeded random ----------
function hashString(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- small helpers ----------
const n = (v) => Math.round(v * 10) / 10;

function mix(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ch = (shift) => {
    const v = ((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t;
    return Math.round(v).toString(16).padStart(2, "0");
  };
  return "#" + ch(16) + ch(8) + ch(0);
}

// A filled band from baseY down to the bottom edge.
function ridgePath(rand, baseY, amp, jag) {
  const pts = [];
  if (jag) {
    for (let x = -60; x <= W + 60; x += 40 + rand() * 50) pts.push([x, baseY + (rand() - 0.5) * 2 * amp]);
  } else {
    const k1 = 90 + rand() * 90;
    const k2 = 40 + rand() * 40;
    const p1 = rand() * 6.28;
    const p2 = rand() * 6.28;
    for (let x = -20; x <= W + 20; x += 20) {
      pts.push([x, baseY + amp * (Math.sin(x / k1 + p1) + 0.5 * Math.sin(x / k2 + p2))]);
    }
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  let d = `M ${n(first[0])} ${H + 10}`;
  for (const [x, y] of pts) d += ` L ${n(x)} ${n(y)}`;
  return d + ` L ${n(last[0])} ${H + 10} Z`;
}

function detectScene(text) {
  const has = (re) => re.test(text);
  return {
    sun: has(/\b(sun|sunset|sunrise|dawn|dusk|golden)\b/),
    moon: has(/\b(moon|night|star|stars|midnight|galaxy)\b/),
    water: has(/\b(lake|ocean|sea|water|river|wave|waves|beach|pond)\b/),
    mountain: has(/\b(mountain|mountains|hill|hills|peak|peaks|valley)\b/),
    flowers: has(/\b(flower|flowers|garden|bloom|blossom|meadow)\b/),
    rain: has(/\b(rain|storm|cloud|clouds|drizzle)\b/),
    trees: has(/\b(forest|tree|trees|woods|pine)\b/),
  };
}

// ---------- main ----------
export function generateMoodArt({ mood = "Calm", prompt = "", variation = 0 } = {}) {
  const key = PALETTES[mood] ? mood : "Calm";
  const pal = PALETTES[key];
  const style = STYLES[key];
  const text = String(prompt).toLowerCase().slice(0, 300);
  const rand = mulberry32(hashString(`${key}|${text.trim()}|${variation}`));
  const between = (lo, hi) => lo + rand() * (hi - lo);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  // What to draw: the person's words win; otherwise the seed decides.
  const kw = detectScene(text);
  const anyKeyword = Object.values(kw).some(Boolean);
  const feat = anyKeyword
    ? kw
    : {
        water: rand() < 0.35,
        mountain: rand() < 0.5,
        flowers: SOFT_MOODS.includes(key) && rand() < 0.4,
        trees: rand() < 0.3,
        rain: !!style.rain,
      };
  const orbType = kw.moon ? "moon" : kw.sun ? "sun" : NIGHT_MOODS.includes(key) ? "moon" : "sun";
  const night = orbType === "moon";

  const bgTop = night ? mix(pal.bg[1], "#1b1f3b", 0.55) : pal.bg[0];
  const bgBottom = night ? mix(pal.bg[1], "#2a2f5c", 0.25) : pal.bg[1];
  const orbColor = night ? "#f4f1e4" : pal.orb;
  const ox = between(W * 0.25, W * 0.75);
  const oy = between(H * 0.2, H * 0.36);
  const or = between(W * 0.07, W * 0.11);

  let body = "";

  // 1) soft colour clouds in the sky
  let blobs = "";
  for (let i = 0; i < 7; i++) {
    blobs += `<circle cx="${n(rand() * W)}" cy="${n(rand() * H * 0.75)}" r="${n(between(90, 250))}" fill="${pal.colors[i % pal.colors.length]}" opacity="${n(between(0.18, 0.4) * 100) / 100}"/>`;
  }
  body += `<g filter="url(#blur40)">${blobs}</g>`;

  // 2) stars
  if (night) {
    let stars = "";
    for (let i = 0; i < 60; i++) {
      stars += `<circle cx="${n(rand() * W)}" cy="${n(rand() * H * 0.55)}" r="${n(between(0.8, 2.3))}" fill="#ffffff" opacity="${n(between(0.4, 1) * 100) / 100}"/>`;
    }
    body += stars;
  }

  // 3) sun or moon with glow
  body += `<circle cx="${n(ox)}" cy="${n(oy)}" r="${n(or * 3.2)}" fill="url(#glow)"/>`;
  if (night) {
    body += `<circle cx="${n(ox)}" cy="${n(oy)}" r="${n(or)}" fill="${orbColor}" mask="url(#crescent)"/>`;
  } else {
    body += `<circle cx="${n(ox)}" cy="${n(oy)}" r="${n(or)}" fill="${orbColor}"/>`;
  }

  // 4) rain clouds
  if (feat.rain) {
    let clouds = "";
    for (let i = 0; i < 4; i++) {
      const cx = between(60, W - 60);
      const cy = between(H * 0.08, H * 0.28);
      for (let j = 0; j < 4; j++) {
        clouds += `<ellipse cx="${n(cx + j * 46 - 70)}" cy="${n(cy + (j % 2) * 10)}" rx="${n(between(50, 80))}" ry="${n(between(24, 38))}" fill="${mix(bgTop, "#ffffff", night ? 0.15 : 0.5)}" opacity="0.8"/>`;
      }
    }
    body += `<g filter="url(#blur6)">${clouds}</g>`;
  }

  // 5) far mountains
  if (feat.mountain) {
    body += `<path d="${ridgePath(rand, H * 0.5, H * 0.13, true)}" fill="${mix(pal.colors[0], bgBottom, 0.45)}" opacity="0.75"/>`;
    body += `<path d="${ridgePath(rand, H * 0.56, H * 0.1, true)}" fill="${mix(pal.colors[2], bgBottom, 0.3)}" opacity="0.8"/>`;
  }

  // 6) layered ridges / waves in the foreground
  const baseTop = feat.water ? 0.62 : 0.58;
  const amp = style.amp * H * (feat.water ? 0.4 : 1);
  const waterLine = H * baseTop;
  let trees = "";
  let flowers = "";
  for (let i = 0; i < style.layers; i++) {
    const baseY = H * (baseTop + i * 0.085);
    const fill = mix(mix(pal.colors[i % pal.colors.length], bgBottom, i === 0 ? 0.25 : 0), "#000000", i * 0.06);
    body += `<path d="${ridgePath(rand, baseY, amp * between(0.7, 1.2), style.jag)}" fill="${fill}" opacity="${n(Math.min(0.95, 0.6 + i * 0.1) * 100) / 100}"/>`;

    if (i === 0 && feat.water) {
      // moon/sun reflection and shimmer on the water
      let glints = "";
      for (let g = 0; g < 14; g++) {
        const gy = waterLine + 20 + g * 14;
        const w = between(10, 60) * (1 - g / 20);
        glints += `<rect x="${n(ox - w / 2 + between(-14, 14))}" y="${n(gy)}" width="${n(w)}" height="3" rx="1.5" fill="${orbColor}" opacity="${n(between(0.25, 0.6) * 100) / 100}"/>`;
      }
      body += glints;
    }
    if (i === style.layers - 2 && feat.trees) {
      const treeColor = mix(pal.colors[4 % pal.colors.length], "#000000", 0.35);
      const count = 4 + Math.floor(rand() * 5);
      for (let t = 0; t < count; t++) {
        const tx = between(30, W - 30);
        const s = between(26, 52);
        const ty = baseY + 24;
        trees += `<polygon points="${n(tx)},${n(ty - s * 2.2)} ${n(tx - s * 0.7)},${n(ty - s * 0.9)} ${n(tx + s * 0.7)},${n(ty - s * 0.9)}" fill="${treeColor}"/>`;
        trees += `<polygon points="${n(tx)},${n(ty - s * 1.6)} ${n(tx - s * 0.9)},${n(ty)} ${n(tx + s * 0.9)},${n(ty)}" fill="${treeColor}"/>`;
      }
    }
    if (i === style.layers - 1 && feat.flowers) {
      const count = 14 + Math.floor(rand() * 10);
      for (let f = 0; f < count; f++) {
        const fx = between(20, W - 20);
        const fy = between(H * 0.86, H * 0.97);
        const head = pick(pal.colors);
        flowers += `<line x1="${n(fx)}" y1="${n(fy)}" x2="${n(fx + between(-5, 5))}" y2="${n(fy + between(26, 46))}" stroke="${mix(pal.colors[1], "#2d5a3a", 0.5)}" stroke-width="2.5"/>`;
        flowers += `<circle cx="${n(fx)}" cy="${n(fy)}" r="${n(between(6, 11))}" fill="${mix(head, "#ffffff", 0.25)}"/><circle cx="${n(fx)}" cy="${n(fy)}" r="3" fill="${orbColor}"/>`;
      }
    }
  }
  body += trees + flowers;

  // 7) floating lights
  let dots = "";
  for (let i = 0; i < style.dots; i++) {
    dots += `<circle cx="${n(rand() * W)}" cy="${n(rand() * H)}" r="${n(between(2, 8))}" fill="${i % 3 === 0 ? orbColor : pick(pal.colors)}" opacity="${n(between(0.3, 0.8) * 100) / 100}"/>`;
  }
  body += `<g filter="url(#blur2)">${dots}</g>`;

  // 8) rain streaks
  if (feat.rain) {
    let streaks = "";
    for (let i = 0; i < 70; i++) {
      const x = rand() * W;
      const y = rand() * H * 0.9;
      const len = between(18, 36);
      streaks += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x - 6)}" y2="${n(y + len)}"/>`;
    }
    body += `<g stroke="${mix(pal.colors[0], "#ffffff", 0.6)}" stroke-width="1.4" stroke-linecap="round" opacity="0.4">${streaks}</g>`;
  }

  const defs = `
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bgTop}"/><stop offset="1" stop-color="${bgBottom}"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="${orbColor}" stop-opacity="0.85"/><stop offset="1" stop-color="${orbColor}" stop-opacity="0"/></radialGradient>
  <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${night ? 0.3 : 0.16}"/></radialGradient>
  <filter id="blur40" filterUnits="userSpaceOnUse" x="-200" y="-200" width="${W + 400}" height="${H + 400}"><feGaussianBlur stdDeviation="40"/></filter>
  <filter id="blur6" filterUnits="userSpaceOnUse" x="-100" y="-100" width="${W + 200}" height="${H + 200}"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blur2" filterUnits="userSpaceOnUse" x="-50" y="-50" width="${W + 100}" height="${H + 100}"><feGaussianBlur stdDeviation="2"/></filter>
  <mask id="crescent"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${n(ox + or * 0.5)}" cy="${n(oy - or * 0.2)}" r="${n(or * 0.88)}" fill="#000"/></mask>
</defs>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs}<rect width="${W}" height="${H}" fill="url(#sky)"/>${body}<rect width="${W}" height="${H}" fill="url(#vig)"/></svg>`;
}

export const svgToDataUrl = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
