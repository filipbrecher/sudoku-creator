import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";
import { Thermometer } from "./thermometer.js";

// the hint tells you the first hidden skyscraper - 0 means all skyscrapers are visible
export const SkyscraperFirstHidden = {
    hint: HintFormats.count,
    logic: {
        getHint(binaries: number[]): number {
            let smallerMask = 0;
            for (let i = 0; i < binaries.length; i++) {
                if ((binaries[i] & smallerMask) !== 0) {
                    return BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                } else if (binaries[i] === 1 << 31) {
                    smallerMask = -1;
                } else {
                    smallerMask = (binaries[i] << 1) - 1;
                }
            }
            return 0;
        },

        getPossibleHintBits(binaries: number[]): number {
            let possibleHintBits = 0;
            let possibleMask = 0;
            let biggerThanLowestPossMask = -1;
            for (let i = 0; i < binaries.length; i++) {
                let binary = binaries[i];
                let highest = BinaryUtils.getLastBit(binary);
                let biggerThanLowestPoss = binary & biggerThanLowestPossMask;

                if (biggerThanLowestPoss === 0) {
                    possibleHintBits |= binary;
                    return possibleHintBits;
                }
                possibleHintBits |= possibleMask & binary;

                let thisLowestPoss = BinaryUtils.getFirstBit(biggerThanLowestPoss);
                biggerThanLowestPossMask = ~((thisLowestPoss - 1) | thisLowestPoss);
                possibleMask = (highest - 1) | highest;
            }
            return possibleHintBits;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let possibleHintBits = SkyscraperFirstHidden.logic.getPossibleHintBits(binaries);
            let hintBit = 1 << (hintValue - 1);
            return (possibleHintBits & hintBit) !== 0;
        },

        solveAll(binaries: number[], fullBinary: number, hintValues: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHintValues = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hintValues.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);

                if (hintValues[i] === 0) {
                    Thermometer.logic.solve(copy);
                    for (let i = 0; i < copy.length; i++) {
                        if (copy[i] === 0) {
                            copy[0] = 0;
                            break;
                        }
                    }
                } else {
                    ConstraintCommon.solveBinariesWithBruteforce(SkyscraperFirstHidden.logic, copy, fullBinary, hintValues[i], digitsRepeat, commonPossibleBinaries);
                }

                if (copy[0] !== 0) {
                    newHintValues.push(hintValues[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHintValues;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [SkyscraperFirstHidden.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(SkyscraperFirstHidden.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    if (hintValues![0] === 0) {
                        Thermometer.logic.solve(binaries);
                        for (let i = 0; i < binaries.length; i++) {
                            if (binaries[i] === 0) {
                                binaries[0] = 0;
                                break;
                            }
                        }
                    } else {
                        ConstraintCommon.solveBinariesWithBruteforce(SkyscraperFirstHidden.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    }
                    return null;
                case (SolveType.SOLVE_ALL):
                    return SkyscraperFirstHidden.logic.solveAll(binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return SkyscraperFirstHidden.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return SkyscraperFirstHidden.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
    },
};
