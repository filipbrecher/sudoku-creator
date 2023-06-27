
// Sudoku.updateBoardPreset
type SudokuBoardPreset = "fullBinary" | "solution" | "task";

// Sudoku.updateGivens
type SudokuGivensType = "binaries" | "cluesWithHints" | "cluesWithoutHints";

// Clue.rule.solve
type ClueRuleSolve =
    // => number[] are values of possible hints. If it returns null, then nothing changed
    ((flags: number, binaries: number[], maxBinary: number, hint: number[] | null, solveType: number) => number[] | null) |
    ((flags: number, binaries: number[], maxBinary: number) => void);

// Clue.rule.render and custom sudoku renders
type RegionHintDisplay = (frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null) => void;

// Rule
type GetHintFunction = (binaries: number[]) => number;
type AssessHintLimitFunction = (binaries: number[], hintValue: number) => boolean;
type OrthogonalSolveBinaries = (binaries: number[], hintValue: number, digitsRepeat: boolean) => void;
// type OrthogonalRule = {
//     getHint(binaries: number[], determinate: boolean): number,
//     solveHint(binaries: number[], hintValues: number[]): number[],
//     solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void,
// };
