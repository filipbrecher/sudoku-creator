
// Sudoku.updateBoardPreset
type SudokuBoardPreset = "fullBinary" | "solution" | "task";

// Sudoku.updateGivens
type SudokuGivensType = "binaries" | "cluesWithHints" | "cluesWithoutHints";

// Clue.rule.solve
type ClueRuleSolve =
    // => number[] are values of possible hints. If it returns null, then
    ((binaries: number[], maxBinary: number, hint: number[] | null) => number[] | null) |
    ((binaries: number[], maxBinary: number) => void);
