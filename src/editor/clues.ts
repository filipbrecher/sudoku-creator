import type { Catalog } from "../catalog/catalog.js";
import type { ClueShape, ClueType } from "../catalog/clueTypes.js";
import { EDGE_PROBLEM, shapeProblem } from "../catalog/displays.js";
import { HintFormat, hintFitsCell, hintNumbers, hintValue } from "../constraints/hintFormat.js";
import type { PuzzleClue, PuzzleFile } from "../storage/puzzleFile.js";
import { MAX_NUMBER, compactNumbers, emptyTask } from "./puzzle.js";

// Changing the clues, groups and custom displays of a puzzle file in the editor (plain data, no engine).
//
// A placed clue gets its type's general solve (numbers may repeat, see engine/repeats.ts: building and checking switch
// it to the stronger solve when the other clues forbid repeats) and its first display. A clue without a hint is part
// of the rules (default, forced); a clue with a hint is forced, and its hint comes from the task (a hand-made task) or
// from building. The task and the solution keep one entry per clue.

const REPEAT = ".digitsRepeat";

// the clue type of a solve (the constraint's name)
export function typeName(solve: string): string {
    return solve.endsWith(REPEAT) ? solve.slice(0, -REPEAT.length) : solve;
}

export function typeOf(catalog: Catalog, solve: string): ClueType | null {
    const name = typeName(solve);
    return catalog.clueTypes.find(type => type.constraint === name) ?? null;
}

// a new clue of this type on these cells (in order)
export function newClue(type: ClueType, region: number[], group: number | null = null): PuzzleClue {
    const hasHint = type.hint.kind !== "none";
    return {
        solve: type.hasGeneralSolve ? type.constraint + REPEAT : type.constraint,
        display: type.displays[0].name,
        region: [...region],
        levels: {},
        default: !hasHint,
        forced: true,
        hasHint,
        hintPos: null,
        defaultHints: null,
        removePriority: 2,
        group,
    };
}

// adds clues at the end (the task and the solution get an entry each: the clue is there, its hint not known); returns
// the index of the first one
export function addClues(file: PuzzleFile, clues: PuzzleClue[]): number {
    const first = file.definition.clues.length;
    for (const clue of clues) {
        file.definition.clues.push(clue);
        for (const state of [file.task, file.solution]) {
            if (state) {
                state.clues.push(true);
                state.hints.push(null);
            }
        }
    }
    return first;
}

// removes clues by index; a group left without clues is removed too
export function removeClues(file: PuzzleFile, indices: number[]): void {
    const gone = new Set(indices);
    const keep = (_: unknown, i: number) => !gone.has(i);
    file.definition.clues = file.definition.clues.filter(keep);
    for (const state of [file.task, file.solution]) {
        if (state) {
            state.clues = state.clues.filter(keep);
            state.hints = state.hints.filter(keep);
        }
    }
    removeEmptyGroups(file);
}

function removeEmptyGroups(file: PuzzleFile): void {
    const used = new Set(file.definition.clues.map(clue => clue.group));
    const newIndex: (number | null)[] = [];
    const groups = file.definition.groups;
    file.definition.groups = [];
    groups.forEach((group, i) => {
        if (used.has(i)) {
            newIndex[i] = file.definition.groups.length;
            file.definition.groups.push(group);
        } else {
            newIndex[i] = null;
        }
    });
    for (const clue of file.definition.clues) {
        if (clue.group !== null) {
            clue.group = newIndex[clue.group];
        }
    }
}

// new cells of a clue (in order); a group's clue keeps the cells the pattern gave it (change the group instead)
export function setRegion(file: PuzzleFile, index: number, region: number[]): string | null {
    const clue = file.definition.clues[index];
    if (clue.group !== null) {
        return "The cells of a group's clue come from the group: change the group's pattern or area instead.";
    }
    clue.region = [...region];
    return null;
}

// another solve: the hint is kept if both have one
export function setSolve(file: PuzzleFile, index: number, solve: string, type: ClueType | null): void {
    const clue = file.definition.clues[index];
    const hasHint = type !== null && type.hint.kind !== "none";
    clue.solve = solve;
    if (hasHint !== clue.hasHint) {
        clue.hasHint = hasHint;
        clue.default = !hasHint;
        clue.hintPos = null;
        clue.defaultHints = null;
        for (const state of [file.task, file.solution]) {
            if (state) {
                state.hints[index] = null;
            }
        }
    }
}

// THE HINT

