import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats, hintsAre } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// with hint - the difference of two numbers - can be zero if digitsRepeat === true
export const Difference = {
    hint: HintFormats.count,
    forbidsRepeats(_cellCount: number, _maxBinary: number, hintValues: (number | string)[] | null): boolean {
        return hintsAre(hintValues, value => value !== 0);
    },
    logic: {
        getHint(binaries: number[]): number {
            let first = binaries[0];
            let second = binaries[1];
            if (first === second) {
                return 0;
            }
            while (first !== 0 && second !== 0) {
                first >>>= 1;
                second >>>= 1;
            }

            let hasBit = first === 0 ? second : first;
            return BinaryUtils.getFirstBitShift(hasBit) + 1;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if ( !digitsRepeat && hintValue === 0) {
                binaries[0] = 0;
                return;
            }
            binaries[1] &= (binaries[0] << hintValue) | (binaries[0] >>> hintValue);
            binaries[0] &= (binaries[1] << hintValue) | (binaries[1] >>> hintValue);
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Difference.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(Difference.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Difference.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return PairCommon.solveAllCommon(Difference.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Difference.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Difference.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
    },

    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
    },
};
