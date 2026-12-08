import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint tells you that a skyscraper of this height is visible
export const SkyscraperVisible = {
    hint: HintFormats.positive,
    logic: {
        getHint(binaries: number[], determinate: boolean): number[] {
            let visible: number[] = [];
            let highest = -1;
            for (let i = 0; i < binaries.length; i++) {
                if (binaries[i] > highest) {
                    highest = binaries[i];
                    visible.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
                } else if (binaries[i] === 1 << 31) {
                    visible.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
                    break;
                }
            }
            if (determinate) {
                return [ArrayUtils.getRandomElement(visible)];
            }
            return visible;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let possibleHintValues = SkyscraperVisible.logic.getHint(binaries, false);
            let commonHintValues: number[] = [];
            let i = 0;
            let j = 0;
            while (i < possibleHintValues.length && j < hintValues.length) {
                if (possibleHintValues[i] < hintValues[j]) {
                    i++;
                } else if (possibleHintValues[i] > hintValues[j]) {
                    j++;
                } else {
                    commonHintValues.push(possibleHintValues[i]);
                    i++;
                    j++;
                }
            }
            return commonHintValues;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let mask = (1 << hintValue) - 1;
            let visibleBit = 1 << (hintValue - 1);
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= mask;
                if ((binaries[i] & visibleBit) !== 0) {
                    break;
                }
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }
            if (digitsRepeat) {
                return;
            }
            let lastPossiblePos = BinaryUtils.countBits32(mask & fullBinary);
            for (let i = lastPossiblePos; i < binaries.length; i++) {
                binaries[i] &= ~visibleBit;
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return SkyscraperVisible.logic.getHint(binaries, true);
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return SkyscraperVisible.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    SkyscraperVisible.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(SkyscraperVisible.logic, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return SkyscraperVisible.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return SkyscraperVisible.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
    },
};
