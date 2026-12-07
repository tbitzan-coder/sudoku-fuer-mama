import { describe, expect, it } from "vitest";
import {
  countSolutions,
  generateDailyPuzzle,
  getLocalDateKey,
  hasConflict,
  isBoardComplete,
  isBoardCorrect,
  isValidSolvedGrid,
  solveSudoku,
} from "../src/engine/sudoku.js";

describe("Sudoku engine", () => {
  it("generates the same daily puzzle for the same date", () => {
    expect(generateDailyPuzzle("2026-12-06")).toEqual(generateDailyPuzzle("2026-12-06"));
  });

  it("generates a different puzzle for another date", () => {
    expect(generateDailyPuzzle("2026-12-06").puzzle).not.toEqual(generateDailyPuzzle("2026-12-07").puzzle);
  });

  it("generates a valid solution and a puzzle with exactly one matching solution", () => {
    const daily = generateDailyPuzzle("2026-12-06");
    expect(isValidSolvedGrid(daily.solution)).toBe(true);
    expect(countSolutions(daily.puzzle, 2)).toBe(1);
    expect(solveSudoku(daily.puzzle)).toEqual(daily.solution);
    daily.puzzle.forEach((row, r) => row.forEach((value, c) => {
      if (value !== 0) expect(value).toBe(daily.solution[r][c]);
    }));
  });

  it("validates solutions across a range of daily seeds", () => {
    for (let day = 1; day <= 12; day += 1) {
      const date = `2026-11-${String(day).padStart(2, "0")}`;
      const daily = generateDailyPuzzle(date);
      expect(isValidSolvedGrid(daily.solution)).toBe(true);
      expect(countSolutions(daily.puzzle, 2)).toBe(1);
      expect(solveSudoku(daily.puzzle)).toEqual(daily.solution);
    }
  });

  it("rejects malformed or incomplete solution grids", () => {
    expect(isValidSolvedGrid([[1, 2, 3]])).toBe(false);
    const invalid = Array.from({ length: 9 }, () => [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(isValidSolvedGrid(invalid)).toBe(false);
  });

  it("detects duplicates in rows, columns and boxes", () => {
    const grid = Array.from({ length: 9 }, () => Array(9).fill(0));
    grid[0][0] = 4;
    grid[0][1] = 4;
    expect(hasConflict(grid, 0, 0)).toBe(true);
    grid[0][1] = 0;
    grid[1][0] = 4;
    expect(hasConflict(grid, 0, 0)).toBe(true);
    grid[1][0] = 0;
    grid[1][1] = 4;
    expect(hasConflict(grid, 0, 0)).toBe(true);
  });

  it("recognizes a completed and correct board", () => {
    const daily = generateDailyPuzzle("2026-12-06");
    expect(isBoardComplete(daily.solution)).toBe(true);
    expect(isBoardCorrect(daily.solution, daily.solution)).toBe(true);
  });

  it("formats a local date key", () => {
    expect(getLocalDateKey(new Date(2026, 11, 6))).toBe("2026-12-06");
  });
});
