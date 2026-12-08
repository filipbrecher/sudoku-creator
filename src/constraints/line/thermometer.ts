import { ResolvedLevels } from "../../engine/levels.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Square } from "../../rendering/square.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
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

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        let shapeMultiplier = 0.7;
        let lineWidth = Style.line.width.fat;

        let firstSquare = frame.squares[region[0][0]][region[0][1]];
        let div = CellContent.getShape(firstSquare, Style.shape.circle, Style.color.black, {borderColor: Style.color.black, opacity: 0.22, shapeMultiplier});
        firstSquare.addContent(div);

        let square: Square;
        for (let i = 0; i < region.length - 1; i++) {
            let thisCell = region[i];
            let nextCell = region[i + 1];
            square = frame.squares[thisCell[0]][thisCell[1]];

            let downSign = nextCell[0] > thisCell[0] ? 1 : -1;
            if (nextCell[0] === thisCell[0]) {
                downSign = 0;
            }
            let rightSign = nextCell[1] > thisCell[1] ? 1 : -1;
            if (nextCell[1] === thisCell[1]) {
                rightSign = 0;
            }
            let lDown = downSign;
            let lRight = rightSign;
            if (i === 0) {
                let lToEdge = ((downSign === 0 || rightSign === 0) ? (1 - shapeMultiplier) : (1 - shapeMultiplier / 1.414)) / 2;
                lDown *= (lToEdge + 0.5);
                lRight *= (lToEdge + 0.5);
            }
            lDown += downSign * lineWidth * 1.5;
            lRight += rightSign * lineWidth * 1.5;

            let mDown = -1 * downSign * lineWidth * 0.75;
            let mRight = -1 * rightSign * lineWidth * 0.75;
            if (i === 0) {
                let lToCircumference = ((lDown === 0 || lRight === 0) ? shapeMultiplier : shapeMultiplier / 1.414) / 2;
                mDown += (lDown === 0 ? 0 : lToCircumference) * downSign;
                mRight += (lRight === 0 ? 0 : lToCircumference) * rightSign;
            }

            let div = CellContent.getLine(square, {lengthDown: lDown, lengthRight: lRight, moveDown: mDown, moveRight: mRight}, {width: lineWidth, color: Style.color.black, style: Style.line.style.solid, opacity: 0.22});
            square.addContent(div);
        }
    },
};
