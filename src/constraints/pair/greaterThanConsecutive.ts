import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats, hintsAre } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Nonconsecutive } from "./nonconsecutive.js";
import { PairCommon } from "./pairCommon.js";

//with hint, -1 means the first one is smaller by exactly one, 0 means nonconsecutive, 1 means the first one is larger by exactly one
export const GreaterThanConsecutive = {
    hint: HintFormats.choice([-1, "the first is smaller by one"], [0, "not consecutive"], [1, "the first is larger by one"]),
    forbidsRepeats(_cellCount: number, _maxBinary: number, hintValues: (number | string)[] | null): boolean {
        return hintsAre(hintValues, value => value !== 0);
    },
    logic: {
        getHint(binaries: number[]): number {
            if (binaries[0] === binaries[1] >> 1) {
                return -1;
            } else if (binaries[0] === binaries[1] << 1) {
                return 1;
            } else {
                return 0;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (hintValue === 0) {
                Nonconsecutive.logic.solve(binaries, digitsRepeat);
            } else if (hintValue === -1) {
                binaries[1] &= (binaries[0] << 1);
                binaries[0] &= (binaries[1] >> 1);
            } else if (hintValue === 1) {
                binaries[1] &= (binaries[0] >> 1);
                binaries[0] &= (binaries[1] << 1);
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [GreaterThanConsecutive.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(GreaterThanConsecutive.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    GreaterThanConsecutive.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(GreaterThanConsecutive.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return GreaterThanConsecutive.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    // recommended with bruteforce
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return GreaterThanConsecutive.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
        let rotation = GraphicUtils.getRotationByDir(dir);
        if (hintValues.length > 1) {
            let div = CellContent.getBorderText(square, dir, "?");
            square.addContent(div);
        } else {
            let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, {borderColor: Style.color.white, shapeMultiplier: 1.2});
            square.addContent(div);
            let shape = hintValues[0] === -1 ? Style.shape.triangleDownHollow : Style.shape.triangleUpHollow;
            div = CellContent.getBorderShape(square, dir, shape, Style.color.black, {borderColor: Style.color.black, rotation});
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
        let dir = GraphicUtils.getDirForTwoPositions(region[0], [y, x]);
        let rotation = GraphicUtils.getRotationByDir(dir);
        if (hintValues.length > 1) {
            let div = CellContent.getText(square, "?");
            square.addContent(div);
        } else {
            let shape = hintValues[0] === -1 ? Style.shape.triangleDownHollow : Style.shape.triangleUpHollow;
            let div = CellContent.getShape(square, shape, Style.color.black, {borderColor: Style.color.black, rotation, shapeMultiplier: 0.4});
            square.addContent(div);
        }
    },
};
