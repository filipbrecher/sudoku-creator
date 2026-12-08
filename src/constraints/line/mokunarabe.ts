import { ResolvedLevels } from "../../engine/levels.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// sanmoku, yonmoku, gomoku - no hint - there must not be N of the same number following each other in the region
// N is the order
export const Mokunarabe = {
    logic: {
        solve(binaries: number[], order: number): void {
            for (let i = 0; i < binaries.length - order + 1; i++) {
                let forced = 0;
                let notForcedCount = 0;
                let lastNotForcedPos = -1;
                for (let j = 0; j < order; j++) {
                    let nextBinary = binaries[i + j];
                    if (BinaryUtils.has1Bit32(nextBinary)) {
                        forced |= nextBinary;
                    } else {
                        notForcedCount++;
                        lastNotForcedPos = i + j;
                    }
                }
                if (BinaryUtils.has1Bit32(forced)) {
                    if (notForcedCount === 0) {
                        binaries[0] = 0;
                        return;
                    } else if (notForcedCount === 1) {
                        binaries[lastNotForcedPos] &= ~forced;
                    }
                }

            }
        },
    },

    sanmoku: {

        hint: HintFormats.none,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
            Mokunarabe.logic.solve(binaries, 3);
        },
    },

    yonmoku: {

        hint: HintFormats.none,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
            Mokunarabe.logic.solve(binaries, 4);
        },
    },

    gomoku: {

        hint: HintFormats.none,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
            Mokunarabe.logic.solve(binaries, 5);
        },
    },
};
