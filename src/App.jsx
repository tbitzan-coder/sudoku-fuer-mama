import { useEffect, useMemo, useState } from "react";
import "./App.css";
import "./Phase3.css";
import {
  generateDailyPuzzle,
  getLocalDateKey,
  hasConflict,
  isBoardComplete,
  isBoardCorrect,
  findHintCell,
} from "./engine/sudoku.js";

const GREETINGS = [
  "Heute ist ein guter Tag.",
  "Nimm dir Zeit für die schönen Dinge.",
  "Ein kleiner Schritt ist auch ein Anfang.",
  "Atme tief durch und genieße den Moment.",
  "Heute darf es ganz gemütlich sein.",
];

const STORAGE_PREFIX = "sudoku-fuer-mama:";
const todayKey = getLocalDateKey();

function emptyNotes() {
  return {
    rows: Array(9).fill(""),
    columns: Array(9).fill(""),
  };
}

function loadDailyState() {
  const puzzle = generateDailyPuzzle(todayKey);
  try {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${todayKey}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed?.board) && parsed.board.length === 9) {
        return {
          ...puzzle,
          board: parsed.board,
          completed: Boolean(parsed.completed),
          notes: {
            rows: Array.isArray(parsed.notes?.rows) ? parsed.notes.rows : emptyNotes().rows,
            columns: Array.isArray(parsed.notes?.columns) ? parsed.notes.columns : emptyNotes().columns,
          },
          hintsUsed: Math.min(3, Math.max(0, parsed.hintsUsed || 0)),
          hintTarget: parsed.hintTarget || null,
          hintMessage: parsed.hintMessage || "",
        };
      }
    }
  } catch {
    // Start fresh if saved browser data is unavailable or malformed.
  }

  return {
    ...puzzle,
    board: puzzle.puzzle.map((row) => [...row]),
    completed: false,
    notes: emptyNotes(),
    hintsUsed: 0,
    hintTarget: null,
    hintMessage: "",
  };
}

