import { BinaryUtils } from "../../utils/binaryUtils.js";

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
        solve(flags: number, binaries: number[], fullBinary: number): void {
            Mokunarabe.logic.solve(binaries, 3);
        },
    },

    yonmoku: {
        solve(flags: number, binaries: number[], fullBinary: number): void {
            Mokunarabe.logic.solve(binaries, 4);
        },
    },

    gomoku: {
        solve(flags: number, binaries: number[], fullBinary: number): void {
            Mokunarabe.logic.solve(binaries, 5);
        },
    },
};
