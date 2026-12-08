import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { Normal } from "../region/normal.js";
import { SolveType } from "../solveType.js";

// hint is the amount of distinct numbers
export const CountDifferentOnes = {
    hint: HintFormats.positive,
    logic: {
        getHint(binaries: number[]): number {
            let common = 0;
            for (let i = 0; i < binaries.length; i++) {
                common |= binaries[i];
            }
            return BinaryUtils.countBits32(common);
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (digitsRepeat) {
                if (hintValue > binaries.length) {
                    binaries[0] = 0;
                    return;
                } else if (hintValue === binaries.length) {
                    Normal.logic.solve("singles", binaries, fullBinary);
                    return;
                }

                let multiple = [];
                let multipleCount = [];
                let common = 0;
                let forcedSeen = 0;
                for (let i = 0; i < binaries.length; i++) {
                    let binary = binaries[i];
                    common |= binary;
                    if (BinaryUtils.countBits32(binary) === 1) {
                        forcedSeen |= binary;
                    } else {
                        let index = multiple.indexOf(binary);
                        if (index === -1) {
                            multiple.push(binary)
                            multipleCount.push(1);
                        } else {
                            multipleCount[index]++;
                        }
                    }
                }
                if (BinaryUtils.countBits32(common) < hintValue) {
                    binaries[0] = 0;
                    return;
                } else if (BinaryUtils.countBits32(common) === hintValue) {
                    Normal.logic.solve("singles", binaries, common);
                    return;
                }

                let seenMin = forcedSeen;
                let minCount = BinaryUtils.countBits32(seenMin);
                for (let i = 0; i < multiple.length; i++) {
                    if ((multiple[i] & seenMin) === 0) {
                        seenMin |= multiple[i];
                        minCount++;
                    }
                }
                if (minCount > hintValue) {
                    binaries[0] = 0;
                    return;
                } else if (minCount === hintValue) {
                    for (let i = 0; i < binaries.length; i++) {
                        binaries[i] &= seenMin;
                        if (binaries[i] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                }
            } else {
                if (hintValue !== binaries.length) {
                    binaries[0] = 0;
                    return;
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [CountDifferentOnes.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(CountDifferentOnes.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    CountDifferentOnes.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(CountDifferentOnes.logic, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return CountDifferentOnes.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return CountDifferentOnes.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayArrow(frame, region, hintValues, hintPos);
    },
};
