import { Patterns } from "../catalog/patterns.js";
import { Builder } from "../engine/builder.js";
import { Levels } from "../engine/levels.js";
import { Repeats } from "../engine/repeats.js";
import { Solver } from "../engine/solver.js";
import { SudokuError } from "../errors.js";
import { Hint } from "../model/hint.js";
import { State } from "../model/state.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { BinaryDisplay, ClueDisplay, ClueGroup, ClueSolve, HintValues } from "../model/types.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { PUZZLE_FORMAT, PUZZLE_VERSION, puzzleDefaults } from "./puzzleDefaults.js";
import { Recipe } from "./recipe.js";
import { ConstraintNames, DisplayNames, NumberDisplayNames, SolveNames } from "./registry.js";

// The puzzle file: a puzzle's definition (the grid, its clues and what the builder should aim for), and optionally
// its solution and its task. Numbers are plain lists (never ranges), and functions are named by the registry.
// PuzzleFiles.build builds what a file doesn't have yet.
// PuzzleFile is the full form used in the code (one entry per cell or per clue, every field); the text of a file
// (PuzzleFiles.write and read) leaves out the fields with their default value (see puzzleDefaults.ts) and writes a
// list whose entries are all the same as that single value.
//   definition only: can be built (a solution, then a task)
//   definition and solution: a new task can be built from the solution
//   definition, solution and task: a finished puzzle

export { PUZZLE_FORMAT, PUZZLE_VERSION } from "./puzzleDefaults.js"; // (kept there: the editor page uses them without the engine)

export type PuzzleClue = {
    solve: string, // a name from SolveNames
    display: string, // a name from DisplayNames
    region: number[],
    levels: Levels,
    rule: boolean, // part of the rules (see Clue.isRule); version 1 files call it "default"
    forced: boolean,
    hasHint: boolean,
    hintPos: number | null, // the cell that holds the hint, if it's saved in the board
    defaultHints: HintValues,
    removePriority: number,
    group: number | null, // the index of the group (definition.groups) that made the clue, if any
};

export type PuzzleDisplay = {
    display: string, // a name from DisplayNames (custom displays) or NumberDisplayNames (number displays)
    region: number[],
    parameters: any[] | null,
};

export type PuzzleDefinition = {
    height: number,
    width: number,
    cells: (number[] | null)[], // the numbers each cell can hold, null where there is no cell
    fixed: (number[] | null)[], // the numbers the solution must use in a cell, null if any
    taskCells: ("given" | "hidden" | null)[], // whether the task must or must not show the cell's number, null if either
    removePriority: number[], // the order in which numbers are removed from the task (see Sudoku.board.removePriority)
    clues: PuzzleClue[],
    groups: ClueGroup[], // how groups of the clues were made (see ClueGroup)
    displays: PuzzleDisplay[],
    numberDisplays: PuzzleDisplay[],
    render: {scope: {from: {y: number, x: number}, to: {y: number, x: number}} | null},
    build: {
        levels: Levels,
        require: Levels[],
        givens: {
            numbers: {min: number | null, max: number | null},
            clues: {min: number | null, max: number | null},
        },
        tries: {solution: number, taskPerSolution: number, task: number},
    },
};

export type PuzzleState = {
    // the number of each cell (hint cells included); null where there is no cell or it's empty. In a task, a cell can
    // also hold a list: its number is one of these.
    numbers: (number | number[] | null)[],
    clues: boolean[], // which clues are there
    hints: HintValues[], // the hint of each clue that is there and has a hint not saved in the board, otherwise null
};

export type PuzzleFile = {
    format: typeof PUZZLE_FORMAT,
    version: number,
    name: string | null,
    recipe?: Recipe, // how the puzzle was generated, so that another one like it can be made
    definition: PuzzleDefinition,
    solution?: PuzzleState,
    task?: PuzzleState,
};

// name lookups both ways
function inverse<F>(names: Record<string, F>): Map<F, string> {
    const map = new Map<F, string>();
    for (const name of Object.keys(names)) {
        map.set(names[name], name);
    }
    return map;
}
let solveName: Map<ClueSolve, string> | null = null;
let displayName: Map<ClueDisplay, string> | null = null;
let numberDisplayName: Map<BinaryDisplay, string> | null = null;

