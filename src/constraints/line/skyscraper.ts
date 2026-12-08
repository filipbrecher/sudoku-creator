import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { GraphicUtils } from "../../utils/graphicUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint tells you how many skyscrapers are seen, where a skyscraper is visible only if all the preceding skyscrapers are smaller
export const Skyscraper = {
    hint: HintFormats.positive,
    logic: {
        getHint(binaries: number[]): number {
            let highest = -1;
            let hintValue = 0;
            for (let i = 0; i < binaries.length; i++) {
                if (binaries[i] > highest) {
                    highest = binaries[i];
                    hintValue += 1;
                } else if (binaries[i] === 1 << 31) {
                    return hintValue + 1;
                }
            }
            return hintValue;
        },

        // returns the least and most amount of skyscrapers that could be seen
        getHintLimit(binaries: number[]): [number ,number] {
            let forcedSeen = 0;
            let highestViewed = 0;
            let highestForced = 0;

            let possibleSeen = 0;
            let lastLowestPossible = 0;

            // should be compatible with 1 << 31
            for (let i = 0; i < binaries.length; i++) {
                let lowest = BinaryUtils.getFirstBit(binaries[i]);
                let highest = BinaryUtils.getLastBit(binaries[i]);
                let lowestIs31 = lowest === 1 << 31;
                let highestIs31 = highest === 1 << 31;

                if (highestViewed !== 1 << 31 && (highest > highestViewed || highestIs31)) {
                    highestViewed = highest;
                }
                if (highestForced !== 1 << 31 && (lowest > highestForced || lowestIs31)) {
                    highestForced = highestViewed;
                    forcedSeen++;
                }

                if (lastLowestPossible !== 1 << 31 && (lowest > lastLowestPossible || lowestIs31)) {
                    lastLowestPossible = lowest;
                    possibleSeen++;
                } else if (lastLowestPossible !== 31 && (highest > lastLowestPossible || highestIs31)) {
                    lastLowestPossible <<= 1;
                    possibleSeen++;
                }

                if (lowestIs31) {
                    break;
                }
            }
            return [forcedSeen, possibleSeen];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = Skyscraper.logic.getHintLimit(binaries);
            if (hintValue < minHint || hintValue > maxHint) {
                return false;
            }
            return true!;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [Skyscraper.logic.getHint(binaries)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return ConstraintCommon.solveHint(Skyscraper.logic, binaries, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    ConstraintCommon.solveBinariesWithBruteforce(Skyscraper.logic, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAllWithBruteforce(Skyscraper.logic, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    },

    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Skyscraper.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Skyscraper.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
    },
    displayForRecursion(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Skyscraper.display(frame, region, hintValues, hintPos);
        if (hintPos === null) {
            hintPos = GraphicUtils.getHintPosForDirectionalRegion(region);
        }
        Display.border.displayNormalBorder(frame.squares[hintPos[0]][hintPos[1]]);
    },
};
