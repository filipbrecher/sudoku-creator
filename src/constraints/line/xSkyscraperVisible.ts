import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Skyscraper } from "./skyscraper.js";

// this constraint tells you whether x skyscrapers are seen, where x is the first number, 0 tells you it is not true, 1 tells that it is true
export const XSkyscraperVisible = {
    hint: HintFormats.yesNo("not seen", "seen"),
    logic: {
        getHint(binaries: number[]): number {
            let highest = -Infinity;
            let skyscraperHint = 0;
            let desirableHint = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            for (let i = 0; i < binaries.length; i++) {
                let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if (value > highest) {
                    highest = value;
                    skyscraperHint += 1;
                    if (skyscraperHint > desirableHint) {
                        return 0;
                    }
                }
            }
            return skyscraperHint === desirableHint ? 1 : 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = Skyscraper.logic.getHintLimit(binaries);
            if (hintValue === 0) {
                if (minHint === maxHint && 1 << (minHint - 1) === binaries[0]) {
                    return false;
                }
            } else { // hintValue === 1
                let matches = false;
                let leftValues = binaries[0];
                let minHintValue = 1 << (minHint - 1);
                let maxHintValue = 1 << (maxHint - 1);
                while (leftValues !== 0) {
                    let nextValue = BinaryUtils.getFirstBit(leftValues);
                    leftValues &= ~nextValue;
                    if (nextValue >= minHintValue && nextValue <= maxHintValue) {
                        matches = true;
                        break;
                    }
                }
                if ( !matches) {
                    return false;
                }
            }
            return true;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [XSkyscraperVisible.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(XSkyscraperVisible.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(XSkyscraperVisible.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return XSkyscraperVisible.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return XSkyscraperVisible.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintPos !== null || hintValues === null) {
            return;
        }
        let [y, x] = GraphicUtils.getHintPosForDirectionalRegion(region);
        Display.clue.display01BoolValue(frame.squares[y][x], hintValues[0]);
    },
};