// the hint of a clue as entered: its possible values (null: not known). A clue that is part of the rules (default)
// has its hint in the definition; otherwise it's in the task (in the board if the clue has a hint cell).
export function clueHint(file: PuzzleFile, index: number): (number | string)[] | null {
    const clue = file.definition.clues[index];
    if ( !clue.hasHint) {
        return null;
    }
    if (clue.hintPos !== null) {
        const number = clue.default ? file.definition.cells[clue.hintPos] : file.task?.numbers[clue.hintPos] ?? null;
        return number === null ? null : Array.isArray(number) ? number : [number];
    }
    if (clue.default) {
        return clue.defaultHints;
    }
    return file.task?.hints[index] ?? null;
}

// sets the hint of a clue (null: not known); returns what is wrong, if it can't
export function setClueHint(file: PuzzleFile, index: number, values: (number | string)[] | null): string | null {
    const clue = file.definition.clues[index];
    if (clue.default && values === null) {
        return "A clue that is part of the rules needs its hint.";
    }
    if (clue.hintPos !== null) {
        const numbers = values === null ? null : values.map(Number);
        const problem = numbers === null ? null : hintCellProblem(file, clue.hintPos, numbers, clue.default);
        if (problem !== null) {
            return problem;
        }
        if (clue.default) {
            file.definition.cells[clue.hintPos] = numbers;
        } else {
            file.task ??= emptyTask(file);
            file.task.numbers[clue.hintPos] = numbers === null ? null : numbers.length === 1 ? numbers[0] : numbers;
        }
        return null;
    }
    if (clue.default) {
        clue.defaultHints = values === null ? null : <number[] | string[]>values;
    }
    file.task ??= emptyTask(file);
    file.task.hints[index] = values === null ? null : <number[] | string[]>[...values];
    return null;
}

// what is wrong with these numbers as the hint in a hint cell (a cell holds numbers from 1 to 31, and a hint that
// isn't part of the rules only numbers its cell can hold), or null
function hintCellProblem(file: PuzzleFile, cell: number, numbers: number[], isDefault: boolean): string | null {
    const wrong = numbers.filter(number => !Number.isInteger(number) || number < 1 || number > MAX_NUMBER);
    if (wrong.length > 0) {
        return `A hint in a cell can only be a number from 1 to ${MAX_NUMBER} (not ${wrong.join(", ")}).`;
    }
    const holds = file.definition.cells[cell] ?? [];
    const missing = isDefault ? [] : numbers.filter(number => holds.indexOf(number) === -1);
    if (missing.length > 0) {
        return `The hint cell can't hold ${missing.join(", ")} (it holds ${holds.length === 0 ? "no number" : compactNumbers(holds)}): `
            + "let it hold more numbers first (Hint cell, or the Numbers tool in Board mode).";
    }
    return null;
}

// the place just before an outside clue's first cell (where its drawing writes the hint), if it is a cell: the hint can
// go in it; null if there is none
export function cellBefore(file: PuzzleFile, cells: number[]): number | null {
    const before = placeBefore(file, cells);
    if (before === null || !before.inGrid) {
        return null;
    }
    const id = before.y * file.definition.width + before.x;
    return (file.definition.cells[id] ?? null) !== null ? id : null;
}

// the place just before the first of a line of cells (going back from the second to the first), and whether it is in
// the grid; null if there are fewer than two cells or the first two aren't neighbors
function placeBefore(file: PuzzleFile, cells: number[]): {y: number, x: number, inGrid: boolean} | null {
    const width = file.definition.width;
    if (cells.length < 2) {
        return null;
    }
    const y = Math.floor(cells[0] / width), x = cells[0] % width;
    const dy = Math.floor(cells[1] / width) - y, dx = cells[1] % width - x;
    if (Math.max(Math.abs(dy), Math.abs(dx)) !== 1) {
        return null;
    }
    const by = y - dy, bx = x - dx;
    return {y: by, x: bx, inGrid: by >= 0 && bx >= 0 && bx < width && by < file.definition.height};
}

// WARNINGS

// a cell's position as the editor writes it (r1c1 is the top left)
function positionText(file: PuzzleFile, id: number): string {
    const width = file.definition.width;
    return `r${Math.floor(id / width) + 1}c${id % width + 1}`;
}

// how many cells a rule of each shape needs
const RULE_CELLS: Record<ClueShape, {fits: (count: number) => boolean, text: string}> = {
    cell: {fits: count => count === 1, text: "one cell"},
    pair: {fits: count => count === 2, text: "two cells"},
    quad: {fits: count => count === 4, text: "four cells (a 2x2 square)"},
    line: {fits: count => count >= 2, text: "at least two cells"},
    outside: {fits: count => count >= 1, text: "at least one cell"},
    region: {fits: count => count >= 1, text: "at least one cell"},
};

