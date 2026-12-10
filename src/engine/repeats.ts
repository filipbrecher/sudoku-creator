import { Sudoku } from "../model/sudoku.js";
import { ClueSolve } from "../model/types.js";
import { Constraint, ConstraintNames } from "../storage/registry.js";

type SolveOf = {name: string, constraint: Constraint, digitsRepeat: boolean};

// Picks the solve of the clues by whether their numbers can repeat.
// A constraint with a solveDigitsRepeat has two solves: the general one, where numbers may repeat in the clue, and
// solve, which assumes they don't (and is stronger). A clue's numbers can't repeat when every two of its cells are
// together in a clue whose rule forbids repeats (Constraint.forbidsRepeats), counting only the clues that are
// always in the task (default or forced) and the hints given before building (defaultHintValues, which only a default
// clue has).
export class Repeats {
    private static solves: Map<ClueSolve, SolveOf> | null = null;

    // the constraint of a solve function, and whether it is the constraint's solveDigitsRepeat
    public static solveOf(solve: ClueSolve): SolveOf | null {
        if (Repeats.solves === null) {
            Repeats.solves = new Map();
            for (const name in ConstraintNames) {
                const constraint: Constraint = ConstraintNames[<keyof typeof ConstraintNames>name];
                Repeats.solves.set(constraint.solve, {name, constraint, digitsRepeat: false});
                if (constraint.solveDigitsRepeat !== undefined) {
                    Repeats.solves.set(constraint.solveDigitsRepeat, {name, constraint, digitsRepeat: true});
                }
            }
        }
        return Repeats.solves.get(solve) ?? null;
    }

    // for every cell, the indexes of the clues that forbid repeats in it
    public static forbiddingClues(sudoku: Sudoku): number[][] {
        const byCell: number[][] = sudoku.board.fullBinaries.map(() => []);
        sudoku.clues.forEach((clue, i) => {
            if ( !clue.isDefault && !clue.isForced) {
                return;
            }
            const constraint = Repeats.solveOf(clue.solveFunction)?.constraint;
            if (constraint?.forbidsRepeats === undefined) {
                return;
            }
            let maxBinary = 0;
            for (const id of clue.region) {
                maxBinary |= sudoku.board.fullBinaries[id] ?? 0;
            }
            const hintValues = clue.hasHint ? <(number | string)[] | null>clue.defaultHintValues : null;
            if (constraint.forbidsRepeats(clue.region.length, maxBinary, hintValues)) {
                for (const id of clue.region) {
                    byCell[id].push(i);
                }
            }
        });
        return byCell;
    }

    // can't the cells hold the same number twice? (every two of them share a clue that forbids it)
    public static cannotRepeat(cells: number[], forbidding: number[][]): boolean {
        for (let a = 0; a < cells.length; a++) {
            for (let b = a + 1; b < cells.length; b++) {
                const other = forbidding[cells[b]];
                if (cells[a] === cells[b] || !forbidding[cells[a]].some(clue => other.indexOf(clue) !== -1)) {
                    return false;
                }
            }
        }
        return true;
    }

    // Switches every clue with a general solve (solveDigitsRepeat) whose numbers can't repeat to its solve; returns
    // how many clues changed. Clues with solve stay as they are.
    public static resolve(sudoku: Sudoku): number {
        const forbidding = Repeats.forbiddingClues(sudoku);
        let changed = 0;
        for (const clue of sudoku.clues) {
            const solve = Repeats.solveOf(clue.solveFunction);
            if (solve !== null && solve.digitsRepeat && Repeats.cannotRepeat(clue.region, forbidding)) {
                clue.solveFunction = solve.constraint.solve;
                changed++;
            }
        }
        return changed;
    }
}
