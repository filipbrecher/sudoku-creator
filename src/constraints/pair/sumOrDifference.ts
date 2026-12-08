import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// with hint - either the sum or the difference of two numbers
export const SumOrDifference = {
    hint: HintFormats.count,
    logic: {
        getHint(binaries: number[], determinate: boolean): number[] {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let hintValues = [first + second, first > second ? first - second : second - first];
            if (determinate) {
                return [ArrayUtils.getRandomElement(hintValues)];
            }
            return hintValues;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let actualHintValue = SumOrDifference.logic.getHint(binaries, false);
            let possibleHintValues = [];
            for (let i = 0; i < hintValues.length; i++) {
                if (actualHintValue[0] === hintValues[i] || actualHintValue[1] === hintValues[i]) {
                    possibleHintValues.push(hintValues[i]);
                }
            }
            return possibleHintValues;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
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
                    if (one + two === hintValue || (one > two ? one - two : two - one) === hintValue) {
                        newFirst |= 1 << (one - 1);
                        newSecond |= 1 << (two - 1);
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return SumOrDifference.logic.getHint(binaries, true);
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return SumOrDifference.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    SumOrDifference.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return PairCommon.solveAllCommon(SumOrDifference.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return SumOrDifference.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return SumOrDifference.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
    },

    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
    },
};