const todayLabel = new Intl.DateTimeFormat("de-DE", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

function App() {
  const [daily, setDaily] = useState(loadDailyState);
  const [selected, setSelected] = useState([0, 0]);
  const [activeTab, setActiveTab] = useState("sudoku");
  const [fontScale, setFontScale] = useState("normal");
  const [showSolution, setShowSolution] = useState(false);
  const [hintMessage, setHintMessage] = useState("");

  const board = daily.board;
  const selectedValue = board[selected[0]][selected[1]];
  const greeting = GREETINGS[new Date().getDate() % GREETINGS.length];

  const fixedCells = useMemo(
    () => new Set(daily.puzzle.flatMap((row, r) =>
      row.map((value, c) => value ? `${r}-${c}` : null).filter(Boolean)
    )),
    [daily.puzzle]
  );

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${todayKey}`, JSON.stringify({
        board: daily.board,
        completed: daily.completed,
        notes: daily.notes,
        hintsUsed: daily.hintsUsed,
        hintTarget: daily.hintTarget,
        hintMessage: daily.hintMessage,
      }));
    } catch {
      // The game remains playable if browser storage is disabled.
    }
  }, [daily]);

  function updateBoard(nextBoard) {
    const completed = isBoardComplete(nextBoard) &&
      isBoardCorrect(nextBoard, daily.solution);
    setDaily((current) => ({ ...current, board: nextBoard, completed }));
  }

  function enterNumber(number) {
    const [row, col] = selected;
    if (fixedCells.has(`${row}-${col}`) || daily.completed || showSolution) return;
    const next = board.map((line) => [...line]);
    next[row][col] = number;
    updateBoard(next);
  }

  function clearCell() {
    const [row, col] = selected;
    if (fixedCells.has(`${row}-${col}`) || daily.completed || showSolution) return;
    const next = board.map((line) => [...line]);
    next[row][col] = 0;
    updateBoard(next);
  }

  function updateNote(type, index, value) {
    setDaily((current) => ({
      ...current,
      notes: {
        ...current.notes,
        [type]: current.notes[type].map((note, noteIndex) =>
          noteIndex === index ? value.slice(0, 24) : note
        ),
      },
    }));
  }

  function useHint() {
    if (daily.hintsUsed >= 3 || daily.completed) return;

    let target = daily.hintTarget;
    if (!target || board[target.row]?.[target.col] !== 0) {
      target = findHintCell(board, daily.solution);
    }

    if (!target) {
      setHintMessage("Es sind keine leeren Felder mehr übrig.");
      return;
    }

    const nextHint = daily.hintsUsed + 1;
    let message = "";

    if (nextHint === 1) {
      message = `Schau dir Zeile ${target.row + 1}, Spalte ${target.col + 1} einmal genauer an.`;
    } else if (nextHint === 2) {
      message = `Für Zeile ${target.row + 1}, Spalte ${target.col + 1} ist die richtige Zahl ${target.value}.`;
    } else {
      const nextBoard = board.map((line) => [...line]);
      nextBoard[target.row][target.col] = target.value;
      updateBoard(nextBoard);
      message = `Die ${target.value} wurde in Zeile ${target.row + 1}, Spalte ${target.col + 1} eingetragen.`;
    }

    setDaily((current) => ({
      ...current,
      hintsUsed: nextHint,
      hintTarget: target,
      hintMessage: message,
    }));
    setHintMessage(message);
  }

  function isRelated(row, col) {
    return row === selected[0] || col === selected[1] ||
      (Math.floor(row / 3) === Math.floor(selected[0] / 3) &&
       Math.floor(col / 3) === Math.floor(selected[1] / 3));
  }

  const displayedBoard = showSolution ? daily.solution : board;

  return (
    <main className={`app-shell font-${fontScale}`}>
      <div className="app-content">
        <header className="topbar">
          <div className="brand-mark" aria-hidden="true">✿</div>
          <div className="brand-copy">
            <span className="eyebrow">EIN KLEINER MOMENT NUR FÜR DICH</span>
            <h1>Ein Sudoku <em>für Mama</em></h1>
          </div>
          <button className="icon-button" aria-label="Einstellungen" onClick={() => setActiveTab("settings")}>⚙</button>
        </header>

        {activeTab === "sudoku" && (
          <>
            <section className="welcome-card">
              <div>
                <span className="date-label">{todayLabel}</span>
                <h2>{greeting}</h2>
                <p>Ein bisschen Ruhe, eine Tasse Tee und ein Sudoku.</p>
              </div>
              <span className="sun-art" aria-hidden="true">☼</span>
            </section>

            <section className="puzzle-heading">
              <div>
                <span className="eyebrow">DEIN TAGESRÄTSEL</span>
                <h2>Sudoku des Tages</h2>
              </div>
              <span className="difficulty-pill"><span /> {daily.difficulty}</span>
            </section>

            <section className="game-card" aria-label="Sudoku-Spiel">
              <div className="grid-wrap">
                <div className="grid-with-row-notes">
                  <div className="row-notes" aria-label="Notizen zu den Zeilen">
                    {daily.notes.rows.map((note, index) => (
                      <input
                        key={`row-note-${index}`}
                        value={note}
                        onChange={(event) => updateNote("rows", index, event.target.value)}
                        aria-label={`Notiz zu Zeile ${index + 1}`}
                        placeholder="·"
                        maxLength={24}
                      />
                    ))}
                  </div>
                  <div className="sudoku-grid" role="grid" aria-label="Sudoku 9 mal 9">
                    {displayedBoard.map((row, r) => row.map((value, c) => {
                      const chosen = selected[0] === r && selected[1] === c;
                      const sameValue = selectedValue !== 0 && value === selectedValue;
                      const fixed = fixedCells.has(`${r}-${c}`);
                      const related = isRelated(r, c);
                      const conflict = !showSolution && hasConflict(board, r, c);
                      const hinted = daily.hintTarget?.row === r && daily.hintTarget?.col === c;
                      return (
                        <button
                          key={`${r}-${c}`}
                          className={[
                            "sudoku-cell",
                            chosen ? "selected" : "",
                            related && !chosen ? "related" : "",
                            sameValue && !chosen ? "same-value" : "",
                            fixed || showSolution ? "fixed" : "editable",
                            conflict ? "conflict" : "",
                            hinted ? "hinted" : "",
                            c === 2 || c === 5 ? "box-right" : "",
                            r === 2 || r === 5 ? "box-bottom" : "",
                          ].filter(Boolean).join(" ")}
                          onClick={() => { setSelected([r, c]); setShowSolution(false); }}
                          role="gridcell"
                          aria-label={`Zeile ${r + 1}, Spalte ${c + 1}, ${value || "leer"}`}
                        >
                          {value || ""}
                        </button>
                      );
                    }))}
                  </div>
                </div>
                <div className="column-notes" aria-label="Notizen zu den Spalten">
                  {daily.notes.columns.map((note, index) => (
                    <input
                      key={`column-note-${index}`}
                      value={note}
                      onChange={(event) => updateNote("columns", index, event.target.value)}
                      aria-label={`Notiz zu Spalte ${index + 1}`}
                      placeholder="·"
                      maxLength={24}
                    />
                  ))}
                </div>
              </div>

              <div className="board-tools">
                <span>{daily.completed ? "Wunderbar! Das Sudoku ist gelöst." : "Tippe ein Feld an und wähle eine Zahl."}</span>
                <span className="notes-caption">Randnotizen</span>
              </div>

              {hintMessage && <p className="hint-message" role="status">{hintMessage}</p>}
              {showSolution && <p className="note-hint">Hier siehst du die vollständige Lösung. Tippe auf ein Feld, um zurückzukehren.</p>}

              <div className="number-keyboard" aria-label="Zahleneingabe">
                {Array.from({ length: 9 }, (_, i) => i + 1).map((number) => (
                  <button key={number} className="number-key" onClick={() => enterNumber(number)} disabled={showSolution || daily.completed}>{number}</button>
                ))}
                <button className="erase-key" onClick={clearCell} aria-label="Feld löschen" disabled={showSolution || daily.completed}>⌫</button>
              </div>
              <div className="helper-actions">
                <button onClick={() => document.querySelector(".row-notes input")?.focus()}>✎ <span>Randnotizen</span></button>
                <button onClick={useHint} disabled={daily.hintsUsed >= 3 || daily.completed}>✧ <span>Tipp ({daily.hintsUsed}/3)</span></button>
                <button onClick={() => setShowSolution((current) => !current)}>▦ <span>{showSolution ? "Zurück" : "Lösung"}</span></button>
              </div>
            </section>
            <p className="gentle-footnote">Ganz ohne Eile. Du bestimmst das Tempo. ♡</p>
          </>
        )}

        {activeTab === "calendar" && (
          <section className="placeholder-page">
            <span className="eyebrow">DEINE KLEINEN ERFOLGE</span>
            <h2>Ein Kalender voller schöner Momente</h2>
            <p>Hier entsteht deine persönliche Sudoku-Übersicht. Gelöste Tage werden später mit einem kleinen Häkchen markiert.</p>
            <div className="calendar-preview">
              <div className="calendar-title">{new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date())}</div>
              <div className="calendar-days">{["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(day => <span key={day}>{day}</span>)}</div>
              <div className="calendar-numbers">{Array.from({length: 31}, (_, i) => <span className={i + 1 === new Date().getDate() ? "today" : ""} key={i}>{i + 1}</span>)}</div>
            </div>
          </section>
        )}

        {activeTab === "settings" && (
          <section className="placeholder-page">
            <span className="eyebrow">GANZ NACH DEINEM GESCHMACK</span>
            <h2>Einstellungen</h2>
            <div className="setting-row">
              <div><strong>Schriftgröße</strong><small>Für entspanntes Lesen</small></div>
              <select value={fontScale} onChange={(event) => setFontScale(event.target.value)} aria-label="Schriftgröße">
                <option value="small">Klein</option>
                <option value="normal">Normal</option>
                <option value="large">Groß</option>
                <option value="larger">Sehr groß</option>
              </select>
            </div>
            <p className="settings-note">Weitere Einstellungen und die Vergrößerung des Spielfelds ergänzen wir später.</p>
          </section>
        )}

        <nav className="bottom-nav" aria-label="Hauptnavigation">
          <button className={activeTab === "sudoku" ? "active" : ""} onClick={() => setActiveTab("sudoku")}><span>▦</span>Sudoku</button>
          <button className={activeTab === "calendar" ? "active" : ""} onClick={() => setActiveTab("calendar")}><span>▣</span>Kalender</button>
          <button className={activeTab === "settings" ? "active" : ""} onClick={() => setActiveTab("settings")}><span>⚙</span>Einstellungen</button>
        </nav>
      </div>
    </main>
  );
}

export default App;