function nameOf<F>(map: Map<F, string>, value: F, what: string): string {
    const name = map.get(value);
    if (name === undefined) {
        throw new SudokuError("InvalidArgument", "PuzzleFiles.save", `The ${what} ${(<Function><unknown>value).name} has no name in the registry.`);
    }
    return name;
}

function byName<F>(names: Record<string, F>, name: string, what: string): F {
    if ( !Object.prototype.hasOwnProperty.call(names, name)) {
        throw new SudokuError("InvalidArgument", "PuzzleFile.load", `Unknown ${what} name: ${name}`);
    }
    return names[name];
}

function toNumbers(binary: number | null): number[] | null {
    return binary === null ? null : BinaryUtils.binary32ToNumbers(binary);
}

function toBinary(numbers: number[] | null): number | null {
    return numbers === null ? null : BinaryUtils.numbersToBinary32(numbers);
}

export class PuzzleFiles {

    // the puzzle file of a sudoku; the solution and the task are saved if the sudoku has them
    public static save(sudoku: Sudoku, recipe: Recipe | null = null): PuzzleFile {
        solveName ??= inverse<ClueSolve>(SolveNames);
        displayName ??= inverse<ClueDisplay>(DisplayNames);
        numberDisplayName ??= inverse<BinaryDisplay>(NumberDisplayNames);

        const board = sudoku.board;
        const definition: PuzzleDefinition = {
            height: sudoku.height,
            width: sudoku.width,
            cells: board.fullBinaries.map(toNumbers),
            fixed: board.defaults.solution.map(toNumbers),
            taskCells: board.defaults.task.map(value => value === null ? null : value === 1 ? "given" : "hidden"),
            removePriority: [...board.removePriority],
            clues: sudoku.clues.map(clue => ({
                solve: nameOf(solveName!, clue.solveFunction, "solve function"),
                display: nameOf(displayName!, clue.displayFunction, "display"),
                region: [...clue.region],
                levels: {...clue.levels},
                rule: clue.isRule,
                forced: clue.isForced,
                hasHint: clue.hasHint,
                hintPos: clue.hintPos,
                defaultHints: clue.defaultHintValues === null ? null : <HintValues>[...clue.defaultHintValues],
                removePriority: clue.removePriority,
                group: clue.group,
            })),
            groups: sudoku.groups.map(group => ({constraint: group.constraint, pattern: group.pattern, area: [...group.area]})),
            displays: sudoku.customDisplays.map(display => ({
                display: nameOf(displayName!, display.displayFunction, "custom display"),
                region: [...display.region],
                parameters: display.parameters,
            })),
            numberDisplays: sudoku.customBinaryDisplays.map(display => ({
                display: nameOf(numberDisplayName!, display.displayFunction, "number display"),
                region: [...display.region],
                parameters: display.parameters,
            })),
            render: {scope: sudoku.renderScope},
            build: {
                levels: {...sudoku.levels},
                require: sudoku.require.map(levels => ({...levels})),
                givens: {
                    numbers: {...sudoku.givens.binaries},
                    clues: {...sudoku.givens.clues},
                },
                tries: {...sudoku.builderTries},
            },
        };

        const file: PuzzleFile = {
            format: PUZZLE_FORMAT,
            version: PUZZLE_VERSION,
            name: sudoku.name,
            ...(recipe === null ? {} : {recipe}),
            definition,
        };
        if (sudoku.hasSolution) {
            file.solution = PuzzleFiles.saveState(sudoku, sudoku.solution, false);
        }
        if (sudoku.hasTask) {
            file.task = PuzzleFiles.saveState(sudoku, sudoku.task, true);
        }
        return file;
    }

