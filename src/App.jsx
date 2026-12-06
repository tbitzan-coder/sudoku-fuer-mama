import { useMemo, useState } from "react";
import "./App.css";

const STARTER_PUZZLE = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

const GREETINGS = [
  "Heute ist ein guter Tag.",
  "Nimm dir Zeit für die schönen Dinge.",
  "Ein kleiner Schritt ist auch ein Anfang.",
  "Atme tief durch und genieße den Moment.",
  "Heute darf es ganz gemütlich sein.",
];

const todayLabel = new Intl.DateTimeFormat("de-DE", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

function makeBoard() {
  return STARTER_PUZZLE.map((row) => [...row]);
}

function App() {
  const [board, setBoard] = useState(makeBoard);
  const [selected, setSelected] = useState([0, 2]);
  const [activeTab, setActiveTab] = useState("sudoku");
  const [fontScale, setFontScale] = useState("normal");
  const [showNotes, setShowNotes] = useState(false);

  const selectedValue = board[selected[0]][selected[1]];
  const greeting = GREETINGS[new Date().getDate() % GREETINGS.length];

  const fixedCells = useMemo(
    () => new Set(STARTER_PUZZLE.flatMap((row, r) =>
      row.map((value, c) => value ? `${r}-${c}` : null).filter(Boolean)
    )),
    []
  );

  function enterNumber(number) {
    const [row, col] = selected;
    if (fixedCells.has(`${row}-${col}`)) return;
    setBoard((current) => current.map((line, r) =>
      line.map((value, c) => r === row && c === col ? number : value)
    ));
  }

  function clearCell() {
    const [row, col] = selected;
    if (fixedCells.has(`${row}-${col}`)) return;
    enterNumber(0);
  }

  function isRelated(row, col) {
    return row === selected[0] || col === selected[1] ||
      (Math.floor(row / 3) === Math.floor(selected[0] / 3) &&
       Math.floor(col / 3) === Math.floor(selected[1] / 3));
  }

  function hasDuplicate(row, col, value) {
    if (!value) return false;
    return board.some((line, index) =>
      (index !== col && line[index] === value && row === selected[0]) ||
      (index !== row && line[col] === value && col === selected[1])
    );
  }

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
              <span className="difficulty-pill"><span /> Leicht</span>
            </section>

            <section className="game-card" aria-label="Sudoku-Spiel">
              <div className="grid-wrap">
                <div className="sudoku-grid" role="grid" aria-label="Sudoku 9 mal 9">
                  {board.map((row, r) => row.map((value, c) => {
                    const chosen = selected[0] === r && selected[1] === c;
                    const sameValue = selectedValue !== 0 && value === selectedValue;
                    const fixed = fixedCells.has(`${r}-${c}`);
                    const related = isRelated(r, c);
                    const conflict = hasDuplicate(r, c, value);
                    return (
                      <button
                        key={`${r}-${c}`}
                        className={[
                          "sudoku-cell",
                          chosen ? "selected" : "",
                          related && !chosen ? "related" : "",
                          sameValue && !chosen ? "same-value" : "",
                          fixed ? "fixed" : "editable",
                          conflict ? "conflict" : "",
                          c === 2 || c === 5 ? "box-right" : "",
                          r === 2 || r === 5 ? "box-bottom" : "",
                        ].filter(Boolean).join(" ")}
                        onClick={() => setSelected([r, c])}
                        role="gridcell"
                        aria-label={`Zeile ${r + 1}, Spalte ${c + 1}, ${value || "leer"}`}
                      >
                        {value || ""}
                      </button>
                    );
                  }))}
                </div>
              </div>

              <div className="board-tools">
                <span>Tippe ein Feld an und wähle eine Zahl.</span>
                <button className={`notes-toggle ${showNotes ? "active" : ""}`} onClick={() => setShowNotes(!showNotes)}>
                  ✎ Notizen {showNotes ? "an" : "aus"}
                </button>
              </div>
              {showNotes && <p className="note-hint">Die Notizfunktion richten wir als Nächstes ein.</p>}

              <div className="number-keyboard" aria-label="Zahleneingabe">
                {Array.from({ length: 9 }, (_, i) => i + 1).map((number) => (
                  <button key={number} className="number-key" onClick={() => enterNumber(number)}>{number}</button>
                ))}
                <button className="erase-key" onClick={clearCell} aria-label="Feld löschen">⌫</button>
              </div>
              <div className="helper-actions">
                <button onClick={() => setShowNotes(!showNotes)}>✎ <span>Notizen</span></button>
                <button onClick={() => window.alert("Das Tippsystem kommt in einer der nächsten Entwicklungsphasen.")}>✧ <span>Tipp (0/3)</span></button>
                <button onClick={() => window.alert("Die Lösungsanzeige ergänzen wir zusammen mit der Sudoku-Engine.")}>▦ <span>Lösung</span></button>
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
              <div className="calendar-title">Dezember {new Date().getFullYear()}</div>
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
