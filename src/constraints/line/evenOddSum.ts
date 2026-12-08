import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint is the sum of all numbers in front of the first number of the opposite parity (to the first number)
export const EvenOddSum = {
    hint: HintFormats.count,
    logic: {
        getHint(binaries: number[]): number {
            let sum = 0;
            let mask = BinaryUtils.getOddBits(binaries[0]) === 0 ? BinaryUtils.getEvenMask() : BinaryUtils.getOddMask();
            for (let i = 0; i < binaries.length; i++) {
                if ((binaries[i] & mask) === 0) {
                    break;
                } else {
                    sum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                }
            }
            return sum;
        },

        getHintLimit(binaries: number[]): [number, number] {
            let minHint = Infinity;
            let maxHint = -Infinity;
            for (let i = 0; i < 2; i++) {
                let mask = i === 0 ? BinaryUtils.getEvenMask() : BinaryUtils.getOddMask();
                if ((binaries[0] & mask) === 0) {
                    continue;
                }
                let minSum = 0;
                let maxSum = 0;
                let addToMinSum = true;
                for (let i = 0; i < binaries.length; i++) {
                    let parityBinaries = binaries[i] & mask;
                    if (parityBinaries === 0) {
                        break;
                    }
                    maxSum += BinaryUtils.getLastBitShift(parityBinaries) + 1;

                    let otherBinaries = binaries[i] & ~mask;
                    if (otherBinaries !== 0) {
                        addToMinSum = false;
                    }
                    if (addToMinSum) {
                        minSum += BinaryUtils.getFirstBitShift(parityBinaries) + 1;
                    }
                }
                minHint = Math.min(minHint, minSum);
                maxHint = Math.max(maxHint, maxSum);
            }
            return [minHint, maxHint];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = EvenOddSum.logic.getHintLimit(binaries);
            return hintValue >= minHint && hintValue <= maxHint;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [EvenOddSum.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(EvenOddSum.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(EvenOddSum.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAllWithBruteforce(EvenOddSum.logic, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return EvenOddSum.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return EvenOddSum.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },
};
