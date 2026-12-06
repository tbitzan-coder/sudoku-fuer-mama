import { describe, expect, it } from "vitest";
import {
  countSolutions,
  generateDailyPuzzle,
  getLocalDateKey,
  hasConflict,
  isBoardComplete,
  isBoardCorrect,
  solveSudoku,
} from "../src/engine/sudoku.js";

describe("Sudoku engine", () => {
  it("generates the same daily puzzle for the same date", () => {
    expect(generateDailyPuzzle("2026-12-06")).toEqual(generateDailyPuzzle("2026-12-06"));
  });

  it("generates a different puzzle for another date", () => {
    expect(generateDailyPuzzle("2026-12-06").puzzle).not.toEqual(generateDailyPuzzle("2026-12-07").puzzle);
  });

  it("generates a puzzle with exactly one solution", () => {
    const daily = generateDailyPuzzle("2026-12-06");
    expect(countSolutions(daily.puzzle, 2)).toBe(1);
    expect(solveSudoku(daily.puzzle)).toEqual(daily.solution);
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