// what is wrong with a clue, as warnings: its drawing doesn't fit its cells, its rule (solve) needs another number of
// cells, or its hint is drawn outside the grid
export function clueProblems(catalog: Catalog, file: PuzzleFile, index: number): string[] {
    const clue = file.definition.clues[index];
    const problems: string[] = [];
    const isCell = (id: number) => (file.definition.cells[id] ?? null) !== null;
    const entry = catalog.displays.find(display => display.name === clue.display);
    const shape = entry?.shape;
    const drawn = shape === undefined ? null : shapeProblem(shape, clue.region, file.definition.width, isCell, clue.hintPos !== null);
    const type = typeOf(catalog, clue.solve);
    if (drawn !== null) {
        // (the cell in the way can hold the hint instead, if the hint fits a cell)
        const before = drawn === EDGE_PROBLEM && clue.hasHint && !clue.default && type !== null && hintFitsCell(type.hint) ? cellBefore(file, clue.region) : null;
        problems.push(`It can't be drawn well: ${drawn}.`
            + (before === null ? "" : ` Its hint can go in that cell instead: Hint cell → Use ${positionText(file, before)} (before it).`));
    }
    if (type !== null && !RULE_CELLS[type.shape].fits(clue.region.length)) {
        const count = clue.region.length;
        problems.push(`Its rule (${clue.solve}) needs ${RULE_CELLS[type.shape].text}; it has ${count} ${count === 1 ? "cell" : "cells"}.`);
    }
    if (entry?.needsHintCell && clue.hasHint) {
        // (the circle of an arrow, ...: a cell of its own, not one of the clue's cells)
        if (clue.hintPos === null) {
            problems.push("It isn't drawn without a hint cell (the circle of an arrow, …): select that cell (not one of the clue's "
                + "cells), then Hint cell → Use selected cell.");
        } else if (clue.region.indexOf(clue.hintPos) !== -1) {
            problems.push(`Its hint cell (${positionText(file, clue.hintPos)}) is one of its own cells, so the hint would count itself: `
                + "take it out of the clue's cells (Change cells).");
        }
    }
    if (shape === "outside" && clue.hasHint && clue.hintPos === null) {
        const before = placeBefore(file, clue.region);
        const scope = file.definition.render.scope;
        const drawnOutside = before !== null && ( !before.inGrid || (scope !== null
            && (before.y < scope.from.y || before.y > scope.to.y || before.x < scope.from.x || before.x > scope.to.x)));
        if (drawnOutside) {
            problems.push("Its hint is drawn just before its first cell, outside the grid, where the picture has no room for it: "
                + "put the hint in a cell (Hint cell), or use a grid with a free row or column there (places without cells).");
        }
    }
    return problems;
}

// what is wrong with a drawing (a display without a rule): it doesn't fit its cells
export function displayProblems(catalog: Catalog, file: PuzzleFile, index: number): string[] {
    const display = file.definition.displays[index];
    const shape = catalog.displays.find(entry => entry.name === display.display)?.shape;
    const drawn = shape === undefined ? null : shapeProblem(shape, display.region, file.definition.width, id => (file.definition.cells[id] ?? null) !== null);
    return drawn === null ? [] : [`It can't be drawn well: ${drawn}.`];
}

// lets the clue's hint cell hold every number from 1 to 31 (so a large hint fits)
export function letHintCellHoldAll(file: PuzzleFile, index: number): void {
    const cell = file.definition.clues[index].hintPos;
    if (cell !== null && file.definition.cells[cell] !== null) {
        file.definition.cells[cell] = Array.from({length: MAX_NUMBER}, (_, i) => i + 1);
    }
}

// a hint as the user writes it: the numbers of one value separated by spaces, several possible values by "|"
export function hintText(format: HintFormat, values: (number | string)[] | null): string {
    if (values === null) {
        return "";
    }
    return values.map(value => format.kind === "numbers" || format.kind === "numbersText" ? hintNumbers(format, value).join(" ") : String(value)).join(" | ");
}

// the hint values of a text (null: not known), or an error
export function parseHint(format: HintFormat, text: string): {values: (number | string)[] | null} | {error: string} {
    if (text.trim() === "") {
        return {values: null};
    }
    const values: (number | string)[] = [];
    for (const part of text.split("|")) {
        const numbers = part.trim().split(/[\s,]+/).filter(word => word !== "").map(Number);
        if (numbers.length === 0 || numbers.some(number => !Number.isFinite(number))) {
            return {error: `"${part.trim()}" isn't a hint (numbers only).`};
        }
        const value = hintValue(format, numbers);
        if (value === null) {
            return {error: `"${part.trim()}" doesn't fit: ${describeFormat(format)}.`};
        }
        values.push(value);
    }
    return {values};
}

