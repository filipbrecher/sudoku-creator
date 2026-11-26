import { Builder } from "../sudoku/builder.js";
import { Creator } from "../sudoku/creator.js";
import { Sudoku } from "../sudoku/data/sudoku.js";
import { BasicRuleType } from "../sudoku/data/types.js";
import { Rule } from "../sudoku/rules/rule.js";
import { Solver } from "../sudoku/solver.js";
import { ArrayUtils } from "../utils/arrayUtils.js";

export class PuzzleBatches {

    public static create = {
        small66(copyCount: number): void {
            let creator = new Creator();

            creator.nextSudoku = Creator.get.basic(6, 6, null, "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, null, "none");
            creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, null, "irregular");
            creator.nextSudoku = Creator.get.basic(6, 6, "killer", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antiking", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antiknight", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "nonconsecutive", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "consecutive", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, "XV", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "quotient", "region", 2, 3, true);
            creator.setLastDimensions(12, 200, null);
            let left = 2;
            while (left > 0) {
                let sudoku = Creator.get.fourConnected.random6666()
                if (sudoku !== null) {
                    creator.nextSudoku = sudoku;
                    left--;
                }
            }
            creator.setLastDimensions(2, 415, null);

            creator.printInBatches(copyCount, true);
        },

        regionAndLineSmall66(copyCount: number): void {
            let creator = new Creator();

            creator.nextSudoku = Creator.get.basic(6, 6, null, "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "renban", "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, "killer", "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, "palindrome", "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, "arithmeticSequence", "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, "sumArrow", "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, ["palindrome", "sumArrow"], "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, ["palindrome", "arithmeticSequence"], "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, ["renban", "arithmeticSequence"], "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, ["renban", "palindrome"], "region", 2, 3, true);
            creator.nextSudoku = Creator.get.basic(6, 6, ["renban", "sumArrow"], "region", 2, 3, true);
            creator.setLastDimensions(12, 200, null);

            creator.printInBatches(copyCount, true, true);
        },

        antiVariants(copyCount: number): void {
            let creator = new Creator();

            creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 5, "antiferz", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 5, "antiking", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antiking", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antiknight", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "anticamel", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antignu", "none");
            creator.nextSudoku = Creator.get.basic(6, 6, "antielephant", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antigiraffe", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antizebra", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antibison", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(6, 6, "antiantelope", "region", 2, 3);
            creator.setLastDimensions(12, 200, null);

            creator.nextSudoku = Creator.get.basic(9, 9, null, "region", 3, 3);
            creator.nextSudoku = Creator.get.basic(9, 9, "diagonal", "region", 3, 3);
            creator.nextSudoku = Creator.get.basic(9, 9, "antiking", "region", 3, 3);
            creator.nextSudoku = Creator.get.basic(9, 9, "antiknight", "region", 3, 3);
            creator.nextSudoku = Creator.get.basic(9, 9, "anticamel", "region", 3, 3, false, null, null, 2000);
            creator.nextSudoku = Creator.get.basic(9, 9, "antielephant", "region", 3, 3);
            creator.nextSudoku = Creator.get.basic(9, 9, "antikangaroo", "region", 3, 3, false, null, null, 1000);
            creator.nextSudoku = Creator.get.basic(9, 9, "antigiraffe", "region", 3, 3, false, null, null, 500);
            creator.nextSudoku = Creator.get.basic(9, 9, "antizebra", "region", 3, 3, false, null, null, 1000);
            creator.nextSudoku = Creator.get.basic(9, 9, "antibison", "region", 3, 3, false, null, null, 500);
            creator.nextSudoku = Creator.get.basic(9, 9, "antiantelope", "region", 3, 3, false, null, null, 500);
            creator.nextSudoku = Creator.get.basic(9, 9, "antiwizard", "region", 3, 3, false, null, null, 500);
            creator.setLastDimensions(12, 290, null);

            creator.printInBatches(copyCount, true, true);
        },

        smallXLoopLengths(): void {
            let creator = new Creator();

            for (let i = 0; i < 4; i++) {
                creator.nextSudoku = Creator.get.basic(4, 4, "xLoopLengths", "region", 2, 2, true, false, null, null, null, null, Solver.flags.BRUTEFORCE);
            }
            creator.setLastDimensions(4, 160, null);
            for (let i = 0; i < 3; i++) {
                let sudoku = Creator.get.basic(6, 6, "xLoopLengths", "region", 2, 3, true, false, false, 10000, null, null, Solver.flags.CHILD_STRATEGY);
                sudoku.name += " - lehké";
                creator.nextSudoku = sudoku;
            }
            for (let i = 0; i < 3; i++) {
                let sudoku = Creator.get.basic(6, 6, "xLoopLengths", "region", 2, 3, true, false, false, 10000);
                sudoku.name += " - středně těžké";
                creator.nextSudoku = sudoku;
            }
            for (let i = 0; i < 3; i++) {
                let sudoku = Creator.get.basic(6, 6, "xLoopLengths", "region", 2, 3, true, false, false, 10000, null, null, Solver.flags.BRUTEFORCE, Builder.flags.TASK_REQUIRE);
                sudoku.name += " - nejtěžší";
                creator.nextSudoku = sudoku;
            }
            creator.setLastDimensions(9, 220, null);

            creator.printInBatches(1, true, true);
        },

        forSimon(): void {
            let creator = new Creator();

            // // (evenOrOdd, fortress), (antiking, antiknight), (nonconsecutive, consecutive)
            // // (greaterThanConsecutive, greaterThanOrEqual),  (sum, difference), (product, quotient), (quadro, fullOrHalf)
            // // (palindrome, thermometer), (arithmeticSequence, consecutiveLine), (sumArrow, renban)
            // let two: [BasicRuleType, BasicRuleType][] = [["evenOrOdd", "fortress"], ["antiking", "antiknight"], ["nonconsecutive", "consecutive"],
            //     ["greaterThanConsecutive", "greaterThanOrEqual"], ["sum", "difference"], ["product", "quotient"], ["quadro", "fullOrHalf"],
            //     ["palindrome", "thermometer"], ["arithmeticSequence", "consecutiveLine"], ["sumArrow", "renban"]];
            // for (let i = 0; i < two.length; i++) {
            //     let noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][0]) !== -1;
            //     for (let j = 0; j < 6; j++) {
            //         creator.nextSudoku = Creator.get.basic(6, 6, two[i][0], "region", 2, 3, noGivens, 1000);
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][1]) !== -1;
            //     for (let j = 0; j < 6; j++) {
            //         creator.nextSudoku = Creator.get.basic(6, 6, two[i][1], "region", 2, 3, noGivens, 1000);
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][0]) !== -1;
            //     for (let j = 0; j < 3; j++) {
            //         creator.nextSudoku = Creator.get.basic(9, 9, two[i][0], "region", 3, 3, noGivens, 20000);
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][1]) !== -1;
            //     for (let j = 0; j < 3; j++) {
            //         creator.nextSudoku = Creator.get.basic(9, 9, two[i][1], "region", 3, 3, noGivens, 20000);
            //     }
            // }

            // // kropki, XV, killer
            // let one: BasicRuleType[] = ["kropki", "XV", "killer"];
            // for (let i = 2; i < 3; i++) {
            //     let noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(one[i]) !== -1;
            //     for (let j = 0; j < 12; j++) {
            //         creator.nextSudoku = Creator.get.basic(6, 6, one[i], "region", 2, 3, noGivens, 1000);
            //     }
            //     for (let j = 0; j < 6; j++) {
            //         creator.nextSudoku = Creator.get.basic(9, 9, one[i], "region", 3, 3, noGivens, 2000);
            //     }
            // }

            // // one paper - 1st side nonconsecutive + evenOrOdd(jen 9x9), 2nd side nonconsecutive, no region (7x7)
            // for (let i = 0; i < 12; i++) {
            //     creator.nextSudoku = Creator.get.basic(7, 7, "nonconsecutive", "none", null, null, false, 500);
            // }
            // for (let i = 0; i < 6; i++) {
            //     creator.nextSudoku = Creator.get.basic(9, 9, ["nonconsecutive", "evenOrOdd"], "region", 3, 3, false, 20000);
            // }

            // // (disjoint groups, diagonal, irregular)
            // for (let i = 0; i < 4; i++) {
            //     creator.nextSudoku = Creator.get.variations.disjointGroups(6);
            // }
            // for (let i = 0; i < 4; i++) {
            //     creator.nextSudoku = Creator.get.basic(6, 6, "diagonal", "region", 2, 3);
            // }
            // for (let i = 0; i < 4; i++) {
            //     creator.nextSudoku = Creator.get.basic(6, 6, null, "irregular");
            // }
            // for (let i = 0; i < 2; i++) {
            //     creator.nextSudoku = Creator.get.variations.disjointGroups(9);
            // }
            // for (let i = 0; i < 2; i++) {
            //     creator.nextSudoku = Creator.get.basic(9, 9, "diagonal", "region", 3, 3);
            // }
            // for (let i = 0; i < 2; i++) {
            //     creator.nextSudoku = Creator.get.basic(9, 9, null, "irregular", null, null, false, 1000);
            // }

            // // extra
            // for (let i = 0; i < 12; i++) {
            //     creator.nextSudoku = Creator.get.basic(6, 6, null, "scattered", 2, 3);
            // }
            // for (let i = 0; i < 6; i++) {
            //     creator.nextSudoku = Creator.get.basic(9, 9, null, "scattered", 3, 3);
            // }
            // let twoExtra: [BasicRuleType, BasicRuleType][] = [["even", "odd"], ["groupSum", "squarePrime"],
            //     ["thermometerUnoriented", "thermometerUnoriented"], ["skyscraper", "xSkyscraperVisible"], ["outsideSumOfTwo", "outsideSumOfThree"],
            //     ["xSum", "xPositionValue"], ["rossini", "rossini"], ["firstSeenEvenFirstOdd", "firstSeenOtherParity"]];
            // for (let i = 3; i < 8; i++) {
            // // for (let i = 0; i < twoExtra.length; i++) {
            //     let count = i < 3 ? 6 : 3;
            //     let noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][0]) !== -1;
            //     if (twoExtra[i][0] === "outsideSumOfThree") {
            //         noGivens = false;
            //     }
            //     for (let j = 0; j < count; j++) {
            //         creator.nextSudoku = Creator.get.basic(6, 6, twoExtra[i][0], "region", 2, 3, noGivens, 1000);
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][1]) !== -1;
            //     if (twoExtra[i][1] === "outsideSumOfThree") {
            //         noGivens = false;
            //     }
            //     for (let j = 0; j < count; j++) {
            //         creator.nextSudoku = Creator.get.basic(6, 6, twoExtra[i][1], "region", 2, 3, noGivens, 1000);
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][0]) !== -1;
            //     for (let j = 0; j < 3; j++) {
            //         creator.nextSudoku = Creator.get.basic(9, 9, twoExtra[i][0], "region", 3, 3, noGivens, 20000);
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][1]) !== -1;
            //     for (let j = 0; j < 3; j++) {
            //         creator.nextSudoku = Creator.get.basic(9, 9, twoExtra[i][1], "region", 3, 3, noGivens, 20000);
            //     }
            // }

            creator.printOnce(false, true, true);
        },

        forMisa(): void {
            let creator = new Creator();
            let sudokus = [
                /*
                // 4x4
                Creator.get.basic(4,4, null, "region", 2, 2),
                Creator.get.basic(4,4, null, "region", 2, 2),
                Creator.get.basic(4,4, "diagonal", "region", 2, 2, null, null, null, null, 3),
                Creator.get.basic(4,4, "evenOrOdd", "region", 2, 2),
                Creator.get.basic(4,4, "greaterThanConsecutive", "region", 2, 2, true),
                Creator.get.basic(4,4, "sum", "region", 2, 2, true),
                Creator.get.basic(4,4, "product", "region", 2, 2, true),
                Creator.get.basic(4,4, "quotient", "region", 2, 2, true),
                Creator.get.basic(4,4, "quadruple", "region", 2, 2, true),
                Creator.get.basic(4,4, "clone", "region", 2, 2, true),
                Creator.get.basic(4,4, "killer", "region", 2, 2, true),
                Creator.get.basic(4,4, "thermometer", "region", 2, 2, true),
                Creator.get.basic(4,4, "skyscraper", "region", 2, 2, true, false),
                Creator.get.basic(4,4, "outsideSumOfTwo", "region", 2, 2, true, false),
                Creator.get.basic(4,4, "outside", "region", 2, 2, true, false),
                Creator.get.basic(4,4, "starProduct", "region", 2, 2, true),
                Creator.get.basic(4,4, "neighbors", "region", 2, 2, true, false),
                Creator.get.basic(4,4, "childSudoku", "region", 2, 2, true, false),
                */

                /*
                // 6x6 1st paper
                Creator.get.basic(6, 6, null, "region", 2, 3),
                Creator.get.basic(6, 6, null, "region", 2, 3),
                Creator.get.basic(6, 6, null, "region", 2, 3),
                Creator.get.basic(6, 6, "diagonal", "region", 2, 3),
                Creator.get.basic(6, 6, "diagonal", "region", 2, 3),
                Creator.get.basic(6, 6, "diagonal", "region", 2, 3),
                Creator.get.basic(6, 6, "evenOrOdd", "region", 2, 3),
                Creator.get.basic(6, 6, "evenOrOdd", "region", 2, 3),
                Creator.get.basic(6, 6, "even", "region", 2, 3),
                Creator.get.basic(6, 6, "even", "region", 2, 3),
                Creator.get.basic(6, 6, "antiking", "region", 2, 3),
                Creator.get.basic(6, 6, "antiking", "region", 2, 3),
                Creator.get.basic(6, 6, "antiknight", "region", 2, 3),
                Creator.get.basic(6, 6, "antiknight", "region", 2, 3),
                Creator.get.basic(6, 6, "nonconsecutive", "region", 2, 3),
                Creator.get.basic(6, 6, "consecutive", "region", 2, 3),
                Creator.get.basic(6, 6, "greaterThanOrEqual", "region", 2, 3),
                Creator.get.basic(6, 6, "kropki", "region", 2, 3),
                Creator.get.basic(6, 6, "kropki", "region", 2, 3),
                Creator.get.basic(6, 6, "XV", "region", 2, 3),
                Creator.get.basic(6, 6, "XV", "region", 2, 3),
                Creator.get.basic(6, 6, "sum", "region", 2, 3),
                Creator.get.basic(6, 6, "sum", "region", 2, 3),
                Creator.get.basic(6, 6, "difference", "region", 2, 3),
                */

                /*
                // 6x6 2nd paper
                Creator.get.basic(6, 6, "difference", "region", 2, 3),
                Creator.get.basic(6, 6, "product", "region", 2, 3),
                Creator.get.basic(6, 6, "product", "region", 2, 3),
                Creator.get.basic(6, 6, "quotient", "region", 2, 3),
                Creator.get.basic(6, 6, "quotient", "region", 2, 3),
                Creator.get.basic(6, 6, "plusMinusLine", "region", 2, 3),
                Creator.get.basic(6, 6, "quadruple", "region", 2, 3),
                Creator.get.basic(6, 6, "quadruple", "region", 2, 3),
                Creator.get.basic(6, 6, "fullOrHalf", "region", 2, 3),
                Creator.get.basic(6, 6, "groupSum", "region", 2, 3),
                Creator.get.basic(6, 6, "quadSum", "region", 2, 3),
                Creator.get.basic(6, 6, "palindrome", "region", 2, 3),
                Creator.get.basic(6, 6, "palindrome", "region", 2, 3),
                Creator.get.basic(6, 6, "thermometer", "region", 2, 3),
                Creator.get.basic(6, 6, "thermometer", "region", 2, 3),
                Creator.get.basic(6, 6, "sumArrow", "region", 2, 3),
                Creator.get.basic(6, 6, "japaneseArrowDiagonal", "region", 2, 3),
                Creator.get.basic(6, 6, "japaneseArrowDiagonal", "region", 2, 3),
                Creator.get.basic(6, 6, "detection", "region", 2, 3),
                Creator.get.basic(6, 6, "detection", "region", 2, 3),
                Creator.get.basic(6, 6, "pointToSmallest", "region", 2, 3),
                Creator.get.basic(6, 6, "pointToBiggest", "region", 2, 3),
                Creator.get.basic(6, 6, "mines", "region", 2, 3),
                Creator.get.basic(6, 6, "mines", "region", 2, 3),
                */

                /*
                // 6x6 3rd paper
                Creator.get.basic(6, 6, "fortress", "region", 2, 3),
                Creator.get.basic(6, 6, "fortress", "region", 2, 3),
                Creator.get.basic(6, 6, "extraRegion", "region", 2, 3),
                Creator.get.basic(6, 6, "extraRegion", "region", 2, 3),
                Creator.get.basic(6, 6, "clone", "region", 2, 3),
                Creator.get.basic(6, 6, "clone", "region", 2, 3),
                Creator.get.basic(6, 6, "killer", "region", 2, 3),
                Creator.get.basic(6, 6, "killer", "region", 2, 3),
                Creator.get.basic(6, 6, "killer", "region", 2, 3),
                Creator.get.basic(6, 6, "renban", "region", 2, 3),
                Creator.get.basic(6, 6, "renban", "region", 2, 3),
                Creator.get.variations.disjointGroups(6),
                Creator.get.variations.parquet(6),
                Creator.get.variations.nonconsecutiveSpiral(6),
                Creator.get.variations.shifted(6),
                Creator.get.variations.shifted(6),
                Creator.get.variations.splitSquares(4),
                Creator.get.variations.splitSquares(4),
                Creator.get.variations.halvedSquares(4),
                Creator.get.variations.halvedSquares(4),
                Creator.get.variations.duodoku(4, true, 2, 2),
                Creator.get.variations.duodoku(6, true, 2, 3),
                Creator.get.variations.duodoku(6, true, 2, 3),
                Creator.get.variations.duodoku(6, true, 2, 3),
                */

                /*
                // 6x6 4th paper
                Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "skyscraper", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "outsideSum", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "outsideSum", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "xSum", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "xSum", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "sandwich", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "sandwich", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "littleKiller", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "littleKiller", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "starProduct", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "starProduct", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "nextToSmallest", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "nextToSmallest", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "outside", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "outside", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "firstSeenEven", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.BABY_STRATEGY),
                Creator.get.basic(6, 6, "firstSeenOdd", "region", 2, 3, false, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.BABY_STRATEGY),
                Creator.get.basic(6, 6, "childSudoku", "region", 2, 3, true, true, null, null, null, Rule.flags.NO_FLAG, Solver.flags.BABY_STRATEGY),
                Creator.get.basic(6, 6, "childSudoku", "region", 2, 3, true, true, null, null, null, Rule.flags.NO_FLAG, Solver.flags.BABY_STRATEGY),
                Creator.get.basic(6, 6, "neighbors", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "neighbors2", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "neighbors3", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                Creator.get.basic(6, 6, "neighbors4", "region", 2, 3, true, false, null, null, null, Rule.flags.NO_FLAG, Solver.flags.CHILD_STRATEGY),
                */

                // other
                Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                Creator.get.variations.suguru(10, 10, 2, 5, 1000, false),
                Creator.get.variations.japaneseArrows(4, 4, 5000, 2, 3),
                Creator.get.variations.japaneseArrows(4, 4, 5000, 2, 3),
                Creator.get.variations.japaneseArrows(5, 5, 5000, 5, 4),
                Creator.get.variations.japaneseArrows(5, 5, 5000, 5, 4),
                Creator.get.variations.japaneseArrows(5, 10, 5000, 10, 4),
            ];

            let id = 1;
            for (let i = 0; i < sudokus.length; i++, id++) {
                let sudoku = sudokus[i];
                if (sudoku.name===null) {
                    sudoku.name = "normální";
                }
                sudoku.name = `${id}) ` + sudoku.name;
                creator.nextSudoku = sudokus[i];
                // creator.setLastDimensions(1, 210, 210);
                creator.setLastDimensions(1, id > 6 ? 300 : 280, id > 6 ? 600 : 280);
            }

            creator.printInBatches(1, true, true);
        },

        all(size: 6 | 9, sudokuCount: number, doSingles: boolean, doDoubles: boolean, includeAnnoying: boolean = false, shuffle: boolean = true, doChildStrategy: boolean = false): void {
            let creator = new Creator();
            let subHeight = size === 6 ? 2 : 3;
            let subWidth = 3;
            let solverFlags = doChildStrategy ? Solver.flags.CHILD_STRATEGY : Solver.flags.NO_FLAG;

            let rules: BasicRuleType[][] = [];

            let rulesToExclude: BasicRuleType[] = includeAnnoying ? [] : [
                "xLoopLengths", "secondSeenEven", "secondSeenOdd", "secondSeenEvenOrSecondOdd",
                "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenOrSecondOdd", "secondSeenOtherParity",
                "antiferz", "anticamel", "antignu", "antielephant",
                "antikangaroo", "antigiraffe", "antizebra", "antibison", "antiantelope", "antiwizard",
                "greaterThanOrEqual", "antikropki", "fadedKropki", "sumOrDifference", "clockface", "upAndDown",
                "skyscraperArrow", "countNeighbors", "sumOrDifferencePyramid", "sumThenDifferencePyramid"
            ];

            let sudokus: Sudoku[] = [];
            if (doSingles) {
                for (let i = 0; i < Rule.BASIC_RULES.length; i++) {
                    let rule = Rule.BASIC_RULES[i];
                    if (rulesToExclude.indexOf(rule) !== -1) {
                        continue;
                    }
                    rules.push([rule]);
                }
            }

            if (doDoubles) {
                let data = Creator.get.fourConnected.functions.getData();
                for (let i = 0; i < Rule.BASIC_RULES.length; i++) {
                    let firstRule = Rule.BASIC_RULES[i];
                    if (rulesToExclude.indexOf(firstRule) !== -1) {
                        continue;
                    }
                    for (let j = i + 1; j < Rule.BASIC_RULES.length; j++) {
                        let secondRule = Rule.BASIC_RULES[j];
                        if (rulesToExclude.indexOf(secondRule) !== -1) {
                            continue;
                        }
                        let areCompatible = true;
                        for (let k = 0; k < data.incompatibleRules.length; k++) {
                            let nextSet = data.incompatibleRules[k];
                            if (nextSet.indexOf(firstRule) !== -1 && nextSet.indexOf(secondRule) !== -1) {
                                areCompatible = false;
                                break;
                            }
                        }
                        if ( !areCompatible) {
                            continue;
                        }
                        rules.push([firstRule, secondRule]);
                    }
                }
            }

            if (shuffle) {
                ArrayUtils.shuffle(rules);
            }
            while (sudokus.length < sudokuCount && rules.length > 0) {
                let nextRules = <BasicRuleType[]>rules.pop();
                let noGivens = false;
                for (let i = 0; i < nextRules.length; i++) {
                    if (Rule.CAN_HAVE_NO_GIVENS.indexOf(nextRules[i]) !== -1) {
                        noGivens = true;
                        break;
                    }
                }
                let sudoku = Creator.get.basic(size, size, nextRules, "region", subHeight, subWidth, noGivens, false, null, 1000, null, null, solverFlags);
                if (sudoku.hasTask) {
                    sudokus.push(sudoku);
                }
            }

            for (let i = 0; i < sudokus.length; i++) {
                creator.nextSudoku = sudokus[i];
            }
            let printSize = size === 6 ? 200 : 290;
            creator.setLastDimensions(sudokus.length, printSize, printSize);
            creator.printOnce(false, true, true);
        },

        variants(copyCount: number): void {
            let creator = new Creator();

            creator.nextSudoku = Creator.get.variations.doubleSkyscraper(3);
            creator.nextSudoku = Creator.get.variations.doubleSkyscraper(4);
            creator.nextSudoku = Creator.get.variations.doubleSkyscraper(5);
            creator.nextSudoku = Creator.get.variations.doubleSkyscraper(6, 5);
            creator.setLastDimensions(4, null, 650);

            creator.nextSudoku = Creator.get.variations.suguru(5, 5, 1, 4, 1000);
            creator.setLastDimensions(1, 180, 180);
            creator.nextSudoku = Creator.get.variations.suguru(5, 10, 2, 5, 1000);
            creator.setLastDimensions(1, 180, 360);
            creator.nextSudoku = Creator.get.variations.suguru(10, 10, 3, 6, 1000);
            creator.setLastDimensions(1, 360, 360);
            creator.nextSudoku = Creator.get.variations.suguru(10, 15, 3, 6, 1000);
            creator.setLastDimensions(1, 360, 540);

            creator.nextSudoku = Creator.get.variations.shifted(4);
            creator.nextSudoku = Creator.get.variations.shifted(6);
            creator.nextSudoku = Creator.get.variations.shifted(9);
            creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(5);
            creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(6);
            creator.nextSudoku = Creator.get.variations.nonconsecutiveSpiral(9);
            creator.setLastDimensions(6, 280, 280);

            creator.printInBatches(2, true, true);
        },

        japaneseArrows(copyCount: number): void {
            let creator = new Creator();

            creator.nextSudoku = Creator.get.variations.japaneseArrows(1, 10, 200, 1, 6);
            creator.nextSudoku = Creator.get.variations.japaneseArrows(2, 10, 1000, 1, 5);
            creator.nextSudoku = Creator.get.variations.japaneseArrows(3, 10, 3000, 2, 4);
            creator.nextSudoku = Creator.get.variations.japaneseArrows(4, 10, 20000, 3, 4);
            creator.setLastDimensions(4, null, 650);
            creator.nextSudoku = Creator.get.variations.japaneseArrows(5, 5, 1000, 1, 3);
            creator.setLastDimensions(1, null, 220);
            creator.nextSudoku = Creator.get.variations.japaneseArrows(5, 10, 1000, 5, 4);
            creator.setLastDimensions(1, null, 440);
            creator.nextSudoku = Creator.get.variations.japaneseArrows(7, 7, 30000, 5, 4);
            creator.setLastDimensions(1, null, 650);

            creator.nextSudoku = Creator.get.basic(4, 4, "japaneseArrowDiagonal", "region", 2, 2);
            creator.nextSudoku = Creator.get.basic(6, 6, "japaneseArrowDiagonal", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(9, 9, "japaneseArrowDiagonal", "region", 3, 3);
            creator.nextSudoku = Creator.get.basic(4, 3, "japaneseArrowAllDirs", "region", 2, 2);
            creator.nextSudoku = Creator.get.basic(6, 5, "japaneseArrowAllDirs", "region", 2, 3);
            creator.nextSudoku = Creator.get.basic(9, 8, "japaneseArrowAllDirs", "region", 3, 3);
            creator.setLastDimensions(6, null, 300);

            creator.printInBatches(2, true, true);
        },

        fourConnected(copyCount: number, sudokuCount: number, printSolution: boolean = true): void {
        let creator = new Creator();

        let left = sudokuCount;
        while (left > 0) {
            let sudoku = Creator.get.fourConnected.random6666();
            if (sudoku !== null) {
                sudoku.name = `${sudokuCount - left + 1}. ${sudoku.name}`;
                creator.nextSudoku = sudoku;
                left--;
            }
        }
        creator.setLastDimensions(sudokuCount, 415, null);

        creator.printInBatches(copyCount, printSolution, true, 13);
    },
    }

}