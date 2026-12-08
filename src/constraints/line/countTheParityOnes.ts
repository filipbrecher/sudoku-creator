import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// hint is the count of the particular parity
export const CountTheParityOnes = {
    logic: {
        getHint(binaries: number[], countEven: boolean): number {
            let count = 0;
            for (let i = 0; i < binaries.length; i++) {
                let isEven = BinaryUtils.getEvenBits(binaries[i]) !== 0;
                if (isEven && countEven) {
                    count++;
                } else if ( !isEven && !countEven) {
                    count++;
                }
            }
            return count;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let countEven: boolean = parameters[0];
            if (binaries.length < hintValue) {
                binaries[0] = 0;
                return;
            }
            let onlyCount = 0; // have only that parity
            let parityCount = 0;
            for (let i = 0; i < binaries.length; i++) {
                let thisParityBits = countEven ? BinaryUtils.getEvenBits(binaries[i]) : BinaryUtils.getOddBits(binaries[i]);
                if (thisParityBits !== 0) {
                    let otherParityBits = countEven ? BinaryUtils.getOddBits(binaries[i]) : BinaryUtils.getEvenBits(binaries[i]);
                    if (otherParityBits === 0) {
                        onlyCount++;
                    }
                    parityCount++;
                }
            }
            if (parityCount < hintValue || onlyCount > hintValue) {
                binaries[0] = 0;
                return;
            }
            if (
                (onlyCount === hintValue && parityCount === hintValue) ||
                (onlyCount < hintValue && parityCount > hintValue)
            ) {
                return;
            }
            if (onlyCount === hintValue) { // onlyCount === hintValue && parityCount > hintValue
                for (let i = 0; i < binaries.length; i++) {
                    let otherParityBits = countEven ? BinaryUtils.getOddBits(binaries[i]) : BinaryUtils.getEvenBits(binaries[i]);
                    if (otherParityBits !== 0) {
                        binaries[i] = otherParityBits;
                    }
                }
            } else { // onlyCount < hintValue && parityCount === hintValue
                for (let i = 0; i < binaries.length; i++) {
                    let thisParityBits = countEven ? BinaryUtils.getEvenBits(binaries[i]) : BinaryUtils.getOddBits(binaries[i]);
                    if (thisParityBits !== 0) {
                        binaries[i] = thisParityBits;
                    }
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, countEven: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [CountTheParityOnes.logic.getHint(binaries, countEven)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT): {
                    let newHintValue = CountTheParityOnes.logic.getHint(binaries, countEven);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                }
                case (SolveType.SOLVE_BINARIES):
                    CountTheParityOnes.logic.solveBinaries(binaries, fullBinary, hintValues![0], [countEven]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(CountTheParityOnes.logic, binaries, fullBinary, hintValues!, [countEven]);
                default:
                    return null;
            }
        },
    },

    countTheEvenOnes: {

        hint: HintFormats.count,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return CountTheParityOnes.logic.solve(binaries, fullBinary, hintValues, solveType, true);
        },
    },

    countTheOddOnes: {

        hint: HintFormats.count,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return CountTheParityOnes.logic.solve(binaries, fullBinary, hintValues, solveType, false);
        },
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayArrow(frame, region, hintValues, hintPos);
    },
};
