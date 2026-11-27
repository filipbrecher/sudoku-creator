import { ArithmeticSequence } from "./constraints/line/arithmeticSequence.js";
import { Builder } from "./engine/builder.js";
import { SudokuError } from "./errors.js";
import { Log } from "./log.js";
import { Sudoku } from "./model/sudoku.js";
import { SudokuUtils } from "./model/sudokuUtils.js";
import { NormalRegionType } from "./model/types.js";
import { Puzzles } from "./puzzles/index.js";
import { Printer } from "./rendering/printer.js";
import { Renderer } from "./rendering/renderer.js";
import { CollectionFiles } from "./storage/collectionFile.js";
import { ArrayUtils } from "./utils/arrayUtils.js";
import { GraphicUtils } from "./utils/graphicUtils.js";
import { VariantName } from "./variants/index.js";

// The workbench: Main.main picks what to print (uncomment a line) and prints it; Main.create and Main.testing
// are helpers for trying out variants and hints.
export class Main {

    public static create = {
        testVariant(variant: VariantName, noGivens: boolean, maxSolutionTries: number): void {
            console.log("TEST VARIANT: " + variant, ", noGivens: " + noGivens, ", maxSolutionTries: " + maxSolutionTries);

            let failed = false;
            let error = false;

            let parameters: {size: number, binarySize: number[] | number, regionType: NormalRegionType, subHeight: (number | null), subWidth: (number | null)}[] = [
                // sizes 1-9
                {size: 1, binarySize: 1, regionType: "none", subHeight: null, subWidth: null},
                {size: 2, binarySize: 2, regionType: "none", subHeight: null, subWidth: null},
                {size: 3, binarySize: 3, regionType: "none", subHeight: null, subWidth: null},
                {size: 4, binarySize: 4, regionType: "region", subHeight: 2, subWidth: 2},
                {size: 5, binarySize: 5, regionType: "none", subHeight: null, subWidth: null},
                {size: 6, binarySize: 6, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 7, binarySize: 7, regionType: "none", subHeight: null, subWidth: null},
                {size: 8, binarySize: 8, regionType: "region", subHeight: 2, subWidth: 4},
                {size: 9, binarySize: 9, regionType: "region", subHeight: 3, subWidth: 3},
                // test with irregular and scattered 6x6
                {size: 6, binarySize: 6, regionType: "irregular", subHeight: null, subWidth: null},
                {size: 6, binarySize: 6, regionType: "scattered", subHeight: null, subWidth: null},
                {size: 9, binarySize: 9, regionType: "irregular", subHeight: null, subWidth: null},
                {size: 9, binarySize: 9, regionType: "scattered", subHeight: null, subWidth: null},
                // starting from bigger value with some values skipped
                {size: 6, binarySize: [2, 3, 4, 9, 10, 11], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: [2, 3, 4, 9, 10, 11, 15, 16, 17], regionType: "region", subHeight: 3, subWidth: 3},
                // more even numbers
                {size: 6, binarySize: [2, 4, 6, 8, 10, 12], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2, 4, 6, 8, 10, 11], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2, 4, 6, 8, 9, 11], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 16, 18], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 16, 17], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2, 4, 6, 8, 10, 12, 14, 15, 17], regionType: "region", subHeight: 3, subWidth: 3},
                // more odd numbers
                {size: 6, binarySize: [3, 5, 7, 9, 11, 13], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [3, 5, 7, 9, 11, 12] , regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [3, 5, 7, 9, 10, 12], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 17, 19], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 17, 18], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [3, 5, 7, 9, 11, 13, 15, 16, 18], regionType: "region", subHeight: 3, subWidth: 3},
                // smaller and bigger binary
                {size: 6, binarySize: 1, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [1, 2], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [1, 3], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2, 4], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [1, 2, 3], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [2, 3, 4], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: 5, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: 7, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: 10, regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: 1, regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [1, 2], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [1, 3], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2, 4], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [1, 2, 3], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [2, 3, 4], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: 7, regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: 8, regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: 10, regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: 15, regionType: "region", subHeight: 3, subWidth: 3},
                // with 1 << 30 (1 << 31 is not accounted for)
                {size: 6, binarySize: [25, 26, 27, 28, 29, 30], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 6, binarySize: [26, 27, 28, 29, 30, 31], regionType: "region", subHeight: 2, subWidth: 3},
                {size: 9, binarySize: [22, 23, 24, 25, 26, 27, 28, 29, 30], regionType: "region", subHeight: 3, subWidth: 3},
                {size: 9, binarySize: [23, 24, 25, 26, 27, 28, 29, 30, 31], regionType: "region", subHeight: 3, subWidth: 3},
            ];
            for (let i = 0; i < parameters.length; i++) {
                let parameter = parameters[i];
                let bS = parameter.binarySize;
                let binarySize = GraphicUtils.getNumberListSortedShort(Array.isArray(bS) ? bS : [bS]);
                binarySize = Array.isArray(bS) ? `(${binarySize})` : binarySize;
                let name = `${parameter.size}x${parameter.size} ${parameter.regionType} binary: ${binarySize}`;
                try {
                    let sudoku = Puzzles.basic({size: parameter.size, binarySize: parameter.binarySize, variants: variant, regionType: parameter.regionType,
                        subHeight: parameter.subHeight, subWidth: parameter.subWidth, noGivens, outsideCluesAreForced: true, solutionTries: maxSolutionTries});
                    sudoku.name = name;
                    if ( !sudoku.hasTask) {
                        failed = true;
                    }
                    console.log(`${sudoku.hasTask ? "success" : "FAIL"} - ${name}`);
                } catch (exception) {
                    error = true;
                    console.log(`ERROR - ${exception} - ${name}`);
                }

            }

            console.log("TESTED VARIANT: " + variant, ", noGivens: " + noGivens, ", maxSolutionTries: " + maxSolutionTries);
            if (error ) {
                console.log("SOMEWHERE ERROR");
            }
            if (failed) {
                console.log("SOMEWHERE FAILED");
            }
            if ( !error && !failed) {
                console.log("EVERYTHING seems OK");
            }
        },

        xLoopLengthHints(size: number, getSingle: boolean = false, getDouble: boolean = true, tryInitial: boolean = false, printAll: boolean = false): void {
            let maxWidth = 220;
            if (size > 7) {
                maxWidth = 330;
            }
            maxWidth = 330;
            let sudokus = Puzzles.xLoopLengths.getHintCombinations(size, getSingle, getDouble, tryInitial, printAll);
            for (let i = 0; i < sudokus.length; i++) {
                Renderer.render(sudokus[i].solution, null, maxWidth);
            }
        },

        test(): void {
            let sudoku = new Sudoku(7, 9);
            let fullBinary = 0b11111111;

            SudokuUtils.addNormalRegions(sudoku, [0, 0], fullBinary, 7, 9, "none");

            // let area = Shapes.getRectangle([1, 1], sudoku.width, 6, 6);
            //sudoku = Variants.add(sudoku, "skyscraper", {area, height: 6, width: 6, normalRegions, digitsRepeat: true, hasHintPos: false, directions: Directions.ALL_DIRS_DIAGONAL, noGivens: false, areForced: false});

            // let left = Shapes.getRectangle([1, 1], sudoku.width, 6, 3);
            // let right = ArrayUtils.sortedArray1dDifference(area, left);
            // sudoku.addBinaryDisplay(Display.binary.default.displayMapped, left, ["a", "b", "c", "d", "e", "FFFF", "xx"]);
            // sudoku.addBinaryDisplay(Display.binary.default.display, right);

            sudoku.updateBuilderTries(1, null, null);

            Builder.build(sudoku);
            Renderer.renderStandardized(sudoku.solutionWithTaskClues);
            Renderer.renderStandardized(sudoku.task);
        },
    }

    public static testing(): void {
        let binaries = [3, 3, 6, 15, 256, 128, 64, 12, 32];
        // BinaryUtils.diagonallyReflectBits32Array1d(binaries);
        console.log(binaries);
        let deep;
        let arrs = [];
        let arr;
        let binary;
        for (let i = 0; i < 1000; i++) {
            arr = [];
            for (let j = 0; j < 25; j++) {
                binary = 1 << Math.floor(Math.random() * 25);
                binary |= 1 << Math.floor(Math.random() * 25);
                if (Math.random() < 0.5) {
                    binary |= 1 << Math.floor(Math.random() * 25);
                }
                arr.push(binary);
            }
            arr[0] = 3;
            arr[1] = 5;
            arr[2] = 6;
            arr[3] = 24;
            arr[4] = 40;
            arr[5] = 48;
            arrs.push(arr);
        }

        let then = new Date().getTime();
        for (let i = 0; i < 1000; i++) {
            deep = ArrayUtils.deepcopy(arrs[i]);
            ArithmeticSequence.logic.solve(deep, false);
        }
        let now = new Date().getTime();
        console.log("bef", arrs[999]);
        console.log("aft", deep);
        console.log("OLD time", (now - then) / 1000, "s");

        then = new Date().getTime();
        for (let i = 0; i < 1000; i++) {
            deep = ArrayUtils.deepcopy(arrs[i]);
        }
        now = new Date().getTime();
        console.log("bef", arrs[999]);
        console.log("aft", deep);
        console.log("NEW time", (now - then) / 1000, "s");

    }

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

        // what gets printed: a collection from data/collections/ (the solutions once, then the tasks)
        Main.printCollection("data/collections/tournaments/turnaj4-roundTwo.json");

        // this.create.testVariant("evenPlusOddSum", false, 1000);
        // this.create.xLoopLengthHints(6, false, true, true, true);
        // this.testing();

        // 24 puzzles with random symbols instead of numbers:
        // let printer = new Printer();
        // printer.setLastDimensions(4, 330, 330);
        // for (let i = 0; i < 24; i++) {
        //     const variant = i < 12 ? "clone" : "antiking";
        //     let sudoku = Puzzles.basic({size: 6, variants: variant, regionType: "region", subHeight: 2, subWidth: 3});
        //     let chars = [];
        //     let namePrefix = "";
        //     for (let j = 0; j < 6; j++) {
        //         const codepoint = Math.floor(Math.random() * 14000) + 21;
        //         const char = String.fromCodePoint(codepoint);
        //         if ( !GraphicUtils.unicodeCharacterRenders(char)) {
        //             j -= 1;
        //             continue;
        //         }
        //         chars.push(char);
        //         namePrefix += ` ${char}`;
        //     }
        //     sudoku.name = `( ${namePrefix} ) ${variant}`;
        //     sudoku.addBinaryDisplay(Display.binary.default.displayMapped, Shapes.getRectangle(0, 6, 6, 6), Array.from(chars));
        //     printer.nextSudoku = sudoku;
        // }
        // printer.printInBatches(1, true, true);
    }
}

// usage of fullBinary that has 1 << 31 bit is not fully supported for every constraint
