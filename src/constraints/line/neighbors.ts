import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormat } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// hint - numbers that appear in the region right next to each other in the opposite order (is displayed in the right order)
export const Neighbors = {
    logic: {
        getHint(binaries: number[], length: number | null): string {
            if (length === null) {
                if (binaries.length < 3) {
                    throw new SudokuError("InvalidArgument", "Neighbors.logic.getHint", "Can't use neighbors with regions of length smaller than 3.");
                }
                length = Math.floor(Math.random() * (binaries.length - 2)) + 2;
            } else {
                if (length > binaries.length) {
                    throw new SudokuError("InvalidArgument", "Neighbors.logic.getHint", `Can't have hint lengths: ${length} for neighbors larger than binaries.length: ${binaries.length}`);
                }
            }
            let startingPos = Math.floor(Math.random() * (binaries.length - length + 1));
            let hintValue = (BinaryUtils.getFirstBitShift(binaries[startingPos + length - 1]) + 1).toString();
            for (let i = length - 2; i > -1; i--) {
                let nextI = startingPos + i;
                hintValue += ` ${BinaryUtils.getFirstBitShift(binaries[nextI]) + 1}`;
            }
            return hintValue;
        },

        getHintBitsFromHintValue(hintValue: string): number[] {
            let bits = [];
            let split = hintValue.split(" ");
            for (let i = 0; i < split.length; i++) {
                bits.unshift(1 << (parseInt(split[i]) - 1));
            }
            return bits;
        },

        solveHint(binaries: number[], hintValues: string[]): string[] {
            let newHintValues: string[] = [];

            for (let i = 0; i < hintValues.length; i++) {
                let hintBits = Neighbors.logic.getHintBitsFromHintValue(hintValues[i]);
                for (let j = 0; j < binaries.length - hintBits.length + 1; j++) {
                    let fits = true;
                    for (let k = 0; k < hintBits.length; k++) {
                        let nextJ = j + k;
                        if ((binaries[nextJ] & hintBits[k]) === 0) {
                            fits = false;
                            break;
                        }
                    }
                    if (fits) {
                        newHintValues.push(hintValues[i]);
                        break;
                    }
                }
            }

            return newHintValues;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: string, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let hintBits = Neighbors.logic.getHintBitsFromHintValue(hintValue);
            let possibleStarts = [];
            let possibleStartsThatHadOneBit = [];
            for (let i = 0; i < binaries.length - hintBits.length + 1; i++) {
                let fits = true;
                let hadOneBit = false;
                for (let j = 0; j < hintBits.length; j++) {
                    let nextI = i + j;
                    if ((binaries[nextI] & hintBits[j]) === 0) {
                        fits = false;
                    } else if (binaries[nextI] === hintBits[j]) {
                        hadOneBit = true;
                    }
                }
                if (fits) {
                    possibleStarts.push(i);
                    possibleStartsThatHadOneBit.push(hadOneBit);
                }
            }
            if (possibleStarts.length === 0) {
                binaries[0] = 0;
                return;
            } else {
                let hintBitsMask = 0;
                for (let i = 0; i < hintBits.length; i++) {
                    hintBitsMask |= hintBits[i];
                }
                let mask = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < possibleStarts.length; i++) {
                    let start = possibleStarts[i];
                    for (let j = 0; j < hintBits.length; j++) {
                        mask[start + j] |= hintBits[j];
                    }
                }
                let endFirst = possibleStarts[0] + hintBits.length - 1;
                let startLast = possibleStarts[possibleStarts.length - 1];
                for (let i = 0; i < binaries.length; i++) {
                    if (mask[i] === 0) {
                        if ( !digitsRepeat) {
                            binaries[i] &= ~hintBitsMask;
                            if (binaries[i] === 0) {
                                binaries[i] = 0;
                                return;
                            }
                        }
                    } else if (i >= startLast && i <= endFirst) {
                        binaries[i] = mask[i];
                    } else {
                        if ( !digitsRepeat) {
                            binaries[i] &= ~hintBitsMask | mask[i];
                        }
                    }
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number, digitsRepeat: boolean, length: number | null): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Neighbors.logic.getHint(binaries, length)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return Neighbors.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Neighbors.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(Neighbors.logic, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    neighbors: {

        hint: <HintFormat>{kind: "numbersText", count: {min: 2, max: null}},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, false, null);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, true, null);
        },
        unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
            return region.length < 3 ? "Can't use it on regions shorter than 3." : null;
        },
    },

    neighbors2: {

        hint: <HintFormat>{kind: "numbersText", count: {min: 2, max: 2}},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, false, 2);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, true, 2);
        },
        unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
            return region.length < 2 ? "Can't use it on regions shorter than 2." : null;
        },
    },

    neighbors3: {

        hint: <HintFormat>{kind: "numbersText", count: {min: 3, max: 3}},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, false, 3);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, true, 3);
        },
        unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
            return region.length < 3 ? "Can't use it on regions shorter than 3." : null;
        },
    },

    neighbors4: {

        hint: <HintFormat>{kind: "numbersText", count: {min: 4, max: 4}},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, false, 4);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, true, 4);
        },
        unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
            return region.length < 4 ? "Can't use it on regions shorter than 4." : null;
        },
    },

    neighbors5: {

        hint: <HintFormat>{kind: "numbersText", count: {min: 5, max: 5}},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, false, 5);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            return Neighbors.logic.solve(binaries, fullBinary, hintValues, solveType, true, 5);
        },
        unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
            return region.length < 5 ? "Can't use it on regions shorter than 5." : null;
        },
    },
};
