import { Tournaments } from "./collections/tournaments.js";
import { ArithmeticSequence } from "./constraints/line/arithmeticSequence.js";
import { Creator } from "./creation/creator.js";
import { SudokuUtils } from "./creation/sudokuUtils.js";
import { Builder } from "./engine/builder.js";
import { Sudoku } from "./model/sudoku.js";
import { NormalRegionType } from "./model/types.js";
import { Renderer } from "./rendering/renderer.js";
import { ArrayUtils } from "./utils/arrayUtils.js";
import { GraphicUtils } from "./utils/graphicUtils.js";
import { VariantName } from "./variants/index.js";

export class Main {

    public static create = {
        testRule(rule: VariantName, noGivens: boolean, maxSolutionTries: number): void {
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
                    let sudoku = Creator.get.basic({size: parameter.size, binarySize: parameter.binarySize, rules: rule, regionType: parameter.regionType,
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
            //sudoku = Variants.add(sudoku, "skyscraper", {area, height: 6, width: 6, normalRegions, digitsRepeat: true, hasHintPos: false, directions: RegionUtils.ALL_DIRS_DIAGONAL, noGivens: false, areForced: false});

            // let left = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 3);
            // let right = ArrayUtils.sortedArray1dDifference(area, left);
            // sudoku.addBinaryDisplay(Display.binary.default.displayMapped, left, ["a", "b", "c", "d", "e", "FFFF", "xx"]);
            // sudoku.addBinaryDisplay(Display.binary.default.display, right);

            sudoku.updateBuilderTries(1, null, null);

            Builder.build(sudoku, sudoku.builderFlags);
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
            //     let sudoku = Creator.get.basic({size: 6, rules: rule, regionType: "region", subHeight: 2, subWidth: 3});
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


        // creator.nextSudoku = Creator.get.basic({size: 8, binarySize: 9, rules: ["antiknight", "antizebra"], regionType: "none", noGivens: false, solutionTries: 85, givens: 64});
        // creator.setLastDimensions(1, 999, 666);
        // creator.setLastRelativeSizes(1, {height: 3, width: 2});

        // creator.nextSudoku = Creator.get.basic({size: 5, rules: "antiAntiknight", regionType: "none", solutionTries: 1});
        // creator.nextSudoku = Creator.get.basic({size: 4, rules: "antiAntiknight", regionType: "region", subHeight: 2, subWidth: 2});
        // creator.nextSudoku = Creator.get.basic({size: 4, rules: "antiAntiknight", regionType: "region", subHeight: 2, subWidth: 2});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiAntiknight", regionType: "region", subHeight: 3, subWidth: 3});

        // creator.nextSudoku = Creator.get.basic({size: 4, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 2});
        // creator.nextSudoku = Creator.get.basic({size: 4, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 2});
        // creator.nextSudoku = Creator.get.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 16, regionType: "region", subHeight: 4, subWidth: 4});
        // creator.nextSudoku = Creator.get.basic({size: 9, regionType: "irregular"});
        // creator.nextSudoku = Creator.get.basic({size: 9, regionType: "scattered"});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 7, regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "skyscraper", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "skyscraper", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "skyscraperVisible", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, solutionTries: 1000, givens: 8});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "skyscraperVisible", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 2000});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "skyscraperVisible", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false, solutionTries: 500, givens: 10});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "skyscraperFirstHidden", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 1000});
        // creator.nextSudoku = Creator.get.basic({size: 7, rules: "xSkyscraperVisible", regionType: "irregular", solutionTries: 100, givens: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "xSkyscraperVisible", regionType: "region", subHeight: 2, subWidth: 3, solutionTries: 1000, givens: 2});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "outsideSum", regionType: "irregular", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 100});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "outsideSumOfTwo", regionType: "region", subHeight: 3, subWidth: 3, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "outsideSumOfThree", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "xSum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "evenOddSum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 1000});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "evenPlusOddSum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "firstPairOfSameParitySum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "sandwich", regionType: "region", subHeight: 3, subWidth: 3, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "littleKiller", regionType: "region", subHeight: 3, subWidth: 3, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "starProduct", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "rossini", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "xPositionValue", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {clueInput: "solved", normal: "singles"}});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "nextToSmallest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "nextToBiggest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "outside", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "firstSeenEven", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "secondSeenEven", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "firstSeenOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "secondSeenOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "firstSeenEvenOrFirstOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "secondSeenEvenOrSecondOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "firstSeenEvenFirstOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "firstSeenEvenSecondOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "secondSeenEvenFirstOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "secondSeenEvenSecondOdd", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "secondSeenSameParity", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "firstSeenOtherParity", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "secondSeenOtherParity", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "childSudoku", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: true, levels: {clueOutput: "solved", normal: "singles"}});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "neighbors", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "neighbors2", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "neighbors3", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "neighbors4", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "neighbors5", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "evenOrOdd", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "evenAndOdd", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "even", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "odd", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "upperEstimate", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 10000, givens: 5});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "lowerEstimate", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 10000, givens: 5});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "antiferz", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiking", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "antiknight", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiknight", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "anticamel", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "anticamel", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "antignu", regionType: "none"});
        // creator.nextSudoku = Creator.get.basic({size: 10, rules: "antignu", regionType: "none"});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "antielephant", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antielephant", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 8, rules: "antikangaroo", regionType: "none"});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antikangaroo", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "antigiraffe", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antigiraffe", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "antizebra", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antizebra", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "antibison", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antibison", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "antiantelope", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiantelope", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiwizard", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "disparity", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "disparity", regionType: "irregular", solutionTries: 50});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "nonconsecutive", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: ["nonconsecutive", "skyscraper"], regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "consecutive", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "consecutive", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "greaterThanConsecutive", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "greaterThanOrEqual", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "greaterThanOrEqual", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 7, rules: "kropki", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 8, rules: "kropki", regionType: "irregular", noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "kropki", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "antikropki", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "fadedKropki", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "twoThreeKropki", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "doubleKropki", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "kropkiSquared", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, binarySize: [1, 2, 3, 5, 6, 7, 8, 9, 10], rules: "romanIntersection", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "XV", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "XVIXV", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "sum", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "difference", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "sumOrDifference", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "sumThenDifference", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "product", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "quotient", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "square", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "prime", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "squarePrime", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "makodoku", regionType: "region", subHeight: 2, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "makodoku", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "quadruple", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "quadro", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "fullOrHalf", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "groupSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "quadSum", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "clockface", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "productInASquare", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "palindrome", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "arithmeticSequence", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "geometricSequence", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "consecutiveLine", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "thermometer", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "thermometerUnoriented", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "upAndDown", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "sumArrow", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "meanArrow", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "skyscraperArrow", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "countTheEvenOnes", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "countTheOddOnes", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "countDifferentOnes", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, outsideCluesAreForced: false, solutionTries: 1000});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "japaneseArrowDiagonal", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, binarySize: 8, rules: "japaneseArrowAllDirs", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "detection", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "pointToSmallest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 10000});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "pointToBiggest", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 10000});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "countNeighbors", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "mines", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "plusMinusLine", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "fortress", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "differencePyramid", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "sumOrDifferencePyramid", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "sumThenDifferencePyramid", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "extraRegion", regionType: "irregular"});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "extraRegion", regionType: "region", subHeight: 3, subWidth: 3});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "clone", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 4, rules: "killer", regionType: "none"});
        // creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "killer", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "killer", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 6, rules: "killerRepeat", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "renban", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true});
        // creator.nextSudoku = Creator.get.basic({size: 9, rules: "offset", regionType: "region", subHeight: 3, subWidth: 3, noGivens: true, solutionTries: 2000});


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
