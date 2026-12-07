import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import "./Phase3.css";
import "./Phase4.css";
import {
  generateDailyPuzzle,
  getLocalDateKey,
  hasConflict,
  isBoardComplete,
  isBoardCorrect,
  findHintCell,
} from "./engine/sudoku.js";
import {
  readDailyState,
  writeDailyState,
  readSettings,
  writeSettings,
  getMonthHistory,
} from "./storage/history.js";

const GREETINGS = [
  "Heute ist ein guter Tag.",
  "Nimm dir Zeit für die schönen Dinge.",
  "Ein kleiner Schritt ist auch ein Anfang.",
  "Atme tief durch und genieße den Moment.",
  "Heute darf es ganz gemütlich sein.",
];
const todayKey = getLocalDateKey();
const today = new Date();
const todayLabel = new Intl.DateTimeFormat("de-DE", {
  weekday: "long", day: "numeric", month: "long",
}).format(today);

function emptyNotes() {
  return { rows: Array(9).fill(""), columns: Array(9).fill("") };
}

function loadDailyState() {
  const puzzle = generateDailyPuzzle(todayKey);
  const saved = readDailyState(todayKey);
  if (saved && Array.isArray(saved.board) && saved.board.length === 9) {
    return {
      ...puzzle,
      board: saved.board,
      completed: Boolean(saved.completed),
      started: Boolean(saved.started || saved.completed),
      notes: {
        rows: Array.isArray(saved.notes?.rows) ? saved.notes.rows : emptyNotes().rows,
        columns: Array.isArray(saved.notes?.columns) ? saved.notes.columns : emptyNotes().columns,
      },
      hintCycles: Number(saved.hintCycles || saved.hintsUsed || 0),
      hintStep: Number(saved.hintStep || 0),
      hintTarget: saved.hintTarget || null,
      hintMessage: saved.hintMessage || "",
    };
  }
  return {
    ...puzzle,
    board: puzzle.puzzle.map((row) => [...row]),
    completed: false,
    started: false,
    notes: emptyNotes(),
    hintCycles: 0,
    hintStep: 0,
    hintTarget: null,
    hintMessage: "",
  };
}

