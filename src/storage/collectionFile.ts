import { SudokuError } from "../errors.js";
import { Sudoku } from "../model/sudoku.js";
import { PuzzleFile, PuzzleFiles } from "./puzzleFile.js";
import { Recipe, Recipes } from "./recipe.js";

// A collection: a named list of puzzles, each a puzzle file (its path from the project's root, or the puzzle file
// itself) or a recipe. How the puzzles are printed isn't part of it.

export const COLLECTION_FORMAT = "sudoku-creator/collection";
export const COLLECTION_VERSION = 1;

export type CollectionEntry = {file: string} | {puzzle: PuzzleFile} | {recipe: Recipe};

export type CollectionFile = {
    format: typeof COLLECTION_FORMAT,
    version: number,
    name: string | null,
    puzzles: CollectionEntry[],
};

export class CollectionFiles {
    public static read(text: string): CollectionFile {
        const file: any = JSON.parse(text);
        if (file === null || typeof file !== "object" || file.format !== COLLECTION_FORMAT) {
            throw new SudokuError("InvalidArgument", "CollectionFiles.read", "Not a collection file.");
        }
        if (typeof file.version !== "number" || file.version > COLLECTION_VERSION) {
            throw new SudokuError("InvalidArgument", "CollectionFiles.read", `Unsupported collection file version: ${file.version}`);
        }
        if ( !Array.isArray(file.puzzles)) {
            throw new SudokuError("InvalidArgument", "CollectionFiles.read", "A collection must have a list of puzzles.");
        }
        // a puzzle file in it is read as one (with everything it left out)
        const puzzles = file.puzzles.map((entry: any) => entry !== null && typeof entry === "object" && "puzzle" in entry
            ? {puzzle: PuzzleFiles.read(JSON.stringify(entry.puzzle))} : entry);
        return {format: COLLECTION_FORMAT, version: file.version, name: file.name ?? null, puzzles};
    }

    // one entry per line; a puzzle file in it as PuzzleFiles writes it
    public static write(collection: CollectionFile): string {
        const puzzles = collection.puzzles.map(entry => "puzzle" in entry
            ? `    {"puzzle": ${PuzzleFiles.write(entry.puzzle).trim().split("\n").join("\n    ")}}`
            : "    " + inline(entry)).join(",\n");
        return `{\n  "format": ${JSON.stringify(collection.format)},\n  "version": ${collection.version},\n`
            + `  "name": ${JSON.stringify(collection.name)},\n  "puzzles": [\n${puzzles}\n  ]\n}\n`;
    }

    // the paths of the puzzle files of the collection (to load them before building)
    public static paths(collection: CollectionFile): string[] {
        const paths: string[] = [];
        for (const entry of collection.puzzles) {
            if ("file" in entry) {
                paths.push(entry.file);
            }
        }
        return paths;
    }

    // the sudokus of the collection: a puzzle file is built with what it's missing (see PuzzleFiles.build), a recipe
    // is run; readFile gives the text of a puzzle file by its path. A puzzle that couldn't be built has no task.
    public static build(collection: CollectionFile, readFile: (path: string) => string): Sudoku[] {
        const sudokus: Sudoku[] = [];
        for (const entry of collection.puzzles) {
            if ("file" in entry) {
                sudokus.push(PuzzleFiles.build(PuzzleFiles.read(readFile(entry.file))));
            } else if ("puzzle" in entry) {
                sudokus.push(PuzzleFiles.build(PuzzleFiles.read(JSON.stringify(entry.puzzle))));
            } else if ("recipe" in entry) {
                const sudoku = Recipes.run(entry.recipe);
                if (sudoku !== null) {
                    sudokus.push(sudoku);
                }
            } else {
                throw new SudokuError("InvalidArgument", "CollectionFiles.build", "A collection entry must have a file, a puzzle or a recipe.");
            }
        }
        return sudokus;
    }
}

// JSON on one line, with spaces after commas and colons
function inline(value: unknown): string {
    if (Array.isArray(value)) {
        return "[" + value.map(inline).join(", ") + "]";
    }
    if (value !== null && typeof value === "object") {
        const object = <{[key: string]: unknown}>value;
        return "{" + Object.keys(object).map(key => JSON.stringify(key) + ": " + inline(object[key])).join(", ") + "}";
    }
    return JSON.stringify(value);
}
