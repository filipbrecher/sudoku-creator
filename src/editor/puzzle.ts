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

// a task with nothing entered: no givens, every clue there, no hints (except a clue whose possible hints, set to guide
// the builder, are a single value: it starts with that hint)
export function emptyTask(file: PuzzleFile): PuzzleState {
    const clues = file.definition.clues;
    return {
        numbers: new Array(file.definition.cells.length).fill(null),
        clues: clues.map(() => true),
        hints: clues.map(clue => clue.hasHint && clue.hintPos === null && clue.defaultHints !== null && clue.defaultHints.length === 1
            ? <number[] | string[]>[...clue.defaultHints] : null),
    };
}

// what Board and Clues mode edit: the rules (cells, numbers, clues, drawings), what guides the builder (the Solution
// and Builder tools, forced clues, possible hints, build settings), or the task (givens, its clues and their hints)
export type Editing = "rules" | "builder" | "task";

// what a change touches, for a solution (see main.ts, edit): the rules (the solution goes; the task stays, fitted to
// the new rules), the task (the solution goes, unless the task only got stricter and still fits it: see
// solutionKeep.ts), or null (what guides the builder, or only how the puzzle looks: the solution stays)
export type EditScope = "rules" | "task" | null;

// the rules alone as a task: no givens, every clue, no hints
export function rulesTask(file: PuzzleFile): PuzzleState {
    const clues = file.definition.clues;
    return {numbers: new Array(file.definition.cells.length).fill(null), clues: clues.map(() => true), hints: clues.map(() => null)};
}

// what a clue's "default" means here: it guides the builder (the solution is built with it). A clue without a hint or
// with a hint cell always does; a clue with another hint does when it has possible hints (and only then). Files made
// before this was so are fitted to it when opened.
export function fitClueFlags(file: PuzzleFile): void {
    for (const clue of file.definition.clues) {
        if ( !clue.hasHint || clue.hintPos !== null) {
            clue.default = true;
            clue.defaultHints = null;
        } else {
            clue.default = clue.defaultHints !== null;
        }
    }
}

