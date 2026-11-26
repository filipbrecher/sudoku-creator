import { Creator } from "../creation/creator.js";
import { Builder } from "../engine/builder.js";
import { Solver } from "../engine/solver.js";
import { Sudoku } from "../model/sudoku.js";
import { BasicRuleType } from "../model/types.js";
import { Rule } from "../rules/rule.js";
import { ArrayUtils } from "../utils/arrayUtils.js";

export class PuzzleBatches {

    public static create = {
        small66(copyCount: number): void {
            let creator = new Creator();

            creator.nextSudoku = Creator.get.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, regionType: "none"});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, regionType: "irregular"});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "killer", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antiknight", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "nonconsecutive", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "consecutive", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "skyscraper", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "XV", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "quotient", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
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

            creator.nextSudoku = Creator.get.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "renban", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "killer", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "palindrome", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "arithmeticSequence", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "sumArrow", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: ["palindrome", "sumArrow"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: ["palindrome", "arithmeticSequence"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: ["renban", "arithmeticSequence"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: ["renban", "palindrome"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: ["renban", "sumArrow"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            creator.setLastDimensions(12, 200, null);

            creator.printInBatches(copyCount, true, true);
        },

        antiVariants(copyCount: number): void {
            let creator = new Creator();

            creator.nextSudoku = Creator.get.basic({size: 6, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "antiferz", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antiknight", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "anticamel", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antignu", regionType: "none"});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antielephant", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antigiraffe", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antizebra", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antibison", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "antiantelope", regionType: "region", subHeight: 2, subWidth: 3});
            creator.setLastDimensions(12, 200, null);

            creator.nextSudoku = Creator.get.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "diagonal", regionType: "region", subHeight: 3, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiking", regionType: "region", subHeight: 3, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiknight", regionType: "region", subHeight: 3, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "anticamel", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 2000});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antielephant", regionType: "region", subHeight: 3, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antikangaroo", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antigiraffe", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antizebra", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antibison", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiantelope", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "antiwizard", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
            creator.setLastDimensions(12, 290, null);

            creator.printInBatches(copyCount, true, true);
        },

        smallXLoopLengths(): void {
            let creator = new Creator();

            for (let i = 0; i < 4; i++) {
                creator.nextSudoku = Creator.get.basic({size: 4, rules: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false, solverFlags: Solver.flags.BRUTEFORCE});
            }
            creator.setLastDimensions(4, 160, null);
            for (let i = 0; i < 3; i++) {
                let sudoku = Creator.get.basic({size: 6, rules: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, solverFlags: Solver.flags.CHILD_STRATEGY});
                sudoku.name += " - lehké";
                creator.nextSudoku = sudoku;
            }
            for (let i = 0; i < 3; i++) {
                let sudoku = Creator.get.basic({size: 6, rules: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000});
                sudoku.name += " - středně těžké";
                creator.nextSudoku = sudoku;
            }
            for (let i = 0; i < 3; i++) {
                let sudoku = Creator.get.basic({size: 6, rules: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, solverFlags: Solver.flags.BRUTEFORCE, builderFlags: Builder.flags.TASK_REQUIRE});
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
            //         creator.nextSudoku = Creator.get.basic({size: 6, rules: two[i][0], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][1]) !== -1;
            //     for (let j = 0; j < 6; j++) {
            //         creator.nextSudoku = Creator.get.basic({size: 6, rules: two[i][1], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][0]) !== -1;
            //     for (let j = 0; j < 3; j++) {
            //         creator.nextSudoku = Creator.get.basic({size: 9, rules: two[i][0], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 20000});
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(two[i][1]) !== -1;
            //     for (let j = 0; j < 3; j++) {
            //         creator.nextSudoku = Creator.get.basic({size: 9, rules: two[i][1], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 20000});
            //     }
            // }

            // // kropki, XV, killer
            // let one: BasicRuleType[] = ["kropki", "XV", "killer"];
            // for (let i = 2; i < 3; i++) {
            //     let noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(one[i]) !== -1;
            //     for (let j = 0; j < 12; j++) {
            //         creator.nextSudoku = Creator.get.basic({size: 6, rules: one[i], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     for (let j = 0; j < 6; j++) {
            //         creator.nextSudoku = Creator.get.basic({size: 9, rules: one[i], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 2000});
            //     }
            // }

            // // one paper - 1st side nonconsecutive + evenOrOdd(jen 9x9), 2nd side nonconsecutive, no region (7x7)
            // for (let i = 0; i < 12; i++) {
            //     creator.nextSudoku = Creator.get.basic({size: 7, rules: "nonconsecutive", regionType: "none", noGivens: false, outsideCluesAreForced: 500});
            // }
            // for (let i = 0; i < 6; i++) {
            //     creator.nextSudoku = Creator.get.basic({size: 9, rules: ["nonconsecutive", "evenOrOdd"], regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: 20000});
            // }

            // // (disjoint groups, diagonal, irregular)
            // for (let i = 0; i < 4; i++) {
            //     creator.nextSudoku = Creator.get.variations.disjointGroups(6);
            // }
            // for (let i = 0; i < 4; i++) {
            //     creator.nextSudoku = Creator.get.basic({size: 6, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 3});
            // }
            // for (let i = 0; i < 4; i++) {
            //     creator.nextSudoku = Creator.get.basic({size: 6, regionType: "irregular"});
            // }
            // for (let i = 0; i < 2; i++) {
            //     creator.nextSudoku = Creator.get.variations.disjointGroups(9);
            // }
            // for (let i = 0; i < 2; i++) {
            //     creator.nextSudoku = Creator.get.basic({size: 9, rules: "diagonal", regionType: "region", subHeight: 3, subWidth: 3});
            // }
            // for (let i = 0; i < 2; i++) {
            //     creator.nextSudoku = Creator.get.basic({size: 9, regionType: "irregular", noGivens: false, outsideCluesAreForced: 1000});
            // }

            // // extra
            // for (let i = 0; i < 12; i++) {
            //     creator.nextSudoku = Creator.get.basic({size: 6, regionType: "scattered", subHeight: 2, subWidth: 3});
            // }
            // for (let i = 0; i < 6; i++) {
            //     creator.nextSudoku = Creator.get.basic({size: 9, regionType: "scattered", subHeight: 3, subWidth: 3});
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
            //         creator.nextSudoku = Creator.get.basic({size: 6, rules: twoExtra[i][0], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][1]) !== -1;
            //     if (twoExtra[i][1] === "outsideSumOfThree") {
            //         noGivens = false;
            //     }
            //     for (let j = 0; j < count; j++) {
            //         creator.nextSudoku = Creator.get.basic({size: 6, rules: twoExtra[i][1], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][0]) !== -1;
            //     for (let j = 0; j < 3; j++) {
            //         creator.nextSudoku = Creator.get.basic({size: 9, rules: twoExtra[i][0], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 20000});
            //     }
            //     noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(twoExtra[i][1]) !== -1;
            //     for (let j = 0; j < 3; j++) {
            //         creator.nextSudoku = Creator.get.basic({size: 9, rules: twoExtra[i][1], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 20000});
            //     }
            // }

            creator.printOnce(false, true, true);
        },

        forMisa(): void {
            let creator = new Creator();
            let sudokus = [
                /*
                // 4x4
                Creator.get.basic({size: 4, regionType: "region", subHeight: 2, subWidth: 2}),
                Creator.get.basic({size: 4, regionType: "region", subHeight: 2, subWidth: 2}),
                Creator.get.basic({size: 4, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 2, givens: 3}),
                Creator.get.basic({size: 4, rules: "evenOrOdd", regionType: "region", subHeight: 2, subWidth: 2}),
                Creator.get.basic({size: 4, rules: "greaterThanConsecutive", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "sum", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "product", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "quotient", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "quadruple", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "clone", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "killer", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "thermometer", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "skyscraper", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                Creator.get.basic({size: 4, rules: "outsideSumOfTwo", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                Creator.get.basic({size: 4, rules: "outside", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                Creator.get.basic({size: 4, rules: "starProduct", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Creator.get.basic({size: 4, rules: "neighbors", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                Creator.get.basic({size: 4, rules: "childSudoku", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                */

                /*
                // 6x6 1st paper
                Creator.get.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "diagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "evenOrOdd", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "evenOrOdd", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "even", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "even", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "antiking", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "antiking", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "antiknight", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "antiknight", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "nonconsecutive", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "consecutive", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "greaterThanOrEqual", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "kropki", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "kropki", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "XV", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "XV", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "sum", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "sum", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "difference", regionType: "region", subHeight: 2, subWidth: 3}),
                */

                /*
                // 6x6 2nd paper
                Creator.get.basic({size: 6, rules: "difference", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "product", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "product", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "quotient", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "quotient", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "plusMinusLine", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "quadruple", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "quadruple", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "fullOrHalf", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "groupSum", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "quadSum", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "palindrome", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "palindrome", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "thermometer", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "thermometer", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "sumArrow", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "japaneseArrowDiagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "japaneseArrowDiagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "detection", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "detection", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "pointToSmallest", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "pointToBiggest", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "mines", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "mines", regionType: "region", subHeight: 2, subWidth: 3}),
                */

                /*
                // 6x6 3rd paper
                Creator.get.basic({size: 6, rules: "fortress", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "fortress", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "extraRegion", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "extraRegion", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "clone", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "clone", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "killer", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "killer", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "killer", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "renban", regionType: "region", subHeight: 2, subWidth: 3}),
                Creator.get.basic({size: 6, rules: "renban", regionType: "region", subHeight: 2, subWidth: 3}),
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
                Creator.get.basic({size: 6, rules: "skyscraper", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "skyscraper", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "outsideSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "outsideSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "xSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "xSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "sandwich", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "sandwich", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "littleKiller", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "littleKiller", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "starProduct", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "starProduct", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "nextToSmallest", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "nextToSmallest", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "outside", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "outside", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "firstSeenEven", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.BABY_STRATEGY}),
                Creator.get.basic({size: 6, rules: "firstSeenOdd", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.BABY_STRATEGY}),
                Creator.get.basic({size: 6, rules: "childSudoku", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: true, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.BABY_STRATEGY}),
                Creator.get.basic({size: 6, rules: "childSudoku", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: true, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.BABY_STRATEGY}),
                Creator.get.basic({size: 6, rules: "neighbors", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "neighbors2", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "neighbors3", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
                Creator.get.basic({size: 6, rules: "neighbors4", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, ruleFlags: Rule.flags.NO_FLAG, solverFlags: Solver.flags.CHILD_STRATEGY}),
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
                let sudoku = Creator.get.basic({size, rules: nextRules, regionType: "region", subHeight, subWidth, noGivens, outsideCluesAreForced: false, solutionTries: 1000, solverFlags});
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

            creator.nextSudoku = Creator.get.basic({size: 4, rules: "japaneseArrowDiagonal", regionType: "region", subHeight: 2, subWidth: 2});
            creator.nextSudoku = Creator.get.basic({size: 6, rules: "japaneseArrowDiagonal", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 9, rules: "japaneseArrowDiagonal", regionType: "region", subHeight: 3, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 4, binarySize: 3, rules: "japaneseArrowAllDirs", regionType: "region", subHeight: 2, subWidth: 2});
            creator.nextSudoku = Creator.get.basic({size: 6, binarySize: 5, rules: "japaneseArrowAllDirs", regionType: "region", subHeight: 2, subWidth: 3});
            creator.nextSudoku = Creator.get.basic({size: 9, binarySize: 8, rules: "japaneseArrowAllDirs", regionType: "region", subHeight: 3, subWidth: 3});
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