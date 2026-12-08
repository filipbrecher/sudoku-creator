import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Difference } from "./difference.js";
import { Sum } from "./sum.js";

// with hint - 0 means not true, 1 means true
export const PlusMinusLine = {
    logic: {
        getHint(binaries: number[], isPlus: boolean): number {
            let result = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let first = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[2]) + 1;
            if (isPlus) {
                return (first + second) === result ? 1 : 0;
            } else {
                if (first > second) {
                    return (first - second) === result ? 1 : 0;
                } else {
                    return (second - first) === result ? 1 : 0;
                }
            }
        },

        solveBinaries(firstNumber: number, binaries: number[], hintValue: number, digitsRepeat: boolean, isPlus: boolean): void {
            if (hintValue === 0) {
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                    let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                    let newSecond = 0;
                    for (let i = 0; i < second.length; i++) {
                        let isNotTrue = isPlus ? (first + second[i] !== firstNumber) : (first - second[i] !== firstNumber && second[i] - first !== firstNumber);
                        if (isNotTrue) {
                            if ( !digitsRepeat && first === second[i]) {
                                continue;
                            }
                            newSecond |= 1 << (second[i] - 1);
                        }
                    }
                    if (newSecond === 0) {
                        binaries[0] = 0;
                        return;
                    }
                    binaries[1] = newSecond
                } else if (BinaryUtils.countBits32(binaries[1]) === 1) {
                    let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                    let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                    let newFirst = 0;
                    for (let i = 0; i < first.length; i++) {
                        let isNotTrue = isPlus ? (second + first[i] !== firstNumber) : (second - first[i] !== firstNumber && first[i] - second !== firstNumber);
                        if (isNotTrue) {
                            if ( !digitsRepeat && second === first[i]) {
                                continue;
                            }
                            newFirst |= 1 << (first[i] - 1);
                        }
                    }
                    binaries[0] = newFirst
                }
            } else {
                if (isPlus) {
                    Sum.logic.solveBinaries(binaries, firstNumber, [digitsRepeat]);
                } else {
                    Difference.logic.solveBinaries(binaries, firstNumber, [digitsRepeat]);
                }
            }
        },

        solveAll(binaries: number[], hintValue: number, digitsRepeat: boolean, isPlus: boolean): void {
            let newBinaries = [0, 0, 0];
            for (let i = 0; i < 32; i++) {
                if ((binaries[0] & (1 << i)) === 0) {
                    continue;
                }
                let copy = [binaries[1], binaries[2]];
                PlusMinusLine.logic.solveBinaries(i + 1, copy, hintValue, digitsRepeat, isPlus);
                if (copy[0] !== 0) {
                    newBinaries[0] |= 1 << i;
                    newBinaries[1] |= copy[0];
                    newBinaries[2] |= copy[1];
                }
            }
            binaries[0] &= newBinaries[0];
            binaries[1] &= newBinaries[1];
            binaries[2] &= newBinaries[2];
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean, isPlus: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [PlusMinusLine.logic.getHint(binaries, isPlus)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = PlusMinusLine.logic.getHint(binaries, isPlus);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    PlusMinusLine.logic.solveAll(binaries, hintValues![0], digitsRepeat, isPlus);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    plusLine: {

        hint: HintFormats.yesNo("not true", "true"),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return PlusMinusLine.logic.solve(binaries, hintValues, solveType, false, true);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return PlusMinusLine.logic.solve(binaries, hintValues, solveType, true, true);
        },
    },

    minusLine: {

        hint: HintFormats.yesNo("not true", "true"),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return PlusMinusLine.logic.solve(binaries, hintValues, solveType, false, false);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return PlusMinusLine.logic.solve(binaries, hintValues, solveType, true, false);
        },
    },

    // hintValue 0 means not true, 1 means true
    displayMinus(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let div = CellContent.getLine(square, {lengthDown: 0, lengthRight: 0.7, moveDown: 0, moveRight: -0.35},
            {width: Style.line.width.strong, color: Style.color.black, style: Style.line.style.solid, opacity: 0.2});
        square.addContent(div);
    },
    displayPlus(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let div = CellContent.getLine(square, {lengthDown: 0.7, lengthRight: 0, moveDown: -0.35, moveRight: 0},
            {width: Style.line.width.strong, color: Style.color.black, style: Style.line.style.solid, opacity: 0.2});
        square.addContent(div);
    },
};
