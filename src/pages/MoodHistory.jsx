import React, { useEffect, useState } from "react";
import { api } from "../api";
import {
  History,
  TrendingDown,
  CalendarDays,
  Smile,
  Meh,
  Frown,
} from "lucide-react";

const iconFor = (stress) => (stress === null ? Meh : stress <= 40 ? Smile : stress <= 60 ? Meh : Frown);

export default function MoodHistory() {
  const [data, setData] = useState(null);
  useEffect(() => { api.analytics().then(setData).catch(console.error); }, []);
  const history = (data?.series || []).filter((d) => d.stress !== null).map((d) => ({ day: d.day, mood: `${d.entries} entr${d.entries === 1 ? "y" : "ies"}`, score: d.stress, icon: iconFor(d.stress) }));
  const sum = data?.summary;

  return (
    <div className="page">

      <div className="page-header">
        <div>
          <h1>Mood History</h1>
          <p>
            Track your emotional patterns and wellness journey.
          </p>
        </div>

        <History size={45} />
      </div>

      <div className="stats-grid">

        <div className="card">
          <CalendarDays size={25} />
          <small>Days Tracked</small>
          <strong>{sum ? sum.daysTracked : "--"}</strong>
        </div>

        <div className="card">
          <TrendingDown size={25} />
          <small>Average Stress</small>
          <strong>{sum ? `${sum.averageStress}%` : "--"}</strong>
        </div>

        <div className="card">
          <Smile size={25} />
          <small>Best Mood</small>
          <strong>{sum?.bestMood || "--"}</strong>
        </div>

      </div>

      <div className="card history-card">

        <h2>This Week</h2>

        <div className="history-list">
          {data && history.length === 0 && <p className="subtitle">No data yet. Log your mood on the Dashboard.</p>}

          {history.map((item) => {
            const Icon = item.icon;

            return (
              <div className="history-row" key={item.day + item.score}>

                <div className="history-day">
                  <b>{item.day}</b>
                  <small>Daily analysis</small>
                </div>

                <Icon size={25} />

                <div className="history-mood">
                  <b>{item.mood}</b>

                  <div className="history-progress">
                    <span
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>

                <strong>{item.score}%</strong>

              </div>
            );
          })}

        </div>

      </div>

    </div>
  );
}