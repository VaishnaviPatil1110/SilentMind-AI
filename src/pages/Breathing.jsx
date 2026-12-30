import React, { useEffect, useState } from "react";
import {
  Wind,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";

export default function Breathing() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(120);

  useEffect(() => {
    if (!running || seconds <= 0) return;

    const timer = setInterval(() => {
      setSeconds((value) => value - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [running, seconds]);

  const reset = () => {
    setRunning(false);
    setSeconds(120);
  };

  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return (
    <div className="page">

      <div className="page-header">
        <div>
          <h1>Breathing & Relax</h1>
          <p>
            Slow down. Breathe deeply. Give your mind a moment.
          </p>
        </div>

        <Wind size={45} />
      </div>

      <div className="breathing-container">

        <div className="card breathing-card">

          <div className={`breathing-circle ${running ? "active" : ""}`}>
            <Wind size={45} />

            <strong>
              {minutes}:{String(remaining).padStart(2, "0")}
            </strong>

            <span>
              {seconds === 0
                ? "Complete!"
                : running
                ? "Breathe..."
                : "Ready"}
            </span>
          </div>

          <h2>2-Minute Calm Breathing</h2>

          <p>
            Follow the circle and breathe slowly.
            This exercise is designed to help you relax.
          </p>

          <div className="breathing-controls">

            <button
              className="primary-btn"
              onClick={() => setRunning(!running)}
              disabled={seconds === 0}
            >
              {running ? (
                <>
                  <Pause size={18} />
                  Pause
                </>
              ) : (
                <>
                  <Play size={18} />
                  Start
                </>
              )}
            </button>

            <button
              className="outline-btn"
              onClick={reset}
            >
              <RotateCcw size={18} />
              Reset
            </button>

          </div>

        </div>

        <div className="card breathing-info">

          <h2>Simple Breathing Guide</h2>

          <div className="breathing-step">
            <span>1</span>
            <div>
              <b>Inhale</b>
              <p>Breathe in slowly for 4 seconds.</p>
            </div>
          </div>

          <div className="breathing-step">
            <span>2</span>
            <div>
              <b>Hold</b>
              <p>Hold your breath for 4 seconds.</p>
            </div>
          </div>

          <div className="breathing-step">
            <span>3</span>
            <div>
              <b>Exhale</b>
              <p>Slowly breathe out for 6 seconds.</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}