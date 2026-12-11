import { Catalog, catalog, knownNames } from "../catalog/catalog.js";
import { checkArgs, GeneratorDescriptions } from "../catalog/generators.js";
import { SudokuError } from "../errors.js";
import { Log } from "../log.js";
import { State } from "../model/state.js";
import { Renderer } from "../rendering/renderer.js";
import { Scene } from "../rendering/scene.js";
import { Main } from "../main.js";
import { CollectionFile, CollectionFiles } from "../storage/collectionFile.js";
import { PuzzleFile, PuzzleFiles } from "../storage/puzzleFile.js";
import { Recipe, Recipes } from "../storage/recipe.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Constraint, ConstraintNames } from "../storage/registry.js";
import type { HintFormat } from "../constraints/hintFormat.js";
import { HintValues } from "../model/types.js";
import { Levels } from "./levels.js";
import { Repeats } from "./repeats.js";
import { Solver } from "./solver.js";
import { solutionHints } from "./solutionHints.js";
import { VariantOptions, addVariantToFile } from "./variantRequest.js";

// What the engine is asked (by a page, through engineWorker.ts): puzzles go in and out as puzzle files.
// Before building or solving, the clues whose numbers can't repeat get their stronger solve (see Repeats), so a page
// can always send the general solve (".digitsRepeat").
//   build: builds what the file doesn't have yet (see PuzzleFiles.build); newTask: a new task for its solution;
//     solutionOnly: only a solution (built: whether there is one)
//   validate: how many solutions the file's task has, and the solution if it is one. It looks for one more solution
//     than it returns, at least two: solutionCount is how many it found (atLeast: it stopped looking, there may be
//     more). solutions: how many of them to return when there is more than one (default none).
//   candidates: the numbers each cell of the file's task can still be after solving it at the given levels (the
//     puzzle's own levels if null), null where there is no cell
//   draw: the scene of the file's task, solution, or solution with the task's clues, at a cell size in px
//   generate: runs a recipe (a generator and its arguments, checked first): the puzzle file it made, with the recipe,
//     or null if it made none (no puzzle, or no task within its tries)
//   catalog: what an editor can put into a puzzle (see catalog/catalog.ts)
//   main: what Main.main says to print (its sudokus as puzzle files), or null
//   read: the puzzle file of a text (checked by loading it); write: the text of a puzzle file
//   readCollection, writeCollection: the same for a collection (the puzzle files in it are read as such)
//   solutionHints: the hint of every clue for the file's solution (see solutionHints.ts)
//   addVariant: the file with a variant's clues added on an area (see variantRequest.ts): how many it added, or what
//     went wrong (then the file is unchanged)
export type EngineRequest =
    | {id: number, type: "build", file: PuzzleFile, newTask?: boolean, solutionOnly?: boolean}
    | {id: number, type: "validate", file: PuzzleFile, solutions?: number}
    // (exact: every number some solution has, guessing as much as it takes, instead of the levels' strategies)
    | {id: number, type: "candidates", file: PuzzleFile, levels?: Levels | null, exact?: boolean}
    // (unknownHints: draw the clues whose hint isn't known with a placeholder, see UnknownHints)
    | {id: number, type: "draw", file: PuzzleFile, state: "task" | "solution" | "solutionWithTaskClues", cellSize: number, unknownHints?: boolean}
    | {id: number, type: "generate", recipe: Recipe}
    | {id: number, type: "catalog"}
    | {id: number, type: "main"}
    | {id: number, type: "read", text: string}
    | {id: number, type: "write", file: PuzzleFile}
    | {id: number, type: "readCollection", text: string}
    | {id: number, type: "writeCollection", collection: CollectionFile}
    | {id: number, type: "addVariant", file: PuzzleFile, variant: string, area: number[], options: VariantOptions}
    | {id: number, type: "solutionHints", file: PuzzleFile};

