import { ResolvedLevels } from "../../engine/levels.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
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

    // one line through the cells' centers
    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        if (region.length < 2) {
            return;
        }
        let square = frame.squares[region[0][0]][region[0][1]];
        square.addContent(CellContent.getPolyline(square, GraphicUtils.relativeCells(region, region[0]),
            {width: Style.line.width.fat, color: Style.color.black, style: Style.line.style.solid, opacity: 0.22}));
    },
};
