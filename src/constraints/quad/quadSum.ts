import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// hint - 0 means none of the numbers are the sum of the other numbers, 1 means one of the numbers is a sum of the other numbers
export const QuadSum = {
    hint: HintFormats.yesNo("no number is the sum of the others", "a number is the sum of the others"),
    logic: {
        getHint(binaries: number[]): number {
            let sum = 0;
            let highest = 0;
            for (let i = 0; i < binaries.length; i++) {
                let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                sum += value;
                if (value > highest) {
                    highest = value;
                }
            }
            return (sum - highest === highest) ? 1 : 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            return true;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [QuadSum.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(QuadSum.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(QuadSum.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return QuadSum.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return QuadSum.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    // 0 no color, 1 black
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.quad.displayDots(frame, region, hintValues, [null, Style.color.black]);
    },
};
