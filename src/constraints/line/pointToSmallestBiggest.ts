import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// hint - 0 means the sought after number is not at the Xth position, 1 means it is
// region - first number tells you X, the sought after number is either the smallest or the biggest number from fullBinary
export const PointToSmallestBiggest = {
    logic: {
        getHint(binaries: number[], pointTo: number): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            return binaries[first] === pointTo ? 1 : 0;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean, pointTo: number): void {
            if (hintValue === 0) {
                let first = binaries[0];
                for (let i = 1; i < binaries.length; i++) {
                    let canBePointedAt = (first & 0b1) !== 0;
                    if (canBePointedAt && binaries[i] === pointTo) {
                        if (i < 33) {
                            binaries[0] &= ~(1 << (i - 1));
                        }
                    }
                    first >>>= 1;
                }
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    let firstNumber = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                    binaries[firstNumber] &= ~pointTo;
                }
            } else { // hintValue === 1
                if ( !digitsRepeat) {
                    binaries[0] &= ~pointTo;
                }
                let first = binaries[0];
                let i = 1;
                while (i < binaries.length) {
                    let canBePointedAt = (first & 1) !== 0;
                    if (canBePointedAt) {
                        if (binaries[i] === pointTo && !digitsRepeat) {
                            if (i > 32) {
                                binaries[0] = 0;
                                return;
                            } else {
                                binaries[0] &= 1 << (i - 1);
                            }
                        }
                    } else { // !canBePointedAt
                        if ( !digitsRepeat) {
                            binaries[0] &= ~(1 << (i - 1));
                        }
                    }
                    first >>>= 1;
                    i++;
                }
                if (first !== 0) {
                    binaries[0] &= (1 << (i - 1)) - 1
                }
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    let firstNumber = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                    binaries[firstNumber] &= pointTo;
                    if (binaries[firstNumber] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                    if ( !digitsRepeat) {
                        for (let i = 1; i < binaries.length; i++) {
                            if (binaries[i] !== pointTo) {
                                binaries[i] &= ~pointTo;
                                if (binaries[i] === 0) {
                                    binaries[0] = 0;
                                    return;
                                }
                            }
                        }
                    }
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean, isSmallest: boolean): HintValues {
            let pointTo = isSmallest ? BinaryUtils.getFirstBit(fullBinary) : BinaryUtils.getLastBit(fullBinary);
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [PointToSmallestBiggest.logic.getHint(binaries, pointTo)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = PointToSmallestBiggest.logic.getHint(binaries, pointTo);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    PointToSmallestBiggest.logic.solveBinaries(binaries, hintValues![0], digitsRepeat, pointTo);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    pointToSmallest: {

        hint: HintFormats.yesNo("not there", "there"),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return PointToSmallestBiggest.logic.solve(binaries, fullBinary, hintValues, solveType, false, true);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return PointToSmallestBiggest.logic.solve(binaries, fullBinary, hintValues, solveType, true, true);
        },
    },

    pointToBiggest: {

        hint: HintFormats.yesNo("not there", "there"),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return PointToSmallestBiggest.logic.solve(binaries, fullBinary, hintValues, solveType, false, false);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return PointToSmallestBiggest.logic.solve(binaries, fullBinary, hintValues, solveType, true, false);
        },
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.line.displaySmallArrowInFirstCell(frame, region, hintValues, hintPos);
    },
};