// the task's givens that the cells can't hold any more (after a change of the rules) are taken out
export function fitGivens(file: PuzzleFile): void {
    const task = file.task;
    if (task === undefined) {
        return;
    }
    task.numbers = task.numbers.map((value, id) => {
        if (value === null) {
            return null;
        }
        const holds = file.definition.cells[id] ?? [];
        const kept = (Array.isArray(value) ? value : [value]).filter(number => holds.indexOf(number) !== -1);
        return kept.length === 0 ? null : kept.length === 1 ? kept[0] : kept;
    });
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

// GRID SIZE

export type Side = "top" | "bottom" | "left" | "right";

// the places of the grid's outermost row or column on a side
export function edgeLine(file: PuzzleFile, side: Side): number[] {
    const {height, width} = file.definition;
    const ids: number[] = [];
    if (side === "top" || side === "bottom") {
        const y = side === "top" ? 0 : height - 1;
        for (let x = 0; x < width; x++) {
            ids.push(y * width + x);
        }
    } else {
        const x = side === "left" ? 0 : width - 1;
        for (let y = 0; y < height; y++) {
            ids.push(y * width + x);
        }
    }
    return ids;
}

// what removing the row or column on a side takes away: its cells, and the clues, drawings and number displays left
// without cells (or without their hint cell); nothing at all if the line is empty
export function edgeLoss(file: PuzzleFile, side: Side): {cells: number, clues: number, displays: number, numberDisplays: number} {
    const copy: PuzzleFile = JSON.parse(JSON.stringify(file));
    const line = edgeLine(copy, side);
    const cells = line.filter(id => copy.definition.cells[id] !== null).length;
    const clues = removeCells(copy, line);
    const displays = copy.definition.displays.filter(display => display.region.length === 0).length;
    const numberDisplays = copy.definition.numberDisplays.filter(display => display.region.length === 0).length;
    return {cells, clues, displays, numberDisplays};
}

// the grid one row or column bigger (by: 1, a line of places without cells) or smaller (by: -1, the line is taken away
// with all on it, as removeCells does; drawings left without cells go too) on a side. Everything keeps its place:
// every position (cells, clues, hint cells, groups, drawings, number displays, the task and the solution, the drawn
// part of the grid) moves to the new grid. Returns what is wrong, or null.
export function resizeGrid(file: PuzzleFile, side: Side, by: 1 | -1): string | null {
    const definition = file.definition;
    const vertical = side === "top" || side === "bottom";
    if (by === -1 && (vertical ? definition.height : definition.width) <= 1) {
        return "The grid can't get any smaller.";
    }
    if (by === 1 && definition.height * definition.width + (vertical ? definition.width : definition.height) > 10000) {
        return "The grid can't get any bigger.";
    }
    if (by === -1) {
        removeCells(file, edgeLine(file, side));
        definition.displays = definition.displays.filter(display => display.region.length > 0);
        definition.numberDisplays = definition.numberDisplays.filter(display => display.region.length > 0);
    }
    const oldWidth = definition.width, oldHeight = definition.height;
    const height = oldHeight + (vertical ? by : 0);
    const width = oldWidth + (vertical ? 0 : by);
    // where an old position goes (null: taken away)
    const dy = side === "top" ? by : 0, dx = side === "left" ? by : 0;
    const move = (id: number): number | null => {
        const y = Math.floor(id / oldWidth) + dy, x = id % oldWidth + dx;
        return y < 0 || x < 0 || y >= height || x >= width ? null : y * width + x;
    };
    const moveList = (ids: number[]) => ids.map(move).filter((id): id is number => id !== null);
    const movePerPlace = <T>(values: T[], empty: T): T[] => {
        const moved: T[] = Array.from({length: height * width}, () => empty);
        values.forEach((value, id) => {
            const to = move(id);
            if (to !== null) {
                moved[to] = value;
            }
        });
        return moved;
    };
    definition.cells = movePerPlace(definition.cells, null);
    definition.fixed = movePerPlace(definition.fixed, null);
    definition.taskCells = movePerPlace(definition.taskCells, null);
    definition.removePriority = movePerPlace(definition.removePriority, 1);
    for (const clue of definition.clues) {
        clue.region = moveList(clue.region);
        clue.hintPos = clue.hintPos === null ? null : move(clue.hintPos);
    }
    for (const group of definition.groups) {
        group.area = moveList(group.area);
    }
    for (const display of [...definition.displays, ...definition.numberDisplays]) {
        display.region = moveList(display.region);
    }
    for (const state of [file.task, file.solution]) {
        if (state) {
            state.numbers = movePerPlace(state.numbers, null);
        }
    }
    // the drawn part: moves along, and takes in a new line at its edge
    const scope = definition.render.scope;
    if (scope !== null) {
        const from = {y: scope.from.y + dy, x: scope.from.x + dx}, to = {y: scope.to.y + dy, x: scope.to.x + dx};
        if (by === 1) {
            if (side === "top" && scope.from.y === 0) { from.y = 0; }
            if (side === "left" && scope.from.x === 0) { from.x = 0; }
            if (side === "bottom" && scope.to.y === oldHeight - 1) { to.y = height - 1; }
            if (side === "right" && scope.to.x === oldWidth - 1) { to.x = width - 1; }
        }
        from.y = Math.max(0, from.y); from.x = Math.max(0, from.x);
        to.y = Math.min(height - 1, to.y); to.x = Math.min(width - 1, to.x);
        definition.render.scope = from.y > to.y || from.x > to.x ? null : {from, to};
    }
    definition.height = height;
    definition.width = width;
    return null;
}

// adds cells: they hold no number yet (shown as ☒) and belong to no clue
export function addCells(file: PuzzleFile, ids: number[]): void {
    for (const id of ids) {
        if (file.definition.cells[id] === null) {
            file.definition.cells[id] = []; // no number yet (the Numbers tool gives it some)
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
