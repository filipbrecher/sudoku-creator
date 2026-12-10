import type { PuzzleClue, PuzzleDisplay, PuzzleFile } from "../storage/puzzleFile.js";
import { MAX_NUMBER } from "./puzzle.js";

// Sets of clues (Clues mode, "Sets of clues"): several clues placed together on a square of cells, such as the rows,
// columns and boxes of a sudoku. Only the editor uses them; they place ordinary clues (and drawings), which can then
// be changed one by one.

export type ClueSetOption = {value: string, label: string};

export type ClueSet = {
    name: string,
    label: string,
    help: string,
    // the choices for a square of this size (e.g. the boxes of a sudoku); none: the set has no choice
    options: (size: number) => ClueSetOption[],
    // the clues and drawings on the square (its cells row by row, size x size)
    make: (square: number[], size: number, option: string) => {clues: PuzzleClue[], displays: PuzzleDisplay[]},
};

const LEVELS: PuzzleClue["levels"] = {normal: "triples"}; // as the templates have them

function normal(region: number[], display: string): PuzzleClue {
    return {solve: "normal", display, region, levels: {...LEVELS}, default: true, forced: true, hasHint: false, hintPos: null,
        defaultHints: null, removePriority: 2, group: null};
}

// the boxes of a size x size square: every height x width with height * width = size (the most square first, taller
// ones after their wider twin)
function boxOptions(size: number): ClueSetOption[] {
    const options: ClueSetOption[] = [];
    for (let height = 1; height <= size; height++) {
        if (size % height === 0 && height !== 1 && height !== size) {
            options.push({value: `${height}x${size / height}`, label: `${height}x${size / height} boxes`});
        }
    }
    const squareness = (option: ClueSetOption) => {
        const [height, width] = option.value.split("x").map(Number);
        return Math.abs(height - width) * 2 + (height > width ? 1 : 0);
    };
    options.sort((a, b) => squareness(a) - squareness(b));
    options.push({value: "none", label: "no boxes (rows and columns only)"});
    return options;
}

export const CLUE_SETS: ClueSet[] = [
    {
        name: "sudoku",
        label: "Sudoku: rows, columns and boxes",
        help: "The rows and columns (not drawn), the boxes (bold borders) and the border of a square of cells, as the templates have them.",
        options: boxOptions,
        make: (square, size, option) => {
            const at = (y: number, x: number) => square[y * size + x];
            const range = (n: number) => Array.from({length: n}, (_, i) => i);
            const clues = [
                ...range(size).map(y => normal(range(size).map(x => at(y, x)), "none")),
                ...range(size).map(x => normal(range(size).map(y => at(y, x)), "none")),
            ];
            if (option !== "none") {
                const [height, width] = option.split("x").map(Number);
                for (let top = 0; top < size; top += height) {
                    for (let left = 0; left < size; left += width) {
                        const box: number[] = [];
                        for (let y = top; y < top + height; y++) {
                            for (let x = left; x < left + width; x++) {
                                box.push(at(y, x));
                            }
                        }
                        clues.push(normal(box, "normal"));
                    }
                }
            }
            return {clues, displays: [{display: "border.area", region: [...square], parameters: null}]};
        },
    },
    {
        name: "diagonals",
        label: "Both diagonals (sudoku X)",
        help: "The two main diagonals of a square of cells, drawn as lines: numbers can't repeat on them.",
        options: () => [],
        make: (square, size) => {
            const range = Array.from({length: size}, (_, i) => i);
            return {
                clues: [normal(range.map(i => square[i * size + i]), "line.diagonal"), normal(range.map(i => square[i * size + size - 1 - i]), "line.diagonal")],
                displays: [],
            };
        },
    },
];

// the selected cells as a square (row by row) and its size, or what is wrong with them
export function squareOf(file: PuzzleFile, cells: number[]): {square: number[], size: number} | {error: string} {
    const width = file.definition.width;
    if (cells.length === 0) {
        return {error: "Select a square of cells first."};
    }
    const ys = cells.map(id => Math.floor(id / width)), xs = cells.map(id => id % width);
    const top = Math.min(...ys), left = Math.min(...xs);
    const height = Math.max(...ys) - top + 1, width2 = Math.max(...xs) - left + 1;
    if (height !== width2) {
        return {error: `The selection is ${height}x${width2}: select a square of cells.`};
    }
    const square: number[] = [];
    for (let y = top; y < top + height; y++) {
        for (let x = left; x < left + height; x++) {
            square.push(y * width + x);
        }
    }
    const selected = new Set(cells);
    if (cells.length !== square.length || square.some(id => !selected.has(id) || file.definition.cells[id] === null)) {
        return {error: `Select a whole square: every cell of the ${height}x${height} square, and only those (all of them cells).`};
    }
    if (height > MAX_NUMBER) {
        return {error: `A square can be at most ${MAX_NUMBER}x${MAX_NUMBER}.`};
    }
    return {square, size: height};
}
