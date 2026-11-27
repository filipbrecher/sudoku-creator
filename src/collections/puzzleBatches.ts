import { Levels } from "../engine/levels.js";
import { Sudoku } from "../model/sudoku.js";
import { Puzzles } from "../puzzles/index.js";
import { Printer } from "../rendering/printer.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { VariantName, Variants } from "../variants/index.js";

// Batches of puzzles printed together (sets of puzzles in several copies).
export class PuzzleBatches {

    public static create = {
        small66(copyCount: number): void {
            let printer = new Printer();

            printer.nextSudoku = Puzzles.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, regionType: "none"});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, regionType: "irregular"});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antiknight", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "nonconsecutive", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "consecutive", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "skyscraper", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "XV", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "quotient", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.setLastDimensions(12, 200, null);
            let left = 2;
            while (left > 0) {
                let sudoku = Puzzles.fourConnected.random6666()
                if (sudoku !== null) {
                    printer.nextSudoku = sudoku;
                    left--;
                }
            }
            printer.setLastDimensions(2, 415, null);

            printer.printInBatches(copyCount, true);
        },

        regionAndLineSmall66(copyCount: number): void {
            let printer = new Printer();

            printer.nextSudoku = Puzzles.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "renban", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "palindrome", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "arithmeticSequence", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "sumArrow", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: ["palindrome", "sumArrow"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: ["palindrome", "arithmeticSequence"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: ["renban", "arithmeticSequence"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: ["renban", "palindrome"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: ["renban", "sumArrow"], regionType: "region", subHeight: 2, subWidth: 3, noGivens: true});
            printer.setLastDimensions(12, 200, null);

            printer.printInBatches(copyCount, true, true);
        },

        antiVariants(copyCount: number): void {
            let printer = new Printer();

            printer.nextSudoku = Puzzles.basic({size: 6, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "antiferz", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antiking", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antiknight", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "anticamel", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antignu", regionType: "none"});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antielephant", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antigiraffe", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antizebra", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antibison", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "antiantelope", regionType: "region", subHeight: 2, subWidth: 3});
            printer.setLastDimensions(12, 200, null);

            printer.nextSudoku = Puzzles.basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "diagonal", regionType: "region", subHeight: 3, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiking", regionType: "region", subHeight: 3, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiknight", regionType: "region", subHeight: 3, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "anticamel", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 2000});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antielephant", regionType: "region", subHeight: 3, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antikangaroo", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antigiraffe", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antizebra", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 1000});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antibison", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiantelope", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "antiwizard", regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, solutionTries: 500});
            printer.setLastDimensions(12, 290, null);

            printer.printInBatches(copyCount, true, true);
        },

        smallXLoopLengths(): void {
            let printer = new Printer();

            for (let i = 0; i < 4; i++) {
                printer.nextSudoku = Puzzles.basic({size: 4, variants: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false, levels: {solver: "bruteforce"}});
            }
            printer.setLastDimensions(4, 160, null);
            for (let i = 0; i < 3; i++) {
                let sudoku = Puzzles.basic({size: 6, variants: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, levels: {solver: "child"}});
                sudoku.name += " - lehké";
                printer.nextSudoku = sudoku;
            }
            for (let i = 0; i < 3; i++) {
                let sudoku = Puzzles.basic({size: 6, variants: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000});
                sudoku.name += " - středně těžké";
                printer.nextSudoku = sudoku;
            }
            for (let i = 0; i < 3; i++) {
                let sudoku = Puzzles.basic({size: 6, variants: "xLoopLengths", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, diagonalOutsideClues: false, solutionTries: 10000, levels: {solver: "bruteforce"}, require: [{solver: "bruteforce"}]});
                sudoku.name += " - nejtěžší";
                printer.nextSudoku = sudoku;
            }
            printer.setLastDimensions(9, 220, null);

            printer.printInBatches(1, true, true);
        },

        forSimon(): void {
            let printer = new Printer();

            // // (evenOrOdd, fortress), (antiking, antiknight), (nonconsecutive, consecutive)
            // // (greaterThanConsecutive, greaterThanOrEqual),  (sum, difference), (product, quotient), (quadro, fullOrHalf)
            // // (palindrome, thermometer), (arithmeticSequence, consecutiveLine), (sumArrow, renban)
            // let two: [VariantName, VariantName][] = [["evenOrOdd", "fortress"], ["antiking", "antiknight"], ["nonconsecutive", "consecutive"],
            //     ["greaterThanConsecutive", "greaterThanOrEqual"], ["sum", "difference"], ["product", "quotient"], ["quadro", "fullOrHalf"],
            //     ["palindrome", "thermometer"], ["arithmeticSequence", "consecutiveLine"], ["sumArrow", "renban"]];
            // for (let i = 0; i < two.length; i++) {
            //     let noGivens = Variants.canHaveNoGivens(two[i][0]);
            //     for (let j = 0; j < 6; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 6, variants: two[i][0], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     noGivens = Variants.canHaveNoGivens(two[i][1]);
            //     for (let j = 0; j < 6; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 6, variants: two[i][1], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     noGivens = Variants.canHaveNoGivens(two[i][0]);
            //     for (let j = 0; j < 3; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 9, variants: two[i][0], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 20000});
            //     }
            //     noGivens = Variants.canHaveNoGivens(two[i][1]);
            //     for (let j = 0; j < 3; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 9, variants: two[i][1], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 20000});
            //     }
            // }

            // // kropki, XV, killer
            // let one: VariantName[] = ["kropki", "XV", "killer"];
            // for (let i = 2; i < 3; i++) {
            //     let noGivens = Variants.canHaveNoGivens(one[i]);
            //     for (let j = 0; j < 12; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 6, variants: one[i], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     for (let j = 0; j < 6; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 9, variants: one[i], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 2000});
            //     }
            // }

            // // one paper - 1st side nonconsecutive + evenOrOdd(jen 9x9), 2nd side nonconsecutive, no region (7x7)
            // for (let i = 0; i < 12; i++) {
            //     printer.nextSudoku = Puzzles.basic({size: 7, variants: "nonconsecutive", regionType: "none", noGivens: false, outsideCluesAreForced: 500});
            // }
            // for (let i = 0; i < 6; i++) {
            //     printer.nextSudoku = Puzzles.basic({size: 9, variants: ["nonconsecutive", "evenOrOdd"], regionType: "region", subHeight: 3, subWidth: 3, noGivens: false, outsideCluesAreForced: 20000});
            // }

            // // (disjoint groups, diagonal, irregular)
            // for (let i = 0; i < 4; i++) {
            //     printer.nextSudoku = Puzzles.nonstandard.disjointGroups(6);
            // }
            // for (let i = 0; i < 4; i++) {
            //     printer.nextSudoku = Puzzles.basic({size: 6, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 3});
            // }
            // for (let i = 0; i < 4; i++) {
            //     printer.nextSudoku = Puzzles.basic({size: 6, regionType: "irregular"});
            // }
            // for (let i = 0; i < 2; i++) {
            //     printer.nextSudoku = Puzzles.nonstandard.disjointGroups(9);
            // }
            // for (let i = 0; i < 2; i++) {
            //     printer.nextSudoku = Puzzles.basic({size: 9, variants: "diagonal", regionType: "region", subHeight: 3, subWidth: 3});
            // }
            // for (let i = 0; i < 2; i++) {
            //     printer.nextSudoku = Puzzles.basic({size: 9, regionType: "irregular", noGivens: false, outsideCluesAreForced: 1000});
            // }

            // // extra
            // for (let i = 0; i < 12; i++) {
            //     printer.nextSudoku = Puzzles.basic({size: 6, regionType: "scattered", subHeight: 2, subWidth: 3});
            // }
            // for (let i = 0; i < 6; i++) {
            //     printer.nextSudoku = Puzzles.basic({size: 9, regionType: "scattered", subHeight: 3, subWidth: 3});
            // }
            // let twoExtra: [VariantName, VariantName][] = [["even", "odd"], ["groupSum", "squarePrime"],
            //     ["thermometerUnoriented", "thermometerUnoriented"], ["skyscraper", "xSkyscraperVisible"], ["outsideSumOfTwo", "outsideSumOfThree"],
            //     ["xSum", "xPositionValue"], ["rossini", "rossini"], ["firstSeenEvenFirstOdd", "firstSeenOtherParity"]];
            // for (let i = 3; i < 8; i++) {
            // // for (let i = 0; i < twoExtra.length; i++) {
            //     let count = i < 3 ? 6 : 3;
            //     let noGivens = Variants.canHaveNoGivens(twoExtra[i][0]);
            //     if (twoExtra[i][0] === "outsideSumOfThree") {
            //         noGivens = false;
            //     }
            //     for (let j = 0; j < count; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 6, variants: twoExtra[i][0], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     noGivens = Variants.canHaveNoGivens(twoExtra[i][1]);
            //     if (twoExtra[i][1] === "outsideSumOfThree") {
            //         noGivens = false;
            //     }
            //     for (let j = 0; j < count; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 6, variants: twoExtra[i][1], regionType: "region", subHeight: 2, subWidth: 3, noGivens, outsideCluesAreForced: 1000});
            //     }
            //     noGivens = Variants.canHaveNoGivens(twoExtra[i][0]);
            //     for (let j = 0; j < 3; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 9, variants: twoExtra[i][0], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 20000});
            //     }
            //     noGivens = Variants.canHaveNoGivens(twoExtra[i][1]);
            //     for (let j = 0; j < 3; j++) {
            //         printer.nextSudoku = Puzzles.basic({size: 9, variants: twoExtra[i][1], regionType: "region", subHeight: 3, subWidth: 3, noGivens, outsideCluesAreForced: 20000});
            //     }
            // }

            printer.printOnce(false, true, true);
        },

        forMisa(): void {
            let printer = new Printer();
            let sudokus = [
                /*
                // 4x4
                Puzzles.basic({size: 4, regionType: "region", subHeight: 2, subWidth: 2}),
                Puzzles.basic({size: 4, regionType: "region", subHeight: 2, subWidth: 2}),
                Puzzles.basic({size: 4, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 2, givens: 3}),
                Puzzles.basic({size: 4, variants: "evenOrOdd", regionType: "region", subHeight: 2, subWidth: 2}),
                Puzzles.basic({size: 4, variants: "greaterThanConsecutive", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "sum", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "product", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "quotient", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "quadruple", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "clone", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "killer", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "thermometer", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "skyscraper", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                Puzzles.basic({size: 4, variants: "outsideSumOfTwo", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                Puzzles.basic({size: 4, variants: "outside", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                Puzzles.basic({size: 4, variants: "starProduct", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true}),
                Puzzles.basic({size: 4, variants: "neighbors", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                Puzzles.basic({size: 4, variants: "childSudoku", regionType: "region", subHeight: 2, subWidth: 2, noGivens: true, outsideCluesAreForced: false}),
                */

                /*
                // 6x6 1st paper
                Puzzles.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "diagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "evenOrOdd", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "evenOrOdd", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "even", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "even", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "antiking", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "antiking", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "antiknight", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "antiknight", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "nonconsecutive", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "consecutive", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "greaterThanOrEqual", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "kropki", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "kropki", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "XV", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "XV", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "sum", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "sum", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "difference", regionType: "region", subHeight: 2, subWidth: 3}),
                */

                /*
                // 6x6 2nd paper
                Puzzles.basic({size: 6, variants: "difference", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "product", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "product", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "quotient", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "quotient", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "plusMinusLine", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "quadruple", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "quadruple", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "fullOrHalf", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "groupSum", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "quadSum", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "palindrome", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "palindrome", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "thermometer", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "thermometer", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "sumArrow", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "japaneseArrowDiagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "japaneseArrowDiagonal", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "detection", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "detection", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "pointToSmallest", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "pointToBiggest", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "mines", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "mines", regionType: "region", subHeight: 2, subWidth: 3}),
                */

                /*
                // 6x6 3rd paper
                Puzzles.basic({size: 6, variants: "fortress", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "fortress", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "extraRegion", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "extraRegion", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "clone", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "clone", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "killer", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "renban", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.basic({size: 6, variants: "renban", regionType: "region", subHeight: 2, subWidth: 3}),
                Puzzles.nonstandard.disjointGroups(6),
                Puzzles.nonstandard.parquet(6),
                Puzzles.nonstandard.nonconsecutiveSpiral(6),
                Puzzles.nonstandard.shifted(6),
                Puzzles.nonstandard.shifted(6),
                Puzzles.nonstandard.splitSquares(4),
                Puzzles.nonstandard.splitSquares(4),
                Puzzles.nonstandard.halvedSquares(4),
                Puzzles.nonstandard.halvedSquares(4),
                Puzzles.nonstandard.duodoku(4, true, 2, 2),
                Puzzles.nonstandard.duodoku(6, true, 2, 3),
                Puzzles.nonstandard.duodoku(6, true, 2, 3),
                Puzzles.nonstandard.duodoku(6, true, 2, 3),
                */

                /*
                // 6x6 4th paper
                Puzzles.basic({size: 6, variants: "skyscraper", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "skyscraper", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "outsideSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "outsideSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "xSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "xSum", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "sandwich", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "sandwich", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "littleKiller", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "littleKiller", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "starProduct", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "starProduct", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "nextToSmallest", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "nextToSmallest", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "outside", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "outside", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "firstSeenEven", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, levels: {solver: "baby", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "firstSeenOdd", regionType: "region", subHeight: 2, subWidth: 3, noGivens: false, outsideCluesAreForced: false, levels: {solver: "baby", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "childSudoku", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: true, levels: {solver: "baby", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "childSudoku", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: true, levels: {solver: "baby", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "neighbors", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "neighbors2", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "neighbors3", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                Puzzles.basic({size: 6, variants: "neighbors4", regionType: "region", subHeight: 2, subWidth: 3, noGivens: true, outsideCluesAreForced: false, levels: {solver: "child", normal: "singles"}}),
                */

                // other
                Puzzles.nonstandard.suguru(10, 10, 2, 5, 1000, false),
                Puzzles.nonstandard.suguru(10, 10, 2, 5, 1000, false),
                Puzzles.nonstandard.suguru(10, 10, 2, 5, 1000, false),
                Puzzles.nonstandard.suguru(10, 10, 2, 5, 1000, false),
                Puzzles.nonstandard.suguru(10, 10, 2, 5, 1000, false),
                Puzzles.nonstandard.suguru(10, 10, 2, 5, 1000, false),
                Puzzles.nonstandard.japaneseArrows(4, 4, 5000, 2, 3),
                Puzzles.nonstandard.japaneseArrows(4, 4, 5000, 2, 3),
                Puzzles.nonstandard.japaneseArrows(5, 5, 5000, 5, 4),
                Puzzles.nonstandard.japaneseArrows(5, 5, 5000, 5, 4),
                Puzzles.nonstandard.japaneseArrows(5, 10, 5000, 10, 4),
            ];

            let id = 1;
            for (let i = 0; i < sudokus.length; i++, id++) {
                let sudoku = sudokus[i];
                if (sudoku.name===null) {
                    sudoku.name = "normální";
                }
                sudoku.name = `${id}) ` + sudoku.name;
                printer.nextSudoku = sudokus[i];
                // printer.setLastDimensions(1, 210, 210);
                printer.setLastDimensions(1, id > 6 ? 300 : 280, id > 6 ? 600 : 280);
            }

            printer.printInBatches(1, true, true);
        },

        all(size: 6 | 9, sudokuCount: number, doSingles: boolean, doDoubles: boolean, includeAnnoying: boolean = false, shuffle: boolean = true, doChildStrategy: boolean = false): void {
            let printer = new Printer();
            let subHeight = size === 6 ? 2 : 3;
            let subWidth = 3;
            let solverLevel: Levels["solver"] = doChildStrategy ? "child" : "normal";

            let variants: VariantName[][] = [];

            let variantsToExclude: VariantName[] = includeAnnoying ? [] : [
                "xLoopLengths", "secondSeenEven", "secondSeenOdd", "secondSeenEvenOrSecondOdd",
                "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenOrSecondOdd", "secondSeenOtherParity",
                "antiferz", "anticamel", "antignu", "antielephant",
                "antikangaroo", "antigiraffe", "antizebra", "antibison", "antiantelope", "antiwizard",
                "greaterThanOrEqual", "antikropki", "fadedKropki", "sumOrDifference", "clockface", "upAndDown",
                "skyscraperArrow", "countNeighbors", "sumOrDifferencePyramid", "sumThenDifferencePyramid"
            ];

            let sudokus: Sudoku[] = [];
            if (doSingles) {
                for (let i = 0; i < Variants.names.length; i++) {
                    let variant = Variants.names[i];
                    if (variantsToExclude.indexOf(variant) !== -1) {
                        continue;
                    }
                    variants.push([variant]);
                }
            }

            if (doDoubles) {
                let data = Puzzles.fourConnected.functions.getData();
                for (let i = 0; i < Variants.names.length; i++) {
                    let firstVariant = Variants.names[i];
                    if (variantsToExclude.indexOf(firstVariant) !== -1) {
                        continue;
                    }
                    for (let j = i + 1; j < Variants.names.length; j++) {
                        let secondVariant = Variants.names[j];
                        if (variantsToExclude.indexOf(secondVariant) !== -1) {
                            continue;
                        }
                        let areCompatible = true;
                        for (let k = 0; k < data.incompatibleVariants.length; k++) {
                            let nextSet = data.incompatibleVariants[k];
                            if (nextSet.indexOf(firstVariant) !== -1 && nextSet.indexOf(secondVariant) !== -1) {
                                areCompatible = false;
                                break;
                            }
                        }
                        if ( !areCompatible) {
                            continue;
                        }
                        variants.push([firstVariant, secondVariant]);
                    }
                }
            }

            if (shuffle) {
                ArrayUtils.shuffle(variants);
            }
            while (sudokus.length < sudokuCount && variants.length > 0) {
                let nextVariants = <VariantName[]>variants.pop();
                let noGivens = false;
                for (let i = 0; i < nextVariants.length; i++) {
                    if (Variants.canHaveNoGivens(nextVariants[i])) {
                        noGivens = true;
                        break;
                    }
                }
                let sudoku = Puzzles.basic({size, variants: nextVariants, regionType: "region", subHeight, subWidth, noGivens, outsideCluesAreForced: false, solutionTries: 1000, levels: {solver: solverLevel}});
                if (sudoku.hasTask) {
                    sudokus.push(sudoku);
                }
            }

            for (let i = 0; i < sudokus.length; i++) {
                printer.nextSudoku = sudokus[i];
            }
            let printSize = size === 6 ? 200 : 290;
            printer.setLastDimensions(sudokus.length, printSize, printSize);
            printer.printOnce(false, true, true);
        },

        variants(copyCount: number): void {
            let printer = new Printer();

            printer.nextSudoku = Puzzles.nonstandard.doubleSkyscraper(3);
            printer.nextSudoku = Puzzles.nonstandard.doubleSkyscraper(4);
            printer.nextSudoku = Puzzles.nonstandard.doubleSkyscraper(5);
            printer.nextSudoku = Puzzles.nonstandard.doubleSkyscraper(6, 5);
            printer.setLastDimensions(4, null, 650);

            printer.nextSudoku = Puzzles.nonstandard.suguru(5, 5, 1, 4, 1000);
            printer.setLastDimensions(1, 180, 180);
            printer.nextSudoku = Puzzles.nonstandard.suguru(5, 10, 2, 5, 1000);
            printer.setLastDimensions(1, 180, 360);
            printer.nextSudoku = Puzzles.nonstandard.suguru(10, 10, 3, 6, 1000);
            printer.setLastDimensions(1, 360, 360);
            printer.nextSudoku = Puzzles.nonstandard.suguru(10, 15, 3, 6, 1000);
            printer.setLastDimensions(1, 360, 540);

            printer.nextSudoku = Puzzles.nonstandard.shifted(4);
            printer.nextSudoku = Puzzles.nonstandard.shifted(6);
            printer.nextSudoku = Puzzles.nonstandard.shifted(9);
            printer.nextSudoku = Puzzles.nonstandard.nonconsecutiveSpiral(5);
            printer.nextSudoku = Puzzles.nonstandard.nonconsecutiveSpiral(6);
            printer.nextSudoku = Puzzles.nonstandard.nonconsecutiveSpiral(9);
            printer.setLastDimensions(6, 280, 280);

            printer.printInBatches(2, true, true);
        },

        japaneseArrows(copyCount: number): void {
            let printer = new Printer();

            printer.nextSudoku = Puzzles.nonstandard.japaneseArrows(1, 10, 200, 1, 6);
            printer.nextSudoku = Puzzles.nonstandard.japaneseArrows(2, 10, 1000, 1, 5);
            printer.nextSudoku = Puzzles.nonstandard.japaneseArrows(3, 10, 3000, 2, 4);
            printer.nextSudoku = Puzzles.nonstandard.japaneseArrows(4, 10, 20000, 3, 4);
            printer.setLastDimensions(4, null, 650);
            printer.nextSudoku = Puzzles.nonstandard.japaneseArrows(5, 5, 1000, 1, 3);
            printer.setLastDimensions(1, null, 220);
            printer.nextSudoku = Puzzles.nonstandard.japaneseArrows(5, 10, 1000, 5, 4);
            printer.setLastDimensions(1, null, 440);
            printer.nextSudoku = Puzzles.nonstandard.japaneseArrows(7, 7, 30000, 5, 4);
            printer.setLastDimensions(1, null, 650);

            printer.nextSudoku = Puzzles.basic({size: 4, variants: "japaneseArrowDiagonal", regionType: "region", subHeight: 2, subWidth: 2});
            printer.nextSudoku = Puzzles.basic({size: 6, variants: "japaneseArrowDiagonal", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 9, variants: "japaneseArrowDiagonal", regionType: "region", subHeight: 3, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 4, binarySize: 3, variants: "japaneseArrowAllDirs", regionType: "region", subHeight: 2, subWidth: 2});
            printer.nextSudoku = Puzzles.basic({size: 6, binarySize: 5, variants: "japaneseArrowAllDirs", regionType: "region", subHeight: 2, subWidth: 3});
            printer.nextSudoku = Puzzles.basic({size: 9, binarySize: 8, variants: "japaneseArrowAllDirs", regionType: "region", subHeight: 3, subWidth: 3});
            printer.setLastDimensions(6, null, 300);

            printer.printInBatches(2, true, true);
        },

        fourConnected(copyCount: number, sudokuCount: number, printSolution: boolean = true): void {
        let printer = new Printer();

        let left = sudokuCount;
        while (left > 0) {
            let sudoku = Puzzles.fourConnected.random6666();
            if (sudoku !== null) {
                sudoku.name = `${sudokuCount - left + 1}. ${sudoku.name}`;
                printer.nextSudoku = sudoku;
                left--;
            }
        }
        printer.setLastDimensions(sudokuCount, 415, null);

        printer.printInBatches(copyCount, printSolution, true, 13);
    },
    }

}