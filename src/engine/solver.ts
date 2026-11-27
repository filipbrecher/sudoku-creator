import { Normal } from "../constraints/region/normal.js";
import { SudokuError } from "../errors.js";
import { Log } from "../log.js";
import { State } from "../model/state.js";
import { Sudoku } from "../model/sudoku.js";
import { Renderer } from "../rendering/renderer.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Builder } from "./builder.js";
import { Levels, levelOf } from "./levels.js";

// Solves a State with the clues' solve functions at the given strategy levels, and counts solutions
// (with bruteforce when the strategies are not enough).
export class Solver {

    // what the baby and child solver use for the normal regions (complete, so that they win over the clue levels)
    private static NAKED_SINGLES: Levels = {normal: "nakedSingles", clueInput: "all", clueOutput: "all"};
    private static HIDDEN_SINGLES: Levels = {normal: "hiddenSingles", clueInput: "all", clueOutput: "all"};

    public static solveOnce(state: State, levels: Levels): void {
        let solverLevel = levelOf(levels, "solver");
        let cluesArePresent = state.cluesArePresent;
        let clues = state.sudoku.clues;
        let hints = state.hints;
        if (solverLevel === "baby") {
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i].solveFunction === Normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Solver.NAKED_SINGLES);
                }
            }
            let boardCopy = ArrayUtils.deepcopy(state.board);
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = clues[i];
                let hint = hints[i];
                if (cluesArePresent[i] && clue.solveFunction !== Normal.solve) {
                    if (clue.hasHint && hint === null) {
                        throw new SudokuError("Internal", "Solver.solveOnce", "Hint is null for a Clue which hasHint === true.");
                    }
                    let hintValuesBefore = null;
                    if (clue.hasHint) {
                        hintValuesBefore = ArrayUtils.deepcopy(hint!.getHintValues(state.board, clue.hintPos));
                    }
                    clue.solve(state.board, hint, state.fullBinaries, levels);
                    for (let j = 0; j < cluesArePresent.length; j++) {
                        if (cluesArePresent[j] && clues[j].solveFunction === Normal.solve) {
                            clues[j].solve(state.board, hints[j], state.fullBinaries, Solver.HIDDEN_SINGLES);
                        }
                    }
                    for (let j = 0; j < state.board.length; j++) {
                        if (state.board[j] !== null && BinaryUtils.countBits32(state.board[j]!) > 1) {
                            state.board[j] = boardCopy[j];
                        }
                    }
                    if (hintValuesBefore !== null && hint!.getHintValues(state.board, clue.hintPos)!.length > 1) {
                        hint!.setHintValues(state.board, clue.hintPos, hintValuesBefore);
                    }
                }
            }
        } else if (solverLevel === "child") {
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i].solveFunction === Normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Solver.NAKED_SINGLES);
                }
            }
            let boardBefore = ArrayUtils.deepcopy(state.board);
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = clues[i];
                let hint = hints[i];
                if (cluesArePresent[i] && clue.solveFunction !== Normal.solve) {
                    let boardCopy = ArrayUtils.deepcopy(boardBefore);
                    clue.solve(boardCopy, hint, state.fullBinaries, levels);
                    for (let j = 0; j < boardCopy.length; j++) {
                        if (boardCopy[j] !== null) {
                            state.board[j]! &= boardCopy[j];
                        }
                    }
                }
            }
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i].solveFunction === Normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Solver.HIDDEN_SINGLES);
                }
            }
            for (let i = 0; i < state.board.length; i++) {
                if (state.board[i] !== null && BinaryUtils.countBits32(state.board[i]!) > 1) {
                    state.board[i] = state.fullBinaries[i];
                }
            }
        } else {
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i]) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, levels);
                }
            }
        }
    }

    public static solve(state: State, levels: Levels): void {
        let extraBitCount = BinaryUtils.countExtraBits32(state.board);
        let previousBitCount = -2;
        while (previousBitCount !== extraBitCount) {
            Solver.solveOnce(state, levels);
            previousBitCount = extraBitCount;
            extraBitCount = BinaryUtils.countExtraBits32(state.board);
        }
    }

    public static countSolutionsBruteforce(state: State, countAll: boolean, printSolutions: boolean): number {
        let copy = state.deepcopy();
        Solver.solve(copy, {normal: "doubles"});

        let thisSolutionCount = Solver.countSolutionsSolved(copy);
        if (thisSolutionCount === 0) {
            return 0;
        } else if (thisSolutionCount === 1) {
            if (printSolutions) {
                Renderer.renderStandardized(copy.deepcopy(), null, null, null, false);
            }
            return 1;
        } else {
            let solutionCount = 0;
            let chosenCell = BinaryUtils.getBinaryIdWithLeastValues(copy.board);
            let chosenBinary: number = copy.board[chosenCell]!;
            while (chosenBinary !== 0) {
                let nextBit = BinaryUtils.getFirstBit(chosenBinary);
                chosenBinary &= ~nextBit;
                copy.board[chosenCell] = nextBit;
                solutionCount += Solver.countSolutionsBruteforce(copy, countAll, printSolutions);

                if ( !countAll && solutionCount > 1) {
                    return 2;
                }
            }
            return solutionCount;
        }
    }

    // preferably set the first row (by board preset) to desired numbers to count only a portion of all solutions
    // the solved states of the state, at most limit of them (searched like countSolutionsBruteforce)
    public static findSolutions(state: State, limit: number): State[] {
        let solutions: State[] = [];
        Solver.collectSolutions(state, limit, solutions);
        return solutions;
    }

    private static collectSolutions(state: State, limit: number, solutions: State[]): void {
        let copy = state.deepcopy();
        Solver.solve(copy, {normal: "doubles"});

        let thisSolutionCount = Solver.countSolutionsSolved(copy);
        if (thisSolutionCount === 0) {
            return;
        } else if (thisSolutionCount === 1) {
            solutions.push(copy);
            return;
        }
        let chosenCell = BinaryUtils.getBinaryIdWithLeastValues(copy.board);
        let chosenBinary: number = copy.board[chosenCell]!;
        while (chosenBinary !== 0 && solutions.length < limit) {
            let nextBit = BinaryUtils.getFirstBit(chosenBinary);
            chosenBinary &= ~nextBit;
            let branch = copy.deepcopy();
            branch.board[chosenCell] = nextBit;
            Solver.collectSolutions(branch, limit, solutions);
        }
    }

    public static countAllSolutions(sudoku: Sudoku, printSolutions: boolean): number {
        let state = Builder.solution.getEmptyState(sudoku);

        const solutionCount = Solver.countSolutionsBruteforce(state, true, printSolutions);
        Log.debug("Solver.countAllSolutions", `all solutions count: ${solutionCount}`);
        return solutionCount
    }

    public static countSolutionsSolved(state: State): number {
        switch (BinaryUtils.countExtraBits32(state.board)) {
            case -1: return 0;
            case 0 : return 1;
            default: return 2;
        }
    }

    public static countSolutionsUnsolved(state: State, levels: Levels): number {
        if (levelOf(levels, "solver") === "bruteforce") {
            return Solver.countSolutionsBruteforce(state, false, false);
        } else {
            let stateCopy = state.deepcopy();
            Solver.solve(stateCopy, levels);
            return Solver.countSolutionsSolved(stateCopy);
        }
    }
}