import { ResolvedLevels } from "../../engine/levels.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";

// no hint
export const Nonconsecutive = {
    hint: HintFormats.none,
    logic: {
        solveOneWay(first: number, second: number, digitsRepeat: boolean): number {
            let bitCount = BinaryUtils.countBits32(first);
            if (bitCount === 1) {
                let firstBit = BinaryUtils.getFirstBit(first);
                let mask = firstBit << 1 | firstBit >>> 1;
                if ( !digitsRepeat) {
                    mask |= firstBit;
                }
                second &= ~mask;
            } else if (bitCount === 2) {
                let firstBit = BinaryUtils.getFirstBit(first);
                let secondBit = BinaryUtils.getFirstBit(first & ~firstBit);
                if (firstBit << 1 === secondBit && !digitsRepeat) {
                    second &= ~(firstBit | secondBit);
                } else if (firstBit << 2 === secondBit) {
                    second &= ~(firstBit << 1);
                }
            } else if (bitCount === 3 && !digitsRepeat) {
                if ((first & (first >>> 1) & (first >>> 2)) !== 0) {
                    second &= ~(BinaryUtils.getFirstBit(first) << 1);
                }
            }
            return second;
        },

        solve(binaries: number[], digitsRepeat: boolean): void {
            let first = binaries[0];
            let second = binaries[1];
            let wasDifferent = true;
            while (wasDifferent) {
                let oldFirst = first;
                let oldSecond = second;
                second = Nonconsecutive.logic.solveOneWay(oldFirst, oldSecond, digitsRepeat);
                first = Nonconsecutive.logic.solveOneWay(second, oldFirst, digitsRepeat);
                if (oldFirst === first && oldSecond === second) {
                    wasDifferent = false;
                }
            }

            binaries[0] = first;
            binaries[1] = second;
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Nonconsecutive.logic.solve(binaries, false);
    },
    // recommended with bruteforce
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Nonconsecutive.logic.solve(binaries, true);
    },
};