    // the sudoku of a puzzle file, with its solution and task if the file has them
    public static load(file: PuzzleFile): Sudoku {
        if (file.format !== PUZZLE_FORMAT) {
            throw new SudokuError("InvalidArgument", "PuzzleFiles.load", `Not a puzzle file: ${file.format}`);
        }
        if (file.version !== PUZZLE_VERSION) {
            throw new SudokuError("InvalidArgument", "PuzzleFiles.load", `Unsupported puzzle file version: ${file.version}`);
        }
        const definition = file.definition;
        const sudoku = new Sudoku(definition.height, definition.width);
        sudoku.name = file.name;
        sudoku.setRenderScope(definition.render.scope);

        const cellCount = definition.height * definition.width;
        for (const [what, list] of <[string, unknown[]][]>[["cells", definition.cells], ["fixed", definition.fixed],
            ["taskCells", definition.taskCells], ["removePriority", definition.removePriority]]) {
            if (list.length !== cellCount) {
                throw new SudokuError("InvalidArgument", "PuzzleFiles.load", `definition.${what} must have one entry per cell (${cellCount}).`);
            }
        }
        const area = ArrayUtils.createArray1dIncremented(cellCount, 0, 1);
        sudoku.updateBoardPreset("fullBinary", area, definition.cells.map(toBinary));
        sudoku.updateBoardPreset("solution", area, definition.fixed.map(toBinary));
        sudoku.updateBoardPreset("task", area, definition.taskCells.map(value => value === null ? null : value === "given" ? 1 : 0));
        sudoku.updateRemovePriority(area, definition.removePriority);

        for (const clue of definition.clues) {
            sudoku.addClue(clue.region, {
                solve: byName(SolveNames, clue.solve, "solve function"),
                display: byName(DisplayNames, clue.display, "display"),
                levels: clue.levels,
                isRule: clue.rule,
                isForced: clue.forced,
                hasHint: clue.hasHint,
                hintPos: clue.hintPos,
                defaultHintValues: clue.defaultHints,
                removePriority: clue.removePriority,
                group: clue.group,
            });
        }
        for (const group of definition.groups) {
            if ( !(group.constraint in ConstraintNames) || !(group.pattern in Patterns)) {
                throw new SudokuError("InvalidArgument", "PuzzleFiles.load", `Unknown group constraint or pattern: ${group.constraint}, ${group.pattern}.`);
            }
            sudoku.groups.push({constraint: group.constraint, pattern: group.pattern, area: [...group.area]});
        }
        for (const clue of definition.clues) {
            if (clue.group !== null && (clue.group < 0 || clue.group >= definition.groups.length)) {
                throw new SudokuError("InvalidArgument", "PuzzleFiles.load", `A clue's group (${clue.group}) isn't in definition.groups.`);
            }
        }
        for (const display of definition.displays) {
            sudoku.addCustomDisplay(byName(DisplayNames, display.display, "custom display"), display.region, display.parameters);
        }
        for (const display of definition.numberDisplays) {
            sudoku.addBinaryDisplay(byName(NumberDisplayNames, display.display, "number display"), display.region, display.parameters);
        }

        const build = definition.build;
        sudoku.updateLevels(build.levels);
        sudoku.updateRequire(build.require);
        sudoku.updateGivens("binaries", build.givens.numbers.min, build.givens.numbers.max);
        sudoku.updateGivens("clues", build.givens.clues.min, build.givens.clues.max);
        sudoku.updateBuilderTries(build.tries.solution, build.tries.taskPerSolution, build.tries.task);

        if (file.solution !== undefined) {
            sudoku.solution = PuzzleFiles.loadState(sudoku, file.solution);
            sudoku.hasSolution = true;
        }
        if (file.task !== undefined) {
            sudoku.task = PuzzleFiles.loadState(sudoku, file.task);
            sudoku.hasTask = true;
            if (sudoku.hasSolution) {
                sudoku.solutionWithTaskClues = sudoku.task.deepcopy();
                sudoku.solutionWithTaskClues.board = ArrayUtils.deepcopy(sudoku.solution.board);
            }
            // the margin around the grid only depends on the hints of the task (see SudokuUtils.getRenderMargins)
            sudoku.setRenderMargin(SudokuUtils.getRenderMargins(sudoku));
        }
        return sudoku;
    }

