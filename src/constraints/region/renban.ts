import { ResolvedLevels } from "../../engine/levels.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { Style } from "../../rendering/style.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { Normal } from "./normal.js";

// numbers must not repeat in regions and if you sort them, they are consecutive
export const Renban = {
    hint: HintFormats.none,
    forbidsRepeats(): boolean {
        return true;
    },
    logic: {
        solve(binaries: number[]): void {
            let commonBits = 0;
            for (let i = 0; i < binaries.length; i++) {
                commonBits |= binaries[i];
            }
            let firstBitShift = BinaryUtils.getFirstBitShift(commonBits);
            let lastBitShift = BinaryUtils.getLastBitShift(commonBits);
            let mask = (1 << binaries.length) - 1;
            mask <<= firstBitShift;
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = firstBitShift; i < lastBitShift - binaries.length + 2; i++) {
                if (BinaryUtils.countBits32(commonBits & mask) === binaries.length) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    for (let j = 0; j < copy.length; j++) {
                        copy[j] &= mask;
                    }
                    let extraBitCount = BinaryUtils.countExtraBits32(copy);
                    let previousBitCount = -2;
                    while (previousBitCount !== extraBitCount) {
                        Normal.logic.solveNakedSingle(copy, mask);
                        previousBitCount = extraBitCount;
                        extraBitCount = BinaryUtils.countExtraBits32(copy);
                    }
                    if (extraBitCount !== -1) {
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                mask <<= 1;
            }

            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Renban.logic.solve(binaries);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.outskirt.region.displayRegion(frame, region, null, Style.border.style.solid);
    },

    displayGreyBackground(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Normal.displayGreyBackground(frame, region, hintValues, hintPos);
    },
};