export type EngineResult =
    | {type: "build", file: PuzzleFile, built: boolean}
    | {type: "validate", solutionCount: number, atLeast: boolean, solution: (number | null)[] | null, solutions: (number | null)[][]}
    | {type: "candidates", numbers: (number[] | null)[]}
    | {type: "draw", scene: Scene, grid: DrawnGrid, unknownHints: number} // (unknownHints: how many clues have a hint not known)
    | {type: "generate", file: PuzzleFile | null}
    | {type: "catalog", catalog: Catalog}
    | {type: "main", print: {collection: string | null, files: PuzzleFile[], place: string | null, solutions: boolean} | null}
    | {type: "read", file: PuzzleFile}
    | {type: "write", text: string}
    | {type: "addVariant", file: PuzzleFile, added: number, problem: string | null}
    | {type: "solutionHints", hints: HintValues[]}
    | {type: "readCollection", collection: CollectionFile}
    | {type: "writeCollection", text: string};

// where the cells are in a drawn scene: cell (y, x) of the render scope (from-to, in cells of the grid) has its
// top-left corner at (left + (x - from.x) * cellSize, top + (y - from.y) * cellSize)
export type DrawnGrid = {left: number, top: number, cellSize: number, from: {y: number, x: number}, to: {y: number, x: number}};

// the log entries of a request (info and warnings), without their data, so they can be sent to the page
export type EngineLogEntry = {level: string, where: string, message: string, error: {kind: string, message: string} | null};

export type EngineAnswer = {id: number, log: EngineLogEntry[]}
    & ({result: EngineResult, error?: undefined} | {result?: undefined, error: {kind: string, message: string}});

export class Engine {

    public static handle(request: EngineRequest): EngineAnswer {
        let result: EngineResult | null = null;
        let error: {kind: string, message: string} | null = null;
        const [, entries] = Log.collect(() => {
            try {
                result = Engine.run(request);
            } catch (thrown) {
                error = thrown instanceof SudokuError ? {kind: thrown.kind, message: thrown.message}
                    : {kind: "Internal", message: String(thrown)};
            }
        });
        const log = entries.filter(entry => entry.level !== "debug").map(entry => ({
            level: entry.level,
            where: entry.where,
            message: entry.message,
            error: entry.error === null ? null : {kind: entry.error.kind, message: entry.error.message},
        }));
        return error !== null ? {id: request.id, log, error} : {id: request.id, log, result: result!};
    }