    // the sudoku of a puzzle file with what the file doesn't have yet:
    //   only a definition: a solution and a task are built
    //   a definition and a solution: a task is built from the solution (also when newTask is set and there is a task)
    //   a definition and a task without a solution (a hand-made task): the solution is found, and the task must have
    //     exactly one solution
    //   a definition, a solution and a task: nothing is built
    //   solutionOnly: only a solution is built, from the definition (any solution or task of the file is left out)
    // If building doesn't succeed (within the builder tries), the sudoku has no task (with solutionOnly: no solution).
    // resolveRepeats: first switch the clues whose numbers can't repeat to their stronger solve (see Repeats)
    public static build(file: PuzzleFile, newTask: boolean = false, resolveRepeats: boolean = false, solutionOnly: boolean = false): Sudoku {
        const sudoku = PuzzleFiles.load(solutionOnly ? {...file, solution: undefined, task: undefined} : file);
        if (resolveRepeats) {
            Repeats.resolve(sudoku);
        }
        if (solutionOnly) {
            Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            return sudoku;
        }
        if ( !sudoku.hasSolution && !sudoku.hasTask) {
            Builder.build(sudoku);
        } else if (sudoku.hasSolution && ( !sudoku.hasTask || newTask)) {
            Builder.build(sudoku, Builder.flags.BUILD_ONLY_TASK);
        } else if ( !sudoku.hasSolution) {
            PuzzleFiles.solveTask(sudoku);
        }
        if (sudoku.hasTask) {
            sudoku.setRenderMargin(SudokuUtils.getRenderMargins(sudoku));
        }
        return sudoku;
    }

    // finds the solution of a hand-made task
    private static solveTask(sudoku: Sudoku): void {
        const solutions = Solver.findSolutions(sudoku.task, 2);
        if (solutions.length !== 1) {
            throw new SudokuError("InvalidArgument", "PuzzleFiles.build", solutions.length === 0
                ? "The task has no solution." : "The task has more than one solution.");
        }
        const solution = Builder.solution.getEmptyState(sudoku);
        solution.board = ArrayUtils.deepcopy(solutions[0].board);
        Solver.solve(solution, {normal: "doubles"}); // the hints of the rules
        sudoku.solution = solution;
        sudoku.hasSolution = true;
        sudoku.solutionWithTaskClues = sudoku.task.deepcopy();
        sudoku.solutionWithTaskClues.board = ArrayUtils.deepcopy(solution.board);
    }

    // the text of a puzzle file: fields with their default value are left out, a per-cell or per-clue list whose
    // entries are all the same is written as that value, a clue or display takes one line, and a per-cell list one
    // line per row of the grid
    public static write(file: PuzzleFile): string {
        const defaults = puzzleDefaults(file.version);
        const cellCount = file.definition.height * file.definition.width;
        const compact: any = JSON.parse(JSON.stringify(file));
        const definition = compact.definition;
        for (const key of PER_CELL_DEFINITION_LISTS) {
            definition[key] = compactList(definition[key]);
        }
        definition.clues = definition.clues.map((clue: any) => withoutDefaults(clue, defaults.clue));
        definition.displays = definition.displays.map((display: any) => withoutDefaults(display, defaults.display));
        definition.numberDisplays = definition.numberDisplays.map((display: any) => withoutDefaults(display, defaults.display));
        compact.definition = withoutDefaults(definition, defaults.definition);
        for (const part of ["solution", "task"]) {
            if (compact[part] !== undefined) {
                for (const key of Object.keys(compact[part])) {
                    compact[part][key] = compactList(compact[part][key], key === "numbers" ? "maybe" : key === "hints");
                }
            }
        }
        const top = withoutDefaults(compact, defaults.file);
        return format(top, "", [], file.definition.width, cellCount) + "\n";
    }

