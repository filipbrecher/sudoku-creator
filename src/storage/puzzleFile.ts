import { Builder } from "../engine/builder.js";
import { Levels } from "../engine/levels.js";
import { SudokuError } from "../errors.js";
import { Hint } from "../model/hint.js";
import { State } from "../model/state.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { BinaryDisplay, ClueDisplay, ClueSolve, HintValues } from "../model/types.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { DisplayNames, NumberDisplayNames, SolveNames } from "./registry.js";

// The puzzle file: a puzzle's definition (the grid, its clues and what the builder should aim for), and optionally
// its solution and its task. Everything is listed in full: one entry per cell or per clue, numbers as plain lists
// (never ranges), and functions by their names in the registry.
//   definition only: can be built (a solution, then a task)
//   definition and solution: a new task can be built from the solution
//   definition, solution and task: a finished puzzle

export const PUZZLE_FORMAT = "sudoku-creator/puzzle";
export const PUZZLE_VERSION = 1;

// how a puzzle was generated, so that another one like it can be made
export type Recipe = {
    generator: string,
    args: unknown[],
    seed?: number,
};

export type PuzzleClue = {
    solve: string, // a name from SolveNames
    display: string, // a name from DisplayNames
    region: number[],
    levels: Levels,
    default: boolean,
    forced: boolean,
    hasHint: boolean,
    hintPos: number | null, // the cell that holds the hint, if it's saved in the board
    defaultHints: HintValues,
    removePriority: number,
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
        tries?: {solution: number, taskPerSolution: number, task: number}, // the builder's defaults if left out
    },
};

export type PuzzleState = {
    numbers: (number | null)[], // the number of each cell (hint cells included); null where there is no cell or it's empty
    clues: boolean[], // which clues are there
    hints: HintValues[], // the hint of each clue that is there and has a hint not saved in the board, otherwise null
};

export type PuzzleFile = {
    format: typeof PUZZLE_FORMAT,
    version: number,
    name: string | null,
    recipe?: Recipe,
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
                default: clue.isDefault,
                forced: clue.isForced,
                hasHint: clue.hasHint,
                hintPos: clue.hintPos,
                defaultHints: clue.defaultHintValues === null ? null : <HintValues>[...clue.defaultHintValues],
                removePriority: clue.removePriority,
            })),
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
            },
        };
        const tries = sudoku.builderTries;
        const defaults = Builder.defaultTries;
        if (tries.solution !== defaults.SOLUTION || tries.taskPerSolution !== defaults.TASK_PER_SOLUTION || tries.task !== defaults.TASK) {
            definition.build.tries = {...tries};
        }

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
                isDefault: clue.default,
                isForced: clue.forced,
                hasHint: clue.hasHint,
                hintPos: clue.hintPos,
                defaultHintValues: clue.defaultHints,
                removePriority: clue.removePriority,
            });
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
        if (build.tries !== undefined) {
            sudoku.updateBuilderTries(build.tries.solution, build.tries.taskPerSolution, build.tries.task);
        }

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
                throw new SudokuError("Internal", "PuzzleFiles.saveState", `Cell ${i} has more than one number in a ${isTask ? "task" : "solution"}.`);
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
            return number === null ? full : BinaryUtils.numberToBinary32(number);
        });
        const hints = sudoku.clues.map((clue, i) => saved.clues[i] && clue.hasHint ? new Hint(clue.hintIsSavedInBoard, saved.hints[i]) : null);
        return new State(sudoku, board, [...saved.clues], hints);
    }
}
