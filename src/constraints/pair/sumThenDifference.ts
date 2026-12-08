import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// if the sum of the numbers is not larger than the largest number in fullBinary, then the hint is the sum, otherwise the hint is their difference
export const SumThenDifference = {
    hint: HintFormats.count,
    logic: {
        getHint(binaries: number[], fullBinary: number): number {
            let lastBit = BinaryUtils.getLastBit(fullBinary);
            let mask = (lastBit - 1) | lastBit;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let sum = first + second;
            if (sum < 33 && (mask & (1 << (sum - 1))) !== 0) {
                return sum;
            } else {
                return first > second ? first - second : second - first;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let fullBinary: number = parameters[1];
            let lastBit = BinaryUtils.getLastBit(fullBinary);
            let mask = (lastBit - 1) | lastBit;
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                let one = first[i];
                for (let j = 0; j < second.length; j++) {
                    let two = second[j];
                    if ( !digitsRepeat && one === two) {
                        continue;
                    }
                    let sum = one + two;
                    if (sum < 33 && (mask & (1 << (sum - 1))) !== 0) { // do sum
                        if (sum === hintValue) {
                            newFirst |= 1 << (one - 1);
                            newSecond |= 1 << (two - 1);
                        }
                    } else { // do difference
                        if ((one > two ? one - two : two - one) === hintValue) {
                            newFirst |= 1 << (one - 1);
                            newSecond |= 1 << (two - 1);
                        }
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [SumThenDifference.logic.getHint(binaries, fullBinary)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = SumThenDifference.logic.getHint(binaries, fullBinary);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    SumThenDifference.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat, fullBinary]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return PairCommon.solveAllCommon(SumThenDifference.logic, binaries, hintValues!, [digitsRepeat, fullBinary]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return SumThenDifference.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return SumThenDifference.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
    },

    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
    },
};
