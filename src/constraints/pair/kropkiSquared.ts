import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { HintFormats, hintsAre } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Kropki } from "./kropki.js";
import { PairCommon } from "./pairCommon.js";

// with hint - 0 1 2 is the same as in kropki, 4 means one is a square of the other one
export const KropkiSquared = {
    hint: HintFormats.choice([0, "no dot"], [1, "white dot (consecutive)"], [2, "black dot (double)"], [4, "square"]),
    // not the square: 1 is its own square
    forbidsRepeats(_cellCount: number, _maxBinary: number, hintValues: (number | string)[] | null): boolean {
        return hintsAre(hintValues, value => value === 1 || value === 2);
    },
    logic: {
        getHint(binaries: number[], determinate: boolean): number {
            let hintValues = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            hintValues |= (first === second + 1 || first + 1 === second) ? 1 : 0; // are consecutive
            hintValues |= (first === second * 2 || first * 2 === second) ? 2 : 0; // are double
            hintValues |= (first === second ** 2 || first ** 2 === second) ? 4 : 0; // are squares
            if (determinate) {
                return BinaryUtils.getRandomBit(hintValues);
            }
            return hintValues;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let possibleHintValues = KropkiSquared.logic.getHint(binaries, false);
            if (possibleHintValues < 3 || possibleHintValues === 4) {
                return hintValues.indexOf(possibleHintValues) === -1 ? [] : [possibleHintValues];
            } else {
                let out = [];
                if ((possibleHintValues & 1) !== 0 && hintValues.indexOf(1) !== -1) {
                    out.push(1);
                }
                if ((possibleHintValues & 2) !== 0 && hintValues.indexOf(2) !== -1) {
                    out.push(2);
                }
                if ((possibleHintValues & 4) !== 0 && hintValues.indexOf(4) !== -1) {
                    out.push(4);
                }
                if (out.length > 1) {
                    return [ArrayUtils.getRandomElement(out)];
                }
                return out;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (hintValue === 0) {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    for (let j = 0; j < second.length; j++) {
                        if (first[i] === second[j] && !digitsRepeat) {
                            continue;
                        }
                        if (
                            first[i] === second[j] + 1 || first[i] + 1 === second[j] ||
                            first[i] === second[j] * 2 || first[i] * 2 === second[j] ||
                            first[i] === second[j] ** 2 || first[i] ** 2 === second[j]
                        ) {
                            continue;
                        }
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= 1 << (second[j] - 1);
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            } else if (hintValue === 4) {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    if ( !digitsRepeat && first[i] === 1) {
                        continue;
                    }
                    if (second.indexOf(first[i] ** 2) !== -1) {
                        newSecond |= 1 << (first[i] ** 2 - 1);
                    }
                    if (second.indexOf(first[i] ** (1/2)) !== -1) {
                        newSecond |= 1 << (first[i] ** (1/2) - 1);
                    }
                }
                for (let i = 0; i < second.length; i++) {
                    if ( !digitsRepeat && second[i] === 1) {
                        continue;
                    }
                    if (first.indexOf(second[i] ** 2) !== -1) {
                        newFirst |= 1 << (second[i] ** 2 - 1);
                    }
                    if (first.indexOf(second[i] ** (1/2)) !== -1) {
                        newFirst |= 1 << (second[i] ** (1/2) - 1);
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            } else {
                Kropki.logic.solveBinaries(binaries, hintValue, [digitsRepeat]);
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [KropkiSquared.logic.getHint(binaries, true)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return KropkiSquared.logic.solveHint(binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    KropkiSquared.logic.solveBinaries(binaries, hintValues![0], [digitsRepeat]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    if (hintValues!.length === 4) {
                        return null;
                    }
                    return PairCommon.solveAllCommon(KropkiSquared.logic, binaries, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return KropkiSquared.logic.solve(binaries, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return KropkiSquared.logic.solve(binaries, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Kropki.display(frame, region, hintValues, hintPos);
    },
    displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
    },
};
