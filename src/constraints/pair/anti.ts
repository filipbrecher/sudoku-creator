import { ResolvedLevels } from "../../engine/levels.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";

// no hint - digits aren't the same - antiknight, antiking, etc.
export const Anti = {
    logic: {
        solve(binaries: number[]): void {
            if (BinaryUtils.countBits32(binaries[0]) === 1) {
                binaries[1] &= ~binaries[0];
            }
            if (BinaryUtils.countBits32(binaries[1]) === 1) {
                binaries[0] &= ~binaries[1];
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Anti.logic.solve(binaries);
    },
};
