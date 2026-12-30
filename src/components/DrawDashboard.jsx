import React, { useState } from "react";
import { MOODS, generateMoodArt, svgToDataUrl } from "../data/moodArt";

// Mood-to-Art Studio. The picture is painted on this device from your mood and words:
// no server call, no API key, no internet connection needed.

export default function DrawDashboard({ onClose }) {
  const [mood, setMood] = useState("Calm");
  const [prompt, setPrompt] = useState("");
  const [variation, setVariation] = useState(0);
  const [art, setArt] = useState(null); // { url }
  const [error, setError] = useState("");

  function generateArt() {
    setError("");
    try {
      const svg = generateMoodArt({ mood, prompt, variation });
      setArt({ url: svgToDataUrl(svg) });
      setVariation((v) => v + 1); // clicking again gives a fresh variation
    } catch {
      setError("Could not create the artwork. Please try again.");
    }
  }

  function downloadPng() {
    if (!art) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1200;
      canvas.getContext("2d").drawImage(img, 0, 0, 1200, 1200);
      canvas.toBlob((blob) => {
        if (!blob) return setError("Could not prepare the download.");
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `silentmind-${mood.toLowerCase()}-art.png`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }, "image/png");
    };
    img.onerror = () => setError("Could not prepare the download.");
    img.src = art.url;
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>🎨 Mood-to-Art Studio</h2>
            <p style={styles.subtitle}>
              Turn your feelings into a one-of-a-kind painting
            </p>
          </div>

          <button onClick={onClose} style={styles.close} aria-label="Close">
            ×
          </button>
        </div>

        <label htmlFor="mood" style={styles.label}>
          Select your mood
        </label>
        <select
          id="mood"
          value={mood}
          onChange={(event) => setMood(event.target.value)}
          style={styles.input}
        >
          {MOODS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>

        <label htmlFor="art-prompt" style={styles.label}>
          Add scene words (optional)
        </label>
        <textarea
          id="art-prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Try: sunset lake, mountains, night forest, rain, flower garden..."
          rows={3}
          maxLength={300}
          style={styles.textarea}
        />

        <button onClick={generateArt} style={styles.generateButton}>
          {art ? "🔁 Create another version" : "✨ Generate Artwork"}
        </button>

        {error && <p style={styles.error}>{error}</p>}

        {art && (
          <div style={styles.result}>
            <h3>✨ Your Artwork</h3>
            <img src={art.url} alt={`${mood} mood artwork`} style={styles.image} />
            <button onClick={downloadPng} style={styles.downloadButton}>
              ⬇ Download PNG
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.55)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    padding: 20,
  },
  modal: {
    width: "100%",
    maxWidth: 600,
    maxHeight: "90vh",
    overflowY: "auto",
    background: "#fff",
    borderRadius: 20,
    padding: 28,
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    margin: 0,
    color: "#3d2c5e",
  },
  subtitle: {
    color: "#777",
  },
  close: {
    width: 35,
    height: 35,
    border: "none",
    borderRadius: "50%",
    background: "#eee",
    fontSize: 25,
    cursor: "pointer",
  },
  label: {
    display: "block",
    marginTop: 18,
    marginBottom: 8,
    fontWeight: 600,
  },
  input: {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 15,
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 15,
    boxSizing: "border-box",
    resize: "vertical",
  },
  generateButton: {
    width: "100%",
    marginTop: 20,
    padding: 14,
    border: "none",
    borderRadius: 10,
    background: "#6B46C1",
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  downloadButton: {
    marginTop: 14,
    padding: "10px 18px",
    border: "1px solid #6B46C1",
    borderRadius: 10,
    background: "#fff",
    color: "#6B46C1",
    fontWeight: "bold",
    fontSize: 14,
    cursor: "pointer",
  },
  error: {
    color: "#b42318",
    marginTop: 14,
  },
  result: {
    marginTop: 25,
    textAlign: "center",
  },
  image: {
    width: "100%",
    borderRadius: 14,
    aspectRatio: "1 / 1",
    objectFit: "cover",
  },
};