import { ResolvedLevels } from "../../engine/levels.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { HintFormats } from "../hintFormat.js";

// numbers must grow from the bulb to the tip of the thermometer
export const Thermometer = {
    hint: HintFormats.none,
    forbidsRepeats(): boolean {
        return true;
    },
    logic: {
        // first binary is the bulb
        solve(binaries: number[]): void {
            for (let i = 0; i < binaries.length - 1; i++) {
                binaries[i + 1] &= (~(BinaryUtils.getFirstBit(binaries[i]) - 1)) << 1;
            }
            for (let i = binaries.length - 1; i > 0; i--) {
                binaries[i - 1] &= BinaryUtils.getLastBit(binaries[i]) - 1;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Thermometer.logic.solve(binaries);
    },

    // the bulb and the line through the cells' centers, drawn as one (so their overlap isn't darker)
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        let shapeMultiplier = 0.7;
        let lineWidth = Style.line.width.fat;
        let firstSquare = frame.squares[region[0][0]][region[0][1]];
        let bulb = CellContent.getShape(firstSquare, Style.shape.circle, Style.color.black, {borderColor: Style.color.black, shapeMultiplier});
        let drawings = [bulb];
        if (region.length > 1) {
            drawings.unshift(CellContent.getPolyline(firstSquare, GraphicUtils.relativeCells(region, region[0]), {width: lineWidth, color: Style.color.black, style: Style.line.style.solid}));
        }
        firstSquare.addContent(CellContent.getGroup(drawings, 0.22));
    },
};
