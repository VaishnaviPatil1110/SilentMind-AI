import { useState } from "react";
import { Sparkles, Wind, BookOpen, Puzzle } from "lucide-react";

const recommendations = [
  {
    title: "2-Minute Breathing",
    description: "Slow down and relax your body.",
    icon: Wind,
    path: "/breathing",
  },
  {
    title: "Write in Journal",
    description: "Put your thoughts into words.",
    icon: BookOpen,
    path: "/journal",
  },
  {
    title: "Memory Puzzle",
    description: "Give your brain a gentle challenge.",
    icon: Puzzle,
    path: "/games",
  },
];

export default function Recommendations() {
  const [message, setMessage] = useState("");

  return (
    <div className="card recommendations">
      <div className="section-heading">
        <div>
          <h3>AI Recommendations</h3>

          <p className="subtitle">
            Personalized for your current mood
          </p>
        </div>

        <Sparkles size={23} />
      </div>

      <div className="recommendation-list">
        {recommendations.map(
          ({ title, description, icon: Icon }) => (
            <button
              className="recommendation-item"
              key={title}
              onClick={() => setMessage(`${title} selected`)}
            >
              <div className="recommendation-icon">
                <Icon size={20} />
              </div>

              <div>
                <strong>{title}</strong>
                <small>{description}</small>
              </div>
            </button>
          )
        )}
      </div>

      {message && (
        <div className="recommendation-message">
          ✓ {message}
        </div>
      )}
    </div>
  );
}