    // the full form of the text of a puzzle file (see write)
    public static read(text: string): PuzzleFile {
        const file: any = JSON.parse(text);
        if (file === null || typeof file !== "object" || file.format !== PUZZLE_FORMAT) {
            throw new SudokuError("InvalidArgument", "PuzzleFiles.read", "Not a puzzle file.");
        }
        if (typeof file.version !== "number" || file.version > PUZZLE_VERSION) {
            throw new SudokuError("InvalidArgument", "PuzzleFiles.read", `Unsupported puzzle file version: ${file.version}`);
        }
        const defaults = puzzleDefaults(file.version);
        const full: any = withDefaults(file, defaults.file);
        const definition = full.definition = withDefaults(full.definition, defaults.definition);
        const cellCount = definition.height * definition.width;
        definition.cells = expandList(definition.cells, cellCount, true, "definition.cells");
        definition.fixed = expandList(definition.fixed, cellCount, true, "definition.fixed");
        definition.taskCells = expandList(definition.taskCells, cellCount, false, "definition.taskCells");
        definition.removePriority = expandList(definition.removePriority, cellCount, false, "definition.removePriority");
        // version 1: a clue's "rule" was called "default" (renamed in place, then the defaults of version 2)
        const renamed = (clue: any) => {
            const result: any = {};
            for (const key of Object.keys(clue)) {
                result[key === "default" ? "rule" : key] = clue[key];
            }
            return result;
        };
        definition.clues = definition.clues.map((clue: any) => file.version < 2
            ? withDefaults(renamed(clue), puzzleDefaults(2).clue) : withDefaults(clue, defaults.clue));
        full.version = PUZZLE_VERSION;
        definition.displays = definition.displays.map((display: any) => withDefaults(display, defaults.display));
        definition.numberDisplays = definition.numberDisplays.map((display: any) => withDefaults(display, defaults.display));
        const clueCount = definition.clues.length;
        for (const part of ["solution", "task"]) {
            const state = full[part];
            if (state !== undefined) {
                state.numbers = expandList(state.numbers, cellCount, "maybe", part + ".numbers");
                state.clues = expandList(state.clues, clueCount, false, part + ".clues");
                state.hints = expandList(state.hints, clueCount, true, part + ".hints");
            }
        }
        return full;
    }

    // isTask: an empty cell (all its numbers possible) is saved as null
    private static saveState(sudoku: Sudoku, state: State, isTask: boolean): PuzzleState {
        const numbers = state.board.map((binary, i) => {
            const full = sudoku.board.fullBinaries[i];
            if (binary === null || full === null) {
                return null;
            }
            if (isTask && binary === full && !BinaryUtils.has1Bit32(binary)) {
                return null;
            }
            if ( !BinaryUtils.has1Bit32(binary)) {
                if (isTask && binary !== 0) {
                    return BinaryUtils.binary32ToNumbers(binary);
                }
                throw new SudokuError("Internal", "PuzzleFiles.saveState", `Cell ${i} has more than one number in a solution, or none.`);
            }
            return BinaryUtils.binary32ToNumbers(binary)[0];
        });
        const hints = sudoku.clues.map((clue, i) => {
            const hint = state.hints[i] ?? null;
            const expected = (state.cluesArePresent[i] ?? false) && clue.hasHint;
            if ((hint !== null) !== expected) {
                throw new SudokuError("Internal", "PuzzleFiles.saveState", `Clue ${i} ${hint === null ? "has no" : "has a"} hint, but it ${expected ? "should" : "shouldn't"}.`);
            }
            if (hint === null || hint.isSavedInBoard) {
                return null;
            }
            const values = hint.getHintValues(state.board, null);
            return values === null ? null : <HintValues>[...values];
        });
        return {numbers, clues: sudoku.clues.map((clue, i) => state.cluesArePresent[i] ?? false), hints};
    }

    private static loadState(sudoku: Sudoku, saved: PuzzleState): State {
        const cellCount = sudoku.height * sudoku.width;
        if (saved.numbers.length !== cellCount || saved.clues.length !== sudoku.clues.length || saved.hints.length !== sudoku.clues.length) {
            throw new SudokuError("InvalidArgument", "PuzzleFiles.loadState", "A solution or a task must have one number per cell and one entry per clue.");
        }
        const board = saved.numbers.map((number, i) => {
            const full = sudoku.board.fullBinaries[i];
            if (full === null) {
                return null;
            }
            return number === null ? full : Array.isArray(number) ? BinaryUtils.numbersToBinary32(number) : BinaryUtils.numberToBinary32(number);
        });
        const hints = sudoku.clues.map((clue, i) => saved.clues[i] && clue.hasHint ? new Hint(clue.hintIsSavedInBoard, saved.hints[i]) : null);
        return new State(sudoku, board, [...saved.clues], hints);
    }
}

const PER_CELL_DEFINITION_LISTS = ["cells", "fixed", "taskCells", "removePriority"];

function same(a: unknown, b: unknown): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

// a list whose entries are all the same becomes that entry
// a list as written: a single value if every entry is the same. When an entry may or may not be a list
// (entryIsList "maybe", e.g. the numbers of a task), a list of the same lists stays whole, so that read can tell them
// apart.
function compactList(list: unknown[], entryIsList: boolean | "maybe" = false): unknown {
    if (list.length === 0 || !list.every(entry => same(entry, list[0])) || (entryIsList === "maybe" && Array.isArray(list[0]))) {
        return list;
    }
    return list[0];
}

