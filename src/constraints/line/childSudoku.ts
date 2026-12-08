import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormat } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the threshold is the largest binary from fullBinary
// hint - we add up the numbers from the last to the first number in the region. if we were to exceed the threshold,
// we add the last sum to the hint and continue adding up again, so a sudoku row (5, 1, 4, 3, 6, 2) with the hint
// on the right would have a region [2, 6, 3, 4, 1, 5] and a hint 6,4,3,6,2 which would be saved as string like "6 4 3 6 2"
export const ChildSudoku = {
    hint: <HintFormat>{kind: "numbersText", count: {min: 1, max: null}},
    logic: {
        getHint(binaries: number[], fullBinary: number): string {
            let threshold = BinaryUtils.getLastBitShift(fullBinary) + 1;
            let hint = "";
            let sum = 0;
            for (let i = binaries.length - 1; i > -1; i--) {
                let number = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if (sum + number > threshold) {
                    hint += `${sum} `;
                    sum = number;
                } else {
                    sum += number;
                }
            }
            hint += `${sum}`;
            return hint;
        },

        bruteforceCycle(binaries: number[], fullBinary: number, hintValue: string, digitsRepeat: boolean): number[] {
            let copy = ArrayUtils.deepcopy(binaries);

            let extraBitCount = ConstraintCommon.getExtraBitCount(copy, fullBinary, digitsRepeat);

            if (extraBitCount === -1) {
                return [0]
            } else if (extraBitCount === 0) {
                if (ChildSudoku.logic.getHint(copy, fullBinary) === hintValue) {
                    return copy;
                } else {
                    return [0];
                }
            } else {
                let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                let before = copy[choice];
                let bitCount = BinaryUtils.countBits32(copy[choice]);
                for (let i = 0; bitCount > 0; i++) {
                    if ((copy[choice] & 1 << i) !== 0) {
                        copy[choice] = 1 << i;

                        let solution = ChildSudoku.logic.bruteforceCycle(copy, fullBinary, hintValue, digitsRepeat);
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: string, digitsRepeat: boolean, possible: number[] | null): void {
            if (possible === null || possible.length === 0) {
                possible = ArrayUtils.createArray1d(binaries.length, 0);
            } else {
                // check if there is a solution for this hintValue
                let solution = ChildSudoku.logic.bruteforceCycle(binaries, fullBinary, hintValue, digitsRepeat);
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
                        let solution = ChildSudoku.logic.bruteforceCycle(copy, fullBinary, hintValue, digitsRepeat);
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

        solveAll(binaries: number[], fullBinary: number, hintValues: string[], digitsRepeat: boolean): string[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHintValues: string[] = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hintValues.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                ChildSudoku.logic.solveBinaries(copy, fullBinary, hintValues[i], digitsRepeat, commonPossibleBinaries);
                if (copy[0] !== 0) {
                    newHintValues.push(hintValues[i]);
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHintValues;
        },

        solve(binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [ChildSudoku.logic.getHint(binaries, fullBinary)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = ChildSudoku.logic.getHint(binaries, fullBinary);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    ChildSudoku.logic.solveBinaries(binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ChildSudoku.logic.solveAll(binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
        return ChildSudoku.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
        return ChildSudoku.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },
};
