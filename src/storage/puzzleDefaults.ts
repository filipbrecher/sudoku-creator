import { SudokuError } from "../errors.js";

export const PUZZLE_FORMAT = "sudoku-creator/puzzle";
// 2: a clue's "default" is called "rule" (files of version 1 are read as version 2)
export const PUZZLE_VERSION = 2;

// The values of the fields a puzzle file can leave out (see PuzzleFiles.write and PuzzleFiles.read). A file of
// version v uses the defaults of the highest version listed here that isn't above v, so a new file version only
// needs an entry when one of its defaults changes. Never change an existing entry: files of that version would
// load differently.
//
// A list with one entry per cell or per clue can also be written as a single value, which then stands for every
// entry (e.g. "taskCells": "hidden"), so the defaults of those lists are single values too.
export const PuzzleDefaults: {[version: number]: {[field: string]: unknown}} = {
    1: {
        file: {
            name: null,
        },
        definition: {
            fixed: null,
            taskCells: null,
            removePriority: 1,
            groups: [],
            displays: [],
            numberDisplays: [],
            render: {scope: null},
            build: {
                levels: {},
                require: [],
                givens: {
                    numbers: {min: null, max: null},
                    clues: {min: null, max: null},
                },
                tries: {solution: 200, taskPerSolution: 10, task: 500},
            },
        },
        clue: {
            display: "none",
            levels: {},
            default: false,
            forced: false,
            hasHint: false,
            hintPos: null,
            defaultHints: null,
            removePriority: 2,
            group: null,
        },
        display: {
            parameters: null,
        },
    },
    2: {
        file: {
            name: null,
        },
        definition: {
            fixed: null,
            taskCells: null,
            removePriority: 1,
            groups: [],
            displays: [],
            numberDisplays: [],
            render: {scope: null},
            build: {
                levels: {},
                require: [],
                givens: {
                    numbers: {min: null, max: null},
                    clues: {min: null, max: null},
                },
                tries: {solution: 200, taskPerSolution: 10, task: 500},
            },
        },
        clue: {
            display: "none",
            levels: {},
            rule: false,
            forced: false,
            hasHint: false,
            hintPos: null,
            defaultHints: null,
            removePriority: 2,
            group: null,
        },
        display: {
            parameters: null,
        },
    },
};

export function puzzleDefaults(version: number): {[field: string]: any} {
    let best: number | null = null;
    for (const key of Object.keys(PuzzleDefaults)) {
        const listed = Number(key);
        if (listed <= version && (best === null || listed > best)) {
            best = listed;
        }
    }
    if (best === null) {
        throw new SudokuError("InvalidArgument", "puzzleDefaults", `No puzzle file defaults for version ${version}.`);
    }
    return PuzzleDefaults[best];
}
