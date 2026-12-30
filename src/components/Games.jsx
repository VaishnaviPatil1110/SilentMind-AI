import React, { useState } from "react";
import {
  Puzzle,
  Play,
  X,
  Star,
  CheckCircle,
} from "lucide-react";

const games = [
  {
    id: "memory",
    title: "Memory Match",
    description: "Match all the pairs to improve your memory.",
    icon: "🧠",
    points: 50,
  },
  {
    id: "focus",
    title: "Focus Challenge",
    description: "Click the numbers in the correct order.",
    icon: "🎯",
    points: 40,
  },
  {
    id: "calm",
    title: "Calm Puzzle",
    description: "Find the symbol that represents calm.",
    icon: "🧩",
    points: 30,
  },
];

export default function Games() {
  const [activeGame, setActiveGame] = useState(null);
  const [totalPoints, setTotalPoints] = useState(0);

  const playGame = (game) => {
    setActiveGame(game);
  };

  const finishGame = () => {
    if (!activeGame) return;

    setTotalPoints((previous) => {
      return previous + activeGame.points;
    });

    setTimeout(() => {
      setActiveGame(null);
    }, 1000);
  };

  const closeGame = () => {
    setActiveGame(null);
  };

  return (
    <section className="games-section">

      <div className="games-header">

        <div>
          <h2>
            <Puzzle size={25} />
            Puzzles & Games
          </h2>

          <p>
            Relax your mind with short activities and brain games.
          </p>
        </div>

        <div className="games-points">
          <Star size={19} fill="currentColor" />
          <span>{totalPoints}</span>
          <small>Game Points</small>
        </div>

      </div>

      {!activeGame && (
        <div className="games-grid">

          {games.map((game) => (
            <div className="game-card" key={game.id}>

              <div className="game-icon">
                {game.icon}
              </div>

              <h3>{game.title}</h3>

              <p>{game.description}</p>

              <div className="game-bottom">

                <span className="game-reward">
                  <Star size={14} />
                  +{game.points}
                </span>

                <button
                  type="button"
                  className="play-game-btn"
                  onClick={() => playGame(game)}
                >
                  <Play size={17} fill="currentColor" />
                  Play
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

      {activeGame && (
        <div className="game-container">

          <div className="game-container-header">

            <div>
              <h2>
                {activeGame.icon} {activeGame.title}
              </h2>

              <p>{activeGame.description}</p>
            </div>

            <button
              type="button"
              className="close-game-btn"
              onClick={closeGame}
            >
              <X size={21} />
            </button>

          </div>

          {activeGame.id === "memory" && (
            <MemoryGame onComplete={finishGame} />
          )}

          {activeGame.id === "focus" && (
            <FocusGame onComplete={finishGame} />
          )}

          {activeGame.id === "calm" && (
            <CalmGame onComplete={finishGame} />
          )}

        </div>
      )}

    </section>
  );
}


/* =====================================================
   MEMORY MATCH
===================================================== */

function MemoryGame({ onComplete }) {
  const originalCards = [
    "🌸",
    "🌙",
    "⭐",
    "🌱",
    "🌸",
    "🌙",
    "⭐",
    "🌱",
  ];

  const shuffleCards = () => {
    return [...originalCards].sort(
      () => Math.random() - 0.5
    );
  };

  const [cards, setCards] = useState(shuffleCards);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [disabled, setDisabled] = useState(false);

  const handleCardClick = (index) => {
    if (disabled) return;
    if (flipped.includes(index)) return;
    if (matched.includes(index)) return;

    const newFlipped = [...flipped, index];

    setFlipped(newFlipped);

    if (newFlipped.length !== 2) {
      return;
    }

    setDisabled(true);

    const first = newFlipped[0];
    const second = newFlipped[1];

    if (cards[first] === cards[second]) {
      const newMatched = [
        ...matched,
        first,
        second,
      ];

      setTimeout(() => {
        setMatched(newMatched);
        setFlipped([]);
        setDisabled(false);

        if (newMatched.length === cards.length) {
          setTimeout(() => {
            onComplete();
          }, 500);
        }
      }, 400);
    } else {
      setTimeout(() => {
        setFlipped([]);
        setDisabled(false);
      }, 800);
    }
  };

  const restartGame = () => {
    setCards(shuffleCards());
    setFlipped([]);
    setMatched([]);
    setDisabled(false);
  };

  return (
    <div className="memory-game">

      <h3>Find all matching pairs 🧠</h3>

      <p>
        Match every pair to complete the game.
      </p>

      <div className="memory-grid">

        {cards.map((card, index) => {
          const isVisible =
            flipped.includes(index) ||
            matched.includes(index);

          return (
            <button
              type="button"
              key={index}
              className={`memory-card ${
                isVisible ? "visible" : ""
              }`}
              onClick={() => handleCardClick(index)}
            >
              {isVisible ? card : "?"}
            </button>
          );
        })}

      </div>

      <button
        type="button"
        className="secondary-game-btn"
        onClick={restartGame}
      >
        Restart Game
      </button>

    </div>
  );
}


/* =====================================================
   FOCUS CHALLENGE
===================================================== */

function FocusGame({ onComplete }) {
  const createNumbers = () => {
    return Array.from(
      { length: 12 },
      (_, index) => index + 1
    ).sort(() => Math.random() - 0.5);
  };

  const [numbers, setNumbers] = useState(
    createNumbers
  );

  const [nextNumber, setNextNumber] = useState(1);

  const [clicked, setClicked] = useState([]);

  const handleNumberClick = (number) => {
    if (number !== nextNumber) {
      return;
    }

    const newClicked = [
      ...clicked,
      number,
    ];

    setClicked(newClicked);

    if (number === 12) {
      onComplete();
      return;
    }

    setNextNumber(number + 1);
  };

  const restartGame = () => {
    setNumbers(createNumbers());
    setNextNumber(1);
    setClicked([]);
  };

  return (
    <div className="focus-game">

      <h3>
        Click the numbers from 1 to 12 🎯
      </h3>

      <div className="focus-status">
        Next Number:

        <strong>
          {nextNumber}
        </strong>
      </div>

      <div className="number-grid">

        {numbers.map((number) => (
          <button
            type="button"
            key={number}
            className={`number-button ${
              clicked.includes(number)
                ? "number-clicked"
                : ""
            }`}
            onClick={() =>
              handleNumberClick(number)
            }
            disabled={clicked.includes(number)}
          >
            {number}
          </button>
        ))}

      </div>

      <button
        type="button"
        className="secondary-game-btn"
        onClick={restartGame}
      >
        Restart Game
      </button>

    </div>
  );
}


/* =====================================================
   CALM PUZZLE
===================================================== */

function CalmGame({ onComplete }) {
  const options = [
    {
      icon: "🔥",
      correct: false,
    },
    {
      icon: "🌿",
      correct: true,
    },
    {
      icon: "⚡",
      correct: false,
    },
    {
      icon: "💥",
      correct: false,
    },
  ];

  const [selected, setSelected] = useState(null);

  const handleSelect = (index) => {
    setSelected(index);

    if (options[index].correct) {
      setTimeout(() => {
        onComplete();
      }, 700);
    }
  };

  return (
    <div className="calm-puzzle">

      <h3>
        Which symbol represents calm? 🌿
      </h3>

      <p>
        Select the peaceful symbol.
      </p>

      <div className="calm-options">

        {options.map((option, index) => (
          <button
            type="button"
            key={index}
            className={`calm-option ${
              selected === index
                ? "selected"
                : ""
            }`}
            onClick={() => handleSelect(index)}
          >
            {option.icon}
          </button>
        ))}

      </div>

      {selected !== null &&
        options[selected].correct && (
          <div className="correct-answer">
            <CheckCircle size={20} />
            Correct! Great job!
          </div>
        )}

      {selected !== null &&
        !options[selected].correct && (
          <div className="wrong-answer">
            Try again 💜
          </div>
        )}

    </div>
  );
}