import React, { useState } from "react";
import DrawDashboard from "./DrawDashboard";

export default function MoodToArt() {

  const [isDashboardOpen, setIsDashboardOpen] =
    useState(false);

  return (
    <div style={styles.page}>

      <div style={styles.card}>

        <div style={styles.icon}>
          🎨
        </div>

        <h1 style={styles.title}>
          Mood-to-Art
        </h1>

        <p style={styles.description}>
          Transform your emotions into beautiful
          one-of-a-kind artwork.
        </p>

        <div style={styles.placeholder}>
          🎨
        </div>

        <button
          onClick={() => setIsDashboardOpen(true)}
          style={styles.button}
        >
          ✨ Generate New Art
        </button>

      </div>


      {/* Dashboard Modal */}

      {isDashboardOpen && (

        <DrawDashboard
          onClose={() =>
            setIsDashboardOpen(false)
          }
        />

      )}

    </div>
  );
}


const styles = {

  page: {
    width: "100%",
    minHeight: "calc(100vh - 100px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "40px 20px",
    boxSizing: "border-box",
  },

  card: {
    width: "100%",
    maxWidth: "500px",
    background: "#ffffff",
    padding: "30px",
    borderRadius: "20px",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.08)",
    textAlign: "center",
    boxSizing: "border-box",
  },

  icon: {
    fontSize: "48px",
    marginBottom: "10px",
  },

  title: {
    margin: "0 0 10px",
    fontSize: "28px",
    color: "#3d2c5e",
  },

  description: {
    margin: "0 auto 25px",
    color: "#666",
    lineHeight: "1.6",
  },

  placeholder: {
    height: "180px",
    background:
      "linear-gradient(135deg, #dcd5ff, #f1edff)",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "65px",
    marginBottom: "20px",
  },

  button: {
    width: "100%",
    padding: "14px",
    backgroundColor: "#6B46C1",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

};