    private static run(request: EngineRequest): EngineResult {
        switch (request.type) {
            case "build": {
                const solutionOnly = request.solutionOnly ?? false;
                const sudoku = PuzzleFiles.build(request.file, {newTask: request.newTask, resolveRepeats: true, solutionOnly});
                return {type: "build", file: PuzzleFiles.save(sudoku, request.file.recipe ?? null), built: solutionOnly ? sudoku.hasSolution : sudoku.hasTask};
            }
            case "validate": {
                const sudoku = PuzzleFiles.load(request.file);
                Repeats.resolve(sudoku);
                Engine.requireTask(sudoku.hasTask, "Engine.validate");
                const wanted = Math.max(0, Math.floor(request.solutions ?? 0));
                const limit = Math.max(2, wanted + 1);
                const found = Solver.findSolutions(sudoku.task, limit);
                const numbers = (state: State) => Engine.numbers(state).map(numbers => numbers === null ? null : numbers[0]);
                return {type: "validate", solutionCount: found.length, atLeast: found.length === limit,
                    solution: found.length === 1 ? numbers(found[0]) : null,
                    solutions: found.length > 1 ? found.slice(0, wanted).map(numbers) : []};
            }
            case "candidates": {
                const sudoku = PuzzleFiles.load(request.file);
                Repeats.resolve(sudoku);
                Engine.requireTask(sudoku.hasTask, "Engine.candidates");
                if (request.exact) {
                    return {type: "candidates", numbers: Engine.exactCandidates(sudoku.task)};
                }
                const state = sudoku.task.deepcopy();
                Solver.solve(state, request.levels ?? sudoku.levels);
                return {type: "candidates", numbers: Engine.numbers(state)};
            }
            case "generate": {
                const recipe = request.recipe;
                const description = GeneratorDescriptions[<keyof typeof GeneratorDescriptions>recipe.generator];
                if ( !Object.prototype.hasOwnProperty.call(GeneratorDescriptions, recipe.generator) || !Array.isArray(recipe.args)) {
                    throw new SudokuError("InvalidArgument", "Engine.generate", `Unknown generator: ${recipe.generator}`);
                }
                const problems = checkArgs(description, recipe.args, knownNames());
                if (problems.length > 0) {
                    throw new SudokuError("InvalidArgument", "Engine.generate", problems.join("; "));
                }
                const sudoku = Recipes.run(recipe);
                return {type: "generate", file: sudoku === null || !sudoku.hasTask ? null : PuzzleFiles.save(sudoku, recipe)};
            }
            case "catalog":
                return {type: "catalog", catalog: catalog()};
            case "main": {
                const print = Main.main();
                return {type: "main", print: print === null ? null
                    : {collection: print.collection, files: print.sudokus.map(sudoku => PuzzleFiles.save(sudoku)), place: print.place, solutions: print.solutions}};
            }
            case "read": {
                const file = PuzzleFiles.read(request.text);
                PuzzleFiles.load(file);
                return {type: "read", file};
            }
            case "write":
                return {type: "write", text: PuzzleFiles.write(request.file)};
            case "solutionHints":
                return {type: "solutionHints", hints: solutionHints(request.file)};
            case "addVariant":
                return {type: "addVariant", ...addVariantToFile(request.file, request.variant, request.area, request.options)};
            case "readCollection":
                return {type: "readCollection", collection: CollectionFiles.read(request.text)};
            case "writeCollection":
                return {type: "writeCollection", text: CollectionFiles.write(request.collection)};
            case "draw": {
                const sudoku = PuzzleFiles.load(request.file);
                const has = request.state === "task" ? sudoku.hasTask : request.state === "solution" ? sudoku.hasSolution : sudoku.hasTask && sudoku.hasSolution;
                if ( !has) {
                    throw new SudokuError("InvalidArgument", "Engine.draw", `The puzzle file has no ${request.state === "task" ? "task" : "solution"}.`);
                }
                const margin = sudoku.renderMargin ?? [0, 0, 0, 0];
                const scope = sudoku.renderScope ?? {from: {y: 0, x: 0}, to: {y: sudoku.height - 1, x: sudoku.width - 1}};
                const state = sudoku[request.state];
                const hintFormats = request.unknownHints ? request.file.definition.clues.map(clue => hintFormatOf(clue.solve)) : undefined;
                return {type: "draw", scene: Renderer.draw(state, request.cellSize, null, {hintFormats}),
                    grid: {left: margin[3] * request.cellSize, top: margin[0] * request.cellSize, cellSize: request.cellSize, from: scope.from, to: scope.to},
                    unknownHints: Renderer.unknownHints(state).length};
            }
        }
    }

    private static requireTask(hasTask: boolean, where: string): void {
        if ( !hasTask) {
            throw new SudokuError("InvalidArgument", where, "The puzzle file has no task.");
        }
    }

    // the numbers some solution of the task has, in each cell: each number not yet seen in a solution is tried (the
    // solver guesses until it finds a solution with it, or none), and every solution found shows its numbers. Can be
    // slow: a number no solution has must be ruled out completely.
    private static exactCandidates(task: State): (number[] | null)[] {
        const start = task.deepcopy();
        Solver.solve(start, {normal: "doubles"}); // (only what no solution can have goes)
        const seen: number[] = start.board.map(() => 0);
        start.board.forEach((binary, cell) => {
            let untried = (binary ?? 0) & ~seen[cell];
            while (untried !== 0) {
                const bit = BinaryUtils.getFirstBit(untried);
                const branch = start.deepcopy();
                branch.board[cell] = bit;
                const found = Solver.findSolutions(branch, 1);
                if (found.length > 0) {
                    found[0].board.forEach((solved, other) => seen[other] |= solved ?? 0);
                }
                untried &= ~bit & ~seen[cell];
            }
        });
        return start.board.map((binary, cell) => binary === null ? null : BinaryUtils.binary32ToNumbers(seen[cell]));
    }

    private static numbers(state: State): (number[] | null)[] {
        return state.board.map(binary => binary === null ? null : BinaryUtils.binary32ToNumbers(binary));
    }
}

// the hint format of a clue's solve (its constraint's), or null if the solve isn't known
function hintFormatOf(solve: string): HintFormat | null {
    const constraint: Constraint | undefined = (<Record<string, Constraint>>ConstraintNames)[solve.replace(/\.digitsRepeat$/, "")];
    return constraint?.hint ?? null;
}
