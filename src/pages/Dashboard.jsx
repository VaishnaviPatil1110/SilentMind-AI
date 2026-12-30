import React, { useEffect, useRef, useState } from "react";
import { api } from "../api";
import {
  Brain,
  Heart,
  Sparkles,
  Wind,
  Star,
  CheckCircle,
  Circle,
  AlertTriangle,
} from "lucide-react";

function Card({ children, className = "" }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export default function Dashboard() {
  const videoRef = useRef(null);

  const [scanStatus, setScanStatus] = useState("");
  const [voiceLevel, setVoiceLevel] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [points, setPoints] = useState(null);
  const [progress, setProgress] = useState(0);
  const [latest, setLatest] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recs, setRecs] = useState([]);
  const [selected, setSelected] = useState(null);

  async function loadAll() {
    try {
      const [p, l, a, r] = await Promise.all([api.points(), api.latestMood(), api.analytics(), api.recommendations()]);
      setPoints(p.points); setProgress(p.progress.percent);
      setLatest(l.data); setAnalytics(a); setRecs(r.recommendations);
    } catch (e) { console.error(e); }
  }
  useEffect(() => { loadAll(); }, []);

  const MOODS = [["😊", "Very Happy"], ["🙂", "Happy"], ["😐", "Neutral"], ["😟", "Worried"], ["😔", "Sad"]];
  async function pickMood(mood) {
    setSelected(mood);
    try { await api.saveMood({ mood }); await loadAll(); } catch (e) { console.error(e); }
  }

  async function startAnalysis() {
    let stream;
    let audioContext;

    try {
      setIsAnalyzing(true);
      setScanStatus("Allow camera and microphone access.");

      stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setScanStatus("Analysis in progress. Speak normally for 3 seconds.");

      audioContext = new AudioContext();

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      setTimeout(() => {
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);

        const average =
          data.reduce((total, value) => total + value, 0) / data.length;

        setVoiceLevel(Math.round(average));
        setScanStatus("Analysis completed.");

        stream.getTracks().forEach((track) => track.stop());
        audioContext.close();
        setIsAnalyzing(false);
      }, 3000);
    } catch (error) {
      setScanStatus("Camera or microphone permission was denied.");
      setIsAnalyzing(false);
    }
  }

  const series = analytics?.series || [];
  const twinPoints = series.map((d, i) => d.stress === null ? null : [18 + i * 47, 110 - (d.stress / 100) * 100]).filter(Boolean);
  const twinPath = twinPoints.length ? twinPoints.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ") : "M18 60 L300 60";

  return (
    <div className="dashboard">
      <Card className="auto-scan-card">
        <h3>AI Emotion Analysis</h3>

        <p>{scanStatus || "Click Start Analysis to begin."}</p>

        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{
            width: "180px",
            borderRadius: "12px",
            display: isAnalyzing ? "block" : "none",
          }}
        />

        <button
          className="primary-btn"
          onClick={startAnalysis}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? "Analyzing..." : "Start Analysis"}
        </button>

        {voiceLevel !== null && (
          <p>
            <b>Voice activity level:</b> {voiceLevel}
          </p>
        )}
      </Card>

      <section className="hero">
        <div>
          <h1>SilentMind AI – Adaptive Mind Recovery Engine</h1>

          <p>
            AI understands you. Activities support you. You grow every day.
          </p>

          <button
            className="primary-btn"
            onClick={() => (window.location.href = "/scan")}
          >
            <Sparkles size={18} />
            Start Emotion Scan
          </button>
        </div>

        <div className="hero-art">
          <div className="moon">☼</div>
          <div className="meditating">🧘🏻‍♀️</div>
        </div>
      </section>

      <div className="dashboard-grid top-grid">
        <Card>
          <h3>How are you feeling?</h3>

          <div className="mood-options">
            {MOODS.map(([emoji, name]) => (
              <button key={name} title={name} className={selected === name ? "selected" : ""} onClick={() => pickMood(name)}>{emoji}</button>
            ))}
          </div>

          <p className="subtitle">Select your current mood</p>
        </Card>

        <Card>
          <h3>AI Detected Mood</h3>

          <div className="detected">
            <div>
              <b>{latest ? latest.mood : "No data yet"}</b>
              <strong>{latest ? `${latest.stressLevel}%` : "--"}</strong>
            </div>

            <div className="ring">
              <span>{latest ? `${latest.stressLevel}%` : "--"}</span>
            </div>
          </div>

          <p className="subtitle">{latest ? `Source: ${latest.source}` : "Log a mood to begin"}</p>
        </Card>

        <Card>
          <h3>Mind Reset</h3>

          <div className="reset-icon">
            <Wind size={34} />
          </div>

          <p>Take a short break and reset your mind.</p>

          <button
            className="primary-btn small-btn"
            onClick={() => (window.location.href = "/breathing")}
          >
            Start 2-Minute Reset
          </button>
        </Card>

        <Card>
          <h3>Calm Points</h3>

          <div className="points">
            <Star size={30} fill="currentColor" />
            <strong>{points === null ? "--" : points.toLocaleString()}</strong>
          </div>

          <p>Keep going!</p>

          <div className="mini-progress">
            <span style={{ width: `${progress}%` }} />
          </div>
        </Card>
      </div>

      <div className="dashboard-grid">
        <Card>
          <h3>Emotional Digital Twin</h3>
          <p className="subtitle">This Week Overview</p>

          <div className="line-chart">
            <div className="y-labels">
              <span>100</span>
              <span>50</span>
              <span>0</span>
            </div>

            <svg viewBox="0 0 330 120" preserveAspectRatio="none">
              <path
                d={twinPath}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
              />

              <g fill="currentColor">
                {twinPoints.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4" />)}
              </g>
            </svg>

            <div className="days">
              {(series.length ? series : []).map((d) => <span key={d.date}>{d.day}</span>)}
            </div>
          </div>

          <button
            className="primary-btn small-btn"
            onClick={() => (window.location.href = "/digital-twin")}
          >
            View My Digital Twin
          </button>
        </Card>

        <Card className="prediction">
          <h3>Mood Prediction</h3>

          <div className="prediction-icon">🔮</div>

          {analytics?.prediction?.available ? (
            <>
              <p>Tomorrow you may feel {analytics.prediction.label.toLowerCase()} ({analytics.prediction.predictedStress}%).</p>
              <p>Trend: {analytics.prediction.trend}.</p>
            </>
          ) : (
            <p>{analytics?.prediction?.message || "Loading prediction..."}</p>
          )}

          <button
            className="primary-btn small-btn"
            onClick={() => (window.location.href = "/breathing")}
          >
            Start Relaxation
          </button>

          <div className="plant-art">🌱</div>
        </Card>

        <Card>
          <h3>AI Recommendations</h3>

          {recs.map((r) => (
            <div className="recommendation" key={r.id} style={{ cursor: "pointer" }} onClick={() => (window.location.href = r.path)}>
              <Sparkles size={22} />
              <div>
                <b>{r.title}</b>
                <small>{r.reason}</small>
              </div>
            </div>
          ))}
        </Card>

        <Card className="art-card">
          <h3>Mood-to-Art</h3>

          <div className="landscape">
            <div className="sun">☼</div>
            <div className="mountain m1" />
            <div className="mountain m2" />
            <div className="lake" />
          </div>

          <button
            className="primary-btn"
            onClick={() => (window.location.href = "/draw")}
          >
            Generate New Art
          </button>
        </Card>
      </div>

      <div className="dashboard-grid">
        <Card>
          <h3>AI Mood Journal</h3>

          <div className="journal-message">
            <p>Today I am worried about my exam.</p>
            <b>Feeling: Worried</b>
            <small>Possible Trigger: Exam</small>
            <small>Suggested Activity: 2-minute breathing</small>
          </div>

          <div className="bot-art">🤖</div>
        </Card>

        <Card className="activity-card">
          <h3>AI Personalized Activity</h3>

          <p>Your recent scans show higher stress.</p>
          <p>Try a 2-minute breathing followed by a memory puzzle.</p>

          <button
            className="primary-btn"
            onClick={() => (window.location.href = "/games")}
          >
            Try Activity
          </button>

          <div className="person-art">🧘🏻‍♀️</div>
        </Card>

        <Card>
          <h3>Voice + Text + Self Comparison</h3>

          <div className="comparison">
            <div>
              <b>Text Analysis</b>
              <small>Stress Indication</small>
              <strong>High</strong>
              <AlertTriangle size={20} />
            </div>

            <div>
              <b>Voice Tone</b>
              <small>Voice Activity</small>
              <strong>
                {voiceLevel === null ? "Not checked" : voiceLevel}
              </strong>
              <span className="wave">▁▃▆▃▁</span>
            </div>

            <div>
              <b>Self Report</b>
              <small>Your Mood</small>
              <strong>😟</strong>
            </div>
          </div>

          <button
            className="primary-btn"
            onClick={() => (window.location.href = "/mood-history")}
          >
            Insights from your inputs
          </button>
        </Card>

        <Card className="quest-card">
          <h3>Calm Quest</h3>

          <p>
            <CheckCircle size={15} /> 1-minute breathing
          </p>

          <p>
            <CheckCircle size={15} /> Solve 1 puzzle
          </p>

          <p>
            <Circle size={14} /> Write one positive thought
          </p>

          <p>
            <Circle size={14} /> Take a short break
          </p>

          <div className="quest-progress">
            <span style={{ width: "50%" }} />
          </div>

          <small>2 / 4 Completed</small>

          <div className="plant-mini">🌱</div>
        </Card>
      </div>
    </div>
  );
}