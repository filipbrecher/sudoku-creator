import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { Rule } from "../../rules/rule.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { PairCommon } from "./pairCommon.js";

export const RomanIntersection = {
    logic: {
        getHint(binaries: number[]): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]);
            let second = BinaryUtils.getFirstBitShift(binaries[1]);
            return Rule.ROMAN_INTERSECTION_3232[first][second];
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
                    if (Rule.ROMAN_INTERSECTION_3232[one][two] === hintValue) {
                        newFirst |= 1 << one;
                        newSecond |= 1 << two;
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = RomanIntersection.logic;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairCommon.solveAllCommon(_this, binaries, hintValues!, [digitsRepeat]);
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
