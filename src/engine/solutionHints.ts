import { SudokuError } from "../errors.js";
import { Hint } from "../model/hint.js";
import { HintValues } from "../model/types.js";
import { PuzzleFile, PuzzleFiles } from "../storage/puzzleFile.js";
import { Repeats } from "./repeats.js";
import { Solver } from "./solver.js";

// The hint of every clue for a file's solution, as the builder works them out (see Builder.task.setState): what a
// clue shows when a task over that solution has it. null: the clue has no hint, or its hint is a cell's number (that
// cell's number in the solution); an empty list: the clue has no hint for this solution (it can't be in the task).
export function solutionHints(file: PuzzleFile): HintValues[] {
    const sudoku = PuzzleFiles.load({...file, task: undefined});
    if ( !sudoku.hasSolution) {
        throw new SudokuError("InvalidArgument", "solutionHints", "The puzzle file has no solution.");
    }
    Repeats.resolve(sudoku);
    const state = sudoku.solution.deepcopy();
    sudoku.clues.forEach((clue, i) => {
        state.cluesArePresent[i] = true;
        state.hints[i] = clue.hasHint ? new Hint(clue.hintIsSavedInBoard, null) : null; // (the default hint values only guide the builder)
    });
    Solver.solveOnce(state, {normal: "singles"});
    return sudoku.clues.map((clue, i) => {
        const hint = state.hints[i];
        return hint === null || clue.hintIsSavedInBoard ? null : hint.getHintValues(state.board, null);
    });
}
