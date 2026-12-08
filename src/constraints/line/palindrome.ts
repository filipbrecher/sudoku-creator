import { ResolvedLevels } from "../../engine/levels.js";
import { CellContent } from "../../rendering/cellContent.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { HintFormats } from "../hintFormat.js";

// the line read forwards and backwards must spell the same
export const Palindrome = {
    hint: HintFormats.none,
    logic: {
        solve(binaries: number[]): void {
            let half = Math.ceil(binaries.length / 2);
            for (let i = 0; i < half; i++) {
                let common = binaries[i] & binaries[binaries.length - 1 - i];
                binaries[i] = common;
                binaries[binaries.length - 1 - i] = common;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Palindrome.logic.solve(binaries);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        let lineWidth = Style.line.width.wide;
        for (let i = 0; i < region.length - 1; i++) {
            let square = frame.squares[region[i][0]][region[i][1]];

            let lDown = region[i + 1][0] > region[i][0] ? 1.15 : -1.15;
            if (region[i + 1][0] === region[i][0]) {
                lDown = 0;
            }
            let lRight = region[i + 1][1] > region[i][1] ? 1.15 : -1.15;
            if (region[i + 1][1] === region[i][1]) {
                lRight = 0;
            }
            let div = CellContent.getLine(square, {lengthDown: lDown, lengthRight: lRight, moveDown: 0, moveRight: 0}, {width: lineWidth, color: Style.color.black, style: Style.line.style.solid, opacity: 0.2});
            square.addContent(div);
        }
    },

    displayNumbered(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Palindrome.display(frame, region, hintValues, hintPos);
        for (let i = 0; i < region.length; i++) {
            if (i === (region.length - 1) / 2) {
                continue;
            }
            let square = frame.squares[region[i][0]][region[i][1]];
            let text = i > (region.length - 1) / 2 ? region.length - i : i + 1;
            let div = CellContent.getOutskirtText(square, Style.TOP_RIGHT, text, {bgColor: Style.color.transparent, textShadow: true, sizeMultiplier: 0.5, textMultiplier: 1});
            square.addContent(div);
        }
    },
};
