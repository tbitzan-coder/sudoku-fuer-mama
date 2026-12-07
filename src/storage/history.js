const STORAGE_PREFIX = "sudoku-fuer-mama:";
const SETTINGS_KEY = `${STORAGE_PREFIX}settings`;

export function dailyStorageKey(dateKey) {
  return `${STORAGE_PREFIX}${dateKey}`;
}

export function readDailyState(dateKey) {
  try {
    const raw = localStorage.getItem(dailyStorageKey(dateKey));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeDailyState(dateKey, state) {
  try {
    localStorage.setItem(dailyStorageKey(dateKey), JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function readSettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return {
      fontScale: ["small", "normal", "large", "larger"].includes(parsed.fontScale)
        ? parsed.fontScale : "normal",
      showWrongEntries: Boolean(parsed.showWrongEntries),
    };
  } catch {
    return { fontScale: "normal", showWrongEntries: false };
  }
}

export function writeSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Settings remain usable for the current session if storage is unavailable.
  }
}

export function getMonthHistory(year, monthIndex) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const result = {};

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, monthIndex, day);
    const key = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    const saved = readDailyState(key);
    if (!saved) continue;

    const hasNotes = [...(saved.notes?.rows || []), ...(saved.notes?.columns || [])]
      .some((note) => typeof note === "string" && note.trim().length > 0);
    const started = Boolean(
      saved.started || saved.completed || saved.hintCycles > 0 ||
      saved.hintsUsed > 0 || hasNotes
    );

    result[day] = {
      completed: Boolean(saved.completed),
      started,
      hints: Number(saved.hintCycles || saved.hintsUsed || 0),
    };
  }

  return result;
}
