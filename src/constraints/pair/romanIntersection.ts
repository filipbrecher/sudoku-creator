import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

const ROMAN_INTERSECTION_3232: number[][] = [
    [1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1],
    [1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2],
    [1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2],
    [1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1],
    [0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0],
    [1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1],
    [1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2],
    [1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2],
    [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11],
    [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
    [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11],
    [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12],
    [1, 2, 3, 1, 0, 1, 2, 3, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12],
    [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11],
    [0, 0, 0, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 10, 10, 10, 10],
    [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11],
    [1, 2, 2, 6, 5, 6, 7, 7, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 11, 10, 11, 12],
    [1, 2, 3, 6, 5, 6, 7, 8, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 11, 10, 11, 12],
    [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 21, 20, 21, 21],
    [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20],
    [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 21, 20, 21, 21],
    [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 21, 20, 21, 22, 22, 21, 20, 21, 22, 22, 21, 20, 21, 22],
    [1, 2, 3, 1, 0, 1, 2, 3, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 21, 20, 21, 22, 23, 21, 20, 21, 22, 23, 21, 20, 21, 22],
    [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 21, 20, 21, 21, 21, 26, 25, 26, 26, 26, 21, 20, 21, 21],
    [0, 0, 0, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 20, 20, 20, 20, 20, 25, 25, 25, 25, 25, 20, 20, 20, 20],
    [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 21, 20, 21, 21, 21, 26, 25, 26, 26, 26, 21, 20, 21, 21],
    [1, 2, 2, 6, 5, 6, 7, 7, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 21, 20, 21, 22, 22, 26, 25, 26, 27, 27, 21, 20, 21, 22],
    [1, 2, 3, 6, 5, 6, 7, 8, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 21, 20, 21, 22, 23, 26, 25, 26, 27, 28, 21, 20, 21, 22],
    [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 31, 30, 31, 31],
    [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 30, 30, 30, 30],
    [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 31, 30, 31, 31],
    [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 21, 20, 21, 22, 22, 21, 20, 21, 22, 22, 31, 30, 31, 32]
];

export const RomanIntersection = {
    hint: HintFormats.count,
    logic: {
        getHint(binaries: number[]): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]);
            let second = BinaryUtils.getFirstBitShift(binaries[1]);
            return ROMAN_INTERSECTION_3232[first][second];
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToShifts(binaries[0]);
            let second = BinaryUtils.binary32ToShifts(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                let one = first[i];
                for (let j = 0; j < second.length; j++) {
                    let two = second[j];
                    if ( !digitsRepeat && one === two) {
                        continue;
                    }
                    if (ROMAN_INTERSECTION_3232[one][two] === hintValue) {
                        newFirst |= 1 << one;
                        newSecond |= 1 << two;
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [RomanIntersection.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(RomanIntersection.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    RomanIntersection.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return PairCommon.solveAllCommon(RomanIntersection.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return RomanIntersection.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return RomanIntersection.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
        let text = hintValues.length > 1 ? "?" : GraphicUtils.getRomanNumeral(hintValues[0]);
        let div = CellContent.getBorderText(square, dir, text, {bgColor: Style.color.transparent, textMultiplier: 1.6});
        square.addContent(div);
        div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, {borderColor: Style.color.black, shapeMultiplier: 1.6});
        square.addContent(div);
    },

    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2) {
            return;
        }
        let y = (region[0][0] + region[1][0]) / 2;
        let x = (region[0][1] + region[1][1]) / 2;
        let square = frame.squares[y][x];
        let div = CellContent.getText(square, hintValues.length > 1 ? "?" : GraphicUtils.getRomanNumeral(hintValues[0]));
        square.addContent(div);
    },
};
