import type { HintValues } from "../model/types.js";
import type { PuzzleClue, PuzzleFile, PuzzleState } from "../storage/puzzleFile.js";
import { emptyTask } from "./puzzle.js";

// Whether a change of the task keeps the puzzle's solution. A solution must fit the task (and a task that had it as
// its only solution must keep it so), so it stays only when the task got stricter and still fits it; any other change
// removes it (Solve task finds it again):
//   the givens of a cell: none → some: one of them is the solution's number; some → none: removed; some → others:
//     kept only if none was added (some were taken away) and one of those left is the solution's number
//   a clue left out of the task: removed; a clue put in: kept if the solution obeys it (see obeys)
//   the hint of a clue in the task (other than in a hint cell, which is a given): kept if it is the solution's hint
//     (a clue that isn't in the task can have any hint)
// before and after: the file before and after the change (with the same clues); hints: the hint of every clue for the
// solution (see engine/solutionHints.ts), null if not known yet (a clue then can't be checked: the solution goes)
export function keepsSolution(before: PuzzleFile, after: PuzzleFile, hints: HintValues[] | null): boolean {
    const solution = after.solution;
    if (solution === undefined) {
        return false;
    }
    const clues = after.definition.clues;
    const old = before.task ?? emptyTask(before);
    const now = after.task ?? emptyTask(after);
    if (old.clues.length !== clues.length || now.clues.length !== clues.length || old.numbers.length !== now.numbers.length) {
        return false;
    }
    for (let id = 0; id < now.numbers.length; id++) {
        const was = numbers(old.numbers[id]);
        const is = numbers(now.numbers[id]);
        if (was.join(",") === is.join(",")) {
            continue;
        }
        const own = solution.numbers[id];
        const added = was.length > 0 && is.some(number => was.indexOf(number) === -1);
        if (is.length === 0 || added || typeof own !== "number" || is.indexOf(own) === -1) {
            return false;
        }
    }
    for (let i = 0; i < clues.length; i++) {
        const clue = clues[i];
        if (old.clues[i] && !now.clues[i]) {
            return false;
        }
        const hintChanged = clue.hasHint && clue.hintPos === null && JSON.stringify(old.hints[i]) !== JSON.stringify(now.hints[i]);
        if (now.clues[i] && ( !old.clues[i] || hintChanged) && !obeys(clue, i, solution, now, hints)) {
            return false;
        }
    }
    return true;
}

// does the solution obey a clue of the task? A clue without a hint, or with a hint cell: the solution has it (it was
// built with it, or found for a task that has it). Another clue: its hint in the task is the solution's.
export function obeys(clue: PuzzleClue, index: number, solution: PuzzleState, task: PuzzleState, hints: HintValues[] | null): boolean {
    if ( !clue.hasHint || clue.hintPos !== null) {
        return solution.clues[index] === true;
    }
    const own = hints === null ? null : hints[index] ?? null;
    const given = task.hints[index];
    return own !== null && own.length > 0 && given !== null && JSON.stringify(given) === JSON.stringify(own);
}

function numbers(value: number | number[] | null): number[] {
    return value === null ? [] : Array.isArray(value) ? [...value].sort((a, b) => a - b) : [value];
}
