import { ResolvedLevels } from "../../engine/levels.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { ThermometerUnoriented } from "./thermometerUnoriented.js";

// numbers along the line must go up and down repeatedly
export const UpAndDown = {
    hint: HintFormats.none,
    logic: {
        solve(binaries: number[]): void {
            let newBinaries: number[][] = [binaries, ArrayUtils.deepcopy(binaries)];
            for (let i = 0; i < 2; i++) {
                let dir = i; // 0b0 or 0b1 - 0b0 means next is larger, 0b1 opposite
                for (let j = 0; j < binaries.length - 1; j++) {
                    if (dir === 0) {
                        newBinaries[i][j] &= BinaryUtils.getLastBit(newBinaries[i][j + 1]) - 1;
                        newBinaries[i][j + 1] &= (~(BinaryUtils.getFirstBit(newBinaries[i][j]) - 1)) << 1;
                    } else {
                        newBinaries[i][j] &= (~(BinaryUtils.getFirstBit(newBinaries[i][j + 1]) - 1)) << 1;
                        newBinaries[i][j + 1] &= BinaryUtils.getLastBit(newBinaries[i][j]) - 1;
                    }
                    if (newBinaries[i][j] === 0 || newBinaries[i][j + 1] === 0) {
                        newBinaries[i][0] = 0;
                        break;
                    }
                    dir ^= 0b1;
                }
            }
            if (newBinaries[1][0] === 0) {
                return;
            } else {
                let firstPossible = newBinaries[0][0] !== 0;
                for (let i = 0; i < binaries.length; i++) {
                    if ( !firstPossible) {
                        binaries[i] = newBinaries[1][i];
                    } else {
                        binaries[i] |= newBinaries[1][i];
                    }
                }
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        UpAndDown.logic.solve(binaries);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        ThermometerUnoriented.display(frame, region, hintValues, hintPos);
    },
};
