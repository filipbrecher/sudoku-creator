import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { HintFormats } from "../hintFormat.js";
import { JapaneseArrow } from "../line/japaneseArrow.js";

// the region is a cell and its neighbors (all 8 for the circle, the diagonal ones for the cross); like a japanese
// arrow, the hint tells whether the cell's number is the count of distinct numbers in its neighbors
export const CountNeighbors = {
    hint: HintFormats.yesNo("not true", "true"),
    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return JapaneseArrow.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return JapaneseArrow.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    displayCircle(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let div = CellContent.getShape(square, Style.shape.circle, Style.color.transparent, {borderColor: Style.color.black, borderWidth: Style.shape.bWidth.stronger, opacity: 0.22, shapeMultiplier: 0.7});
        square.addContent(div);
    },

    displayCross(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        let div = CellContent.getShape(square, Style.shape.cross, Style.color.black, {opacity: 0.22, shapeMultiplier: 0.65});
        square.addContent(div);
    },
};
