import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { Normal } from "../region/normal.js";

// region - first number is the number in a grey cell, the second number is the hint, then comes the next row
// hint - tells at which position is the first number in the next row
export const Offset = {
    hint: HintFormats.none,
    logic: {
        solve(binaries: number[], fullBinary: number): void {
            let lowestPossible = BinaryUtils.getFirstBitShift(fullBinary) + 1;
            if (lowestPossible > binaries.length) {
                throw new SudokuError("InvalidArgument", "Offset.logic.solve", "Can't use offset in a region where no number can be smaller than the sudoku width.");
            }
            let grey = binaries[0];
            let hint = binaries[1];
            let newGrey = 0;
            let newHintValue = 0;
            let lastHint = -1;
            let i = 2;
            while (hint !== 0) {
                if (i === binaries.length) {
                    break;
                }
                if ((hint & 1) !== 0) {
                    let nextPossible = grey & binaries[i];
                    if (nextPossible !== 0) {
                        newGrey |= nextPossible;
                        newHintValue |= 1 << (i - 2);
                        lastHint = i;
                    }
                }
                hint >>>= 1;
                i++;
            }
            binaries[0] = newGrey;
            binaries[1] = newHintValue;
            if (BinaryUtils.countBits32(newHintValue) === 1) {
                binaries[lastHint] = newGrey;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number): void {
        Offset.logic.solve(binaries, fullBinary);
    },
    // why the regions can't have this constraint, checked by the variant before adding it
    unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
        let fullBinary = 0;
        for (let i = 0; i < region.length; i++) {
            fullBinary |= fullBinaries[region[i]] ?? 0;
        }
        let lowestPossible = BinaryUtils.getFirstBitShift(fullBinary) + 1;
        return lowestPossible > region.length ? "No number of the region can be smaller than its length." : null;
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Normal.displayGreyBackground(frame, [region[0]], null, null);
    },
};
