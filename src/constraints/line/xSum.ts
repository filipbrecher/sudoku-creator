import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { SolveType } from "../solveType.js";

// the hint is the sum of the first x numbers, where x is the first number
export const XSum = {
    logic: {
        getHint(binaries: number[]): number {
            let sum = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            if (first > binaries.length) {
                throw new SudokuError("Unsupported", "XSum.logic.getHint", "Can't have xSum for binary values that exceed the binaries length.");
            }
            for (let i = 0; i < first; i++) {
                sum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
            }
            return sum;
        },

        getHintLimit(binaries: number[]): [number, number] {
            let minCount = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let maxCount = BinaryUtils.getLastBitShift(binaries[0]) + 1;
            let minSum = minCount;
            let maxSum = maxCount;
            for (let i = 1; i < binaries.length; i++) {
                if (i < minCount) {
                    minSum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
                } else if (i < maxCount) {
                    maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
                } else {
                    break;
                }
            }
            return [minSum, maxSum];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = XSum.logic.getHintLimit(binaries);
            if (hintValue < minHint || hintValue > maxHint) {
                return false;
            }
            return true!;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = XSum.logic;
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [_this.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(_this, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAllWithBruteforce(_this, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return XSum.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return XSum.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },
};
