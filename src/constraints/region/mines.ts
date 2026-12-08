import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Normal } from "./normal.js";

// region - first the center cell, the rest are the up to 8 neighbors
// hint - 0 means that there aren't as many mines in the other cells as the number value of the first cell,
// 1 means the first cell tells you, how many mines are in the other cells
// mines are the highest N numbers, where n is Math.ceil(BinaryUtils.countBits32(fullBinary) / 3), so 2 for 4x4 and 6x6, 3 for 9x9
// CAN BE IMPROVED - can use more advanced solving strategies (digitsRepeat isn't used and fullBinary isn't used)
export const Mines = {
    hint: HintFormats.yesNo("not true", "true"),
    logic: {
        getHint(binaries: number[], mines: number): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let mineCount = 0;
            for (let i = 1; i < binaries.length; i++) {
                if ((binaries[i] & mines) !== 0) {
                    mineCount++;
                }
            }
            return first === mineCount ? 1 : 0;
        },

        solveForMineCountHint(mineCountHint: number, binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, mines: number): void {
            let forcedMineCount = 0;
            let maxMineCount = 0;
            for (let i = 0; i < binaries.length; i++) {
                if ((binaries[i] & ~mines) === 0) {
                    forcedMineCount++;
                }
                if ((binaries[i] & mines) !== 0) {
                    maxMineCount++;
                }
            }
            if (hintValue === 0) {
                let optionalCount = maxMineCount - forcedMineCount;
                if (optionalCount === 0) {
                    if (forcedMineCount === mineCountHint) {
                        binaries[0] = 0;
                        return;
                    }
                } else if (optionalCount === 1) {
                    if (maxMineCount === mineCountHint) {
                        for (let i = 0; i < binaries.length; i++) {
                            if ((binaries[i] & ~mines) !== 0) {
                                binaries[i] &= ~mines;
                            }
                        }
                    } else if (maxMineCount === mineCountHint + 1) {
                        for (let i = 0; i < binaries.length; i++) {
                            if ((binaries[i] & mines) !== 0) {
                                binaries[i] &= mines;
                            }
                        }
                    }
                }
            } else {
                if (forcedMineCount > mineCountHint || maxMineCount < mineCountHint) {
                    binaries[0] = 0;
                    return;
                } else if (maxMineCount === mineCountHint) {
                    if (forcedMineCount !== mineCountHint) {
                        for (let i = 0; i < binaries.length; i++) {
                            if ((binaries[i] & mines) !== 0) {
                                binaries[i] &= mines;
                            }
                        }
                    }
                } else if (forcedMineCount === mineCountHint) { // maxMineCount > mineCountHint
                    for (let i = 0; i < binaries.length; i++) {
                        if ((binaries[i] & ~mines) !== 0) {
                            binaries[i] &= ~mines;
                        }
                    }
                }
            }
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let mines: number = parameters[1];

            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            for (let i = 0; i < first.length; i++) {
                let copy = [];
                for (let i = 1; i < binaries.length; i++) {
                    copy.push(binaries[i]);
                }
                Mines.logic.solveForMineCountHint(first[i], copy, fullBinary, hintValue, digitsRepeat, mines);
                if (copy[0] !== 0) {
                    newBinaries[0] |= 1 << (first[i] - 1);
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j + 1] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < newBinaries.length; i++) {
                binaries[i] = newBinaries[i];
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let mines = 0;
            let mineCount = Math.ceil(BinaryUtils.countBits32(fullBinary) / 3);
            let leftFullBinary = fullBinary;
            while (mineCount > 0) {
                let nextMineBit = BinaryUtils.getLastBit(leftFullBinary);
                leftFullBinary &= ~nextMineBit;
                mines |= nextMineBit;
                mineCount--;
            }
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Mines.logic.getHint(binaries, mines)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = Mines.logic.getHint(binaries, mines);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    Mines.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat, mines]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Mines.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Mines.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
            return;
        }
        Normal.displayGreyBackground(frame, [region[0]], null, null);
    },
};
