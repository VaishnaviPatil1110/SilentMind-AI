// Generates calming audio live with the Web Audio API (no audio files needed).
export function createPlayer() {
  let ctx = null, master = null, nodes = [], timers = [];

  const noiseBuffer = (type) => {
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else { last = 0.97 * last + 0.03 * w; d[i] = (w * 0.4 + last * 6) * 0.5; }
    }
    return buf;
  };
  const add = (n) => { nodes.push(n); return n; };

  function lfo(freq, depth, target) {
    const o = add(ctx.createOscillator()); const g = add(ctx.createGain());
    o.frequency.value = freq; g.gain.value = depth;
    o.connect(g); g.connect(target); o.start();
  }

  function noise(p) {
    const src = add(ctx.createBufferSource()); src.buffer = noiseBuffer(p.type); src.loop = true;
    const f = add(ctx.createBiquadFilter()); f.type = "lowpass"; f.frequency.value = p.cutoff;
    const g = add(ctx.createGain()); g.gain.value = p.type === "brown" ? 0.9 : 0.5;
    lfo(p.lfo, p.depth, f.frequency);        // slow swell = waves / gusts
    src.connect(f); f.connect(g); g.connect(master); src.start();
  }

  function pad(p) {
    const f = add(ctx.createBiquadFilter()); f.type = "lowpass"; f.frequency.value = p.filter;
    const g = add(ctx.createGain()); g.gain.value = 0.35 / p.notes.length * 2;
    lfo(p.lfo, 0.08, g.gain);
    p.notes.forEach((hz, i) => {
      const o = add(ctx.createOscillator()); o.type = p.wave; o.frequency.value = hz; o.detune.value = (i % 2 ? 1 : -1) * 6;
      o.connect(f); o.start();
    });
    f.connect(g); g.connect(master);
  }

  function arp(p) {
    if (p.noise) noise({ type: "pink", cutoff: 900, lfo: 0.05, depth: 150 });
    const step = 60 / p.bpm;
    const play = () => {
      if (!ctx) return;
      const hz = p.scale[Math.floor(Math.random() * p.scale.length)];
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = p.wave; o.frequency.value = hz;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0008, t + step * 3);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + step * 3 + 0.1);
    };
    play();
    timers.push(setInterval(play, step * 1000 * (Math.random() > 0.5 ? 1 : 1.5)));
  }

  return {
    start(track, volume = 0.5) {
      this.stop();
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0;
      master.connect(ctx.destination);
      master.gain.linearRampToValueAtTime(volume, ctx.currentTime + 2.5); // gentle fade-in
      ({ noise, pad, arp }[track.engine])(track.params);
    },
    setVolume(v) { if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.1); },
    stop() {
      timers.forEach(clearInterval); timers = [];
      nodes.forEach((n) => { try { n.stop?.(); n.disconnect?.(); } catch {} }); nodes = [];
      if (ctx) { ctx.close().catch(() => {}); ctx = null; master = null; }
    },
  };
}
