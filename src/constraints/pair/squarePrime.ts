import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// without 0, 1, 4, 9, 100, 361, 400, 441, 484, 576, 676, 784, 841, 900, 961, 1089, 1156, 1296, 1369, 1444,
// 1600, 1681, 1764, 1849, 1936, 2209, 2304, 2401, 2500, 2601, 2704, 2809, 3025, 3136,
const NUMBER_SQUARES_3232: number[] = [
    16, 25, 36, 49, 64, 81, 121, 144, 169, 196, 225, 256, 289, 324, 529, 625, 729, 1024, 1225, 1521, 2025, 2116, 2916
];

// without those that do repeat + 11
const PRIMES_3232: number[] = [
    13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,
    163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,
    317,331,419,421,431,521,523,613,617,619,631,719,727,811,821,823,827,829,911,919,929,1013,1019,1021,1031,1117,
    1123,1129,1213,1217,1223,1229,1231,1319,1321,1327,1423,1427,1429,1511,1523,1531,1613,1619,1621,1627,1721,1723,
    1811,1823,1831,1913,1931,2011,2017,2027,2029,2111,2113,2129,2131,2213,2221,2311,2411,2417,2423,2521,2531,2617,
    2621,2711,2713,2719,2729,2731,2819,2917,2927,3011,3019,3023,3119,3121,3217,3221,3229
];
// without 2,3,5,7,337-409,433-509,541-607,641-709,733-809,839-907,937-1009,1033-1109,1151-1201,1237-1307,1361-1409,
// 1433-1499,1543-1609,1637-1709,1733-1801,1847-1907,1933-2003,2039-2099,2137-2207,2237-2309,2333-2399,2437-2503,
// 2539-2609,2633-2707,2741-2803,2833-2909,2939-3001,3037-3109,3137-3209,
const PRIMES_3232_DIGITS_REPEAT: number[] = [
    11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,
    163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,
    317,331,419,421,431,521,523,613,617,619,631,719,727,811,821,823,827,829,911,919,929,1013,1019,1021,1031,1117,
    1123,1129,1213,1217,1223,1229,1231,1319,1321,1327,1423,1427,1429,1511,1523,1531,1613,1619,1621,1627,1721,1723,
    1811,1823,1831,1913,1931,2011,2017,2027,2029,2111,2113,2129,2131,2213,2221,2311,2411,2417,2423,2521,2531,2617,
    2621,2711,2713,2719,2729,2731,2819,2917,2927,3011,3019,3023,3119,3121,3217,3221,3229
];

// with hint - 0 not desired(depending on doSquare and doPrime), 1 square, 2 prime - one of doSquare and doPrime must be true
export const SquarePrime = {
    logic: {
        getHint(binaries: number[], doSquare: boolean, doPrime: boolean): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let joined: number;
            if (second < 10) {
                joined = first * 10 + second;
            } else {
                joined = first * 100 + second;
            }
            if ( !doSquare) { // doPrime only
                return ArrayUtils.indexOfNumberSorted(PRIMES_3232_DIGITS_REPEAT, joined) === -1 ? 0 : 2;
            } else if ( !doPrime) { // doSquare only
                return ArrayUtils.indexOfNumberSorted(NUMBER_SQUARES_3232, joined) === -1 ? 0 : 1;
            } else { /// doSquare && doPrime
                if (ArrayUtils.indexOfNumberSorted(NUMBER_SQUARES_3232, joined) !== -1) {
                    return 1;
                } else if (ArrayUtils.indexOfNumberSorted(PRIMES_3232_DIGITS_REPEAT, joined) !== -1) {
                    return 2;
                } else {
                    return 0;
                }
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let doSquare: boolean = parameters[1];
            let doPrime: boolean = parameters[2];
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                for (let j = 0; j < second.length; j++) {
                    let multiplier = second[j] < 10 ? 10 : 100;
                    let joined = first[i] * multiplier + second[j];
                    let isPossible = false;
                    if (hintValue === 0) {
                        if ( !doSquare) { // only doPrime
                            if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? PRIMES_3232_DIGITS_REPEAT : PRIMES_3232), joined) === -1) {
                                isPossible = true;
                            }
                        } else if ( !doPrime) { // only doSquare
                            if (ArrayUtils.indexOfNumberSorted(NUMBER_SQUARES_3232, joined) === -1) {
                                isPossible = true;
                            }
                        } else { // doSquare && doPrime
                            if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? PRIMES_3232_DIGITS_REPEAT : PRIMES_3232), joined) === -1 &&
                                ArrayUtils.indexOfNumberSorted(NUMBER_SQUARES_3232, joined) === -1) {
                                isPossible = true;
                            }
                        }
                    } else if (hintValue === 1) {
                        if (ArrayUtils.indexOfNumberSorted(NUMBER_SQUARES_3232, joined) !== -1) {
                            isPossible = true;
                        }
                    } else { // hintValue === 2
                        if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? PRIMES_3232_DIGITS_REPEAT : PRIMES_3232), joined) !== -1) {
                            isPossible = true;
                        }
                    }
                    if (isPossible) {
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= 1 << (second[j] - 1);
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, doSquare: boolean, doPrime: boolean, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [SquarePrime.logic.getHint(binaries, doSquare, doPrime)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = SquarePrime.logic.getHint(binaries, doSquare, doPrime);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    SquarePrime.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat, doSquare, doPrime]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    } else if (( !doPrime || !doSquare) && hintValues!.length === 2) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(SquarePrime.logic, binaries, hintValues!, [digitsRepeat, doSquare, doPrime]);
                default:
                    return null;
            }
        },
    },

    square: {

        hint: HintFormats.choice([0, "none"], [1, "square"]),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, true, false, false);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, true, false, true);
        },
    },

    prime: {

        hint: HintFormats.choice([0, "none"], [2, "prime"]),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, false, true, false);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, false, true, true);
        },
    },

    squarePrime: {

        hint: HintFormats.choice([0, "none"], [1, "square"], [2, "prime"]),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, true, true, false);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, true, true, true);
        },
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
        if (hintValues.length > 1) {
            let div = CellContent.getBorderText(square, dir, "?");
            square.addContent(div);
        } else {
            let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, {borderColor: Style.color.white, shapeMultiplier: 1.2});
            square.addContent(div);
            let shape = hintValues[0] === 1 ? Style.shape.square : Style.shape.starHollow;
            let shapeMultiplier = hintValues[0] === 1 ? 0.7 : 1;
            div = CellContent.getBorderShape(square, dir, shape, Style.color.black, {borderColor: Style.color.black, shapeMultiplier});
            square.addContent(div);
        }
    },
    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 || hintValues.length > 1 || hintValues[0] === 0) {
            return;
        }
        let y = (region[0][0] + region[1][0]) / 2;
        let x = (region[0][1] + region[1][1]) / 2;
        let square = frame.squares[y][x];
        if (hintValues.length > 1) {
            let div = CellContent.getText(square, "?");
            square.addContent(div);
        } else {
            let shape = hintValues[0] === 1 ? Style.shape.square : Style.shape.starHollow;
            let shapeMultiplier = hintValues[0] === 1 ? 0.35 : 0.5;
            let div = CellContent.getShape(square, shape, Style.color.black, {borderColor: Style.color.black, opacity: 1, shapeMultiplier});
            square.addContent(div);
        }
    },
};
