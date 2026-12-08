import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Kropki } from "./kropki.js";
import { PairCommon } from "./pairCommon.js";

// with hint - all hints are wrong compared to kropki
export const Antikropki = {
    hint: HintFormats.choice([0, "no dot"], [1, "white dot"], [2, "black dot"]),
    logic: {
        getHint(binaries: number[], determinate: boolean): number[] {
            let hintValues: number[] = [];
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let isConsecutive = (first === second + 1 || first + 1 === second);
            let isDouble = (first === second * 2 || first * 2 === second);
            if (isConsecutive || isDouble) {
                hintValues.push(0);
            }
            if ( !isConsecutive) {
                hintValues.push(1);
            }
            if ( !isDouble) {
                hintValues.push(2);
            }
            if (hintValues.length === 0) {
                throw new SudokuError("Internal", "Antikropki.logic.getHint", "No possible hint value for antikropki for these binaries: " + binaries);
            }
            if (determinate) {
                let hintValue: number = ArrayUtils.getRandomElement(hintValues);
                return [hintValue];
            }
            return hintValues;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let possibleHintValues = Antikropki.logic.getHint(binaries, false);
            let newHintValues: number[] = [];
            for (let i = 0; i < hintValues.length; i++) {
                if (possibleHintValues.indexOf(hintValues[i]) !== -1) {
                    newHintValues.push(hintValues[i]);
                }
            }
            if (newHintValues.length > 1) {
                newHintValues = [ArrayUtils.getRandomElement(newHintValues)];
            }
            return newHintValues;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let newBinaries = [0, 0];
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);

            for (let i = 0; i < first.length; i++) {
                let one = first[i];
                for (let j = 0; j < second.length; j++) {
                    let two = second[j];
                    if ( !digitsRepeat && one === two) {
                        continue;
                    }
                    let isConsecutive = (one === two + 1 || one + 1 === two);
                    let isDouble = (one === two * 2 || one * 2 === two);
                    if (
                        (hintValue === 0 && !isConsecutive && !isDouble) ||
                        (hintValue === 1 && isConsecutive) ||
                        (hintValue === 2 && isDouble)
                    ) {
                        continue;
                    }
                    newBinaries[0] |= 1 << (one - 1);
                    newBinaries[1] |= 1 << (two - 1);
                }
            }

            binaries[0] = newBinaries[0];
            binaries[1] = newBinaries[1];
            if (binaries[1] === 0) {
                binaries[0] = 0;
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return Antikropki.logic.getHint(binaries, true);
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return Antikropki.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    Antikropki.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(Antikropki.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Antikropki.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Antikropki.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Kropki.display(frame, region, hintValues, hintPos);
    },
    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
    },
};