function dateKeyFor(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function App() {
  const [daily, setDaily] = useState(loadDailyState);
  const [selected, setSelected] = useState([0, 0]);
  const [activeTab, setActiveTab] = useState("sudoku");
  const [fontScale, setFontScale] = useState(() => readSettings().fontScale);
  const [showWrongEntries, setShowWrongEntries] = useState(() => readSettings().showWrongEntries);
  const [showSolution, setShowSolution] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedHistoryDay, setSelectedHistoryDay] = useState(null);
  const gesture = useRef(null);
  const activeTouches = useRef(new Map());
  const viewportRef = useRef(null);

  const board = daily.board;
  const selectedValue = board[selected[0]][selected[1]];
  const greeting = GREETINGS[today.getDate() % GREETINGS.length];
  const fixedCells = useMemo(
    () => new Set(daily.puzzle.flatMap((row, r) =>
      row.map((value, c) => value ? `${r}-${c}` : null).filter(Boolean)
    )),
    [daily.puzzle],
  );

  useEffect(() => {
    writeDailyState(todayKey, {
      board: daily.board,
      completed: daily.completed,
      started: daily.started,
      notes: daily.notes,
      hintCycles: daily.hintCycles,
      hintStep: daily.hintStep,
      hintTarget: daily.hintTarget,
      hintMessage: daily.hintMessage,
    });
  }, [daily]);

  useEffect(() => {
    writeSettings({ fontScale, showWrongEntries });
  }, [fontScale, showWrongEntries]);

  function updateBoard(nextBoard) {
    const completed = isBoardComplete(nextBoard) && isBoardCorrect(nextBoard, daily.solution);
    setDaily((current) => ({
      ...current, board: nextBoard, completed,
      started: true,
      ...(completed ? { hintMessage: "Wunderbar! Du hast das Sudoku gelöst." } : {}),
    }));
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
      started: true,
      notes: {
        ...current.notes,
        [type]: current.notes[type].map((note, noteIndex) =>
          noteIndex === index ? value.slice(0, 32) : note
        ),
      },
    }));
  }

  // A hint cycle has three stages. After stage 3 the cycle resets, so Mama
  // can request another complete three-step sequence for another empty cell.
  function useHint() {
    if (daily.completed) return;

    let target = daily.hintTarget;
    let step = daily.hintStep;

    if (!target || board[target.row]?.[target.col] !== 0 || step === 0) {
      target = findHintCell(board, daily.solution);
      step = 0;
    }

    if (!target) {
      setDaily((current) => ({ ...current, hintMessage: "Alle Felder sind bereits ausgefüllt." }));
      return;
    }

    const nextStep = step + 1;
    let message = "";
    let nextBoard = null;
    let nextTarget = target;

    if (nextStep === 1) {
      message = `Ein guter Ansatz: Schau dir Zeile ${target.row + 1}, Spalte ${target.col + 1} genauer an.`;
    } else if (nextStep === 2) {
      message = `In Zeile ${target.row + 1}, Spalte ${target.col + 1} gehört die ${target.value}.`;
    } else {
      nextBoard = board.map((line) => [...line]);
      nextBoard[target.row][target.col] = target.value;
      message = `Die ${target.value} wurde eingetragen. Wenn du möchtest, kannst du direkt den nächsten Tipp-Zyklus starten.`;
      nextTarget = null;
    }

    setDaily((current) => {
      const updatedBoard = nextBoard || current.board;
      const completed = nextBoard
        ? isBoardComplete(updatedBoard) && isBoardCorrect(updatedBoard, current.solution)
        : current.completed;
      return {
        ...current,
        board: updatedBoard,
        completed,
        started: true,
        hintCycles: nextStep === 1 ? current.hintCycles + 1 : current.hintCycles,
        hintStep: nextStep === 3 ? 0 : nextStep,
        hintTarget: nextTarget,
        hintMessage: message,
      };
    });
  }

  function touchPoint(touch) { return { x: touch.clientX, y: touch.clientY }; }

  function handleGestureStart(event) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    for (const touch of event.changedTouches) activeTouches.current.set(touch.identifier, touchPoint(touch));
    const points = [...activeTouches.current.values()];
    if (points.length >= 2) {
      const [a, b] = points;
      const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      gesture.current = {
        mode: "pinch", distance: Math.hypot(a.x - b.x, a.y - b.y), zoom,
        pan: { ...pan }, midpoint,
        focal: { x: (midpoint.x - viewport.getBoundingClientRect().left - pan.x) / zoom,
          y: (midpoint.y - viewport.getBoundingClientRect().top - pan.y) / zoom },
      };
    } else if (points.length === 1 && zoom > 1) {
      gesture.current = { mode: "pan", point: points[0], pan: { ...pan } };
    }
  }

  function clampPan(nextPan, nextZoom) {
    const viewport = viewportRef.current;
    if (!viewport) return nextPan;
    const rect = viewport.getBoundingClientRect();
    const content = viewport.querySelector(".grid-zoom-content");
    const width = content?.offsetWidth || rect.width;
    const height = content?.offsetHeight || rect.height;
    return {
      x: Math.min(0, Math.max(rect.width - width * nextZoom, nextPan.x)),
      y: Math.min(0, Math.max(rect.height - height * nextZoom, nextPan.y)),
    };
  }

  function handleGestureMove(event) {
    for (const touch of event.changedTouches) activeTouches.current.set(touch.identifier, touchPoint(touch));
    const points = [...activeTouches.current.values()];
    if (!gesture.current) return;
    event.preventDefault();
    if (gesture.current.mode === "pinch" && points.length >= 2) {
      const [a, b] = points;
      const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const nextZoom = Math.min(2.5, Math.max(1, gesture.current.zoom * distance / Math.max(1, gesture.current.distance)));
      const rect = viewportRef.current.getBoundingClientRect();
      const nextPan = {
        x: midpoint.x - rect.left - gesture.current.focal.x * nextZoom,
        y: midpoint.y - rect.top - gesture.current.focal.y * nextZoom,
      };
      setZoom(nextZoom);
      setPan(nextZoom === 1 ? { x: 0, y: 0 } : clampPan(nextPan, nextZoom));
    } else if (gesture.current.mode === "pan" && points.length === 1) {
      const point = points[0];
      const nextPan = { x: gesture.current.pan.x + point.x - gesture.current.point.x,
        y: gesture.current.pan.y + point.y - gesture.current.point.y };
      setPan(clampPan(nextPan, zoom));
    }
  }

  function handleGestureEnd(event) {
    for (const touch of event.changedTouches) activeTouches.current.delete(touch.identifier);
    if (activeTouches.current.size === 0) gesture.current = null;
    else if (activeTouches.current.size === 1 && zoom > 1) {
      const point = [...activeTouches.current.values()][0];
      gesture.current = { mode: "pan", point, pan: { ...pan } };
    }
  }

  function resetZoom() { setZoom(1); setPan({ x: 0, y: 0 }); }

  function changeMonth(offset) {
    const next = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + offset, 1);
    if (next <= new Date(today.getFullYear(), today.getMonth(), 1)) {
      setCalendarMonth(next);
      setSelectedHistoryDay(null);
    }
  }

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const history = getMonthHistory(year, month);
  const displayedBoard = showSolution ? daily.solution : board;
  const hintButtonLabel = daily.hintStep === 0
    ? "Neuer Tipp-Zyklus"
    : `Tipp ${daily.hintStep + 1}/3`;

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
              <div><span className="eyebrow">DEIN TAGESRÄTSEL</span><h2>Sudoku des Tages</h2></div>
              <span className="difficulty-pill"><span /> {daily.difficulty}</span>
            </section>

            <section className="game-card" aria-label="Sudoku-Spiel">
              <div className="grid-zoom-viewport" ref={viewportRef}
                onTouchStart={handleGestureStart}
                onTouchMove={handleGestureMove}
                onTouchEnd={handleGestureEnd}
                onTouchCancel={handleGestureEnd}
              >
                <div className="grid-zoom-content" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
                  <div className="grid-with-row-notes">
                    <div className="row-notes" aria-label="Notizen zu den Zeilen">
                      {daily.notes.rows.map((note, index) => (
                        <input key={`row-${index}`} value={note}
                          onChange={(event) => updateNote("rows", index, event.target.value)}
                          aria-label={`Notiz zu Zeile ${index + 1}`} placeholder="·" maxLength={32}/>
                      ))}
                    </div>
                    <div className="sudoku-grid" role="grid" aria-label="Sudoku 9 mal 9">
                      {displayedBoard.map((row, r) => row.map((value, c) => {
                        const chosen = selected[0] === r && selected[1] === c;
                        const sameValue = selectedValue !== 0 && value === selectedValue;
                        const fixed = fixedCells.has(`${r}-${c}`);
                        const related = r === selected[0] || c === selected[1] ||
                          (Math.floor(r / 3) === Math.floor(selected[0] / 3) &&
                           Math.floor(c / 3) === Math.floor(selected[1] / 3));
                        const conflict = !showSolution && hasConflict(board, r, c);
                        const wrong = !showSolution && showWrongEntries && !fixed && value !== 0 && value !== daily.solution[r][c];
                        const hinted = daily.hintTarget?.row === r && daily.hintTarget?.col === c;
                        return (
                          <button key={`${r}-${c}`} className={[
                            "sudoku-cell", chosen ? "selected" : "",
                            related && !chosen ? "related" : "",
                            sameValue && !chosen ? "same-value" : "",
                            fixed || showSolution ? "fixed" : "editable",
                            conflict || wrong ? "conflict" : "", wrong ? "wrong-entry" : "", hinted ? "hinted" : "",
                            c === 2 || c === 5 ? "box-right" : "",
                            r === 2 || r === 5 ? "box-bottom" : "",
                          ].filter(Boolean).join(" ")}
                            onClick={() => { setSelected([r, c]); setShowSolution(false); }}
                            role="gridcell"
                            aria-label={`Zeile ${r + 1}, Spalte ${c + 1}, ${value || "leer"}`}
                          >{value || ""}</button>
                        );
                      }))}
                    </div>
                  </div>
                  <div className="column-notes" aria-label="Notizen zu den Spalten">
                    {daily.notes.columns.map((note, index) => (
                      <input key={`col-${index}`} value={note}
                        onChange={(event) => updateNote("columns", index, event.target.value)}
                        aria-label={`Notiz zu Spalte ${index + 1}`} placeholder="·" maxLength={32}/>
                    ))}
                  </div>
                </div>
              </div>

              <div className="board-tools">
                <span>{daily.completed ? "Wunderbar! Das Sudoku ist gelöst." : "Tippe ein Feld an und wähle eine Zahl."}</span>
                <span className="notes-caption">Randnotizen</span>
              </div>

              {daily.hintMessage && <p className="hint-message" role="status">{daily.hintMessage}</p>}
              {showSolution && <p className="note-hint">Hier siehst du die vollständige Lösung. Tippe auf ein Feld, um zurückzukehren.</p>}
              <div className="number-keyboard" aria-label="Zahleneingabe">
                {Array.from({ length: 9 }, (_, i) => i + 1).map((number) =>
                  <button key={number} className="number-key" onClick={() => enterNumber(number)}
                    disabled={showSolution || daily.completed}>{number}</button>
                )}
                <button className="erase-key" onClick={clearCell}
                  aria-label="Feld löschen" disabled={showSolution || daily.completed}>⌫</button>
              </div>
              <div className="helper-actions">
                <button onClick={() => document.querySelector(".row-notes input")?.focus()}>✎ <span>Randnotizen</span></button>
                <button onClick={useHint} disabled={daily.completed || isBoardComplete(board)}>
                  ✧ <span>{hintButtonLabel}</span>
                </button>
                <button onClick={() => setShowSolution((current) => !current)}>▦ <span>{showSolution ? "Zurück" : "Lösung"}</span></button>
              </div>
              <div className="hint-cycle-caption">
                Bereits gestartete Tipp-Zyklen: {daily.hintCycles}
              </div>
              <div className="zoom-caption">Mit zwei Fingern zoomen, bei Vergrößerung mit einem Finger verschieben.
                {zoom > 1 && <button className="zoom-reset" onClick={resetZoom}>Ansicht zurücksetzen</button>}
              </div>
            </section>
            <p className="gentle-footnote">Ganz ohne Eile. Du bestimmst das Tempo. ♡</p>
          </>
        )}

        {activeTab === "calendar" && (
          <section className="placeholder-page calendar-page">
            <span className="eyebrow">DEINE KLEINEN ERFOLGE</span>
            <h2>Ein Kalender voller schöner Momente</h2>
            <p>Jeder Tag ist eine neue kleine Gelegenheit. Vergangene Rätsel bleiben zur Erinnerung sichtbar, können aber nicht erneut gespielt werden.</p>
            <div className="calendar-preview">
              <div className="calendar-month-heading">
                <button onClick={() => changeMonth(-1)} aria-label="Vorheriger Monat">‹</button>
                <strong>{new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(calendarMonth)}</strong>
                <button onClick={() => changeMonth(1)}
                  disabled={year === today.getFullYear() && month === today.getMonth()}
                  aria-label="Nächster Monat">›</button>
              </div>
              <div className="calendar-days">{["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(day => <span key={day}>{day}</span>)}</div>
              <div className="calendar-numbers">
                {Array.from({ length: firstWeekday }, (_, index) => <span className="calendar-empty" key={`empty-${index}`} />)}
                {Array.from({ length: daysInMonth }, (_, index) => {
                  const day = index + 1;
                  const date = new Date(year, month, day);
                  const future = date > new Date(today.getFullYear(), today.getMonth(), today.getDate());
                  const record = history[day];
                  const isToday = dateKeyFor(year, month, day) === todayKey;
                  return (
                    <button key={day}
                      className={[
                        "calendar-day",
                        record?.completed ? "solved" : "",
                        record?.started && !record.completed ? "started" : "",
                        isToday ? "today" : "",
                        future ? "future" : "",
                        selectedHistoryDay === day ? "chosen-day" : "",
                      ].filter(Boolean).join(" ")}
                      disabled={future}
                      onClick={() => setSelectedHistoryDay(day)}
                      aria-label={`${day}. ${record?.completed ? "Gelöst" : record?.started ? "Begonnen" : "Nicht gespielt"}`}
                    >
                      {day}
                      {record?.completed && <i>✓</i>}
                      {record?.started && !record.completed && <i>·</i>}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="calendar-legend">
              <span><i className="legend-solved">✓</i> Gelöst</span>
              <span><i className="legend-started">·</i> Begonnen</span>
              <span><i className="legend-empty">○</i> Nicht gespielt</span>
            </div>
            {selectedHistoryDay && (
              <div className="selected-day-info">
                <strong>{selectedHistoryDay}. {new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(calendarMonth)}</strong>
                <p>{history[selectedHistoryDay]?.completed
                  ? "Dieses Sudoku wurde gelöst. Herzlichen Glückwunsch!"
                  : history[selectedHistoryDay]?.started
                    ? "Dieses Sudoku wurde begonnen, aber nicht abgeschlossen."
                    : "An diesem Tag wurde kein Sudoku-Spielstand gespeichert."}</p>
                <small>Vergangene Tagesrätsel können nicht erneut geöffnet werden.</small>
              </div>
            )}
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
            <div className="setting-row">
              <div><strong>Fehler direkt anzeigen</strong><small>Falsche Zahlen werden dezent markiert</small></div>
              <input type="checkbox" checked={showWrongEntries}
                onChange={(event) => setShowWrongEntries(event.target.checked)} aria-label="Fehler direkt anzeigen" />
            </div>
            <div className="setting-row">
              <div><strong>Sudoku-Vergrößerung</strong><small>Mit zwei Fingern zoomen, anschließend verschieben</small></div>
              <span className="setting-value">Bis 250 %</span>
            </div>
            <p className="settings-note">Deine Einstellungen werden automatisch auf diesem Gerät gespeichert.</p>
          </section>
        )}

        <nav className="bottom-nav" aria-label="Hauptnavigation">
          <button className={activeTab === "sudoku" ? "active" : ""} onClick={() => setActiveTab("sudoku")}><span>▦</span>Sudoku</button>
          <button className={activeTab === "calendar" ? "active" : ""} onClick={() => { setActiveTab("calendar"); setSelectedHistoryDay(null); }}><span>▣</span>Kalender</button>
          <button className={activeTab === "settings" ? "active" : ""} onClick={() => setActiveTab("settings")}><span>⚙</span>Einstellungen</button>
        </nav>
      </div>
    </main>
  );
}

export default App;
