import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint is the sum of the first x numbers, where x is the first number
export const XSum = {
    hint: HintFormats.positive,
    logic: {
        getHint(binaries: number[]): number {
            let sum = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            if (first > binaries.length) {
                throw new SudokuError("InvalidArgument", "XSum.logic.getHint", "Can't have xSum for binary values that exceed the binaries length.");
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
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [XSum.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(XSum.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(XSum.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAllWithBruteforce(XSum.logic, binaries, fullBinary, hintValues!, digitsRepeat);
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
    // why the regions can't have this constraint, checked by the variant before adding it
    unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
        let first = fullBinaries[region[0]] ?? 0;
        return BinaryUtils.getLastBitShift(first) + 1 > region.length ? "The first cell can have a number bigger than the region's length." : null;
    },
};