// what a hint of this format looks like, for the user
export function describeFormat(format: HintFormat): string {
    switch (format.kind) {
        case "none":
            return "no hint";
        case "number":
            return format.min === undefined ? "a whole number" : `a whole number, ${format.min} or more`;
        case "choice":
            return format.values.map(choice => `${choice.value}: ${choice.label}`).join(", ");
        case "numbers": {
            const count = format.count.min === format.count.max ? `${format.count.min}` : `${format.count.min} to ${format.count.max}`;
            return `${count} numbers from 1 to 99` + (format.labels ? ` (${format.labels.join(", ")})` : "") + (format.sorted ? ", any order" : "");
        }
        case "numbersText": {
            const count = format.count.max === null ? `${format.count.min} or more` : format.count.min === format.count.max ? `${format.count.min}` : `${format.count.min} to ${format.count.max}`;
            return `${count} numbers`;
        }
    }
}

// part of the rules: the hint must be known (it becomes the definition's hint)
export function setDefault(file: PuzzleFile, index: number, isDefault: boolean): string | null {
    const clue = file.definition.clues[index];
    if ( !clue.hasHint) {
        return isDefault ? null : "A clue without a hint is always part of the rules.";
    }
    if (clue.hintPos !== null) {
        return "A clue with a hint cell can't change this here.";
    }
    if (isDefault) {
        const values = file.task?.hints[index] ?? null;
        if (values === null) {
            return "Enter the hint first: a clue that is part of the rules needs its hint.";
        }
        clue.defaultHints = <number[] | string[]>[...values];
    } else {
        clue.defaultHints = null;
    }
    clue.default = isDefault;
    return null;
}

// the cell that holds the hint (null: the hint is drawn by the display); the hint is moved there
export function setHintPos(file: PuzzleFile, index: number, cell: number | null): string | null {
    const clue = file.definition.clues[index];
    if ( !clue.hasHint) {
        return "The clue has no hint.";
    }
    if (clue.default) {
        return "A clue that is part of the rules can't change its hint cell here.";
    }
    const values = clueHint(file, index);
    if (cell !== null && values !== null && values.some(value => typeof value === "string")) {
        return "This hint isn't a number, so it can't be in a cell.";
    }
    if (cell !== null && (file.definition.cells[cell] ?? null) === null) {
        return "The hint cell must be a cell (add one with the Cells tool in Board mode).";
    }
    if (clue.hintPos !== null && file.task) {
        file.task.numbers[clue.hintPos] = null;
    }
    clue.hintPos = cell;
    if (file.task) {
        file.task.hints[index] = null;
    }
    // (a hint that doesn't fit the cell is left out: the hint isn't known then)
    if (setClueHint(file, index, values) !== null) {
        setClueHint(file, index, null);
    }
    return null;
}

// NUMBERS DON'T REPEAT

// the index of the normal clue on the same cells that forbids repeats in them (added with "no repeats"), or -1
export function noRepeatClue(file: PuzzleFile, index: number): number {
    const cells = file.definition.clues[index].region.slice().sort((a, b) => a - b).join(",");
    return file.definition.clues.findIndex((clue, i) => i !== index && clue.solve === "normal" && clue.display === "none"
        && clue.region.slice().sort((a, b) => a - b).join(",") === cells);
}

export function noRepeatCompanion(region: number[]): PuzzleClue {
    return {solve: "normal", display: "none", region: [...region], levels: {}, default: true, forced: true, hasHint: false,
        hintPos: null, defaultHints: null, removePriority: 2, group: null};
}

// GROUPS

// the cells the pattern places clues on, in an area (only cells of the grid)
export function groupRegions(file: PuzzleFile, regions: (area: number[], width: number) => number[][], area: number[]): number[][] {
    const cells = area.filter(id => file.definition.cells[id] !== null);
    return regions(cells, file.definition.width).filter(region => region.every(id => file.definition.cells[id] !== null));
}

// adds a group: a clue of the type on every place of the pattern in the area; returns the group's index
export function addGroup(file: PuzzleFile, type: ClueType, pattern: string, area: number[], regions: number[][]): number {
    const index = file.definition.groups.length;
    file.definition.groups.push({constraint: type.constraint, pattern, area: [...area]});
    addClues(file, regions.map(region => newClue(type, region, index)));
    return index;
}

