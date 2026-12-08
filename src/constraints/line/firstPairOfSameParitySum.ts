import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint is the sum of the first two neighboring numbers that have the same parity
export const FirstPairOfSameParitySum = {
    hint: HintFormats.count,
    logic: {
        getHint(binaries: number[]): number {
            let lastParity = 0;
            for (let i = 0; i < binaries.length; i++) {
                let nextParity = BinaryUtils.getEvenBits(binaries[i]) !== 0 ? 2 : 1;
                if (nextParity === lastParity) {
                    let lastNumber = BinaryUtils.getFirstBitShift(binaries[i - 1]) + 1;
                    let thisNumber = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    return lastNumber + thisNumber;
                }
                lastParity = nextParity;
            }
            return 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            if (hintValue === 0) { // parity switches
                let forcedParities = [0, 0]
                for (let i = 0; i < binaries.length; i++) {
                    let positionParity = i % 2;
                    if (BinaryUtils.getEvenBits(binaries[i]) === 0) { // is only odd
                        forcedParities[positionParity] |= 0b1;
                    } else if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                        forcedParities[positionParity] |= 0b10;
                    }
                }
                if (forcedParities[0] === 0b11 || forcedParities[1] === 0b11) {
                    return false;
                }
            } else {
                let lastParity = 0;
                for (let i = 0; i < binaries.length; i++) {
                    let isEven = BinaryUtils.getEvenBits(binaries[i]) !== 0;
                    let isOdd = BinaryUtils.getOddBits(binaries[i]) !== 0;
                    if (isEven && isOdd) {
                        return true;
                    }
                    let nextParity = isEven ? 2 : 1;
                    if (nextParity === lastParity) {
                        let lastNumbers = BinaryUtils.binary32ToNumbers(binaries[i - 1]);
                        let currentNumbers = BinaryUtils.binary32ToNumbers(binaries[i]);
                        for (let j = 0; j < lastNumbers.length; j++) {
                            for (let k = 0; k < currentNumbers.length; k++) {
                                if ((lastNumbers[j] + currentNumbers[k]) === hintValue) {
                                    return true;
                                }
                            }
                        }
                        return false;
                    }
                    lastParity = nextParity;
                }
            }
            return true;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [FirstPairOfSameParitySum.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(FirstPairOfSameParitySum.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(FirstPairOfSameParitySum.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAllWithBruteforce(FirstPairOfSameParitySum.logic, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return FirstPairOfSameParitySum.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return FirstPairOfSameParitySum.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },
};
