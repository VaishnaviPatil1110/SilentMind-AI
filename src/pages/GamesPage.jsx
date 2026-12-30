import React, { useEffect, useState } from "react";
import { Puzzle, Brain, Star, Play, X, CheckCircle } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import {
  getLevel,
  recordWin,
  makeMemoryCards,
  makePattern,
  makeMath,
} from "../data/gameGenerators";

const games = [
  {
    id: "memory",
    title: "Memory Match",
    description: "Train your memory with a quick matching challenge.",
    icon: "🧠",
    points: 10,
  },
  {
    id: "pattern",
    title: "Pattern Puzzle",
    description: "Find the missing pattern and improve your focus.",
    icon: "🧩",
    points: 10,
  },
  {
    id: "numbers",
    title: "Calm Numbers",
    description: "Solve simple number challenges at your own pace.",
    icon: "🔢",
    points: 10,
  },
];

export default function GamesPage() {
  const { user } = useAuth();
  const [points, setPoints] = useState(0);
  const [activeGame, setActiveGame] = useState(null);
  const [message, setMessage] = useState("");
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState(0); // changes on every play -> new puzzle

  // Load this user's real Calm Points from the backend
  useEffect(() => {
    api.points().then((r) => setPoints(r.points)).catch(() => {});
  }, []);

  const startGame = (game) => {
    setLevel(getLevel(user?.id, game.id)); // this user's current level
    setRound((r) => r + 1);                 // forces a brand-new puzzle
    setActiveGame(game);
    setMessage("");
  };

  const completeGame = async () => {
    if (!activeGame) return;
    const game = activeGame;
    recordWin(user?.id, game.id); // saves progress -> next play can be harder

    try {
      const r = await api.earn("game"); // server adds the points
      setPoints(r.points);
    } catch {
      setPoints((v) => v + game.points);
    }

    setMessage(`${game.title} completed! +${game.points} Calm Points`);
    setTimeout(() => setActiveGame(null), 1200);
  };

  const closeGame = () => {
    setActiveGame(null);
    setMessage("");
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Puzzles & Games</h1>
          <p>Give your brain a healthy and relaxing challenge.</p>
        </div>
        <Puzzle size={45} />
      </div>

      <div className="game-points card">
        <div>
          <Star size={28} fill="currentColor" />
          <span>Calm Points</span>
        </div>
        <strong>{points.toLocaleString()}</strong>
      </div>

      {message && (
        <div className="success-message">
          <CheckCircle size={20} />
          {message}
        </div>
      )}

      {!activeGame && (
        <div className="games-grid">
          {games.map((game) => (
            <div className="card game-card" key={game.id}>
              <div className="game-icon">{game.icon}</div>
              <h2>{game.title}</h2>
              <p>{game.description}</p>
              <div className="game-card-footer">
                <span>
                  <Star size={15} />+{game.points} Points
                </span>
                <button
                  className="primary-btn"
                  type="button"
                  onClick={() => startGame(game)}
                >
                  <Play size={18} />
                  Play Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeGame && (
        <div className="card active-game">
          <div className="active-game-header">
            <div>
              <h2>
                {activeGame.icon} {activeGame.title}
              </h2>
              <p>{activeGame.description}</p>
            </div>
            <button type="button" className="close-game" onClick={closeGame}>
              <X size={22} />
            </button>
          </div>

          {/* key={round} remounts the game, so a fresh puzzle is generated */}
          {activeGame.id === "memory" && (
            <MemoryGame key={round} level={level} onComplete={completeGame} />
          )}
          {activeGame.id === "pattern" && (
            <PatternGame key={round} level={level} onComplete={completeGame} />
          )}
          {activeGame.id === "numbers" && (
            <NumberGame key={round} level={level} onComplete={completeGame} />
          )}
        </div>
      )}

      {!activeGame && (
        <div className="card why-games">
          <h2>
            <Brain size={24} />
            Why Mind Games?
          </h2>
          <p>
            Short cognitive activities can give your mind a positive break while
            encouraging focus, memory and relaxation. Every round is new, and
            the games get a little harder as you improve.
          </p>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   MEMORY MATCH  (random emojis, more pairs at higher level)
========================================================= */
function MemoryGame({ level, onComplete }) {
  const [cards, setCards] = useState(() => makeMemoryCards(level));
  const [opened, setOpened] = useState([]);
  const [matched, setMatched] = useState([]);
  const [locked, setLocked] = useState(false);

  const clickCard = (index) => {
    if (locked || opened.includes(index) || matched.includes(index)) return;

    const newOpened = [...opened, index];
    setOpened(newOpened);
    if (newOpened.length !== 2) return;

    setLocked(true);
    const [first, second] = newOpened;

    if (cards[first] === cards[second]) {
      const newMatched = [...matched, first, second];
      setTimeout(() => {
        setMatched(newMatched);
        setOpened([]);
        setLocked(false);
        if (newMatched.length === cards.length) {
          setTimeout(onComplete, 500);
        }
      }, 400);
    } else {
      setTimeout(() => {
        setOpened([]);
        setLocked(false);
      }, 800);
    }
  };

  const restart = () => {
    setCards(makeMemoryCards(level)); // new symbols + new order
    setOpened([]);
    setMatched([]);
    setLocked(false);
  };

  return (
    <div className="game-play-area">
      <h3>Find all matching pairs 🧠</h3>
      <span className="focus-status">Level {level}</span>
      <p>Click two cards to reveal them.</p>

      <div className="memory-game-grid">
        {cards.map((symbol, index) => {
          const visible = opened.includes(index) || matched.includes(index);
          return (
            <button
              type="button"
              key={index}
              className={`memory-game-card ${visible ? "revealed" : ""}`}
              onClick={() => clickCard(index)}
            >
              {visible ? symbol : "?"}
            </button>
          );
        })}
      </div>

      <button type="button" className="secondary-game-btn" onClick={restart}>
        Restart
      </button>
    </div>
  );
}

/* =========================================================
   PATTERN PUZZLE  (random pattern type, symbols and choices)
========================================================= */
function PatternGame({ level, onComplete }) {
  const [puzzle, setPuzzle] = useState(() => makePattern(level));
  const [selected, setSelected] = useState(null);

  const selectAnswer = (choice) => {
    setSelected(choice);
    if (choice === puzzle.answer) {
      setTimeout(onComplete, 700);
    }
  };

  const newPuzzle = () => {
    setPuzzle(makePattern(level));
    setSelected(null);
  };

  const correct = selected === puzzle.answer;

  return (
    <div className="game-play-area">
      <h3>Find the missing pattern 🧩</h3>
      <span className="focus-status">Level {level}</span>
      <p>Look carefully and select the next symbol.</p>

      <div className="pattern-sequence">
        {puzzle.shown.map((item, index) => (
          <div className="pattern-box" key={index}>
            {item}
          </div>
        ))}
      </div>

      <div className="pattern-choices">
        {puzzle.choices.map((choice) => (
          <button
            type="button"
            key={choice}
            className="pattern-choice"
            onClick={() => selectAnswer(choice)}
          >
            {choice}
          </button>
        ))}
      </div>

      {selected && (
        <div className={correct ? "correct-game-message" : "wrong-game-message"}>
          {correct ? "Correct! Great job 🎉" : "Not quite. Try again 💜"}
        </div>
      )}

      <button type="button" className="secondary-game-btn" onClick={newPuzzle}>
        New Puzzle
      </button>
    </div>
  );
}

/* =========================================================
   CALM NUMBERS  (random question, harder at higher level)
========================================================= */
function NumberGame({ level, onComplete }) {
  const [question, setQuestion] = useState(() => makeMath(level));
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);

  const submitAnswer = () => {
    if (answer.trim() !== "" && Number(answer) === question.answer) {
      onComplete();
    } else {
      setAnswer("");
      setWrong(true);
    }
  };

  const newQuestion = () => {
    setQuestion(makeMath(level));
    setAnswer("");
    setWrong(false);
  };

  return (
    <div className="game-play-area number-game">
      <h3>Calm Numbers 🔢</h3>
      <span className="focus-status">Level {level}</span>
      <p>Take a breath and solve this simple challenge.</p>

      <div className="number-question">
        <strong>{question.text} = ?</strong>
      </div>

      <input
        type="number"
        value={answer}
        onChange={(e) => {
          setAnswer(e.target.value);
          setWrong(false);
        }}
        onKeyDown={(e) => e.key === "Enter" && submitAnswer()}
        placeholder="Enter answer"
        className="number-answer-input"
      />

      {wrong && (
        <div className="wrong-game-message">
          Try again. You can do it! 💜
        </div>
      )}

      <button type="button" className="primary-btn" onClick={submitAnswer}>
        Check Answer
      </button>
      <button type="button" className="secondary-game-btn" onClick={newQuestion}>
        New Question
      </button>
    </div>
  );
}