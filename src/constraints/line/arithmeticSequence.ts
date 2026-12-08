import { ResolvedLevels } from "../../engine/levels.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// numbers along the line must form an arithmetic sequence (the difference of each adjacent pair is the same across the whole line)
export const ArithmeticSequence = {
    hint: HintFormats.none,
    logic: {
        solve(binaries: number[], digitsRepeat: boolean): void {
            if (binaries.length < 3) {
                return;
            }
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < first.length; i++) {
                for (let j = 0; j < second.length; j++) {
                    if ( !digitsRepeat && first[i] === second[j]) {
                        continue;
                    }
                    let start = first[i];
                    let difference = second[j] - first[i];
                    let end = start + difference * (binaries.length - 1);
                    if (end > 32 || end < 1) {
                        continue;
                    }
                    let isPossible = true;
                    for (let k = 0; k < binaries.length; k++) {
                        if ((binaries[k] & (1 << (start + difference * k - 1))) === 0) {
                            isPossible = false;
                            break;
                        }
                    }
                    if (isPossible) {
                        for (let k = 0; k < binaries.length; k++) {
                            newBinaries[k] |= 1 << (start + difference * k - 1);
                        }
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] = newBinaries[i];
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        ArithmeticSequence.logic.solve(binaries, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        ArithmeticSequence.logic.solve(binaries, true);
    },
};
