import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint is the sum of all numbers between the lowest and highest number (in fullBinary) - if there are multiple pairs of those,
// then the hint is one of the sums. There must always be at least one lowest and highest number in the region
export const Sandwich = {
    hint: HintFormats.count,
    logic: {
        getHint(binaries: number[], fullBinary: number, determinate: boolean): number[] {
            if (binaries.length === 1) {
                throw new SudokuError("InvalidArgument", "Sandwich.logic.getHint", "Can't use sandwich on regions with region length of 1");
            }
            let smallest = BinaryUtils.getFirstBit(fullBinary);
            let biggest = BinaryUtils.getLastBit(fullBinary);
            let values = [];
            for (let i = 0; i < binaries.length; i++) {
                values.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
            }
            let possibleSums: number[] = [];
            for (let i = 0; i < binaries.length - 1; i++) {
                for (let j = 0; j < 2; j++) {
                    let first = j === 0 ? smallest : biggest;
                    let last = j === 0 ? biggest : smallest;
                    if (binaries[i] !== first) {
                        continue;
                    }
                    let sum = 0;
                    for (let k = i + 1; k < binaries.length; k++) {
                        if (binaries[k] === last) {
                            possibleSums.push(sum);
                        }
                        sum += values[k];
                    }
                }
            }
            if (determinate) {
                if (possibleSums.length === 0) {
                    throw new SudokuError("InvalidArgument", "Sandwich.logic.getHint", "Didn't find the smallest and/or biggest number in the region.");
                }
                return [ArrayUtils.getRandomElement(possibleSums)];
            } else {
                return possibleSums;
            }
        },

        solveHint(binaries: number[], fullBinary: number, hintValues: number[]): number[] {
            let possibleHints = Sandwich.logic.getHint(binaries, fullBinary, false);
            let newHintValues = [];
            for (let i = 0; i < hintValues.length; i++) {
                if (possibleHints.indexOf(hintValues[i]) !== -1) {
                    newHintValues.push(hintValues[i]);
                }
            }
            return newHintValues;
        },

        solveBruteforce(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): number[] {
            let copy = ArrayUtils.deepcopy(binaries);

            let extraBitCount = ConstraintCommon.getExtraBitCount(copy, fullBinary, digitsRepeat);

            if (extraBitCount === -1) {
                return [0]
            } else if (extraBitCount === 0) {
                let hintValues = Sandwich.logic.solveHint(copy, fullBinary, [hintValue]);
                if (hintValues.length === 0) {
                    return [0];
                } else {
                    return copy;
                }
            } else {
                let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                let before = copy[choice];
                let bitCount = BinaryUtils.countBits32(copy[choice]);
                for (let i = 0; bitCount > 0; i++) {
                    if ((copy[choice] & 1 << i) !== 0) {
                        copy[choice] = 1 << i;

                        let solution = Sandwich.logic.solveBruteforce(copy, fullBinary, hintValue, digitsRepeat);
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0]
            let possible: number[] | null = parameters[1];
            if (possible === null || possible.length === 0) {
                possible = ArrayUtils.createArray1d(binaries.length, 0);
            } else {
                let solution = Sandwich.logic.solveBruteforce(binaries, fullBinary, hintValue, digitsRepeat);
                if (solution[0] === 0) {
                    binaries[0] = 0;
                    return;
                } else {
                    for (let i = 0; i < solution.length; i++) {
                        possible[i] |= solution[i];
                    }
                }
            }
            let toCheck = ArrayUtils.deepcopy(binaries);
            for (let i = 0; i < toCheck.length; i++) {
                while (toCheck[i] !== 0) {
                    let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                    toCheck[i] &= ~nextBit;
                    if ((possible[i] & nextBit) === 0) {
                        let copy = ArrayUtils.deepcopy(binaries);
                        copy[i] = nextBit;
                        let solution = Sandwich.logic.solveBruteforce(copy, fullBinary, hintValue, digitsRepeat);
                        if (solution[0] === 0) {
                            binaries[i] &= ~nextBit;
                        } else {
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

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return Sandwich.logic.getHint(binaries, fullBinary, true);
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return Sandwich.logic.solveHint(binaries, fullBinary, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Sandwich.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat, null]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(Sandwich.logic, binaries, fullBinary, hintValues!, [digitsRepeat, ArrayUtils.createArray1d(binaries.length, 0)]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Sandwich.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Sandwich.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },
    // why the regions can't have this constraint, checked by the variant before adding it
    unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
        return region.length < 2 ? "Can't use sandwich on regions of length 1." : null;
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
    },
};
