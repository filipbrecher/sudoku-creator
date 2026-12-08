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

// with hint - maxSize is the largest number of fullBinary - 0 means the sum and product is more than maxSize,
// 1 means the sum is smaller than or equal to maxSize and the product is bigger than maxSize,
// 2 means the product is smaller than or equal to maxSize
export const Makodoku = {
    hint: HintFormats.choice([0, "neither is small enough"], [1, "only the sum is small enough"], [2, "the product is small enough"]),
    logic: {
        getHint(binaries: number[], maxSize: number): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            if (first * second <= maxSize) {
                return 2;
            } else if (first + second <= maxSize) {
                return 1;
            }
            return 0;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let maxSize: number = parameters[1];
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            if (hintValue === 0) {
                for (let i = 0; i < first.length; i++) {
                    if (first[i] <= maxSize) {
                        for (let j = 0; j < second.length; j++) {
                            if (first[i] + second[j] > maxSize && first[i] * second[j] > maxSize) {
                                if ( !digitsRepeat && first[i] === second[j]) {
                                    continue;
                                }
                                newFirst |= 1 << (first[i] - 1);
                                newSecond |= 1 << (second[j] - 1);
                            }
                        }
                    } else {
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= binaries[1];
                    }
                }
            } else if (hintValue === 1) {
                for (let i = 0; i < first.length; i++) {
                    if (first[i] <= maxSize) {
                        for (let j = 0; j < second.length; j++) {
                            if (first[i] + second[j] <= maxSize && first[i] * second[j] > maxSize) {
                                if ( !digitsRepeat && first[i] === second[j]) {
                                    continue;
                                }
                                newFirst |= 1 << (first[i] - 1);
                                newSecond |= 1 << (second[j] - 1);
                            }
                        }
                    }
                }
            } else { // hintValue === 2;
                for (let i = 0; i < first.length; i++) {
                    if (first[i] <= maxSize) {
                        for (let j = 0; j < second.length; j++) {
                            if (first[i] * second[j] <= maxSize) {
                                if ( !digitsRepeat && first[i] === second[j]) {
                                    continue;
                                }
                                newFirst |= 1 << (first[i] - 1);
                                newSecond |= 1 << (second[j] - 1);
                            }
                        }
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let maxSize = BinaryUtils.getLastBitShift(fullBinary) + 1;
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Makodoku.logic.getHint(binaries, maxSize)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = Makodoku.logic.getHint(binaries, maxSize);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    Makodoku.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat, maxSize]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(Makodoku.logic, binaries, hintValues!, [digitsRepeat, maxSize]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Makodoku.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Makodoku.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);

        if (hintValues.length === 1) {
            let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, {borderColor: Style.color.white, shapeMultiplier: 1.2});
            square.addContent(div);
            let shape = hintValues[0] === 1 ? Style.shape.plusSign : Style.shape.multiplicationSign;
            let size = hintValues[0] === 1 ? 0.7 : 0.6 ;
            div = CellContent.getBorderShape(square, dir, shape, Style.color.black, {shapeMultiplier: size});
            square.addContent(div);
        } else {
            let div = CellContent.getBorderText(square, dir, "?");
            square.addContent(div);
        }
    },

    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
            return;
        }
        let y = (region[0][0] + region[1][0]) / 2;
        let x = (region[0][1] + region[1][1]) / 2;
        let square = frame.squares[y][x];

        if (hintValues.length === 1) {
            let shape = hintValues[0] === 1 ? Style.shape.plusSignThin : Style.shape.multiplicationSignThin;
            let size = hintValues[0] === 1 ? 0.5 : 0.4 ;
            let div = CellContent.getShape(square, shape, Style.color.black, {shapeMultiplier: size});
            square.addContent(div);
        } else {
            let div = CellContent.getText(square, "?");
            square.addContent(div);
        }
    },
};
