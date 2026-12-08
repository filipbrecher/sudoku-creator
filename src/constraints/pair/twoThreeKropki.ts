import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats, hintsAre } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Kropki } from "./kropki.js";
import { PairCommon } from "./pairCommon.js";

// with hint - 0 means nothing, 1 means difference of two, 2 means one is three times bigger
export const TwoThreeKropki = {
    hint: HintFormats.choice([0, "no dot"], [1, "white dot (difference of two)"], [2, "black dot (three times)"]),
    forbidsRepeats(_cellCount: number, _maxBinary: number, hintValues: (number | string)[] | null): boolean {
        return hintsAre(hintValues, value => value === 1 || value === 2);
    },
    logic: {
        getHint(binaries: number[], determinate: boolean): number {
            let hintValues = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            hintValues |= (first === second + 2 || first + 2 === second) ? 1 : 0; // white
            hintValues |= (first === second * 3 || first * 3 === second) ? 2 : 0; // black
            if (determinate) {
                return BinaryUtils.getRandomBit(hintValues);
            }
            return hintValues;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let possibleHintValues = TwoThreeKropki.logic.getHint(binaries, false);
            if (possibleHintValues < 3) {
                return hintValues.indexOf(possibleHintValues) === -1 ? [] : [possibleHintValues];
            } else if (possibleHintValues === 3) {
                let out = [];
                if (hintValues.indexOf(1) !== -1) {
                    out.push(1);
                }
                if (hintValues.indexOf(2) !== -1) {
                    out.push(2);
                }
                if (out.length === 2) {
                    return [BinaryUtils.getRandomBit(3)];
                }
                return out;
            }
            return [];
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (hintValue === 1) {
                binaries[1] &= (binaries[0] << 2) | (binaries[0] >>> 2);
                binaries[0] &= (binaries[1] << 2) | (binaries[1] >>> 2);
            } else {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    let one = first[i];
                    for (let j = 0; j < second.length; j++) {
                        let two = second[j];
                        if (one === two && !digitsRepeat) {
                            continue;
                        }
                        let isValid: boolean;
                        if (hintValue === 0) {
                            isValid = (one !== two + 2 && one + 2 !== two && one !== two * 3 && one * 3 !== two);
                        } else { // hintValue === 2
                            isValid = one === two * 3 || one * 3 === two;
                        }
                        if (isValid) {
                            newFirst |= 1 << (one - 1);
                            newSecond |= 1 << (two - 1);
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [TwoThreeKropki.logic.getHint(binaries, true)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return TwoThreeKropki.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    TwoThreeKropki.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(TwoThreeKropki.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return TwoThreeKropki.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return TwoThreeKropki.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Kropki.display(frame, region, hintValues, hintPos);
    },
    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
    },
};