// makes a group's clues again for a new pattern or area: a clue still on the same cells is kept as it is (its
// display, hint, ...), the others are removed, and new places get a new clue
export function regenerateGroup(file: PuzzleFile, index: number, type: ClueType, pattern: string, area: number[], regions: number[][]): void {
    const group = file.definition.groups[index];
    group.pattern = pattern;
    group.area = [...area];
    const wanted = new Map(regions.map(region => [region.join(","), region]));
    const remove: number[] = [];
    const display = file.definition.clues.find(clue => clue.group === index)?.display ?? null;
    file.definition.clues.forEach((clue, i) => {
        if (clue.group !== index) {
            return;
        }
        if (wanted.has(clue.region.join(","))) {
            wanted.delete(clue.region.join(","));
        } else {
            remove.push(i);
        }
    });
    // the new clues come before the old ones go, so that the group isn't removed as empty on the way
    const fresh = [...wanted.values()].map(region => ({...newClue(type, region, index), ...(display === null ? {} : {display})}));
    addClues(file, fresh);
    removeClues(file, remove);
}

export function removeGroup(file: PuzzleFile, index: number): void {
    removeClues(file, file.definition.clues.map((clue, i) => clue.group === index ? i : -1).filter(i => i !== -1));
}

export function setGroupDisplay(file: PuzzleFile, index: number, display: string): void {
    for (const clue of file.definition.clues) {
        if (clue.group === index) {
            clue.display = display;
        }
    }
}

// CUSTOM DISPLAYS

export function addDisplay(file: PuzzleFile, display: string, region: number[]): number {
    file.definition.displays.push({display, region: [...region], parameters: null});
    return file.definition.displays.length - 1;
}

// THE TASK'S CLUES

// whether the clue is in the task (refused for a clue of the rules, or a forced one: the task always has those)
export function setInTask(file: PuzzleFile, index: number, on: boolean): string | null {
    const clue = file.definition.clues[index];
    if ( !on && clue.default) {
        return "It is part of the rules: the task always has it.";
    }
    if ( !on && clue.forced) {
        return "It is forced: the task always has it (untick Forced when editing the rules to leave it out).";
    }
    file.task ??= emptyTask(file);
    file.task.clues[index] = on;
    return null;
}

// is the clue in the task (a puzzle without a task has every clue)?
export function inTask(file: PuzzleFile, index: number): boolean {
    return file.task === undefined || file.task.clues[index];
}

// NUMBER DISPLAYS (how the numbers of some cells are drawn)

// the texts of a mapped number display: one for each number from 1 to 31 (its parameters)
export function mappedTexts(parameters: any[] | null): string[] {
    return Array.from({length: MAX_NUMBER}, (_, i) => parameters !== null && parameters[i] !== undefined && parameters[i] !== null ? String(parameters[i]) : String(i + 1));
}

export function addNumberDisplay(file: PuzzleFile, display: string, region: number[]): number {
    file.definition.numberDisplays.push({display, region: [...region], parameters: display === "default.mapped" ? mappedTexts(null) : null});
    return file.definition.numberDisplays.length - 1;
}

// another display for a number display: a mapped one gets a text for every number
export function setNumberDisplay(file: PuzzleFile, index: number, display: string): void {
    const entry = file.definition.numberDisplays[index];
    if (display === "default.mapped") {
        entry.parameters = mappedTexts(entry.display === "default.mapped" ? entry.parameters : null);
    } else if (display === "default") {
        entry.parameters = null;
    }
    entry.display = display;
}

// what a number is shown as in a mapped number display (empty: the number itself)
export function setMappedText(file: PuzzleFile, index: number, number: number, text: string): void {
    const entry = file.definition.numberDisplays[index];
    const texts = mappedTexts(entry.parameters);
    texts[number - 1] = text.trim() === "" ? String(number) : text.trim();
    entry.parameters = texts;
}

// the other number displays that share cells with this one, and the cells they share
export function numberOverlaps(file: PuzzleFile, index: number): {index: number, cells: number[]}[] {
    const displays = file.definition.numberDisplays;
    const own = new Set(displays[index].region);
    return displays
        .map((other, i) => ({index: i, cells: i === index ? [] : other.region.filter(id => own.has(id))}))
        .filter(entry => entry.cells.length > 0);
}

// SOLUTION

// a change of the rules makes a built solution (and the task built from it) wrong: they are removed. A change of the
// task alone keeps the task (it becomes a hand-made one).
export function dropBuilt(file: PuzzleFile, keepTask: boolean = false): void {
    delete file.solution;
    if ( !keepTask) {
        delete file.task;
    }
}
