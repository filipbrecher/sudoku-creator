import { ResolvedLevels } from "../../engine/levels.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// no hint - there is at least one odd and one even number in a 2x2 region
export const Quadro = {
    hint: HintFormats.none,
    logic: {
        solve(binaries: number[]): void {
            let oddCount = 0;
            let evenCount = 0;
            for (let i = 0; i < 4; i++) {
                if (BinaryUtils.getOddBits(binaries[i]) !== 0) {
                    oddCount++;
                }
                if (BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                    evenCount++;
                }
            }
            if (oddCount !== 1 && evenCount !== 1) {
                if (oddCount === 0 || evenCount === 0) {
                    binaries[0] = 0;
                }
                return;
            }

            for (let i = 0; i < 4; i++) {
                if (oddCount === 1 && BinaryUtils.getOddBits(binaries[i]) !== 0) {
                    binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                }
                if (evenCount === 1 && BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                    binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                }
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Quadro.logic.solve(binaries);
    },
};
