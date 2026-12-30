import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { useNavigate } from 'react-router-dom';

export default function Scan() {
  const videoRef = useRef(null);
  const navigate = useNavigate();

  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [status, setStatus] = useState('Loading AI Face Models...');
  const [detectedMood, setDetectedMood] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [isScanning, setIsScanning] = useState(false);

  // 1. Load AI models from public/models
  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models'),
        ]);
        setModelsLoaded(true);
        setStatus('Ready! Click "Start Live Scan" to detect your mood.');
      } catch (err) {
        console.error('Model load error:', err);
        setStatus('Error loading models. Check public/models folder.');
      }
    };
    loadModels();
  }, []);

  // 2. Start webcam stream
  const startCamera = async () => {
    setIsScanning(true);
    setDetectedMood(null);
    setRecommendations([]);
    setStatus('Starting camera...');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setStatus('Scanning your facial expression... Hold still for 3 seconds.');
    } catch (err) {
      setStatus('Camera permission denied. Please allow camera access.');
      setIsScanning(false);
    }
  };

  // 3. Stop webcam stream
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    }
    setIsScanning(false);
  };

  // 4. Detect live facial expression and map to app mood
  const handleVideoPlay = () => {
    const interval = setInterval(async () => {
      if (!videoRef.current || !isScanning) {
        clearInterval(interval);
        return;
      }

      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();

      if (detections && detections.expressions) {
        const exp = detections.expressions;
        // Find the expression with the highest confidence score
        const rawMood = Object.keys(exp).reduce((a, b) => (exp[a] > exp[b] ? a : b));

        // Map raw face-api expressions to SilentMind AI mood labels
        const moodMap = {
          happy: 'Happy',
          sad: 'Sad',
          angry: 'Stressed',
          fearful: 'Anxious',
          disgusted: 'Stressed',
          surprised: 'Calm',
          neutral: 'Neutral',
        };

        const finalMood = moodMap[rawMood] || 'Neutral';
        clearInterval(interval);
        stopCamera();

        setDetectedMood(finalMood);
        setStatus(`Mood Detected: ${finalMood}. Saving & generating suggestions...`);

        await saveAndFetchRecommendations(finalMood);
      }
    }, 1000);
  };

  // 5. Save detected mood to MySQL backend and fetch automatic suggestions
  const saveAndFetchRecommendations = async (mood) => {
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      // Save mood to MySQL database
      await fetch('/api/moods', {
        method: 'POST',
        headers,
        body: JSON.stringify({ mood, source: 'Live Camera AI' }),
      });

      // Fetch automatic personalized recommendations
      const recRes = await fetch('/api/recommendations', { headers });
      const recData = await recRes.json();

      setRecommendations(Array.isArray(recData) ? recData : recData.recommendations || []);
      setStatus(`Done! Here are your personalized suggestions for "${mood}":`);
    } catch (error) {
      console.error('API Error:', error);
      setStatus('Mood detected, but failed to connect to server.');
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '700px', margin: '0 auto', textAlign: 'center' }}>
      <h2>Live AI Mood Tracker</h2>
      <p style={{ color: '#a78bfa', marginBottom: '16px' }}>{status}</p>

      {/* Camera Preview Box */}
      <div style={{ background: '#1e1b4b', borderRadius: '16px', overflow: 'hidden', marginBottom: '20px' }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          onPlay={handleVideoPlay}
          width="100%"
          height="360"
          style={{ display: isScanning ? 'block' : 'none', objectFit: 'cover' }}
        />
        {!isScanning && (
          <div style={{ padding: '80px 20px', color: '#c4b5fd' }}>
            {detectedMood ? `Detected Mood: ${detectedMood}` : 'Camera is currently off'}
          </div>
        )}
      </div>

      {/* Control Buttons */}
      {!isScanning ? (
        <button
          disabled={!modelsLoaded}
          onClick={startCamera}
          style={{
            padding: '12px 24px',
            background: '#7c3aed',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
          }}
        >
          Start Live Scan
        </button>
      ) : (
        <button
          onClick={stopCamera}
          style={{
            padding: '12px 24px',
            background: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          Stop Camera
        </button>
      )}

      {/* Automatic Recommendations Cards */}
      {recommendations.length > 0 && (
        <div style={{ marginTop: '30px', textAlign: 'left' }}>
          <h3>Recommended Activities For You:</h3>
          <div style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
            {recommendations.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '16px',
                  background: '#2e1065',
                  borderRadius: '12px',
                  border: '1px solid #6d28d9',
                }}
              >
                <strong>{item.title || item.activity || 'Wellness Activity'}</strong>
                <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#ddd6fe' }}>
                  {item.description || item.reason}
                </p>
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            style={{ marginTop: '16px', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}
          >
            Go to Dashboard
          </button>
        </div>
      )}
    </div>
  );
}
