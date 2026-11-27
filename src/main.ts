import { SudokuError } from "./errors.js";
import { Log } from "./log.js";
import { Printer } from "./rendering/printer.js";
import { CollectionFiles } from "./storage/collectionFile.js";

// What gets printed: Main.main prints the chosen collection (see README.md).
export class Main {

    // prints the puzzles of a collection file, by its path from the project's root (e.g. "data/collections/x.json"):
    // the solutions once (if printSolution), then copyCount copies of the tasks
    public static async printCollection(path: string, copyCount: number = 1, printSolution: boolean = true): Promise<void> {
        const start = new Date().getTime();
        const load = async (file: string): Promise<string> => {
            const response = await fetch(file);
            if ( !response.ok) {
                throw new SudokuError("InvalidArgument", "Main.printCollection", `Can't load ${file} (${response.status}).`);
            }
            return response.text();
        };
        const collection = CollectionFiles.read(await load(path));
        const texts = new Map<string, string>();
        for (const file of CollectionFiles.paths(collection)) {
            texts.set(file, await load(file));
        }
        const printer = new Printer();
        for (const sudoku of CollectionFiles.build(collection, file => texts.get(file)!)) {
            printer.nextSudoku = sudoku;
        }
        printer.printInBatches(copyCount, printSolution, true);
        Log.info("Main.printCollection", `${path}: ${((new Date().getTime() - start) / 1000).toFixed(1)} s`);
    }

    public static main() {
        // todo - describe the rules of the variants and nonstandard puzzles in the documentation for puzzle authors and solvers

        // what gets printed: a collection from data/collections/ (the solutions once, then the tasks), e.g.
        // Main.printCollection("data/collections/examples/basic.json");
    }
}
