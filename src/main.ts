import { Tournaments } from "./data/tournaments.js";
import { Builder } from "./sudoku/builder.js";
import { Creator } from "./sudoku/creator.js";
import { Sudoku } from "./sudoku/data/sudoku.js";
import { BasicRuleType, NormalRegionType } from "./sudoku/data/types.js";
import { Renderer } from "./sudoku/renderer.js";
import { LineRule } from "./sudoku/rules/lineRule.js";
import { ArrayUtils } from "./utils/arrayUtils.js";
import { GraphicUtils } from "./utils/graphicUtils.js";
import { SudokuUtils } from "./utils/sudokuUtils.js";

export class Main {

    public static create = {
        testRule(rule: BasicRuleType, noGivens: boolean, maxSolutionTries: number): void {
            console.log("TEST RULE: " + rule, ", noGivens: " + noGivens, ", maxSolutionTries: " + maxSolutionTries);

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
                    let sudoku = Creator.get.basic(parameter.size, parameter.binarySize, rule, parameter.regionType, parameter.subHeight, parameter.subWidth,
                        noGivens, true, null, maxSolutionTries);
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

            console.log("TESTED RULE: " + rule, ", noGivens: " + noGivens, ", maxSolutionTries: " + maxSolutionTries);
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
            let sudokus = Creator.get.xLoopLengths.getHintCombinations(size, getSingle, getDouble, tryInitial, printAll);
            for (let i = 0; i < sudokus.length; i++) {
                Renderer.render(sudokus[i].solution, null, maxWidth);
            }
        },

        test(): void {
            let sudoku = new Sudoku(7, 9);
            let fullBinary = 0b11111111;

            let normalRegions = SudokuUtils.addNormalRegions(sudoku, [0, 0], fullBinary, 7, 9, "none");

            // let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
            //sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, normalRegions, "skyscraper", true, false, RegionUtils.ALL_DIRS_DIAGONAL, false, false);

            // let left = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 3);
            // let right = ArrayUtils.sortedArray1dDifference(area, left);
            // sudoku.addBinaryDisplay(Display.binary.default.displayMapped, left, ["a", "b", "c", "d", "e", "FFFF", "xx"]);
            // sudoku.addBinaryDisplay(Display.binary.default.display, right);

            sudoku.updateBuilderTries(1, null, null);

            Builder.build(sudoku, sudoku.flags.builder);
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
            LineRule.arithmeticSequence.solve(deep, false);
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

    public static main() {
        let then = new Date().getTime();

        // todo - write basicRule and sudokuVariation descriptions/rules to README - based on Creator.get.basic and Creator.get.variations and SudokuUtils.addOutside/InsideRule

        // return;
        // this.create.testRule("evenPlusOddSum", false, 1000);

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
        let creator = new Creator();

        // creator.nextSudoku = Creator.get.normal._99region33BruteforceTest();
        // creator.nextSudoku = Creator.get.normal._99region33removePrioritiesTest();

        {
            // creator.nextSudoku = Creator.get.normal.irregularBySolutionCount(4, 1);
            // creator.nextSudoku = Creator.get.normal.irregularBySolutionCount(5, 1);
            // creator.nextSudoku = Creator.get.normal.irregularBySolutionCount(6, 1);
            // creator.nextSudoku = Creator.get.normal.irregularBySolutionCount(6, 1);
            // creator.setLastDimensions(4, 330, 330);

            // for (let i = 0; i < 24; i++) {
            //     const rule = i < 12 ? "clone" : "antiking";
            //     let sudoku = Creator.get.basic(6, 6, rule, "region", 2, 3);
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
            //     sudoku.name = `( ${namePrefix} ) ${rule}`;
            //     sudoku.addBinaryDisplay(Display.binary.default.displayMapped, RegionUtils.getRectangle(0, 6, 6, 6), Array.from(chars));
            //     creator.nextSudoku = sudoku;
            // }
        }

        // creator.nextSudoku = Creator.get.variations.duodoku(9, true, 3, 3);
        // creator.nextSudoku = Creator.get.variations.multidimensional(5, 3, true);
        // creator.nextSudoku = Creator.get.variations.shifted(9);
        // creator.nextSudoku = Creator.get.variations.inAndOut();
        // creator.nextSudoku = Creator.get.variations.parquet(4, true);
        // creator.nextSudoku = Creator.get.variations.parquet(6, true);
        // creator.nextSudoku = Creator.get.variations.parquet(9, true);
        // creator.nextSudoku = Creator.get.variations.parquetOther66(true);
        // creator.nextSudoku = Creator.get.variations.halvedSquares(4, false);
        // creator.nextSudoku = Creator.get.variations.halvedSquares(6, false);
        // creator.nextSudoku = Creator.get.variations.halvedSquares(8, true);
        // creator.nextSudoku = Creator.get.variations.splitSquares(4);
        // creator.nextSudoku = Creator.get.variations.splitSquares(6);
        // creator.nextSudoku = Creator.get.variations.splitSquaresEverywhere(4);
        // creator.nextSudoku = Creator.get.variations.splitSquaresEverywhere(6);
        // creator.nextSudoku = Creator.get.variations.lowerUpperEstimate(9, "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.variations.lowerUpperEstimate(9, "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.variations.disjointGroups(6);
        // creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(9);
        // creator.nextSudoku = Creator.get.variations.doubleSkyscraper(5, 1);
        // creator.nextSudoku = Creator.get.variations.suguru(10, 15, 2, 6, 50);
        // creator.nextSudoku = Creator.get.variations.suguru(15, 15, 3, 5, 500);
        // creator.nextSudoku = Creator.get.variations.suguru(20, 20, 3, 6, 500);
        // creator.nextSudoku = Creator.get.variations.suguru(25, 25, 6, 8, 100, true);
        // creator.nextSudoku = Creator.get.variations.suguru(30, 30, 6, 8, 100, true);
        // creator.nextSudoku = Creator.get.variations.suguru(50, 50, 6, 8, 100, true);
        // creator.nextSudoku = Creator.get.variations.mokunarabe(8, 8, "sanmoku", true, false);
        // creator.nextSudoku = Creator.get.variations.mokunarabe(8, 8, "sanmoku", true, true, 7);
        // creator.nextSudoku = Creator.get.variations.mokunarabe(10, 10, "yonmoku", true, true);
        // creator.nextSudoku = Creator.get.variations.mokunarabe(10, 10, "gomoku", true, true);
        // creator.nextSudoku = Creator.get.variations.japaneseArrows(5, 5, 5000, 5, 4);


        // creator.nextSudoku = Creator.get.basic(8, 9, ["antiknight", "antizebra"], "none", null, null, false, null, null, 85, 64);
        // creator.setLastDimensions(1, 999, 666);
        // creator.setLastRelativeSizes(1, {height: 3, width: 2});

        // creator.nextSudoku = Creator.get.basic(5, 5, "antiAntiknight", "none", null, null, null, null, null, 1);
        // creator.nextSudoku = Creator.get.basic(4, 4, "antiAntiknight", "region", 2, 2);
        // creator.nextSudoku = Creator.get.basic(4, 4, "antiAntiknight", "region", 2, 2);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiAntiknight", "region", 3, 3);

        // creator.nextSudoku = Creator.get.basic(4, 4, "diagonal", "region", 2, 2);
        // creator.nextSudoku = Creator.get.basic(4, 4, "diagonal", "region", 2, 2);
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(16, 16, null, "region", 4, 4);
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "irregular");
        // creator.nextSudoku = Creator.get.basic(9, 9, null, "scattered");
        // creator.nextSudoku = Creator.get.basic(6, 5, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 7, null, "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraper", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "skyscraperVisible", "region", 2, 3, false, false, null, 1000, 8);
        // creator.nextSudoku = Creator.get.basic(6, 6, "skyscraperVisible", "region", 2, 3, true, false, null, 2000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperVisible", "region", 3, 3, false, false, null, 500, 10);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperFirstHidden", "region", 3, 3, true, false, null, 1000);
        // creator.nextSudoku = Creator.get.basic(7, 7, "xSkyscraperVisible", "irregular", null, null, null, null, null, 100, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "xSkyscraperVisible", "region", 2, 3, null, null, null, 1000, 2);
        // creator.nextSudoku = Creator.get.basic(6, 6, "outsideSum", "irregular", 2, 3, true, false, null, 100);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outsideSumOfTwo", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outsideSumOfThree", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "xSum", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenOddSum", "region", 3, 3, true, false, null, 1000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenPlusOddSum", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstPairOfSameParitySum", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sandwich", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "littleKiller", "region", 3, 3, null, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "starProduct", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "rossini", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "xPositionValue", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(6, 6, "xLoopLengths", "region", 2, 3, true, false, null, null, null, Rule.flags.EASY_STRATEGY_INPUT);
        // creator.nextSudoku = Creator.get.basic(9, 9, "nextToSmallest", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "nextToBiggest", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "outside", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEven", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEven", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenOdd", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenOdd", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenOrFirstOdd", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenOrSecondOdd", "region", 3, 3, false, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenFirstOdd", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenEvenSecondOdd", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenFirstOdd", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenEvenSecondOdd", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenSameParity", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "firstSeenOtherParity", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "secondSeenOtherParity", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "childSudoku", "region", 3, 3, true, true, null, null, null, Rule.flags.EASY_STRATEGY_OUTPUT);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors2", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors3", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors4", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "neighbors5", "region", 3, 3, true, false);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenOrOdd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "evenAndOdd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "even", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "odd", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "upperEstimate", "region", 3, 3, false, null, null, 10000, 5);
        // creator.nextSudoku = Creator.get.basic(9, 9, "lowerEstimate", "region", 3, 3, false, null, null, 10000, 5);
        // creator.nextSudoku = Creator.get.basic(6, 5, "antiferz", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "antiking", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiking", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiking", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiknight", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiknight", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "anticamel", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "anticamel", "region", 3, 3, false, null, null, 1000);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antignu", "none");
        // creator.nextSudoku = Creator.get.basic(10, 10, "antignu", "none");
        // creator.nextSudoku = Creator.get.basic(6, 6, "antielephant", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antielephant", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(8, 8, "antikangaroo", "none");
        // creator.nextSudoku = Creator.get.basic(9, 9, "antikangaroo", "region", 3, 3, false, null, null, 1000);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antigiraffe", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antigiraffe", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antizebra", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antizebra", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antibison", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antibison", "region", 3, 3, false, null, null, 500);
        // creator.nextSudoku = Creator.get.basic(6, 6, "antiantelope", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiantelope", "region", 3, 3, false, null, null, 500);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antiwizard", "region", 3, 3, false, null, null, 500);
        // creator.nextSudoku = Creator.get.basic(6, 6, "disparity", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "disparity", "irregular", null, null, null, null, null, 50);
        // creator.nextSudoku = Creator.get.basic(6, 6, "nonconsecutive", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, ["nonconsecutive", "skyscraper"], "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "consecutive", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(6, 5, "consecutive", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "greaterThanConsecutive", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 5, "greaterThanOrEqual", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "greaterThanOrEqual", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 7, "kropki", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 8, "kropki", "irregular", null, null, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "kropki", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "antikropki", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "fadedKropki", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "twoThreeKropki", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "doubleKropki", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "kropkiSquared", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, [1, 2, 3, 5, 6, 7, 8, 9, 10], "romanIntersection", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "XV", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "XVIXV", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sum", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "difference", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumOrDifference", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumThenDifference", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "product", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quotient", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "square", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "prime", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "squarePrime", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "makodoku", "region", 2, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "makodoku", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadruple", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadro", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "fullOrHalf", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(6, 6, "groupSum", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "quadSum", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "clockface", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "productInASquare", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "palindrome", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "arithmeticSequence", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "geometricSequence", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "consecutiveLine", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "thermometer", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "thermometerUnoriented", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "upAndDown", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "meanArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "skyscraperArrow", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countTheEvenOnes", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countTheOddOnes", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countDifferentOnes", "region", 3, 3, true, false, null, 1000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "japaneseArrowDiagonal", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 8, "japaneseArrowAllDirs", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "detection", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "pointToSmallest", "region", 3, 3, true, null, null, 10000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "pointToBiggest", "region", 3, 3, true, null, null, 10000);
        // creator.nextSudoku = Creator.get.basic(9, 9, "countNeighbors", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "mines", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "plusMinusLine", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "fortress", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "differencePyramid", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumOrDifferencePyramid", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "sumThenDifferencePyramid", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "extraRegion", "irregular");
        // creator.nextSudoku = Creator.get.basic(9, 9, "extraRegion", "region", 3, 3);
        // creator.nextSudoku = Creator.get.basic(9, 9, "clone", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(4, 4, "killer", "none");
        // creator.nextSudoku = Creator.get.basic(6, 5, "killer", "region", 2, 3, false);
        // creator.nextSudoku = Creator.get.basic(6, 6, "killer", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(6, 6, "killerRepeat", "region", 2, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "renban", "region", 3, 3, true);
        // creator.nextSudoku = Creator.get.basic(9, 9, "offset", "region", 3, 3, true, null, null, 2000);


        // creator.nextSudoku = Creator.get.figural.beer10x10();
        // creator.nextSudoku = Creator.get.figural.mario16x12();
        // creator.nextSudoku = Creator.get.figural.fish12x12();
        // creator.nextSudoku = Creator.get.figural.knight16x16();

        // creator.nextSudoku = Creator.get.samurai.surplusDeficit();

        // creator.nextSudoku = Creator.get.testing._66Irreg();
        // creator.nextSudoku = Creator.get.testing.onlyOutline(6, 6, 2, 3);

        {
            // creator.nextSudoku = Creator.get.samurai.custom(4, 3);
            // creator.nextSudoku = Creator.get.samurai._66666region23_32();
            // creator.nextSudoku = Creator.get.samurai._99699();
            // creator.nextSudoku = Creator.get.samurai._6666Circle();
            // creator.nextSudoku = Creator.get.samurai._66444Circle();
            // creator.nextSudoku = Creator.get.samurai.stretched6666();
            // creator.nextSudoku = Creator.get.samurai.stretched9999();
            // creator.nextSudoku = Creator.get.samurai.skyscraperMiddleRecursion9999region33();

            // creator.nextSudoku = Creator.get.mashup.ultimate16_9_6_4();
            // creator.nextSudoku = Creator.get.mashup.clones6_s();
            // creator.nextSudoku = Creator.get.mashup.killer6_s();
            // creator.nextSudoku = Creator.get.mashup.differentBinary6_4();
            // creator.nextSudoku = Creator.get.mashup.sizes99to11();
            // creator.nextSudoku = Creator.get.mashup.sizes99to11n2();
            // creator.nextSudoku = Creator.get.mashup.fiveConnectedSimon();

            // creator.nextSudoku = Creator.get.skyscraper.nonconsecutiveHints66region23();
            // creator.nextSudoku = Creator.get.skyscraper.recursionTopLeft66region23();
            // creator.nextSudoku = Creator.get.skyscraper.recursion99region33();
            // creator.nextSudoku = Creator.get.skyscraper.recursion66region23();
            // creator.nextSudoku = Creator.get.skyscraper.recursion44region22();
            // creator.nextSudoku = Creator.get.skyscraper.renbanRegionsInHintsRecursion66region23();

            // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues77IrregularRegionDiagonalBruteforce();
            // creator.nextSudoku = Creator.get.xSkyscraperVisible.topLeft66region23();
            // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues66IrregularRegion();
            // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues66region23Diagonal();
            // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues55();
            // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues55Diagonal();
            // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues44region22();
            // creator.nextSudoku = Creator.get.xSkyscraperVisible.noClues44();
            // creator.nextSudoku = Creator.get.xSkyscraperVisible.quadrupleSkyscraperRecursionQuadruple66region23();

            // creator.nextSudoku = Creator.get.killer.noClues99IrregularRegion();
            // creator.nextSudoku = Creator.get.killer.noClues99region33();
            // creator.nextSudoku = Creator.get.killer.customDonut99region33();
            // creator.nextSudoku = Creator.get.killer.customHoles99region33();

            // creator.nextSudoku = Creator.get.renban.custom66region23();

            // creator.nextSudoku = Creator.get.palindrome.longestTry66region23();
            // creator.nextSudoku = Creator.get.palindrome.longLong66region23();
            // creator.nextSudoku = Creator.get.palindrome.long66region23();
            // creator.nextSudoku = Creator.get.palindrome.long99region33();

            // creator.nextSudoku = Creator.get.nonconsecutive.rows99region33();
            // creator.nextSudoku = Creator.get.nonconsecutive.regions66region23();
            // creator.nextSudoku = Creator.get.nonconsecutive.diagonally99();
            // creator.nextSudoku = Creator.get.nonconsecutive.diagonally66();
            // creator.nextSudoku = Creator.get.nonconsecutive.diagonallyDownRight99region33();
            // creator.nextSudoku = Creator.get.nonconsecutive.diagonallyDownRight66region23();
            // creator.nextSudoku = Creator.get.nonconsecutive.knight66region23();
            // creator.nextSudoku = Creator.get.nonconsecutive.camel99();

            // creator.nextSudoku = Creator.get.consecutive.line66region23();
            // creator.nextSudoku = Creator.get.consecutive.line99region33();

        }

        // creator.nextSudoku = Creator.get.normal.testing();

        // creator.printOnce(true, true);
        creator.printInBatches(1, true, true);


        // this.testing();


        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}

// usage of fullBinary that has 1 << 31 bit is not fully supported for every rule
