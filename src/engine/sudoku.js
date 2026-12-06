const SIZE = 9;
const BOX = 3;
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const DIFFICULTIES = ["Leicht", "Mittel", "Schwer"];

function hashSeed(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCandidates(grid, row, col) {
  const used = new Set();
  for (let i = 0; i < SIZE; i += 1) {
    used.add(grid[row][i]);
    used.add(grid[i][col]);
  }
  const boxRow = Math.floor(row / BOX) * BOX;
  const boxCol = Math.floor(col / BOX) * BOX;
  for (let r = boxRow; r < boxRow + BOX; r += 1) {
    for (let c = boxCol; c < boxCol + BOX; c += 1) used.add(grid[r][c]);
  }
  return DIGITS.filter((digit) => !used.has(digit));
}

function findBestEmptyCell(grid) {
  let best = null;
  let bestCandidates = null;
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (grid[row][col] !== 0) continue;
      const candidates = getCandidates(grid, row, col);
      if (candidates.length === 0) return { row, col, candidates };
      if (bestCandidates === null || candidates.length < bestCandidates.length) {
        best = { row, col };
        bestCandidates = candidates;
        if (candidates.length === 1) return { ...best, candidates };
      }
    }
  }
  return best ? { ...best, candidates: bestCandidates } : null;
}

function fillGrid(grid, random) {
  const cell = findBestEmptyCell(grid);
  if (!cell) return true;
  if (cell.candidates.length === 0) return false;
  for (const digit of shuffled(cell.candidates, random)) {
    grid[cell.row][cell.col] = digit;
    if (fillGrid(grid, random)) return true;
    grid[cell.row][cell.col] = 0;
  }
  return false;
}

export function createSolvedGrid(seed = "sudoku") {
  const random = createRandom(hashSeed(String(seed)));
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  fillGrid(grid, random);
  return grid;
}

export function countSolutions(inputGrid, limit = 2) {
  const grid = inputGrid.map((row) => [...row]);
  let count = 0;
  function search() {
    if (count >= limit) return;
    const cell = findBestEmptyCell(grid);
    if (!cell) { count += 1; return; }
    if (cell.candidates.length === 0) return;
    for (const digit of cell.candidates) {
      grid[cell.row][cell.col] = digit;
      search();
      grid[cell.row][cell.col] = 0;
      if (count >= limit) return;
    }
  }
  search();
  return count;
}

export function solveSudoku(inputGrid) {
  const grid = inputGrid.map((row) => [...row]);
  function search() {
    const cell = findBestEmptyCell(grid);
    if (!cell) return true;
    if (cell.candidates.length === 0) return false;
    for (const digit of cell.candidates) {
      grid[cell.row][cell.col] = digit;
      if (search()) return true;
      grid[cell.row][cell.col] = 0;
    }
    return false;
  }
  return search() ? grid : null;
}

const CLUE_TARGETS = { Leicht: 40, Mittel: 35, Schwer: 30 };

function createUniquePuzzle(solution, targetClues, random) {
  const puzzle = solution.map((row) => [...row]);
  const positions = shuffled(Array.from({ length: 81 }, (_, index) => index), random);
  let clues = 81;
  for (const position of positions) {
    if (clues <= targetClues) break;
    const row = Math.floor(position / 9);
    const col = position % 9;
    const previous = puzzle[row][col];
    puzzle[row][col] = 0;
    if (countSolutions(puzzle, 2) === 1) clues -= 1;
    else puzzle[row][col] = previous;
  }
  return { puzzle, clueCount: clues };
}

export function generateDailyPuzzle(dateKey = getLocalDateKey()) {
  const random = createRandom(hashSeed(`ein-sudoku-fuer-mama:${dateKey}`));
  const difficulty = DIFFICULTIES[Math.floor(random() * DIFFICULTIES.length)];
  const solution = createSolvedGrid(`${dateKey}:solution`);
  const { puzzle, clueCount } = createUniquePuzzle(solution, CLUE_TARGETS[difficulty], random);
  return { date: dateKey, difficulty, puzzle, solution, clueCount };
}

export function hasConflict(grid, row, col) {
  const value = grid[row][col];
  if (!value) return false;
  for (let index = 0; index < SIZE; index += 1) {
    if (index !== col && grid[row][index] === value) return true;
    if (index !== row && grid[index][col] === value) return true;
  }
  const startRow = Math.floor(row / BOX) * BOX;
  const startCol = Math.floor(col / BOX) * BOX;
  for (let r = startRow; r < startRow + BOX; r += 1) {
    for (let c = startCol; c < startCol + BOX; c += 1) {
      if ((r !== row || c !== col) && grid[r][c] === value) return true;
    }
  }
  return false;
}

export function isBoardComplete(board) {
  return board.every((row) => row.every((value) => value !== 0));
}

export function isBoardCorrect(board, solution) {
  return board.every((row, r) => row.every((value, c) => value === solution[r][c]));
}

export function findHintCell(board, solution) {
  let best = null;
  let bestCount = Infinity;
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (board[row][col] !== 0) continue;
      const used = new Set();
      for (let i = 0; i < SIZE; i += 1) {
        used.add(board[row][i]);
        used.add(board[i][col]);
      }
      const boxRow = Math.floor(row / BOX) * BOX;
      const boxCol = Math.floor(col / BOX) * BOX;
      for (let r = boxRow; r < boxRow + BOX; r += 1) {
        for (let c = boxCol; c < boxCol + BOX; c += 1) used.add(board[r][c]);
      }
      const candidateCount = DIGITS.filter((number) => !used.has(number)).length;
      if (candidateCount < bestCount) {
        best = { row, col, value: solution[row][col] };
        bestCount = candidateCount;
      }
    }
  }
  return best;
}
