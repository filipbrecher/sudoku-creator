import { BruteforceConstraint, HintValue, NullFreeHintValues, SolveAllConstraint, SolveHintConstraint } from "../model/types.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Normal } from "./region/normal.js";

// the solving helpers shared by the constraints
// with hint, returning null means that no hintValues changed
export const ConstraintCommon = {
    // BRUTEFORCE

    getExtraBitCount(binaries: number[], fullBinary: number, digitsRepeat: boolean): number {
        let extraBitCount = BinaryUtils.countExtraBits32(binaries);
        if ( !digitsRepeat) {
            let previousBitCount = null;
            while (previousBitCount !== extraBitCount) {
                Normal.logic.solveNakedSingle(binaries, fullBinary);
                previousBitCount = extraBitCount;
                extraBitCount = BinaryUtils.countExtraBits32(binaries);
            }
        }
        return extraBitCount;
    },

    bruteforceCycle(constraint: BruteforceConstraint, binaries: number[], fullBinary: number, hintValue: HintValue, digitsRepeat: boolean): number[] {
        let copy = ArrayUtils.deepcopy(binaries);

        let extraBitCount = ConstraintCommon.getExtraBitCount(copy, fullBinary, digitsRepeat);

        if (extraBitCount === -1) {
            return [0]
        } else if (extraBitCount === 0) {
            if (constraint.getHint(copy) === hintValue) {
                return copy;
            } else {
                return [0];
            }
        } else {
            if ( !constraint.assessHintLimit(copy, hintValue)) {
                return [0];
            }

            let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
            let before = copy[choice];
            let bitCount = BinaryUtils.countBits32(copy[choice]);
            for (let i = 0; bitCount > 0; i++) {
                if ((copy[choice] & 1 << i) !== 0) {
                    copy[choice] = 1 << i;

                    let solution = ConstraintCommon.bruteforceCycle(constraint, copy, fullBinary, hintValue, digitsRepeat);
                    if (solution[0] !== 0) {
                        return solution;
                    }

                    copy[choice] = before;
                    bitCount -= 1;
                }
            }
        }

        return [0];
    },

    solveBinariesWithBruteforce(constraint: BruteforceConstraint, binaries: number[], fullBinary: number, hintValue: HintValue, digitsRepeat: boolean, possible: number[] | null): void {
        if (possible === null || possible.length === 0) {
            possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
        } else {
            // check if there is a solution for this hintValue
            let solution = ConstraintCommon.bruteforceCycle(constraint, binaries, fullBinary, hintValue, digitsRepeat);
            if (solution[0] === 0) {
                binaries[0] = 0;
                return;
            } else {
                for (let i = 0; i < solution.length; i++) {
                    possible[i] |= solution[i];
                }
            }
        }

        let toCheck = ArrayUtils.deepcopy(binaries); // we remove bits to make sure we went through all of them
        for (let i = 0; i < toCheck.length; i++) {
            while (toCheck[i] !== 0) {
                let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                toCheck[i] &= ~nextBit;
                if ((possible[i] & nextBit) === 0) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    copy[i] = nextBit;
                    let solution = ConstraintCommon.bruteforceCycle(constraint, copy, fullBinary, hintValue, digitsRepeat);
                    if (solution[0] === 0) { // unsuccessful
                        binaries[i] &= ~nextBit;
                    } else { // successful
                        for (let j = 0; j < solution.length; j++) {
                            possible[j] |= solution[j];
                        }
                    }
                }
            }
            if (binaries[i] === 0) {
                binaries[0] = 0;
                return;
            }
        }
    },

    solveAllWithBruteforce(constraint: BruteforceConstraint, binaries: number[], fullBinary: number, hintValues: NullFreeHintValues, digitsRepeat: boolean): NullFreeHintValues {
        let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
        let newHintValues = [];
        let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
        for (let i = 0; i < hintValues.length; i++) {
            let copy = ArrayUtils.deepcopy(binaries);

            // get all possible binaries for a hintValue;
            ConstraintCommon.solveBinariesWithBruteforce(constraint, copy, fullBinary, hintValues[i], digitsRepeat, commonPossibleBinaries);
            if (copy[0] !== 0) { // if the hintValue is possible
                newHintValues.push(hintValues[i]);
                for (let j = 0; j < copy.length; j++) {
                    newBinaries[j] |= copy[j];
                }
            }
        }
        // update binaries
        for (let i = 0; i < binaries.length; i++) {
            binaries[i] &= newBinaries[i];
        }
        return <NullFreeHintValues>newHintValues;
    },

    // NO BRUTEFORCE

    // VERIFY, SOLVE_HINT
    solveHint(constraint: SolveHintConstraint, binaries: number[], hintValues: NullFreeHintValues): NullFreeHintValues {
        // let newHintValue = constraint.getHint(binaries);
        // if (hintValues.indexOf(newHintValue) === -1) {
        //     binaries[0] = 0;
        //     return [];
        // }
        // return [newHintValue];
        let newHintValue = constraint.getHint(binaries);
        for (let i = 0; i < hintValues.length; i++) {
            if (hintValues[i] === newHintValue) {
                return <NullFreeHintValues>[newHintValue];
            }
        }
        binaries[0] = 0;
        return [];
    },

    solveAll(constraint: SolveAllConstraint, binaries: number[], fullBinary: number, hintValues: NullFreeHintValues, parameters: any[]): NullFreeHintValues {
        let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
        let newHintValues = [];
        for (let i = 0; i < hintValues.length; i++) {
            let copy = ArrayUtils.deepcopy(binaries);

            constraint.solveBinaries(copy, fullBinary, hintValues[i], parameters);
            if (copy[0] !== 0) { // if the hintValue is possible
                newHintValues.push(hintValues[i])
                for (let j = 0; j < copy.length; j++) {
                    newBinaries[j] |= copy[j];
                }
            }
        }
        for (let i = 0; i < binaries.length; i++) {
            binaries[i] &= newBinaries[i];
        }
        return <NullFreeHintValues>newHintValues;
    },
};
