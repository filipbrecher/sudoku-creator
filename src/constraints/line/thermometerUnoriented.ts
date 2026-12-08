import { ResolvedLevels } from "../../engine/levels.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Square } from "../../rendering/square.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// thermometer but we don't know the direction
export const ThermometerUnoriented = {
    hint: HintFormats.none,
    forbidsRepeats(): boolean {
        return true;
    },
    logic: {
        solve(binaries: number[]): void {
            let oppositeBins = [];
            for (let i = 0; i < binaries.length; i++) {
                oppositeBins.push(binaries[binaries.length - i - 1]);
            }
            let arePossible = [true, true];
            for (let i = 0; i < 2; i++) {
                let current = i === 0 ? binaries : oppositeBins;
                for (let j = 0; j < current.length - 1; j++) {
                    current[j + 1] &= (~(BinaryUtils.getFirstBit(current[j]) - 1)) << 1;
                    if (current[j + 1] === 0) {
                        arePossible[i] = false;
                        break;
                    }
                }
                for (let j = current.length - 1; j > 0; j--) {
                    current[j - 1] &= BinaryUtils.getLastBit(current[j]) - 1;
                    if (current[j - 1] === 0) {
                        arePossible[i] = false;
                        break;
                    }
                }
            }

            if ( !arePossible[0] && !arePossible[1]) {
                binaries[0] = 0;
                return;
            }
            if ( !arePossible[1]) {
                return;
            }
            for (let i = 0; i < binaries.length; i++) {
                if ( !arePossible[0]) {
                    binaries[i] = oppositeBins[binaries.length - 1 - i];
                } else {
                    binaries[i] |= oppositeBins[binaries.length - 1 - i];
                }
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        ThermometerUnoriented.logic.solve(binaries);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        let lineWidth = Style.line.width.fat;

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
            lDown += downSign * lineWidth * 1.5;
            lRight += rightSign * lineWidth * 1.5;

            let mDown = -1 * downSign * lineWidth * 0.75;
            let mRight = -1 * rightSign * lineWidth * 0.75;

            let div = CellContent.getLine(square, {lengthDown: lDown, lengthRight: lRight, moveDown: mDown, moveRight: mRight}, {width: lineWidth, color: Style.color.black, style: Style.line.style.solid, opacity: 0.22});
            square.addContent(div);
        }
    },
};
