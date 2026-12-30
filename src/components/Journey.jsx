import { Check, Circle, Map } from "lucide-react";

const journeySteps = [
  {
    title: "Complete your mood check",
    completed: true,
  },
  {
    title: "Try a breathing exercise",
    completed: true,
  },
  {
    title: "Complete a mind puzzle",
    completed: false,
  },
  {
    title: "Write one positive thought",
    completed: false,
  },
];

export default function Journey() {
  const completed = journeySteps.filter(
    (step) => step.completed
  ).length;

  const percentage =
    (completed / journeySteps.length) * 100;

  return (
    <section className="journey-section">
      <div className="card journey-card">
        <div className="section-heading">
          <div>
            <h3>Your Wellness Journey</h3>

            <p className="subtitle">
              Small steps create meaningful progress.
            </p>
          </div>

          <Map size={25} />
        </div>

        <div className="journey-progress">
          <span style={{ width: `${percentage}%` }} />
        </div>

        <p className="journey-count">
          {completed} of {journeySteps.length} completed
        </p>

        <div className="journey-list">
          {journeySteps.map((step) => (
            <div
              className={`journey-step ${
                step.completed ? "completed" : ""
              }`}
              key={step.title}
            >
              {step.completed ? (
                <Check size={19} />
              ) : (
                <Circle size={19} />
              )}

              <span>{step.title}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}