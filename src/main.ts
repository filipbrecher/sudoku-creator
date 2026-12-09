import { Sudoku } from "./model/sudoku.js";

// What a developer prints: the editor opened with ?main (http://localhost:8080/?main) puts what Main.main returns
// onto its pages (Pages mode), ready to be saved as a PDF. See README.md.

// what to print: a collection (by its path from the project's root) or sudokus made in code; place: "CxR" puts C
// puzzles in a row and R rows on a page (null: they are only put into the list); solutions: pages with the solutions
// come after the tasks
export type PrintRequest = {collection: string | null, sudokus: Sudoku[], place: string | null, solutions: boolean};

export class Main {
    public static printCollection(path: string, place: string | null = "2x3", solutions: boolean = true): PrintRequest {
        return {collection: path, sudokus: [], place, solutions};
    }

    public static printSudokus(sudokus: Sudoku[], place: string | null = "2x3", solutions: boolean = true): PrintRequest {
        return {collection: null, sudokus, place, solutions};
    }

    // runs in the engine's worker, when the editor is opened with ?main
    public static main(): PrintRequest | null {
        // todo - describe the rules of the variants and nonstandard puzzles in the documentation for puzzle authors and solvers

        // what gets printed, e.g.:
        // return Main.printCollection("data/collections/examples/basic.json");
        // return Main.printSudokus([Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3})], "2x2", false);
        return null;
    }
}
