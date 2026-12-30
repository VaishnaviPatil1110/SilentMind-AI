import React, { useRef, useState } from "react";
import {
  Brain,
  HeartPulse,
  Mic,
  MessageSquare,
  TrendingUp,
} from "lucide-react";

// Sentences the user reads aloud when they click "Check My Voice".
const SPEAK_TEXTS = [
  "Today I am feeling okay, and I am taking one step at a time.",
  "I take a deep breath, and I let my worries go slowly.",
  "My name is clear, my voice is calm, and I am ready to begin.",
  "Every day is a new chance to feel better and stay positive.",
];

const RECORD_SECONDS = 5;

export default function DigitalTwin() {
  const [voiceTone, setVoiceTone] = useState("Not checked");
  const [isChecking, setIsChecking] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState(
    "Tap the button, then read the sentence shown aloud."
  );
  const [speakText, setSpeakText] = useState("");   // sentence to read
  const [secondsLeft, setSecondsLeft] = useState(0); // countdown
  const [level, setLevel] = useState(0);             // live volume bar 0-100

  const streamRef = useRef(null);

  async function checkVoice() {
    let audioContext = null;
    let timer = null;
    let sampler = null;

    try {
      // 1. Pick a sentence and show it to the user
      const sentence =
        SPEAK_TEXTS[Math.floor(Math.random() * SPEAK_TEXTS.length)];
      setSpeakText(sentence);
      setIsChecking(true);
      setVoiceTone("Checking...");
      setLevel(0);
      setSecondsLeft(RECORD_SECONDS);
      setVoiceMessage("Please read the sentence below aloud in your normal voice.");

      // 2. Ask for the microphone
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      audioContext.createMediaStreamSource(stream).connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const samples = [];

      // 3. Take a volume sample every 100 ms while the user speaks
      sampler = setInterval(() => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((t, v) => t + v, 0) / data.length;
        samples.push(avg);
        setLevel(Math.min(100, Math.round((avg / 60) * 100)));
      }, 100);

      // 4. Countdown 5 -> 0
      let left = RECORD_SECONDS;
      timer = setInterval(() => {
        left -= 1;
        setSecondsLeft(left);
      }, 1000);

      // 5. After 5 seconds, stop and calculate the result
      await new Promise((resolve) => setTimeout(resolve, RECORD_SECONDS * 1000));
      clearInterval(sampler);
      clearInterval(timer);

      // Use only the samples where the user was actually speaking
      const speaking = samples.filter((s) => s > 8);
      let result = "No voice detected";
      let message = "We could not hear you. Please speak louder and try again.";

      if (speaking.length >= 5) {
        const average = speaking.reduce((t, v) => t + v, 0) / speaking.length;
        if (average > 35) {
          result = "Elevated";
          message = "Your voice sounds loud and tense. A breathing break may help.";
        } else if (average > 18) {
          result = "Moderate";
          message = "Your voice level is moderate. You seem fairly steady.";
        } else {
          result = "Calm";
          message = "Your voice sounds calm and relaxed. Nice!";
        }
      }

      setVoiceTone(result);
      setVoiceMessage(message);
    } catch (error) {
      setVoiceTone("Unavailable");
      setVoiceMessage(
        "Microphone access was not allowed. Please allow microphone permission and try again."
      );
    } finally {
      // 6. Always clean up
      clearInterval(sampler);
      clearInterval(timer);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioContext) audioContext.close();
      setSecondsLeft(0);
      setLevel(0);
      setIsChecking(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Emotional Digital Twin</h1>
          <p>Your AI-based emotional pattern and personalized support.</p>
        </div>
        <Brain size={45} />
      </div>

      <div className="stats-grid">
        <div className="card">
          <MessageSquare size={25} />
          <small>Text Analysis</small>
          <strong>High stress</strong>
        </div>

        <div className="card">
          <Mic size={25} />
          <small>Voice Check</small>
          <strong>{voiceTone}</strong>
        </div>

        <div className="card">
          <HeartPulse size={25} />
          <small>Self Report</small>
          <strong>Worried</strong>
        </div>
      </div>

      <div className="card">
        <h2>Check Your Voice</h2>
        <p>{voiceMessage}</p>

        {/* Text the user must read aloud */}
        {speakText && (
          <div
            style={{
              margin: "14px 0",
              padding: "16px 18px",
              borderRadius: 14,
              background: "rgba(124, 92, 255, 0.12)",
              border: "1px dashed #7c5cff",
              fontSize: 18,
              fontWeight: 600,
              lineHeight: 1.5,
            }}
          >
            <small style={{ display: "block", opacity: 0.7, marginBottom: 6 }}>
              Please read aloud:
            </small>
            “{speakText}”
          </div>
        )}

        {/* Countdown + live volume bar while recording */}
        {isChecking && (
          <div style={{ marginBottom: 14 }}>
            <strong>Recording... {secondsLeft}s left</strong>
            <div className="history-progress" style={{ marginTop: 8 }}>
              <span style={{ width: `${level}%`, transition: "width 0.1s" }} />
            </div>
          </div>
        )}

        <button
          className="primary-btn"
          onClick={checkVoice}
          disabled={isChecking}
        >
          <Mic size={18} />
          {isChecking ? "Listening..." : "Check My Voice"}
        </button>
      </div>

      <div className="card">
        <h2>AI Insight</h2>
        <p>
          Your recent text, voice activity, and self-report indicate elevated
          stress. A short breathing activity is recommended.
        </p>

        <div className="history-progress">
          <span style={{ width: "72%" }} />
        </div>

        <strong>Current stress level: 72%</strong>
      </div>

      <div className="card">
        <h2>Tomorrow’s Prediction</h2>
        <TrendingUp size={25} />
        <p>
          You may feel stressed tomorrow. Complete a 2-minute reset today to
          improve your predicted mood.
        </p>

        <button
          className="primary-btn"
          onClick={() => (window.location.href = "/breathing")}
        >
          Start 2-Minute Reset
        </button>
      </div>
    </div>
  );
}