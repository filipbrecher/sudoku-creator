import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint is the value that is at the xth position, where x is the first value
export const XPositionValue = {
    hint: HintFormats.positive,
    logic: {
        getHint(binaries: number[]): number {
            let position = BinaryUtils.getFirstBitShift(binaries[0]);
            if (position >= binaries.length) {
                throw new SudokuError("InvalidArgument", "XPositionValue.logic.getHint", "xPositionValue can't be used with some possible values bigger than the sudoku sizes.");
            }
            return BinaryUtils.getFirstBitShift(binaries[position]) + 1;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let hintBit = 1 << (hintValue - 1);
            if ( !digitsRepeat && hintValue !== 1) {
                binaries[0] &= ~hintBit;
            }
            let first = binaries[0];
            let lastPossiblePosition = -1;
            let possibleCount = 0;
            let allPositions = BinaryUtils.binary32ToShifts(fullBinary);
            for (let i = 0; i < allPositions.length; i++) {
                let position = allPositions[i];
                let nextBit = 1 << position;
                if ((first & nextBit) === 0) {
                    if ( !digitsRepeat) {
                        binaries[position] &= ~hintBit;
                    }
                } else if ((binaries[position] & hintBit) === 0) {
                    binaries[0] &= ~nextBit;
                } else {
                    possibleCount++;
                    lastPossiblePosition = position;
                }
            }
            if (possibleCount === 1) {
                binaries[lastPossiblePosition] = hintBit;
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [XPositionValue.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(XPositionValue.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    XPositionValue.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(XPositionValue.logic, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return XPositionValue.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return XPositionValue.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },
    // why the regions can't have this constraint, checked by the variant before adding it
    unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
        let first = fullBinaries[region[0]] ?? 0;
        return BinaryUtils.getLastBitShift(first) + 1 > region.length ? "The first cell can have a number bigger than the region's length." : null;
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
    },
};
