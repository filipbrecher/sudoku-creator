import { Tournaments } from "./collections/tournaments.js";
import { ArithmeticSequence } from "./constraints/line/arithmeticSequence.js";
import { Builder } from "./engine/builder.js";
import { SudokuError } from "./errors.js";
import { Sudoku } from "./model/sudoku.js";
import { SudokuUtils } from "./model/sudokuUtils.js";
import { NormalRegionType } from "./model/types.js";
import { Puzzles } from "./puzzles/index.js";
import { Printer } from "./rendering/printer.js";
import { CollectionFiles } from "./storage/collectionFile.js";
import { Renderer } from "./rendering/renderer.js";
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
    }

    public static main() {
        let then = new Date().getTime();

        // todo - describe the rules of the variants and nonstandard puzzles in the documentation for puzzle authors and solvers

        // return;
        // this.create.testVariant("evenPlusOddSum", false, 1000);

        Tournaments.turnaj4.roundTwo(1);

        // PuzzleBatches.create.fourConnected(1, 2, true);
        // PuzzleBatches.create.small66(2);
        // PuzzleBatches.create.regionAndLineSmall66(2);
        // PuzzleBatches.create.antiVariants(2);
        // PuzzleBatches.create.forSimon();
        // PuzzleBatches.create.forMisa();
        // PuzzleBatches.create.all(9, 12, true, false, false, true, true);
        // PuzzleBatches.create.variants(2);
        // PuzzleBatches.create.japaneseArrows(2);

        // this.create.xLoopLengthHints(6, false, true, true, true);

        // return;
        let printer = new Printer();

        // printer.nextSudoku = Puzzles.normal._99region33BruteforceTest();
        // printer.nextSudoku = Puzzles.normal._99region33removePrioritiesTest();

        {
            // printer.nextSudoku = Puzzles.normal.irregularBySolutionCount(4, 1);
            // printer.nextSudoku = Puzzles.normal.irregularBySolutionCount(5, 1);
            // printer.nextSudoku = Puzzles.normal.irregularBySolutionCount(6, 1);
            // printer.nextSudoku = Puzzles.normal.irregularBySolutionCount(6, 1);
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
        }

        // printer.nextSudoku = Puzzles.nonstandard.duodoku(9, true, 3, 3);
        // printer.nextSudoku = Puzzles.nonstandard.multidimensional(5, 3, true);
        // printer.nextSudoku = Puzzles.nonstandard.shifted(9);
        // printer.nextSudoku = Puzzles.nonstandard.inAndOut();
        // printer.nextSudoku = Puzzles.nonstandard.parquet(4, true);
        // printer.nextSudoku = Puzzles.nonstandard.parquet(6, true);
        // printer.nextSudoku = Puzzles.nonstandard.parquet(9, true);
        // printer.nextSudoku = Puzzles.nonstandard.parquetOther66(true);
        // printer.nextSudoku = Puzzles.nonstandard.halvedSquares(4, false);
        // printer.nextSudoku = Puzzles.nonstandard.halvedSquares(6, false);
        // printer.nextSudoku = Puzzles.nonstandard.halvedSquares(8, true);
        // printer.nextSudoku = Puzzles.nonstandard.splitSquares(4);
        // printer.nextSudoku = Puzzles.nonstandard.splitSquares(6);
        // printer.nextSudoku = Puzzles.nonstandard.splitSquaresEverywhere(4);
        // printer.nextSudoku = Puzzles.nonstandard.splitSquaresEverywhere(6);
        // printer.nextSudoku = Puzzles.nonstandard.lowerUpperEstimate(9, "region", 3, 3, true, false);
        // printer.nextSudoku = Puzzles.nonstandard.lowerUpperEstimate(9, "region", 3, 3, false, false);
        // printer.nextSudoku = Puzzles.nonstandard.disjointGroups(6);
        // printer.nextSudoku = Puzzles.nonstandard.nonconsecutiveSpiral(9);
        // printer.nextSudoku = Puzzles.nonstandard.doubleSkyscraper(5, 1);
        // printer.nextSudoku = Puzzles.nonstandard.suguru(10, 15, 2, 6, 50);
        // printer.nextSudoku = Puzzles.nonstandard.suguru(15, 15, 3, 5, 500);
        // printer.nextSudoku = Puzzles.nonstandard.suguru(20, 20, 3, 6, 500);
        // printer.nextSudoku = Puzzles.nonstandard.suguru(25, 25, 6, 8, 100, true);
        // printer.nextSudoku = Puzzles.nonstandard.suguru(30, 30, 6, 8, 100, true);
        // printer.nextSudoku = Puzzles.nonstandard.suguru(50, 50, 6, 8, 100, true);
        // printer.nextSudoku = Puzzles.nonstandard.mokunarabe(8, 8, "sanmoku", true, false);
        // printer.nextSudoku = Puzzles.nonstandard.mokunarabe(8, 8, "sanmoku", true, true, 7);
        // printer.nextSudoku = Puzzles.nonstandard.mokunarabe(10, 10, "yonmoku", true, true);
        // printer.nextSudoku = Puzzles.nonstandard.mokunarabe(10, 10, "gomoku", true, true);
        // printer.nextSudoku = Puzzles.nonstandard.japaneseArrows(5, 5, 5000, 5, 4);


        // printer.nextSudoku = Puzzles.basic({size: 8, binarySize: 9, variants: ["antiknight", "antizebra"], regionType: "none", noGivens: false, solutionTries: 85, givens: 64});
        // printer.setLastDimensions(1, 999, 666);
        // printer.setLastRelativeSizes(1, {height: 3, width: 2});

        // printer.nextSudoku = Puzzles.basic({size: 5, variants: "antiAntiknight", regionType: "none", solutionTries: 1});
        // printer.nextSudoku = Puzzles.basic({size: 4, variants: "antiAntiknight", regionType: "region", subHeight: 2, subWidth: 2});
        // printer.nextSudoku = Puzzles.basic({size: 4, variants: "antiAntiknight", regionType: "region", subHeight: 2, subWidth: 2});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiAntiknight", regionType: "region", subHeight: 3, subWidth: 3});

        // printer.nextSudoku = Puzzles.basic({size: 4, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 2});
        // printer.nextSudoku = Puzzles.basic({size: 4, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 2});
        // printer.nextSudoku = Puzzles.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 16, regionType: "region", subHeight: 4, subWidth: 4});
        // printer.nextSudoku = Puzzles.basic({size: 9, regionType: "irregular"});
        // printer.nextSudoku = Puzzles.basic({size: 9, regionType: "scattered"});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 7, regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "skyscraper", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "skyscraper", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "skyscraperVisible", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, solutionTries: 1000, givens: 8});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "skyscraperVisible", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 2000});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "skyscraperVisible", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false, solutionTries: 500, givens: 10});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "skyscraperFirstHidden", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 1000});
        // printer.nextSudoku = Puzzles.basic({size: 7, variants: "xSkyscraperVisible", regionType: "irregular", solutionTries: 100, givens: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "xSkyscraperVisible", regionType: "region", subHeight: 2, subWidth: 3, solutionTries: 1000, givens: 2});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "outsideSum", regionType: "irregular", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 100});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "outsideSumOfTwo", regionType: "region", subHeight: 3, subWidth: 3, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "outsideSumOfThree", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "xSum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "evenOddSum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 1000});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "evenPlusOddSum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "firstPairOfSameParitySum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "sandwich", regionType: "region", subHeight: 3, subWidth: 3, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "littleKiller", regionType: "region", subHeight: 3, subWidth: 3, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "starProduct", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "rossini", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "xPositionValue", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {clueInput: "solved", normal: "singles"}});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "nextToSmallest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "nextToBiggest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "outside", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "firstSeenEven", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "secondSeenEven", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "firstSeenOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "secondSeenOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "firstSeenEvenOrFirstOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "secondSeenEvenOrSecondOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "firstSeenEvenFirstOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "firstSeenEvenSecondOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "secondSeenEvenFirstOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "secondSeenEvenSecondOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "secondSeenSameParity", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "firstSeenOtherParity", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "secondSeenOtherParity", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "childSudoku", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: true, levels: {clueOutput: "solved", normal: "singles"}});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "neighbors", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "neighbors2", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "neighbors3", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "neighbors4", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "neighbors5", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "evenOrOdd", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "evenAndOdd", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "even", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "odd", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "upperEstimate", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 10000, givens: 5});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "lowerEstimate", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 10000, givens: 5});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "antiferz", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiking", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "antiknight", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiknight", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "anticamel", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "anticamel", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "antignu", regionType: "none"});
        // printer.nextSudoku = Puzzles.basic({size: 10, variants: "antignu", regionType: "none"});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "antielephant", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antielephant", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 8, variants: "antikangaroo", regionType: "none"});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antikangaroo", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "antigiraffe", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antigiraffe", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "antizebra", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antizebra", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "antibison", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antibison", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "antiantelope", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiantelope", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiwizard", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "disparity", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "disparity", regionType: "irregular", solutionTries: 50});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "nonconsecutive", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: ["nonconsecutive", "skyscraper"], regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "consecutive", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "consecutive", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "greaterThanConsecutive", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "greaterThanOrEqual", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "greaterThanOrEqual", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 7, variants: "kropki", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 8, variants: "kropki", regionType: "irregular", noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "kropki", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "antikropki", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "fadedKropki", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "twoThreeKropki", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "doubleKropki", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "kropkiSquared", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, binarySize: [1, 2, 3, 5, 6, 7, 8, 9, 10], variants: "romanIntersection", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "XV", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "XVIXV", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "sum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "difference", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "sumOrDifference", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "sumThenDifference", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "product", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "quotient", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "square", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "prime", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "squarePrime", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "makodoku", regionType: "region", subHeight: 2, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "makodoku", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "quadruple", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "quadro", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "fullOrHalf", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "groupSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "quadSum", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "clockface", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "productInASquare", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "palindrome", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "arithmeticSequence", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "geometricSequence", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "consecutiveLine", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "thermometer", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "thermometerUnoriented", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "upAndDown", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "sumArrow", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "meanArrow", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "skyscraperArrow", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "countTheEvenOnes", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "countTheOddOnes", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "countDifferentOnes", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 1000});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "japaneseArrowDiagonal", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, binarySize: 8, variants: "japaneseArrowAllDirs", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "detection", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "pointToSmallest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 10000});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "pointToBiggest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 10000});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "countNeighbors", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "mines", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "plusMinusLine", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "fortress", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "differencePyramid", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "sumOrDifferencePyramid", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "sumThenDifferencePyramid", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "extraRegion", regionType: "irregular"});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "extraRegion", regionType: "region", subHeight: 3, subWidth: 3});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "clone", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 4, variants: "killer", regionType: "none"});
        // printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 6, variants: "killerRepeat", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "renban", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // printer.nextSudoku = Puzzles.basic({size: 9, variants: "offset", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 2000});


        // printer.nextSudoku = Puzzles.figural.beer10x10();
        // printer.nextSudoku = Puzzles.figural.mario16x12();
        // printer.nextSudoku = Puzzles.figural.fish12x12();
        // printer.nextSudoku = Puzzles.figural.knight16x16();

        // printer.nextSudoku = Puzzles.samurai.surplusDeficit();

        // printer.nextSudoku = Puzzles.testing._66Irreg();
        // printer.nextSudoku = Puzzles.testing.onlyOutline(6, 6, 2, 3);

        {
            // printer.nextSudoku = Puzzles.samurai.custom(4, 3);
            // printer.nextSudoku = Puzzles.samurai._66666region23_32();
            // printer.nextSudoku = Puzzles.samurai._99699();
            // printer.nextSudoku = Puzzles.samurai._6666Circle();
            // printer.nextSudoku = Puzzles.samurai._66444Circle();
            // printer.nextSudoku = Puzzles.samurai.stretched6666();
            // printer.nextSudoku = Puzzles.samurai.stretched9999();
            // printer.nextSudoku = Puzzles.samurai.skyscraperMiddleRecursion9999region33();

            // printer.nextSudoku = Puzzles.mashup.ultimate16_9_6_4();
            // printer.nextSudoku = Puzzles.mashup.clones6_s();
            // printer.nextSudoku = Puzzles.mashup.killer6_s();
            // printer.nextSudoku = Puzzles.mashup.differentBinary6_4();
            // printer.nextSudoku = Puzzles.mashup.sizes99to11();
            // printer.nextSudoku = Puzzles.mashup.sizes99to11n2();
            // printer.nextSudoku = Puzzles.mashup.fiveConnectedSimon();

            // printer.nextSudoku = Puzzles.skyscraper.nonconsecutiveHints66region23();
            // printer.nextSudoku = Puzzles.skyscraper.recursionTopLeft66region23();
            // printer.nextSudoku = Puzzles.skyscraper.recursion99region33();
            // printer.nextSudoku = Puzzles.skyscraper.recursion66region23();
            // printer.nextSudoku = Puzzles.skyscraper.recursion44region22();
            // printer.nextSudoku = Puzzles.skyscraper.renbanRegionsInHintsRecursion66region23();

            // printer.nextSudoku = Puzzles.xSkyscraperVisible.noClues77IrregularRegionDiagonalBruteforce();
            // printer.nextSudoku = Puzzles.xSkyscraperVisible.topLeft66region23();
            // printer.nextSudoku = Puzzles.xSkyscraperVisible.noClues66IrregularRegion();
            // printer.nextSudoku = Puzzles.xSkyscraperVisible.noClues66region23Diagonal();
            // printer.nextSudoku = Puzzles.xSkyscraperVisible.noClues55();
            // printer.nextSudoku = Puzzles.xSkyscraperVisible.noClues55Diagonal();
            // printer.nextSudoku = Puzzles.xSkyscraperVisible.noClues44region22();
            // printer.nextSudoku = Puzzles.xSkyscraperVisible.noClues44();
            // printer.nextSudoku = Puzzles.xSkyscraperVisible.quadrupleSkyscraperRecursionQuadruple66region23();

            // printer.nextSudoku = Puzzles.killer.noClues99IrregularRegion();
            // printer.nextSudoku = Puzzles.killer.noClues99region33();
            // printer.nextSudoku = Puzzles.killer.customDonut99region33();
            // printer.nextSudoku = Puzzles.killer.customHoles99region33();

            // printer.nextSudoku = Puzzles.renban.custom66region23();

            // printer.nextSudoku = Puzzles.palindrome.longestTry66region23();
            // printer.nextSudoku = Puzzles.palindrome.longLong66region23();
            // printer.nextSudoku = Puzzles.palindrome.long66region23();
            // printer.nextSudoku = Puzzles.palindrome.long99region33();

            // printer.nextSudoku = Puzzles.nonconsecutive.rows99region33();
            // printer.nextSudoku = Puzzles.nonconsecutive.regions66region23();
            // printer.nextSudoku = Puzzles.nonconsecutive.diagonally99();
            // printer.nextSudoku = Puzzles.nonconsecutive.diagonally66();
            // printer.nextSudoku = Puzzles.nonconsecutive.diagonallyDownRight99region33();
            // printer.nextSudoku = Puzzles.nonconsecutive.diagonallyDownRight66region23();
            // printer.nextSudoku = Puzzles.nonconsecutive.knight66region23();
            // printer.nextSudoku = Puzzles.nonconsecutive.camel99();

            // printer.nextSudoku = Puzzles.consecutive.line66region23();
            // printer.nextSudoku = Puzzles.consecutive.line99region33();

        }

        // printer.nextSudoku = Puzzles.normal.testing();

        // printer.printOnce(true, true);
        printer.printInBatches(1, true, true);


        // this.testing();


        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}

// usage of fullBinary that has 1 << 31 bit is not fully supported for every constraint
