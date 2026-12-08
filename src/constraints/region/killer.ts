import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// hint is the sum of all binaries
export const Killer = {
    hint: HintFormats.positive,
    logic: {
        getHint(binaries: number[]): number {
            let sum = 0;
            for (let i = 0; i < binaries.length; i++) {
                sum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
            }
            return sum;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let newHintValues = Killer.logic.getHint(binaries);
            if (hintValues.indexOf(newHintValues) === -1) {
                binaries[0] = 0;
                return [];
            }
            return [newHintValues];
        },

        getHintLimit(binaries: number[]): [number, number] {
            let minSum = 0;
            let maxSum = 0;
            for (let i = 0; i < binaries.length; i++) {
                minSum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
            }
            return [minSum, maxSum];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = Killer.logic.getHintLimit(binaries);
            if (hintValue < minHint || hintValue > maxHint) {
                return false;
            }
            return true!;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Killer.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return Killer.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(Killer.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAllWithBruteforce(Killer.logic, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Killer.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Killer.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintPos !== null || hintValues === null) {
            return;
        }
        let hintValue: string;
        if (hintValues.length !== 1) {
            hintValue = "?";
        } else {
            hintValue = hintValues[0].toString();
        }
        let [y, x] = ArrayUtils.getPosXYofLowestIdValue(region);
        let hintSquare = frame.squares[y][x];
        Display.outskirt.text.displayByDir(hintSquare, Style.TOP_LEFT, hintValue);
        Display.outskirt.region.displayRegion(frame, region, null, Style.border.style.dashed);
    },
};
