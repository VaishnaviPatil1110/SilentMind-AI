import { useState } from "react";
import { Smile, Meh, Frown, Heart } from "lucide-react";

const moods = [
  {
    name: "Happy",
    icon: Smile,
  },
  {
    name: "Okay",
    icon: Meh,
  },
  {
    name: "Stressed",
    icon: Frown,
  },
  {
    name: "Sad",
    icon: Heart,
  },
];

export default function MoodSelector() {
  const [selectedMood, setSelectedMood] = useState("Stressed");

  return (
    <div className="card mood-selector">
      <h3>How are you feeling today?</h3>

      <p className="subtitle">
        Select your current mood
      </p>

      <div className="mood-options">
        {moods.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`mood-option ${
              selectedMood === name ? "selected" : ""
            }`}
            onClick={() => setSelectedMood(name)}
          >
            <Icon size={25} />

            <span>{name}</span>
          </button>
        ))}
      </div>

      <div className="selected-mood">
        Current mood: <strong>{selectedMood}</strong>
      </div>
    </div>
  );
}