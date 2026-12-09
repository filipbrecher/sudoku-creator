import type { PuzzleFile, PuzzleState } from "../storage/puzzleFile.js";

// Helpers for changing a puzzle file in the editor (plain data, no engine). Cells are ids, row by row.

export const MAX_NUMBER = 31; // numbers go from 1 to 31 (see utils/binaryUtils.ts)

// a copy of a puzzle file
export function copyFile(file: PuzzleFile): PuzzleFile {
    return JSON.parse(JSON.stringify(file));
}

// an empty grid: every cell holds 1 to numbers, no clues, the outline of the grid drawn; or (withCells false) a grid
// without any cells and nothing drawn, to add cells to
export function emptyFile(height: number, width: number, numbers: number, withCells: boolean = true): PuzzleFile {
    const cellCount = height * width;
    const all = Array.from({length: numbers}, (_, i) => i + 1);
    return {
        format: "sudoku-creator/puzzle",
        version: 1,
        name: null,
        definition: {
            height,
            width,
            cells: Array.from({length: cellCount}, () => withCells ? [...all] : null),
            fixed: new Array(cellCount).fill(null),
            taskCells: new Array(cellCount).fill(null),
            removePriority: new Array(cellCount).fill(1),
            clues: [],
            groups: [],
            displays: withCells ? [{display: "border.area", region: Array.from({length: cellCount}, (_, i) => i), parameters: null}] : [],
            numberDisplays: [],
            render: {scope: null},
            build: {
                levels: {},
                require: [],
                givens: {numbers: {min: null, max: null}, clues: {min: null, max: null}},
                tries: {solution: 200, taskPerSolution: 10, task: 500},
            },
        },
    };
}

// a task with nothing entered: no givens, every clue there, no hints
export function emptyTask(file: PuzzleFile): PuzzleState {
    const clues = file.definition.clues;
    return {numbers: new Array(file.definition.cells.length).fill(null), clues: clues.map(() => true), hints: clues.map(() => null)};
}

// has the task anything entered?
export function taskIsEmpty(task: PuzzleState): boolean {
    return task.numbers.every(number => number === null) && task.hints.every(hint => hint === null);
}

// the file to draw: with the entered task (or an empty one)
export function fileToDraw(file: PuzzleFile): PuzzleFile {
    return file.task ? file : {...file, task: emptyTask(file)};
}

// the file to save: without an empty task
export function fileToSave(file: PuzzleFile): PuzzleFile {
    const copy = copyFile(file);
    if (copy.task && !copy.solution && taskIsEmpty(copy.task)) {
        delete copy.task;
    }
    return copy;
}

// the highest number any cell can hold
export function maxNumber(file: PuzzleFile): number {
    let max = 0;
    for (const numbers of file.definition.cells) {
        for (const number of numbers ?? []) {
            max = Math.max(max, number);
        }
    }
    return Math.min(max, MAX_NUMBER);
}

// every number some cell can hold, in order
export function allNumbers(file: PuzzleFile): number[] {
    const all = new Set<number>();
    for (const numbers of file.definition.cells) {
        for (const number of numbers ?? []) {
            all.add(number);
        }
    }
    return [...all].sort((a, b) => a - b);
}

export function isCell(file: PuzzleFile, id: number): boolean {
    return (file.definition.cells[id] ?? null) !== null;
}

// the numbers that a tool works on, as a list per cell (empty: none)
export type NumberTool = "numbers" | "givens" | "solution";

export function cellNumbers(file: PuzzleFile, tool: NumberTool, id: number): number[] {
    switch (tool) {
        case "numbers":
            return [...(file.definition.cells[id] ?? [])];
        case "givens": {
            const value = file.task?.numbers[id] ?? null;
            return value === null ? [] : Array.isArray(value) ? [...value] : [value];
        }
        case "solution":
            return [...(file.definition.fixed[id] ?? [])];
    }
}

export function setCellNumbers(file: PuzzleFile, tool: NumberTool, id: number, numbers: number[]): void {
    const sorted = [...new Set(numbers)].sort((a, b) => a - b);
    switch (tool) {
        case "numbers":
            if (file.definition.cells[id] !== null) {
                file.definition.cells[id] = sorted; // (none: the cell can't hold any number)
            }
            return;
        case "givens":
            file.task ??= emptyTask(file);
            file.task.numbers[id] = sorted.length === 0 ? null : sorted.length === 1 ? sorted[0] : sorted;
            return;
        case "solution":
            file.definition.fixed[id] = sorted.length === 0 ? null : sorted;
            return;
    }
}

// removes cells: they leave every clue, display and group too (a clue that loses all its cells, or the cell holding
// its hint, is removed; returns how many clues were removed)
export function removeCells(file: PuzzleFile, ids: number[]): number {
    const gone = new Set(ids);
    const definition = file.definition;
    for (const id of ids) {
        definition.cells[id] = null;
        definition.fixed[id] = null;
        definition.taskCells[id] = null;
        if (file.task) {
            file.task.numbers[id] = null;
        }
        if (file.solution) {
            file.solution.numbers[id] = null;
        }
    }
    const keep = definition.clues.map(clue => clue.region.some(id => !gone.has(id)) && (clue.hintPos === null || !gone.has(clue.hintPos)));
    for (const clue of definition.clues) {
        clue.region = clue.region.filter(id => !gone.has(id));
    }
    for (const display of [...definition.displays, ...definition.numberDisplays]) {
        display.region = display.region.filter(id => !gone.has(id));
    }
    for (const group of definition.groups) {
        group.area = group.area.filter(id => !gone.has(id));
    }
    const removed = keep.filter(kept => !kept).length;
    if (removed > 0) {
        definition.clues = definition.clues.filter((_, i) => keep[i]);
        for (const state of [file.task, file.solution]) {
            if (state) {
                state.clues = state.clues.filter((_, i) => keep[i]);
                state.hints = state.hints.filter((_, i) => keep[i]);
            }
        }
    }
    return removed;
}

// adds cells back: they can hold every number of the puzzle (these if it has no cells yet) and belong to no clue
export function addCells(file: PuzzleFile, ids: number[], ifNone: number[] = [1]): void {
    const found = allNumbers(file);
    const numbers = found.length > 0 ? found : ifNone;
    for (const id of ids) {
        if (file.definition.cells[id] === null) {
            file.definition.cells[id] = [...numbers];
        }
    }
}

// numbers in short: runs of three or more as from-to (e.g. "1-6, 8")
export function compactNumbers(numbers: number[]): string {
    const parts: string[] = [];
    for (let i = 0; i < numbers.length; i++) {
        let j = i;
        while (j + 1 < numbers.length && numbers[j + 1] === numbers[j] + 1) {
            j++;
        }
        parts.push(j - i >= 2 ? `${numbers[i]}-${numbers[j]}` : numbers.slice(i, j + 1).join(", "));
        i = j;
    }
    return parts.join(", ") || "none";
}