// the list of count entries that value stands for: the list itself, or one value for every entry. When an entry can
// itself be a list (entryIsList), the value is the whole list only if its entries are lists or null; when it may or
// may not be one ("maybe"), only if it has count entries.
function expandList(value: unknown, count: number, entryIsList: boolean | "maybe", what: string): unknown[] {
    const isWholeList = Array.isArray(value) && (entryIsList === "maybe" ? value.length === count
        : !entryIsList || value.every(entry => entry === null || Array.isArray(entry)));
    if ( !isWholeList) {
        return Array.from({length: count}, () => JSON.parse(JSON.stringify(value)));
    }
    if ((<unknown[]>value).length !== count) {
        throw new SudokuError("InvalidArgument", "PuzzleFiles.read", `${what} must have ${count} entries or be a single value.`);
    }
    return <unknown[]>value;
}

function isPlainObject(value: unknown): value is {[key: string]: unknown} {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

// the fields that differ from their defaults; an object default with fields (e.g. build.givens) is compared field by field
function withoutDefaults(value: {[key: string]: any}, defaults: {[key: string]: any}): {[key: string]: any} {
    const result: {[key: string]: any} = {};
    for (const key of Object.keys(value)) {
        if ( !(key in defaults)) {
            result[key] = value[key];
        } else if (isPlainObject(defaults[key]) && Object.keys(defaults[key]).length > 0 && isPlainObject(value[key])) {
            const rest = withoutDefaults(value[key], defaults[key]);
            if (Object.keys(rest).length > 0) {
                result[key] = rest;
            }
        } else if ( !same(value[key], defaults[key])) {
            result[key] = value[key];
        }
    }
    return result;
}

// the value with its missing fields taken from the defaults
function withDefaults(value: {[key: string]: any}, defaults: {[key: string]: any}): {[key: string]: any} {
    const result: {[key: string]: any} = {...value};
    for (const key of Object.keys(defaults)) {
        if ( !(key in result)) {
            result[key] = JSON.parse(JSON.stringify(defaults[key]));
        } else if (isPlainObject(defaults[key]) && Object.keys(defaults[key]).length > 0 && isPlainObject(result[key])) {
            result[key] = withDefaults(result[key], defaults[key]);
        }
    }
    return result;
}

// JSON on one line, with spaces after commas and colons
function inline(value: unknown): string {
    if (Array.isArray(value)) {
        return "[" + value.map(inline).join(", ") + "]";
    }
    if (isPlainObject(value)) {
        return "{" + Object.keys(value).map(key => JSON.stringify(key) + ": " + inline(value[key])).join(", ") + "}";
    }
    return JSON.stringify(value);
}

const ONE_PER_LINE = ["clues", "groups", "displays", "numberDisplays"];
const PER_CELL = ["cells", "fixed", "taskCells", "removePriority", "numbers"];

// an indented object, with the lists written as described in PuzzleFiles.write
function format(value: unknown, indent: string, path: string[], width: number, cellCount: number): string {
    const key = path[path.length - 1];
    const inner = indent + "  ";
    if (Array.isArray(value)) {
        if (ONE_PER_LINE.includes(key) && path[path.length - 2] === "definition" && value.length > 0) {
            return "[\n" + value.map(entry => inner + inline(entry)).join(",\n") + "\n" + indent + "]";
        }
        if (PER_CELL.includes(key) && value.length === cellCount && cellCount > width) {
            const rows: string[] = [];
            for (let i = 0; i < value.length; i += width) {
                rows.push(inner + value.slice(i, i + width).map(inline).join(", "));
            }
            return "[\n" + rows.join(",\n") + "\n" + indent + "]";
        }
        return inline(value);
    }
    if (isPlainObject(value) && Object.keys(value).length > 0 && key !== "levels" && key !== "scope") {
        const fields = Object.keys(value).map(field => inner + JSON.stringify(field) + ": " + format(value[field], inner, path.concat(field), width, cellCount));
        return "{\n" + fields.join(",\n") + "\n" + indent + "}";
    }
    return inline(value);
}
