import React, { useState } from "react";
import {
  Phone,
  MessageCircle,
  Heart,
  Send,
  ShieldCheck,
} from "lucide-react";
import CompanionChat from "../components/CompanionChat";
import Professionals from "../components/Professionals";

export default function Support() {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const sendMessage = () => {
    if (!message.trim()) {
      alert("Please type a message.");
      return;
    }

    setSent(true);
    setMessage("");

    setTimeout(() => {
      setSent(false);
    }, 2500);
  };

  return (
    <div className="page">

      <div className="page-header">
        <div>
          <h1>Talk & Support</h1>
          <p>
            You don't have to handle everything alone.
          </p>
        </div>

        <Phone size={45} />
      </div>

      <div className="support-grid">

        <div className="card support-card">

          <div className="support-icon">
            <MessageCircle size={30} />
          </div>

          <h2>AI Companion</h2>

          <p>
            Talk about what's on your mind and receive
            supportive suggestions.
          </p>

          <button
            className="primary-btn"
            onClick={() => setChatOpen(true)}
          >
            Start Conversation
          </button>

        </div>

        <div className="card support-card">

          <div className="support-icon">
            <Heart size={30} />
          </div>

          <h2>Wellness Support</h2>

          <p>
            Explore breathing, journaling and calming
            activities designed for your wellbeing.
          </p>

          <button
            className="primary-btn"
            onClick={() =>
              (window.location.href = "/breathing")
            }
          >
            Find a Calm Activity
          </button>

        </div>

        <div className="card support-card">

          <div className="support-icon">
            <ShieldCheck size={30} />
          </div>

          <h2>Need Immediate Help?</h2>

          <p>
            If you are in immediate danger or think you may
            hurt yourself, contact your local emergency service
            or a trusted person immediately.
          </p>

          <button
            className="outline-btn"
            onClick={() => setHelpOpen((v) => !v)}
          >
            Get Help
          </button>

          {helpOpen && (
            <div style={{ marginTop: 12, padding: 10, background: "#fdecea", borderRadius: 8, fontSize: 13, textAlign: "left" }}>
              <div>Tele-MANAS (24x7, free): <b>14416</b></div>
              <div>KIRAN (24x7, free): <b>1800-599-0019</b></div>
              <div>Emergency: <b>112</b></div>
              <div><a href="#professionals" style={{ color: "#6b46c1", fontWeight: 700 }} onClick={() => document.getElementById("professionals")?.scrollIntoView({ behavior: "smooth" })}>See all professionals ↓</a></div>
            </div>
          )}

        </div>

      </div>

      <Professionals />

      <div className="card support-message" style={{ marginTop: 12 }}>

        <h2>Send a Message</h2>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you need support with..."
        />

        <button
          className="primary-btn"
          onClick={sendMessage}
        >
          <Send size={18} />
          {sent ? "Message Sent" : "Send Message"}
        </button>

      </div>

      {chatOpen && <CompanionChat onClose={() => setChatOpen(false)} />}

    </div>
  );
}
