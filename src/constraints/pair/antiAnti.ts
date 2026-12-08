import { ResolvedLevels } from "../../engine/levels.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// "line" of 4 cells, pairs of two cells 0,1 and 2,3 as well as 0,3 and 1,2 must never contain the same (unordered) pair of values
// for example if we have [4, 5, 5, 4], then 4,5 and 5,4 are the same pairs, but for [4, 4, 4, 5] 4,4 and 4,5 are not
export const AntiAnti = {
    hint: HintFormats.none,
    logic: {
        solve(binaries: number[]): void {
            let missing = -1;
            const solved = [];
            for (let i = 0; i < 4; i++) {
                if (BinaryUtils.countBits32(binaries[i]) === 1) {
                    solved.push(i);
                } else {
                    missing = i;
                }
            }
            if (solved.length === 4) {
                if (
                    binaries[0] === binaries[1] && binaries[2] === binaries[3] ||
                    binaries[0] === binaries[2] && binaries[1] === binaries[3] ||
                    binaries[0] === binaries[3] && binaries[1] === binaries[2]
                ) {
                    binaries[0] = 0;
                }
                return;
            } else if (solved.length !== 3) return;

            const [a, b, c] = solved;
            if (binaries[a] === binaries[b]) {
                binaries[missing] &= ~binaries[c];
            } else if (binaries[a] === binaries[c]) {
                binaries[missing] &= ~binaries[b];
            } else if (binaries[b] === binaries[c]) {
                binaries[missing] &= ~binaries[a];
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        AntiAnti.logic.solve(binaries);
    },
};
