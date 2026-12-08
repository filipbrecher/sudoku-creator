import { ResolvedLevels } from "../../engine/levels.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// no hint - the numbers have opposite parity
export const Disparity = {
    hint: HintFormats.none,
    forbidsRepeats(): boolean {
        return true;
    },
    logic: {
        solve(binaries: number[]): void {
            if (BinaryUtils.getOddBits(binaries[0]) === 0) {
                binaries[1] &= BinaryUtils.getOddMask();
            }
            if (BinaryUtils.getEvenBits(binaries[0]) === 0) {
                binaries[1] &= BinaryUtils.getEvenMask();
            }
            if (BinaryUtils.getOddBits(binaries[1]) === 0) {
                binaries[0] &= BinaryUtils.getOddMask();
            }
            if (BinaryUtils.getEvenBits(binaries[1]) === 0) {
                binaries[0] &= BinaryUtils.getEvenMask();
            }
            if (binaries[1] === 0) {
                binaries[0] = 0;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Disparity.logic.solve(binaries);
    },
};
