import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { Rule } from "../../rules/rule.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { PairCommon } from "./pairCommon.js";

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
                return ArrayUtils.indexOfNumberSorted(Rule.PRIMES_3232_DIGITS_REPEAT, joined) === -1 ? 0 : 2;
            } else if ( !doPrime) { // doSquare only
                return ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1 ? 0 : 1;
            } else { /// doSquare && doPrime
                if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) !== -1) {
                    return 1;
                } else if (ArrayUtils.indexOfNumberSorted(Rule.PRIMES_3232_DIGITS_REPEAT, joined) !== -1) {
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
                            if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) === -1) {
                                isPossible = true;
                            }
                        } else if ( !doPrime) { // only doSquare
                            if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1) {
                                isPossible = true;
                            }
                        } else { // doSquare && doPrime
                            if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) === -1 &&
                                ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1) {
                                isPossible = true;
                            }
                        }
                    } else if (hintValue === 1) {
                        if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) !== -1) {
                            isPossible = true;
                        }
                    } else { // hintValue === 2
                        if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) !== -1) {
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
            let _this = SquarePrime.logic;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, doSquare, doPrime)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValue = _this.getHint(binaries, doSquare, doPrime);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], [digitsRepeat, doSquare, doPrime]);
                    return null;
                case (Rule.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    } else if (( !doPrime || !doSquare) && hintValues!.length === 2) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(_this, binaries, hintValues!, [digitsRepeat, doSquare, doPrime]);
                default:
                    return null;
            }
        },
    },

    square: {
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, true, false, false);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, true, false, true);
        },
    },

    prime: {
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, false, true, false);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return SquarePrime.logic.solve(binaries, hintValues, solveType, false, true, true);
        },
    },

    squarePrime: {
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
