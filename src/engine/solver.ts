import { State } from "../model/state.js";
import { Sudoku } from "../model/sudoku.js";
import { Renderer } from "../sudoku/renderer.js";
import { Rule } from "../sudoku/rules/rule.js";
import { Solve } from "../sudoku/rules/solve.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Builder } from "./builder.js";

export class Solver {

    public static flags = {
        NO_FLAG: 0,
        BABY_STRATEGY: 1, // easier than child strategy
        CHILD_STRATEGY: 2, // easier than no_flag strategy
        BRUTEFORCE: 4,
    }

    public static solveOnce(state: State, solverFlags: number, ruleFlags: number): void {
        let cluesArePresent = state.cluesArePresent;
        let clues = state.sudoku.clues;
        let hints = state.hints;
        if ((solverFlags & Solver.flags.BABY_STRATEGY) !== 0) {
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i]._solve === Solve.region.normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Rule.flags.NAKED_SINGLE);
                }
            }
            let boardCopy = ArrayUtils.deepcopy(state.board);
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = clues[i];
                let hint = hints[i];
                if (cluesArePresent[i] && clue._solve !== Solve.region.normal.solve) {
                    if (clue.hasHint && hint === null) {
                        throw "BabyStrategySolverError: Hint is null for a Clue which hasHint === true.";
                    }
                    let hintValuesBefore = null;
                    if (clue.hasHint) {
                        hintValuesBefore = ArrayUtils.deepcopy(hint!.getHintValues(state.board, clue.hintPos));
                    }
                    clue.solve(state.board, hint, state.fullBinaries, ruleFlags);
                    for (let j = 0; j < cluesArePresent.length; j++) {
                        if (cluesArePresent[j] && clues[j]._solve === Solve.region.normal.solve) {
                            clues[j].solve(state.board, hints[j], state.fullBinaries, Rule.flags.HIDDEN_SINGLE);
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
        } else if ((solverFlags & Solver.flags.CHILD_STRATEGY) !== 0) {
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i]._solve === Solve.region.normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Rule.flags.NAKED_SINGLE);
                }
            }
            let boardBefore = ArrayUtils.deepcopy(state.board);
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = clues[i];
                let hint = hints[i];
                if (cluesArePresent[i] && clue._solve !== Solve.region.normal.solve) {
                    let boardCopy = ArrayUtils.deepcopy(boardBefore);
                    clue.solve(boardCopy, hint, state.fullBinaries, ruleFlags);
                    for (let j = 0; j < boardCopy.length; j++) {
                        if (boardCopy[j] !== null) {
                            state.board[j]! &= boardCopy[j];
                        }
                    }
                }
            }
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i]._solve === Solve.region.normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Rule.flags.HIDDEN_SINGLE);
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
                    clues[i].solve(state.board, hints[i], state.fullBinaries, ruleFlags);
                }
            }
        }
    }

    public static solve(state: State, solverFlags: number, ruleFlags: number): void {
        let extraBitCount = BinaryUtils.countExtraBits32(state.board);
        let previousBitCount = -2;
        while (previousBitCount !== extraBitCount) {
            Solver.solveOnce(state, solverFlags, ruleFlags);
            previousBitCount = extraBitCount;
            extraBitCount = BinaryUtils.countExtraBits32(state.board);
        }
    }

    public static countSolutionsBruteforce(state: State, countAll: boolean, printSolutions: boolean): number {
        let copy = state.deepcopy();
        Solver.solve(copy, Solver.flags.NO_FLAG, Rule.flags.NORMAL_DOUBLE);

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
    public static countAllSolutions(sudoku: Sudoku, printSolutions: boolean): number {
        let state = Builder.solution.getEmptyState(sudoku);

        const solutionCount = Solver.countSolutionsBruteforce(state, true, printSolutions);
        console.log("ALL solutions count", solutionCount);
        return solutionCount
    }

    public static countSolutionsSolved(state: State): number {
        switch (BinaryUtils.countExtraBits32(state.board)) {
            case -1: return 0;
            case 0 : return 1;
            default: return 2;
        }
    }

    public static countSolutionsUnsolved(state: State, solverFlags: number, ruleFlags: number): number {
        if ((solverFlags & Solver.flags.BRUTEFORCE) !== 0) {
            return Solver.countSolutionsBruteforce(state, false, false);
        } else {
            let stateCopy = state.deepcopy();
            Solver.solve(stateCopy, solverFlags, ruleFlags);
            return Solver.countSolutionsSolved(stateCopy);
        }
    }
}