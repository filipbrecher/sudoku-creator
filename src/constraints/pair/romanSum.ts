import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// XV, XVIXV, ...
export const RomanSum = {
    logic: {
        getHint(binaries: number[], sums: number[]): number {
            let sum = BinaryUtils.getFirstBitShift(binaries[0]) + BinaryUtils.getFirstBitShift(binaries[1]) + 2;
            if (sums.indexOf(sum) === -1) {
                return 0;
            }
            return sum;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let sums: number[] = parameters[1];
            if (hintValue === 0) {
                let firstBitCount = BinaryUtils.countBits32(binaries[0]);
                let secondBitCount = BinaryUtils.countBits32(binaries[0]);
                let singleId = 0;
                let multipleId = 0;
                if (firstBitCount === 0) {
                    multipleId = 1;
                } else if (secondBitCount === 0) {
                    singleId = 1;
                } else {
                    return;
                }
                let single = BinaryUtils.getFirstBitShift(binaries[singleId]) + 1;
                let multiple = BinaryUtils.binary32ToNumbers(binaries[multipleId]);
                let newMultiple = 0;
                for (let i = 0; i < multiple.length; i++) {
                    let sum = single + multiple[i];
                    if (sums.indexOf(sum) === -1) {
                        if ( !digitsRepeat && single === multiple[i]) {
                            continue;
                        }
                        newMultiple |= 1 << (multiple[i] - 1);
                    }
                }
                if (newMultiple === 0) {
                    binaries[0] = 0;
                    return;
                }
                binaries[multipleId] = newMultiple;
            } else {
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
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean, sums: number[]): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [RomanSum.logic.getHint(binaries, sums)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = RomanSum.logic.getHint(binaries, sums);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    RomanSum.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat, sums]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return PairCommon.solveAllCommon(RomanSum.logic, binaries, hintValues!, [digitsRepeat, sums]);
                default:
                    return null;
            }
        },
    },

    XV: {

        hint: HintFormats.choice([0, "none"], [5, "V"], [10, "X"]),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return RomanSum.logic.solve(binaries, hintValues, solveType, false, [5, 10]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return RomanSum.logic.solve(binaries, hintValues, solveType, true, [5, 10]);
        },
        display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                return;
            }
            let square = frame.squares[region[0][0]][region[0][1]];
            let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
            let text = hintValues.length > 1 ? "?" : GraphicUtils.getRomanNumeral(hintValues[0]);
            let div = CellContent.getBorderText(square, dir, text,
                {bgColor: Style.color.transparent, textShadow: true, shadowColor: Style.color.white, textMultiplier: 1.8});
            square.addContent(div);
        },

        displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                return;
            }
            let y = (region[0][0] + region[1][0]) / 2;
            let x = (region[0][1] + region[1][1]) / 2;
            let square = frame.squares[y][x];
            let text = hintValues.length > 1 ? "?" : GraphicUtils.getRomanNumeral(hintValues[0]);
            let div = CellContent.getText(square, text);
            square.addContent(div);
        },
    },

    XVIXV: {

        hint: HintFormats.choice([0, "none"], [6, "VI"], [10, "X"], [15, "XV"]),
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return RomanSum.logic.solve(binaries, hintValues, solveType, false, [6, 10, 15]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return RomanSum.logic.solve(binaries, hintValues, solveType, true, [6, 10, 15]);
        },
        display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            RomanSum.XV.display(frame, region, hintValues, hintPos);
        },

        displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            RomanSum.XV.displayInOneCellGap(frame, region, hintValues, hintPos);
        },
    },
};
