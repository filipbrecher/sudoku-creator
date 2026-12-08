import { ResolvedLevels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormat } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// the hint tells you two(or one if at the edge) numbers that are next to the middle number
// the middle number is either the smallest or the biggest number from fullBinary
// saved like this: 1203 = 12, 3 - 0 as a hint is not possible
export const NextToSmallestBiggest = {
    logic: {
        getHint(binaries: number[], middleBit: number): number {
            if (binaries.length === 1) {
                throw new SudokuError("InvalidArgument", "NextToSmallestBiggest.logic.getHint", "Can't use nextToOne on regions with region length of 1");
            }
            let positions = [];
            for (let i = 0; i < binaries.length; i++) {
                if (binaries[i] === middleBit) {
                    positions.push(i);
                }
            }
            if (positions.length === 0) {
                throw new SudokuError("InvalidArgument", "NextToSmallestBiggest.logic.getHint", "Can't use nextToSmallestBiggest with regions that may not contain the middle number.");
            }
            let position = positions.length === 1 ? positions[0] : ArrayUtils.getRandomElement(positions);
            let hintValue = 0;
            let multiplier = 1;
            if (position !== 0) {
                hintValue += BinaryUtils.getFirstBitShift(binaries[position - 1]) + 1;
                multiplier *= 100;
            }
            if (position !== binaries.length - 1) {
                hintValue += (BinaryUtils.getFirstBitShift(binaries[position + 1]) + 1) * multiplier;
            }
            return hintValue;
        },

        solveHint(binaries: number[], middleBit: number, hintValues: number[]): number[] {
            let possibleHintValues: number[][] = [];
            for (let i = 0; i < binaries.length; i++) {
                if (binaries[i] === middleBit) {
                    let oneHintValues = [];
                    if (i !== 0) {
                        oneHintValues.push(BinaryUtils.getFirstBitShift(binaries[i - 1]) + 1);
                    }
                    if (i !== binaries.length - 1) {
                        oneHintValues.push(BinaryUtils.getFirstBitShift(binaries[i + 1]) + 1);
                    }
                    ArrayUtils.sortNumbers(oneHintValues);
                    possibleHintValues.push(oneHintValues);
                }
            }
            let possibleHints: number[] = [];
            for (let i = 0; i < hintValues.length; i++) {
                let nextHintValue = hintValues[i];
                let nextValues = [];
                while (nextHintValue !== 0) {
                    nextValues.push(nextHintValue % 100);
                    nextHintValue = Math.floor(nextHintValue / 100);
                }
                ArrayUtils.sortNumbers(nextValues);

                let isPossible = false;
                for (let j = 0; j < possibleHintValues.length; j++) {
                    if (possibleHintValues[j].length !== nextValues.length) {
                        continue;
                    }
                    let couldBePossible = true;
                    for (let k = 0; k < possibleHintValues[j].length; k++) {
                        if (possibleHintValues[j][k] !== nextValues[k]) {
                            couldBePossible = false;
                        }
                    }
                    if (couldBePossible) {
                        isPossible = true;
                        break;
                    }
                }
                if (isPossible) {
                    possibleHints.push(hintValues[i]);
                }
            }
            return possibleHints;
        },

        solveEdges(binaries: number[], middleBit: number, nextToEdge: number, digitsRepeat: boolean): void {
            let both = middleBit | nextToEdge;
            let isAtStart = false;
            let isAtEnd = false;
            let canBeAtStart = false;
            let canBeAtEnd = false;
            if ((binaries[0] & middleBit) !== 0 && (binaries[1] & nextToEdge) !== 0) {
                canBeAtStart = true;
                if ( !digitsRepeat && ((binaries[0] === middleBit) || (binaries[1] === nextToEdge))) {
                    isAtStart = true;
                }
            }
            let lastId = binaries.length - 1;
            if ((binaries[lastId] & middleBit) !== 0 && (binaries[lastId - 1] & nextToEdge) !== 0) {
                canBeAtEnd = true;
                if ( !digitsRepeat && ((binaries[lastId] === middleBit) || (binaries[lastId - 1] === nextToEdge))) {
                    isAtEnd = true;
                }
            }
            if ((isAtStart && isAtEnd) || ( !canBeAtStart && !canBeAtEnd)) {
                if (binaries.length === 3 && isAtStart && isAtEnd) {
                    binaries[1] = nextToEdge;
                } else {
                    binaries[0] = 0;
                    return;
                }
            } else if (isAtStart || (canBeAtStart && !canBeAtEnd)) {
                if ( !digitsRepeat) {
                    binaries[lastId] &= ~both;
                    binaries[lastId - 1] &= ~both;
                }
                binaries[0] = middleBit;
                binaries[1] = nextToEdge;
                if ( !digitsRepeat) {
                    if (binaries[lastId] === 0 || binaries[lastId - 1] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            } else if (isAtEnd || ( !canBeAtStart && canBeAtEnd)) {
                if ( !digitsRepeat) {
                    binaries[0] &= ~both;
                    binaries[1] &= ~both;
                }
                binaries[lastId] = middleBit;
                binaries[lastId - 1] = nextToEdge;
                if ( !digitsRepeat) {
                    if (binaries[0] === 0 || binaries[1] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            }
            if (binaries.length === 3) {
                binaries[1] &= nextToEdge;
            } else if (binaries.length === 2) {
                binaries[0] &= both;
                binaries[1] &= both;
            }
            if ( !digitsRepeat) {
                for (let i = 2; i < binaries.length - 2; i++) {
                    binaries[i] &= ~both;
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            }
        },

        solveInMiddle(binaries: number[], middleBit: number, neighbors: number[], digitsRepeat: boolean): void {
            let positions: number[] = [];
            let areReverse: boolean[] = [];
            for (let i = 1; i < binaries.length - 1; i++) {
                if ((binaries[i] & middleBit) === 0) {
                    continue;
                }
                if ((binaries[i - 1] & neighbors[0]) !== 0 && (binaries[i + 1] & neighbors[1]) !== 0) {
                    positions.push(i);
                    areReverse.push(false);
                }
                if ((binaries[i + 1] & neighbors[0]) !== 0 && (binaries[i - 1] & neighbors[1]) !== 0) {
                    positions.push(i);
                    areReverse.push(true);
                }
            }
            let commonBinaries = middleBit | neighbors[0] | neighbors[1];
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < positions.length; i++) {
                let binariesCopy = ArrayUtils.deepcopy(binaries);
                let position = positions[i];
                let toLeft = neighbors[areReverse[i] ? 1 : 0];
                let toRight = neighbors[areReverse[i] ? 0 : 1];
                if ( !digitsRepeat) {
                    for (let j = 0; j < binariesCopy.length; j++) {
                        if (j === position + 1 || j === position || j === position - 1) {
                            continue;
                        }
                        binariesCopy[j] &= ~commonBinaries;
                        if (binariesCopy[j] === 0) {
                            binariesCopy[0] = 0;
                            break;
                        }
                    }
                }
                if (binariesCopy[0] === 0) {
                    continue;
                }
                binariesCopy[position] = middleBit;
                binariesCopy[position - 1] = toLeft;
                binariesCopy[position + 1] = toRight;
                for (let j = 0; j < binariesCopy.length; j++) {
                    newBinaries[j] |= binariesCopy[j];
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] = newBinaries[i];
            }
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let middleBit: number = parameters[1];
            let binaryValues = [];
            let hintValueCopy = hintValue;
            while (hintValueCopy !== 0) {
                binaryValues.push(1 << (hintValueCopy % 100 - 1));
                hintValueCopy = Math.floor(hintValueCopy / 100);
            }
            if (binaryValues.length === 1) { // is at the edge
                NextToSmallestBiggest.logic.solveEdges(binaries, middleBit, binaryValues[0], digitsRepeat)
            } else { // is in the middle
                NextToSmallestBiggest.logic.solveInMiddle(binaries, middleBit, binaryValues, digitsRepeat);
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean, isSmallest: boolean): HintValues {
            let middleBit = isSmallest ? BinaryUtils.getFirstBit(fullBinary) : BinaryUtils.getLastBit(fullBinary);
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return [NextToSmallestBiggest.logic.getHint(binaries, middleBit)];
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return NextToSmallestBiggest.logic.solveHint(binaries, middleBit, hintValues!);
                case (SolveType.SOLVE_BINARIES):
                    NextToSmallestBiggest.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat, middleBit]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(NextToSmallestBiggest.logic, binaries, fullBinary, hintValues!, [digitsRepeat, middleBit]);
                default:
                    return null;
            }
        },
    },

    nextToSmallest: {

        hint: <HintFormat>{kind: "numbers", order: "firstLowest", sorted: false, count: {min: 1, max: 2}},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return NextToSmallestBiggest.logic.solve(binaries, fullBinary, hintValues, solveType, false, true);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return NextToSmallestBiggest.logic.solve(binaries, fullBinary, hintValues, solveType, true, true);
        },
        unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
            return region.length < 2 ? "Can't use nextToSmallest/nextToBiggest on regions of length 1." : null;
        },
    },

    nextToBiggest: {

        hint: <HintFormat>{kind: "numbers", order: "firstLowest", sorted: false, count: {min: 1, max: 2}},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return NextToSmallestBiggest.logic.solve(binaries, fullBinary, hintValues, solveType, false, false);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return NextToSmallestBiggest.logic.solve(binaries, fullBinary, hintValues, solveType, true, false);
        },
        unsupportedReason(region: number[], fullBinaries: (number | null)[]): string | null {
            return region.length < 2 ? "Can't use nextToSmallest/nextToBiggest on regions of length 1." : null;
        },
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayLikeOutside(frame, region, hintValues, hintPos, false, true);
    },
};
