import { ResolvedLevels } from "../../engine/levels.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// numbers along the line must form a geometric sequence (the quotient of each adjacent pair is the same across the whole line)
export const GeometricSequence = {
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
                    let quotient = second[j] / first[i];
                    let end = start * quotient**(binaries.length - 1);
                    if (end > 32.1 || end < 0.9) {
                        continue;
                    }

                    let isPossible = true;
                    for (let k = 0; k < binaries.length; k++) {
                        let numbers = BinaryUtils.binary32ToNumbers(binaries[k]);
                        let expectedValue = Math.round(first[i] * quotient**(k) * 10**10) / (10**10);
                        let index = ArrayUtils.indexOfNumberSorted(numbers, expectedValue);
                        if (index === -1) {
                            isPossible = false;
                            break;
                        }
                    }
                    if (isPossible) {
                        for (let k = 0; k < binaries.length; k++) {
                            let expectedValue = Math.round(first[i] * quotient**(k) * 10**10) / (10**10);
                            newBinaries[k] |= 1 << (expectedValue - 1);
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
        GeometricSequence.logic.solve(binaries, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        GeometricSequence.logic.solve(binaries, true);
    },
};
