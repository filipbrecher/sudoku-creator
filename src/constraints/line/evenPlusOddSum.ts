import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint is the sum of the following sums: of the sum of the first even numbers and of the sum of the first odd numbers
// individual sums must be composed of numbers that follow each other in the region
// if there are no even or odd numbers, then the sum of that parity is 0
export const EvenPlusOddSum = {
    hint: HintFormats.count,
    logic: {
        getHint(binaries: number[]): number {
            let evenSum = 0;
            let oddSum = 0;
            let evenEnded = false;
            let oddEnded = false;
            for (let i = 0; i < binaries.length; i++) {
                let isEven = BinaryUtils.getEvenBits(binaries[i]) !== 0;
                let isOdd = BinaryUtils.getOddBits(binaries[i]) !== 0;
                let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if ( !evenEnded) {
                    if (isEven) {
                        evenSum += value;
                    } else if (evenSum !== 0) {
                        evenEnded = true;
                    }
                }
                if ( !oddEnded) {
                    if (isOdd) {
                        oddSum += value;
                    } else if (oddSum !== 0) {
                        oddEnded = true;
                    }
                }
            }
            return evenSum + oddSum;
        },

        getHintLimit(binaries: number[]): [number, number] {
            // [even, odd]
            const EVEN = 0;
            const ODD = 1;
            let minSums = [0, 0];
            let maxSums = [Infinity, Infinity];

            for (const PARITY of [EVEN, ODD]) {
                let started = false;
                let minSum = 0;
                let maxSum = 0;
                let mask = PARITY === EVEN ? BinaryUtils.getEvenMask() : BinaryUtils.getOddMask();
                for (let i = 0; i < binaries.length; i++) {
                    let parityBits = binaries[i] & mask;
                    let otherBits = binaries[i] & ~mask;
                    let hasItsBits = parityBits !== 0;
                    let hasOtherBits = otherBits !== 0;
                    if ( !started) {
                        if (hasItsBits) {
                            started = true;
                        }
                    }
                    if (started) {
                        if ( !hasItsBits) {
                            minSums[PARITY] = minSum;
                            maxSums[PARITY] = maxSum;
                            break;
                        } else if (hasOtherBits) {
                            minSums[PARITY] = minSum;
                            break;
                        } else {
                            minSum += BinaryUtils.getFirstBitShift(parityBits) + 1;
                            maxSum += BinaryUtils.getLastBitShift(parityBits) + 1;
                        }
                    }
                }
            }

            return [minSums[0] + minSums[1], maxSums[0] + maxSums[1]];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = EvenPlusOddSum.logic.getHintLimit(binaries);
            return hintValue >= minHint && hintValue <= maxHint;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [EvenPlusOddSum.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(EvenPlusOddSum.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(EvenPlusOddSum.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAllWithBruteforce(EvenPlusOddSum.logic, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return EvenPlusOddSum.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return EvenPlusOddSum.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },
};
