import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// hint - 1 means the first number must appear in at least one more cell of the region, 0 means it must not
export const Detection = {
    hint: HintFormats.yesNo("the first number is nowhere else", "the first number is somewhere else too"),
    logic: {
        getHint(binaries: number[]): number {
            for (let i = 1; i < binaries.length; i++) {
                if (binaries[i] === binaries[0]) {
                    return 1;
                }
            }
            return 0;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 0) {
                if ( !digitsRepeat) {
                    return;
                }
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    for (let i = 1; i < binaries.length; i++) {
                        binaries[i] &= ~binaries[0];
                        if (binaries[i] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                } else {
                    let forced = 0;
                    for (let i = 1; i < binaries.length; i++) {
                        if (BinaryUtils.countBits32(binaries[i]) === 1) {
                            forced |= binaries[i];
                        }
                    }
                    binaries[0] &= ~forced;
                }
            } else { // hintValue === 1
                if ( !digitsRepeat) {
                    binaries[0] = 0;
                    return;
                }
                let seenOnce = 0;
                let seenMultiple = 0;
                let mask = binaries[0];
                for (let i = 1; i < binaries.length; i++) {
                    seenMultiple |= binaries[i] & seenOnce;
                    seenOnce |= binaries[i] & mask;
                }
                binaries[0] = seenOnce;
                if (BinaryUtils.countBits32(binaries[0]) === 1 && (binaries[0] & seenMultiple) === 0) {
                    for (let i = 1; i < binaries.length; i++) {
                        if ((binaries[0] & binaries[i]) !== 0) {
                            binaries[i] = binaries[0];
                            return;
                        }
                    }
                }
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Detection.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(Detection.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Detection.logic.solveBinaries(binaries, hintValues![0], digitsRepeat);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Detection.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Detection.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.line.displaySmallArrowInFirstCell(frame, region, hintValues, hintPos);
    },
};
