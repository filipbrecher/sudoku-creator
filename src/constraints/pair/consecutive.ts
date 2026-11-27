import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { SolveType } from "../solveType.js";
import { Nonconsecutive } from "./nonconsecutive.js";

// with hint, 0 means nonconsecutive, 1 means consecutive
export const Consecutive = {
    logic: {
        getHint(binaries: number[]): number {
            return (binaries[0] << 1 === binaries[1]) || (binaries[1] << 1 === binaries[0]) ? 1 : 0;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 0) {
                Nonconsecutive.logic.solve(binaries, digitsRepeat);
            } else {
                binaries[1] &= (binaries[0] << 1) | (binaries[0] >>> 1);
                binaries[0] &= (binaries[1] << 1) | (binaries[1] >>> 1);
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = Consecutive.logic;
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [_this.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(_this, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], digitsRepeat);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Consecutive.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    // recommended with bruteforce
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Consecutive.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 || hintValues.length > 1 || hintValues[0] === 0) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
        let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, {borderColor: Style.color.black})
        square.addContent(div);
    },
    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2 || hintValues.length > 1 || hintValues[0] === 0) {
            return;
        }
        let y = (region[0][0] + region[1][0]) / 2;
        let x = (region[0][1] + region[1][1]) / 2;
        let square = frame.squares[y][x];
        let div = CellContent.getShape(square, Style.shape.circle, Style.color.white, {borderColor: Style.color.black, opacity: 1, shapeMultiplier: 0.5});
        square.addContent(div);
    },
};
