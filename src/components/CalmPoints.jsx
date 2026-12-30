import { useState } from "react";
import { Star, Plus } from "lucide-react";

export default function CalmPoints() {
  const [points, setPoints] = useState(1250);

  const addPoints = () => {
    setPoints((current) => current + 10);
  };

  return (
    <div className="card calm-points">
      <div className="calm-header">
        <div>
          <h3>Calm Points</h3>
          <p className="subtitle">
            Your wellness progress
          </p>
        </div>

        <Star
          size={28}
          fill="currentColor"
        />
      </div>

      <div className="big-points">
        {points.toLocaleString()}
      </div>

      <div className="points-progress">
        <span style={{ width: "72%" }} />
      </div>

      <small>
        72% toward your next milestone
      </small>

      <button
        className="outline-btn"
        onClick={addPoints}
      >
        <Plus size={16} />
        Earn 10 Points
      </button>
    </div>
  );
}