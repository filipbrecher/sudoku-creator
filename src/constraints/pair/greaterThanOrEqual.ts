import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats, hintsAre } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { PairCommon } from "./pairCommon.js";

// with hint, -1 means first is smaller, 0 is equal and 1 means the first one is larger
export const GreaterThanOrEqual = {
    hint: HintFormats.choice([-1, "the first is smaller"], [0, "equal"], [1, "the first is larger"]),
    forbidsRepeats(_cellCount: number, _maxBinary: number, hintValues: (number | string)[] | null): boolean {
        return hintsAre(hintValues, value => value !== 0);
    },
    logic: {
        getHint(binaries: number[]): number {
            if (binaries[0] === binaries[1]) {
                return 0;
            } else if (binaries[0] === 1 << 31 || (binaries[0] > binaries[1] && binaries[1] !== 1 << 31)) {
                return 1;
            } else {
                return -1;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            if (hintValue === 0) {
                binaries[0] &= binaries[1];
                binaries[1] = binaries[0];
                return;
            } else if (hintValue === -1) {
                binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[0]) << 1) - 1)
                binaries[0] &= BinaryUtils.getLastBit(binaries[1]) - 1;
            } else if (hintValue === 1) {
                binaries[0] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
                binaries[1] &= BinaryUtils.getLastBit(binaries[0]) - 1;
            }
            if (binaries[1] === 0) {
                binaries[0] = 0;
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [GreaterThanOrEqual.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(GreaterThanOrEqual.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    GreaterThanOrEqual.logic.solveBinaries(binaries, hintValues![0], []);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(GreaterThanOrEqual.logic, binaries, hintValues!, []);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return GreaterThanOrEqual.logic.solve(binaries, hintValues, solveType);
    },

    signsOrthogonal: [Style.shape.smallerThanSignThin, Style.shape.equalSign, Style.shape.biggerThanSignThin],
    signs: [Style.shape.smallerThanSignThin, Style.shape.equalSignThin, Style.shape.biggerThanSignThin],
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2) {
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
            let shape = GreaterThanOrEqual.signsOrthogonal[hintValues[0] + 1];
            div = CellContent.getBorderShape(square, dir, shape, Style.color.black, {rotation, shapeMultiplier: 0.8});
            square.addContent(div);
        }
    },

    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || region.length < 2) {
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
            let shape = GreaterThanOrEqual.signs[hintValues[0] + 1];
            let div = CellContent.getShape(square, shape, Style.color.black, {rotation, shapeMultiplier: 0.4});
            square.addContent(div);
        }
    },
};
