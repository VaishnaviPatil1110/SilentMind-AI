import React, { useEffect, useRef, useState } from "react";
import { Activity, Play, Pause, SkipForward, X } from "lucide-react";
import { api } from "../api";

const EXERCISES = [
  { id: "neck-shoulder", emoji: "💆", title: "Neck & Shoulder Release", desc: "Ease desk and study tension.", steps: [
    ["Sit tall and relax your jaw", 10], ["Drop your right ear toward your right shoulder", 15], ["Drop your left ear toward your left shoulder", 15],
    ["Roll both shoulders slowly backward", 15], ["Roll both shoulders slowly forward", 15], ["Lift shoulders to your ears, then let them fall", 10]] },
  { id: "muscle-relax", emoji: "🌊", title: "Progressive Muscle Relaxation", desc: "Tense and release each muscle group.", steps: [
    ["Clench your fists for 5 seconds, then release", 12], ["Tighten your arms and shoulders, then release", 12], ["Scrunch your face tightly, then release", 12],
    ["Tighten your stomach, then release", 12], ["Press your legs and feet down, then release", 12], ["Notice how your whole body feels now", 15]] },
  { id: "grounding", emoji: "🌿", title: "5-4-3-2-1 Grounding", desc: "Calm racing thoughts using your senses.", steps: [
    ["Name 5 things you can SEE", 20], ["Name 4 things you can TOUCH", 20], ["Name 3 things you can HEAR", 20], ["Name 2 things you can SMELL", 15], ["Name 1 thing you can TASTE", 15], ["Take one slow, deep breath", 10]] },
  { id: "eye-rest", emoji: "👀", title: "Eye Relaxation", desc: "Rest eyes after screens.", steps: [
    ["Look at something far away for 20 seconds", 20], ["Blink slowly 10 times", 12], ["Rub your palms warm and cover your closed eyes", 20], ["Slowly roll your eyes clockwise", 12], ["Slowly roll your eyes counter-clockwise", 12]] },
  { id: "body-stretch", emoji: "🤸", title: "Gentle Full-Body Stretch", desc: "Wake up and loosen the body.", steps: [
    ["Reach both arms high above your head", 15], ["Bend gently to the right side", 12], ["Bend gently to the left side", 12], ["Fold forward and let your arms hang", 20], ["Roll up slowly, one bone at a time", 12], ["Shake out your hands and legs", 10]] },
  { id: "box-breathing", emoji: "⬜", title: "Box Breathing", desc: "4-4-4-4 breathing to lower stress.", steps: [
    ["Breathe IN for 4 seconds", 4], ["HOLD for 4 seconds", 4], ["Breathe OUT for 4 seconds", 4], ["HOLD for 4 seconds", 4],
    ["Breathe IN for 4 seconds", 4], ["HOLD for 4 seconds", 4], ["Breathe OUT for 4 seconds", 4], ["HOLD for 4 seconds", 4],
    ["Breathe IN for 4 seconds", 4], ["HOLD for 4 seconds", 4], ["Breathe OUT for 4 seconds", 4], ["HOLD for 4 seconds", 4]] },
];

export default function Exercises() {
  const [active, setActive] = useState(null);
  const [step, setStep] = useState(0);
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState("");
  const startedAt = useRef(0);
  const elapsed = useRef(0);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => { elapsed.current += 1; setLeft((l) => l - 1); }, 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!active || !running || left > 0) return;
    if (step + 1 >= active.steps.length) { setRunning(false); setDone(true); return; }
    setStep(step + 1); setLeft(active.steps[step + 1][1]);
  }, [left, running]);

  const begin = (ex) => { setActive(ex); setStep(0); setLeft(ex.steps[0][1]); setDone(false); setMsg(""); elapsed.current = 0; setRunning(true); };
  const skip = () => { if (step + 1 >= active.steps.length) { setRunning(false); setDone(true); } else { setStep(step + 1); setLeft(active.steps[step + 1][1]); } };
  const close = () => { setRunning(false); setActive(null); setDone(false); };

  async function finish(feeling) {
    try {
      const r = await api.exerciseSave({ exerciseId: active.id, durationSec: elapsed.current, feeling });
      setMsg(`Saved! +15 Calm Points (total ${r.points}).`);
    } catch (e) { setMsg(e.message); }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div><h1>Relax Exercises</h1><p>Short guided activities to release tension and stay relaxed. Earn 15 Calm Points each.</p></div>
        <Activity size={45} />
      </div>

      {active ? (
        <div className="card ex-player">
          <button className="outline-btn" style={{ float: "right" }} onClick={close}><X size={14} /> Close</button>
          <h2 style={{ margin: 0 }}>{active.emoji} {active.title}</h2>
          {!done ? (
            <>
              <div className="ex-orb" aria-hidden="true">{active.emoji}</div>
              <div className="ex-step" aria-live="polite">{active.steps[step][0]}</div>
              <div style={{ fontSize: 34, fontWeight: 800 }}>{Math.max(0, left)}s</div>
              <div className="ex-dots">{active.steps.map((_, i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
              <small className="muted">Step {step + 1} of {active.steps.length}</small>
              <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14 }}>
                <button className="primary-btn" onClick={() => setRunning(!running)}>{running ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Resume</>}</button>
                <button className="outline-btn" onClick={skip}><SkipForward size={16} /> Next step</button>
              </div>
            </>
          ) : (
            <div style={{ padding: "20px 0" }}>
              <div className="ex-orb" style={{ animation: "none" }}>✓</div>
              <h3>Well done!</h3>
              {!msg ? (
                <>
                  <p>How do you feel now?</p>
                  <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                    <button className="primary-btn" onClick={() => finish("better")}>😌 Better</button>
                    <button className="outline-btn" onClick={() => finish("same")}>😐 Same</button>
                    <button className="outline-btn" onClick={() => finish("worse")}>😟 Worse</button>
                  </div>
                </>
              ) : <><p>{msg}</p><button className="primary-btn" onClick={close}>Back to exercises</button></>}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="ex-grid">
            {EXERCISES.map((ex) => {
              const secs = ex.steps.reduce((s, x) => s + x[1], 0);
              return (
                <div key={ex.id} className="card ex-card" role="button" tabIndex={0} onClick={() => begin(ex)} onKeyDown={(e) => e.key === "Enter" && begin(ex)}>
                  <span className="ex-emoji">{ex.emoji}</span>
                  <h3>{ex.title}</h3><p>{ex.desc}</p>
                  <small className="muted">≈ {Math.max(1, Math.round(secs / 60))} min · {ex.steps.length} steps</small>
                  <button className="primary-btn" style={{ marginTop: 6 }}><Play size={14} /> Start</button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
