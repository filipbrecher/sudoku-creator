import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { RegionRule } from "../../rules/regionRule.js";

export const GroupSum = {
    solve(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return RegionRule.killer.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || hintPos !== null || region.length < 4) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let dir = Style.BOTTOM_RIGHT;
        let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, {borderColor: Style.color.black, shapeMultiplier: 1.6});
        square.addContent(div);
        div = CellContent.getBorderText(square, dir, hintValues.length > 1 ? "?" : hintValues[0], {bgColor: Style.color.transparent});
        square.addContent(div);
    },
};
