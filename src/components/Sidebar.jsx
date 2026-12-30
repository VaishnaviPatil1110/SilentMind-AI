import React from "react";
import { NavLink } from "react-router-dom";

import {
  Home,
  ScanFace,
  Wind,
  History,
  Brain,
  Puzzle,
  BookOpen,
  Phone,
  Settings,
  Star,
  Frown,
  Palette,
  Music as MusicIcon,
  Activity,
} from "lucide-react";

const menu = [
  {
    title: "Home Dashboard",
    sub: "Your wellness overview",
    path: "/",
    Icon: Home,
  },

  {
    title: "Scan & Analyze",
    sub: "AI Emotion Scan",
    path: "/scan",
    Icon: ScanFace,
  },

  {
    title: "Breathing & Relax",
    sub: "Guided Exercises",
    path: "/breathing",
    Icon: Wind,
  },

  {
    title: "Mood History",
    sub: "Trends & Insights",
    path: "/history",
    Icon: History,
  },

  {
    title: "AI Solutions",
    sub: "Personalized Help",
    path: "/",
    Icon: Brain,
  },

  {
    title: "Mood to Art",
    sub: "Create Mood Artwork",
    path: "/draw",
    Icon: Palette,
  },

  {
    title: "Relax Exercises",
    sub: "Stretch & Unwind",
    path: "/exercises",
    Icon: Activity,
  },

  {
    title: "Mood Music",
    sub: "Calming Sounds",
    path: "/music",
    Icon: MusicIcon,
  },

  {
    title: "Puzzles & Games",
    sub: "Mind Activities",
    path: "/games",
    Icon: Puzzle,
  },

  {
    title: "Journal",
    sub: "Write & Reflect",
    path: "/journal",
    Icon: BookOpen,
  },

  {
    title: "Talk & Support",
    sub: "Connect Help",
    path: "/support",
    Icon: Phone,
  },

  {
    title: "Profile & Settings",
    sub: "Manage Account",
    path: "/",
    Icon: Settings,
  },
];

export default function Sidebar() {
  const items = menu; // user panel only - admin links live in the separate admin panel
  return (
    <aside className="sidebar">

      {/* Brand */}
      <div className="brand">

        <div className="brain-logo">
          ◕
        </div>

        <div>
          <div className="brand-title">
            SilentMind <span>AI</span>
          </div>

          <div className="brand-subtitle">
            Your AI Companion for Mental Wellness
          </div>
        </div>

      </div>


      {/* Navigation */}
      <nav className="side-nav">

        {items.map(({ title, sub, path, Icon }) => (

          <NavLink
            key={title}
            to={path}
            className={({ isActive }) =>
              `nav-item ${
                isActive && path !== "/" ? "active" : ""
              }`
            }
          >

            <Icon
              size={21}
              strokeWidth={2.2}
            />

            <div>
              <strong>{title}</strong>

              <small>
                {sub}
              </small>
            </div>

          </NavLink>

        ))}

      </nav>


      {/* Calm Points */}
      <section className="side-stat">

        <div className="stat-label">
          Calm Points
        </div>

        <div className="stat-value">

          <Star
            size={25}
            fill="currentColor"
          />

          1,250

        </div>

        <div className="stat-caption">
          Keep going!
        </div>

        <div className="mini-progress">
          <span
            style={{
              width: "72%",
            }}
          />
        </div>

      </section>


      {/* Current Mood */}
      <section className="side-mood">

        <div className="stat-label">
          Current Mood
        </div>

        <div className="current-mood-row">

          <div className="mood-bubble">
            <Frown size={22} />
          </div>

          <div>
            <b>
              Stressed (72%)
            </b>

            <small>
              Detected just now
            </small>
          </div>

        </div>

        <NavLink
          to="/scan"
          className="outline-btn"
        >
          View Full Analysis
        </NavLink>

      </section>

    </aside>
  );
}