import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// with hint - the sum of two numbers
export const Sum = {
    logic: {
        getHint(binaries: number[]): number {
            return BinaryUtils.getFirstBitShift(binaries[0]) + BinaryUtils.getFirstBitShift(binaries[1]) + 2;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let newFirst = 0;
            let newSecond = 0;
            for (let i = 0; i < hintValue - 1; i++) {
                let first = 1 << i;
                let second = 1 << (hintValue - i - 2);
                if ((binaries[0] & first) !== 0 && (binaries[1] & second) !== 0) {
                    if ( !digitsRepeat && first === second) {
                        continue;
                    }
                    newFirst |= first;
                    newSecond |= second;
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = Sum.logic;
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [_this.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(_this, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return PairCommon.solveAllCommon(_this, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Sum.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Sum.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
    },

    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
    },
};
