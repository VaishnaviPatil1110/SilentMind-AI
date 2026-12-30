import { useState } from "react";
import { RotateCcw, Play } from "lucide-react";

export default function MindReset() {
  const [started, setStarted] = useState(false);

  return (
    <div className="card mind-reset">
      <div className="card-icon">
        <RotateCcw size={24} />
      </div>

      <h3>Mind Reset</h3>

      <p className="subtitle">
        A quick activity to calm your mind.
      </p>

      {started && (
        <div className="reset-message">
          Take a slow breath in... and breathe out.
        </div>
      )}

      <button
        className="primary-btn"
        onClick={() => setStarted(true)}
      >
        <Play size={17} />
        {started ? "Reset Started" : "Start 2-Minute Reset"}
      </button>
    </div>
  );
}