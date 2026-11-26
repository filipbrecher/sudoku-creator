import { HintValues } from "../../model/types.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { RegionRule } from "./regionRule.js";
import { Rule } from "./rule.js";

export class LineRule {
    // region - a line of cells which is considered to be in order (but the order may not matter for some rules), has length bigger than 1


    // "line" of 4 cells, pairs of two cells 0,1 and 2,3 as well as 0,3 and 1,2 must never contain the same (unordered) pair of values
    // for example if we have [4, 5, 5, 4], then 4,5 and 5,4 are the same pairs, but for [4, 4, 4, 5] 4,4 and 4,5 are not
    public static antiAnti = {
        solve(binaries: number[]): void {
            let missing = -1;
            const solved = [];
            for (let i = 0; i < 4; i++) {
                if (BinaryUtils.countBits32(binaries[i]) === 1) {
                    solved.push(i);
                } else {
                    missing = i;
                }
            }
            if (solved.length === 4) {
                if (
                    binaries[0] === binaries[1] && binaries[2] === binaries[3] ||
                    binaries[0] === binaries[2] && binaries[1] === binaries[3] ||
                    binaries[0] === binaries[3] && binaries[1] === binaries[2]
                ) {
                    binaries[0] = 0;
                }
                return;
            } else if (solved.length !== 3) return;

            const [a, b, c] = solved;
            if (binaries[a] === binaries[b]) {
                binaries[missing] &= ~binaries[c];
            } else if (binaries[a] === binaries[c]) {
                binaries[missing] &= ~binaries[b];
            } else if (binaries[b] === binaries[c]) {
                binaries[missing] &= ~binaries[a];
            }
        }
    }

    // the hint tells you how many skyscrapers are seen, where a skyscraper is visible only if all the preceding skyscrapers are smaller
    public static skyscraper = {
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
            let [minHint, maxHint] = LineRule.skyscraper.getHintLimit(binaries);
            if (hintValue < minHint || hintValue > maxHint) {
                return false;
            }
            return true!;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.skyscraper;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAllWithBruteforce(_this, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // the hint tells you that a skyscraper of this height is visible
    public static skyscraperVisible = {
        getHint(binaries: number[], determinate: boolean): number[] {
            let visible: number[] = [];
            let highest = -1;
            for (let i = 0; i < binaries.length; i++) {
                if (binaries[i] > highest) {
                    highest = binaries[i];
                    visible.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
                } else if (binaries[i] === 1 << 31) {
                    visible.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
                    break;
                }
            }
            if (determinate) {
                return [ArrayUtils.getRandomElement(visible)];
            }
            return visible;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let possibleHintValues = LineRule.skyscraperVisible.getHint(binaries, false);
            let commonHintValues: number[] = [];
            let i = 0;
            let j = 0;
            while (i < possibleHintValues.length && j < hintValues.length) {
                if (possibleHintValues[i] < hintValues[j]) {
                    i++;
                } else if (possibleHintValues[i] > hintValues[j]) {
                    j++;
                } else {
                    commonHintValues.push(possibleHintValues[i]);
                    i++;
                    j++;
                }
            }
            return commonHintValues;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let mask = (1 << hintValue) - 1;
            let visibleBit = 1 << (hintValue - 1);
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= mask;
                if ((binaries[i] & visibleBit) !== 0) {
                    break;
                }
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }
            if (digitsRepeat) {
                return;
            }
            let lastPossiblePos = BinaryUtils.countBits32(mask & fullBinary);
            for (let i = lastPossiblePos; i < binaries.length; i++) {
                binaries[i] &= ~visibleBit;
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.skyscraperVisible;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return _this.getHint(binaries, true);
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    }

    // the hint tells you the first hidden skyscraper - 0 means all skyscrapers are visible
    public static skyscraperFirstHidden = {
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
            let possibleHintBits = LineRule.skyscraperFirstHidden.getPossibleHintBits(binaries);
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
                    LineRule.thermometer.solve(copy);
                    for (let i = 0; i < copy.length; i++) {
                        if (copy[i] === 0) {
                            copy[0] = 0;
                            break;
                        }
                    }
                } else {
                    Rule.common.solveBinariesWithBruteforce(LineRule.skyscraperFirstHidden, copy, fullBinary, hintValues[i], digitsRepeat, commonPossibleBinaries);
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
            let _this = LineRule.skyscraperFirstHidden;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    if (hintValues![0] === 0) {
                        LineRule.thermometer.solve(binaries);
                        for (let i = 0; i < binaries.length; i++) {
                            if (binaries[i] === 0) {
                                binaries[0] = 0;
                                break;
                            }
                        }
                    } else {
                        Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    }
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // this rule tells you whether x skyscrapers are seen, where x is the first number, 0 tells you it is not true, 1 tells that it is true
    public static xSkyscraperVisible = {
        getHint(binaries: number[]): number {
            let highest = -Infinity;
            let skyscraperHint = 0;
            let desirableHint = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            for (let i = 0; i < binaries.length; i++) {
                let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if (value > highest) {
                    highest = value;
                    skyscraperHint += 1;
                    if (skyscraperHint > desirableHint) {
                        return 0;
                    }
                }
            }
            return skyscraperHint === desirableHint ? 1 : 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = LineRule.skyscraper.getHintLimit(binaries);
            if (hintValue === 0) {
                if (minHint === maxHint && 1 << (minHint - 1) === binaries[0]) {
                    return false;
                }
            } else { // hintValue === 1
                let matches = false;
                let leftValues = binaries[0];
                let minHintValue = 1 << (minHint - 1);
                let maxHintValue = 1 << (maxHint - 1);
                while (leftValues !== 0) {
                    let nextValue = BinaryUtils.getFirstBit(leftValues);
                    leftValues &= ~nextValue;
                    if (nextValue >= minHintValue && nextValue <= maxHintValue) {
                        matches = true;
                        break;
                    }
                }
                if ( !matches) {
                    return false;
                }
            }
            return true;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.xSkyscraperVisible;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    }

    // the hint is the sum of the first x numbers, where x is the first number
    public static xSum = {
        getHint(binaries: number[]): number {
            let sum = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            if (first > binaries.length) {
                throw "Can't have xSum for binary values that exceed the binaries length.";
            }
            for (let i = 0; i < first; i++) {
                sum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
            }
            return sum;
        },

        getHintLimit(binaries: number[]): [number, number] {
            let minCount = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let maxCount = BinaryUtils.getLastBitShift(binaries[0]) + 1;
            let minSum = minCount;
            let maxSum = maxCount;
            for (let i = 1; i < binaries.length; i++) {
                if (i < minCount) {
                    minSum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
                } else if (i < maxCount) {
                    maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
                } else {
                    break;
                }
            }
            return [minSum, maxSum];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = LineRule.xSum.getHintLimit(binaries);
            if (hintValue < minHint || hintValue > maxHint) {
                return false;
            }
            return true!;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.xSum;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAllWithBruteforce(_this, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // the hint is the sum of all numbers in front of the first number of the opposite parity (to the first number)
    public static evenOddSum = {
        getHint(binaries: number[]): number {
            let sum = 0;
            let mask = BinaryUtils.getOddBits(binaries[0]) === 0 ? BinaryUtils.getEvenMask() : BinaryUtils.getOddMask();
            for (let i = 0; i < binaries.length; i++) {
                if ((binaries[i] & mask) === 0) {
                    break;
                } else {
                    sum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                }
            }
            return sum;
        },

        getHintLimit(binaries: number[]): [number, number] {
            let minHint = Infinity;
            let maxHint = -Infinity;
            for (let i = 0; i < 2; i++) {
                let mask = i === 0 ? BinaryUtils.getEvenMask() : BinaryUtils.getOddMask();
                if ((binaries[0] & mask) === 0) {
                    continue;
                }
                let minSum = 0;
                let maxSum = 0;
                let addToMinSum = true;
                for (let i = 0; i < binaries.length; i++) {
                    let parityBinaries = binaries[i] & mask;
                    if (parityBinaries === 0) {
                        break;
                    }
                    maxSum += BinaryUtils.getLastBitShift(parityBinaries) + 1;

                    let otherBinaries = binaries[i] & ~mask;
                    if (otherBinaries !== 0) {
                        addToMinSum = false;
                    }
                    if (addToMinSum) {
                        minSum += BinaryUtils.getFirstBitShift(parityBinaries) + 1;
                    }
                }
                minHint = Math.min(minHint, minSum);
                maxHint = Math.max(maxHint, maxSum);
            }
            return [minHint, maxHint];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = LineRule.evenOddSum.getHintLimit(binaries);
            return hintValue >= minHint && hintValue <= maxHint;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.evenOddSum;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAllWithBruteforce(_this, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // the hint is the sum of the following sums: of the sum of the first even numbers and of the sum of the first odd numbers
    // individual sums must be composed of numbers that follow each other in the region
    // if there are no even or odd numbers, then the sum of that parity is 0
    public static evenPlusOddSum = {
        getHint(binaries: number[]): number {
            let evenSum = 0;
            let oddSum = 0;
            let evenEnded = false;
            let oddEnded = false;
            for (let i = 0; i < binaries.length; i++) {
                let isEven = BinaryUtils.getEvenBits(binaries[i]) !== 0;
                let isOdd = BinaryUtils.getOddBits(binaries[i]) !== 0;
                let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if ( !evenEnded) {
                    if (isEven) {
                        evenSum += value;
                    } else if (evenSum !== 0) {
                        evenEnded = true;
                    }
                }
                if ( !oddEnded) {
                    if (isOdd) {
                        oddSum += value;
                    } else if (oddSum !== 0) {
                        oddEnded = true;
                    }
                }
            }
            return evenSum + oddSum;
        },

        getHintLimit(binaries: number[]): [number, number] {
            // [even, odd]
            const EVEN = 0;
            const ODD = 1;
            let minSums = [0, 0];
            let maxSums = [Infinity, Infinity];

            for (const PARITY of [EVEN, ODD]) {
                let started = false;
                let minSum = 0;
                let maxSum = 0;
                let mask = PARITY === EVEN ? BinaryUtils.getEvenMask() : BinaryUtils.getOddMask();
                for (let i = 0; i < binaries.length; i++) {
                    let parityBits = binaries[i] & mask;
                    let otherBits = binaries[i] & ~mask;
                    let hasItsBits = parityBits !== 0;
                    let hasOtherBits = otherBits !== 0;
                    if ( !started) {
                        if (hasItsBits) {
                            started = true;
                        }
                    }
                    if (started) {
                        if ( !hasItsBits) {
                            minSums[PARITY] = minSum;
                            maxSums[PARITY] = maxSum;
                            break;
                        } else if (hasOtherBits) {
                            minSums[PARITY] = minSum;
                            break;
                        } else {
                            minSum += BinaryUtils.getFirstBitShift(parityBits) + 1;
                            maxSum += BinaryUtils.getLastBitShift(parityBits) + 1;
                        }
                    }
                }
            }

            return [minSums[0] + minSums[1], maxSums[0] + maxSums[1]];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = LineRule.evenPlusOddSum.getHintLimit(binaries);
            return hintValue >= minHint && hintValue <= maxHint;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.evenPlusOddSum;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAllWithBruteforce(_this, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // the hint is the sum of the first two neighboring numbers that have the same parity
    public static firstPairOfSameParitySum = {
        getHint(binaries: number[]): number {
            let lastParity = 0;
            for (let i = 0; i < binaries.length; i++) {
                let nextParity = BinaryUtils.getEvenBits(binaries[i]) !== 0 ? 2 : 1;
                if (nextParity === lastParity) {
                    let lastNumber = BinaryUtils.getFirstBitShift(binaries[i - 1]) + 1;
                    let thisNumber = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    return lastNumber + thisNumber;
                }
                lastParity = nextParity;
            }
            return 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            if (hintValue === 0) { // parity switches
                let forcedParities = [0, 0]
                for (let i = 0; i < binaries.length; i++) {
                    let positionParity = i % 2;
                    if (BinaryUtils.getEvenBits(binaries[i]) === 0) { // is only odd
                        forcedParities[positionParity] |= 0b1;
                    } else if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                        forcedParities[positionParity] |= 0b10;
                    }
                }
                if (forcedParities[0] === 0b11 || forcedParities[1] === 0b11) {
                    return false;
                }
            } else {
                let lastParity = 0;
                for (let i = 0; i < binaries.length; i++) {
                    let isEven = BinaryUtils.getEvenBits(binaries[i]) !== 0;
                    let isOdd = BinaryUtils.getOddBits(binaries[i]) !== 0;
                    if (isEven && isOdd) {
                        return true;
                    }
                    let nextParity = isEven ? 2 : 1;
                    if (nextParity === lastParity) {
                        let lastNumbers = BinaryUtils.binary32ToNumbers(binaries[i - 1]);
                        let currentNumbers = BinaryUtils.binary32ToNumbers(binaries[i]);
                        for (let j = 0; j < lastNumbers.length; j++) {
                            for (let k = 0; k < currentNumbers.length; k++) {
                                if ((lastNumbers[j] + currentNumbers[k]) === hintValue) {
                                    return true;
                                }
                            }
                        }
                        return false;
                    }
                    lastParity = nextParity;
                }
            }
            return true;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.firstPairOfSameParitySum;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAllWithBruteforce(_this, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // the hint is the sum of all numbers between the lowest and highest number (in fullBinary) - if there are multiple pairs of those,
    // then the hint is one of the sums. There must always be at least one lowest and highest number in the region
    public static sandwich = {
        getHint(binaries: number[], fullBinary: number, determinate: boolean): number[] {
            if (binaries.length === 1) {
                throw "Can't use sandwich rule on regions with region length of 1";
            }
            let smallest = BinaryUtils.getFirstBit(fullBinary);
            let biggest = BinaryUtils.getLastBit(fullBinary);
            let values = [];
            for (let i = 0; i < binaries.length; i++) {
                values.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
            }
            let possibleSums: number[] = [];
            for (let i = 0; i < binaries.length - 1; i++) {
                for (let j = 0; j < 2; j++) {
                    let first = j === 0 ? smallest : biggest;
                    let last = j === 0 ? biggest : smallest;
                    if (binaries[i] !== first) {
                        continue;
                    }
                    let sum = 0;
                    for (let k = i + 1; k < binaries.length; k++) {
                        if (binaries[k] === last) {
                            possibleSums.push(sum);
                        }
                        sum += values[k];
                    }
                }
            }
            if (determinate) {
                if (possibleSums.length === 0) {
                    throw "Didn't find the smallest and/or biggest number in the region in sandwich rule.";
                }
                return [ArrayUtils.getRandomElement(possibleSums)];
            } else {
                return possibleSums;
            }
        },

        solveHint(binaries: number[], fullBinary: number, hintValues: number[]): number[] {
            let possibleHints = LineRule.sandwich.getHint(binaries, fullBinary, false);
            let newHintValues = [];
            for (let i = 0; i < hintValues.length; i++) {
                if (possibleHints.indexOf(hintValues[i]) !== -1) {
                    newHintValues.push(hintValues[i]);
                }
            }
            return newHintValues;
        },

        solveBruteforce(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): number[] {
            let copy = ArrayUtils.deepcopy(binaries);

            let extraBitCount = Rule.common.getExtraBitCount(copy, fullBinary, digitsRepeat);

            if (extraBitCount === -1) {
                return [0]
            } else if (extraBitCount === 0) {
                let hintValues = LineRule.sandwich.solveHint(copy, fullBinary, [hintValue]);
                if (hintValues.length === 0) {
                    return [0];
                } else {
                    return copy;
                }
            } else {
                let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                let before = copy[choice];
                let bitCount = BinaryUtils.countBits32(copy[choice]);
                for (let i = 0; bitCount > 0; i++) {
                    if ((copy[choice] & 1 << i) !== 0) {
                        copy[choice] = 1 << i;

                        let solution = LineRule.sandwich.solveBruteforce(copy, fullBinary, hintValue, digitsRepeat);
                        if (solution[0] !== 0) {
                            return solution;
                        }

                        copy[choice] = before;
                        bitCount -= 1;
                    }
                }
            }

            return [0];
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0]
            let possible: number[] | null = parameters[1];
            if (possible === null || possible.length === 0) {
                possible = ArrayUtils.createArray1d(binaries.length, 0);
            } else {
                let solution = LineRule.sandwich.solveBruteforce(binaries, fullBinary, hintValue, digitsRepeat);
                if (solution[0] === 0) {
                    binaries[0] = 0;
                    return;
                } else {
                    for (let i = 0; i < solution.length; i++) {
                        possible[i] |= solution[i];
                    }
                }
            }
            let toCheck = ArrayUtils.deepcopy(binaries);
            for (let i = 0; i < toCheck.length; i++) {
                while (toCheck[i] !== 0) {
                    let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                    toCheck[i] &= ~nextBit;
                    if ((possible[i] & nextBit) === 0) {
                        let copy = ArrayUtils.deepcopy(binaries);
                        copy[i] = nextBit;
                        let solution = LineRule.sandwich.solveBruteforce(copy, fullBinary, hintValue, digitsRepeat);
                        if (solution[0] === 0) {
                            binaries[i] &= ~nextBit;
                        } else {
                            for (let j = 0; j < solution.length; j++) {
                                possible[j] |= solution[j];
                            }
                        }
                    }
                }
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.sandwich;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return _this.getHint(binaries, fullBinary, true);
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, fullBinary, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat, null]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat, ArrayUtils.createArray1d(binaries.length, 0)]);
                default:
                    return null;
            }
        },
    }

    // first free cells in order from the edge, -1 means the cells go in ascending order, 0 means neither -1 nor 1,
    // 1 means the cells go in descending order
    public static rossini = {
        getHint(binaries: number[]): number {
            let first = binaries[0];
            let second = binaries[1];
            let third = binaries[2];
            if (((second - 1) & first) !== 0 && ((third - 1) & second) !== 0) {
                return -1;
            }
            if (((first - 1) & second) !== 0 && ((second - 1) & third) !== 0) {
                return 1;
            }
            return 0;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (hintValue === 0) {
                let newBinaries = [0, 0, 0];
                let middle = binaries[1];
                let firstBits: [number, number]; let thirdBits: [number, number]; // [smallerBits, biggerBits]
                while (middle !== 0) {
                    let nextBit = BinaryUtils.getFirstBit(middle);
                    middle &= ~nextBit;

                    firstBits = [0, 0];
                    thirdBits = [0, 0];
                    if (digitsRepeat) {
                        firstBits[0] = ((nextBit << 1) - 1) & binaries[0];
                        thirdBits[0] = ((nextBit << 1) - 1) & binaries[2];
                        firstBits[1] = ~(nextBit - 1) & binaries[0];
                        thirdBits[1] = ~(nextBit - 1) & binaries[2];
                    } else { // !digitsRepeat
                        firstBits[0] = (nextBit - 1) & binaries[0];
                        thirdBits[0] = (nextBit - 1) & binaries[2];
                        firstBits[1] = ((~(nextBit - 1)) << 1) & binaries[0];
                        thirdBits[1] = ((~(nextBit - 1)) << 1) & binaries[2];
                    }

                    let isPossible = false;
                    for (let i = 0; i < 2; i++) { // smaller and bigger
                        let first = firstBits[i];
                        let third = thirdBits[i];
                        let firstBitCount = BinaryUtils.countBits32(first);
                        let thirdBitCount = BinaryUtils.countBits32(third);
                        if (firstBitCount !== 0 && thirdBitCount !== 0) {
                            if (BinaryUtils.countBits32(first | third) !== 1 || digitsRepeat) {
                                newBinaries[2] |= (firstBitCount === 1 && !digitsRepeat) ? third & ~first : third;
                                newBinaries[0] |= (thirdBitCount === 1 && !digitsRepeat) ? first & ~third : first;
                                isPossible = true;
                            }
                        }
                    }
                    if (isPossible) {
                        newBinaries[1] |= nextBit;
                    }
                }
                for (let i = 0; i < 3; i++) {
                    binaries[i] = newBinaries[i];
                }
            } else if (hintValue === -1) {
                binaries[1] &= BinaryUtils.getLastBit(binaries[2]) - 1;
                binaries[0] &= BinaryUtils.getLastBit(binaries[1]) - 1;
                binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[0]) << 1) - 1)
                binaries[2] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
            } else if (hintValue === 1) {
                binaries[1] &= BinaryUtils.getLastBit(binaries[0]) - 1;
                binaries[2] &= BinaryUtils.getLastBit(binaries[1]) - 1;
                binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[2]) << 1) - 1)
                binaries[0] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
            }
            if (binaries[1] === 0 || binaries[2] === 0) {
                binaries[0] = 0;
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.rossini;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (Rule.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return hintValues;
                    }
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    }

    // the hint is the value that is at the xth position, where x is the first value
    public static xPositionValue = {
        getHint(binaries: number[]): number {
            let position = BinaryUtils.getFirstBitShift(binaries[0]);
            if (position >= binaries.length) {
                throw "xPositionValue rule can't be used with some possible values bigger than the sudoku sizes.";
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
            let _this = LineRule.xPositionValue;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    }

    // the hint tells you the lengths of all the cycles in the region - it is saved as a string
    // each cycle is defined as follows: the number X on given position points to the next number in the cycle, which
    // is on the Xth position, and so on
    public static xLoopLengths = {
        getHint(binaries: number[]): string {
            let shifts = [];
            for (const binary of binaries) {
                shifts.push(BinaryUtils.binary32ToShifts(binary)[0]);
            }
            let hint = [];
            let already = ArrayUtils.createArray1d(shifts.length, false);
            for (let i = 0; i < shifts.length; i++) {
                if (! already[i]) {
                    let loopLength = 0;
                    let position = i;
                    while (! already[position]) {
                        already[position] = true;
                        loopLength++;
                        position = shifts[position];
                        if (position >= shifts.length) {
                            throw "Number in region of xLoopLengths is too high";
                        }
                    }
                    hint.push(loopLength);
                }
            }
            hint.sort((a, b) => a - b);
            return hint.join(" ");
        },

        parseHint(hintValue: string): number[] {
            let output = [];
            for (const character of hintValue.split(" ")) {
                output.push(parseInt(character));
            }
            return output;
        },

        // if binary has 1 1-bit, it is converted into shift. otherwise it is null
        binariesToShifts(binaries: number[]): (number | null)[] {
            let shifts = ArrayUtils.createArray1d(binaries.length, null);
            for (let i = 0; i < binaries.length; i++) {
                if (BinaryUtils.countBits32(binaries[i]) === 1) {
                    shifts[i] = BinaryUtils.binary32ToShifts(binaries[i])[0];
                }
            }
            return shifts;
        },

        getClosedLoopsLength(shifts: (number | null)[]): number[] {
            let loopLengths = [];
            let already = ArrayUtils.createArray1d(shifts.length, false);
            for (let start = 0; start < shifts.length; start++) {
                if (!already[start]) {
                    let position: number | null = start;
                    let loopLength = 0;
                    while (position !== null && !already[position]) {
                        already[position] = true;
                        loopLength++;
                        position = shifts[position];
                    }
                    if (position === start) {
                        loopLengths.push(loopLength);
                    }
                }
            }
            loopLengths.sort((a, b) => a - b);
            return loopLengths;
        },

        // [length (number of cells), first cell, last cell][]
        getUnclosedLoops(shifts: (number | null)[]): [number, number, number][] {
            let isStart = ArrayUtils.createArray1d(shifts.length, true);
            for (const shift of shifts) {
                if (shift !== null) {
                    isStart[shift] = false;
                }
            }
            let loops: [number, number, number][] = [];
            for (let start = 0; start < shifts.length; start++) {
                if (isStart[start]) {
                    let position: number = start;
                    let loopLength = 1;
                    while (shifts[position] !== null) {
                        position = shifts[position]!;
                        loopLength++;
                    }
                    loops.push([loopLength, start, position]);
                }
            }
            // console.log(loops);
            return loops;
        },

        // return only lengths of loops. order them ASC
        getUnclosedLoopsLength(loops: [number, number, number][]): number[] {
            let loopLengths = [];
            for (const loop of loops) {
                loopLengths.push(loop[0]);
            }
            loopLengths.sort((a, b) => a - b);
            return loopLengths;
        },

        assessHintLimit(binaries: number[], hintValue: string): boolean {
            let _this = LineRule.xLoopLengths;
            let shifts = _this.binariesToShifts(binaries);
            let realHint = _this.parseHint(hintValue);
            let closedLoopsLength = _this.getClosedLoopsLength(shifts);
            for (const loopLength of closedLoopsLength) {
                if (!realHint.includes(loopLength)) {
                    return false;
                }
                realHint.splice(realHint.indexOf(loopLength), 1);
            }
            let unclosedLoopsLength = _this.getUnclosedLoopsLength(_this.getUnclosedLoops(shifts));
            for (const loopLength of ArrayUtils.deepcopyArray1d(unclosedLoopsLength)) {
                if (realHint.includes(loopLength)) {
                    realHint.splice(realHint.indexOf(loopLength), 1);
                    unclosedLoopsLength.splice(unclosedLoopsLength.indexOf(loopLength), 1);
                }
            }
            if (Math.min(...unclosedLoopsLength) > Math.min(...realHint)) {
                return false;
            } else if (Math.max(...unclosedLoopsLength) > Math.max(...realHint)) {
                return false;
            }
            return true;
        },

        solve(binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number): HintValues {
            let _this = LineRule.xLoopLengths;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], false, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAllWithBruteforce(_this, binaries, fullBinary, hintValues!, false);
                default:
                    return null;
            }
        },
    };

    // the hint tells you two(or one if at the edge) numbers that are next to the middle number
    // the middle number is either the smallest or the biggest number from fullBinary
    // saved like this: 1203 = 12, 3 - 0 as a hint is not possible
    public static nextToSmallestBiggest = {
        getHint(binaries: number[], middleBit: number): number {
            if (binaries.length === 1) {
                throw "Can't use nextToOne rule on regions with region length of 1";
            }
            let positions = [];
            for (let i = 0; i < binaries.length; i++) {
                if (binaries[i] === middleBit) {
                    positions.push(i);
                }
            }
            if (positions.length === 0) {
                throw "Can't use nextToSmallestBiggest rule with regions that may not contain the middle number.";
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
                LineRule.nextToSmallestBiggest.solveEdges(binaries, middleBit, binaryValues[0], digitsRepeat)
            } else { // is in the middle
                LineRule.nextToSmallestBiggest.solveInMiddle(binaries, middleBit, binaryValues, digitsRepeat);
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean, isSmallest: boolean): HintValues {
            let _this = LineRule.nextToSmallestBiggest;
            let middleBit = isSmallest ? BinaryUtils.getFirstBit(fullBinary) : BinaryUtils.getLastBit(fullBinary);
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, middleBit)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, middleBit, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat, middleBit]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat, middleBit]);
                default:
                    return null;
            }
        },
    }

    // the hint tells you the numbers that appear in the region (3 cells), saved sorted like this: 12, 3, 5 = 30512 or 1, 4 = 104
    public static outside = {
        getHint(binaries: number[], determinate: boolean): number {
            let numbers = [];
            for (let i = 0; i < binaries.length; i++) {
                let next = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if (numbers.indexOf(next) === -1) {
                    numbers.push(next);
                }
            }
            ArrayUtils.sortNumbers(numbers);
            if (determinate) {
                let hintCount = Math.floor(Math.random() * numbers.length) + 1;
                if (hintCount === 1) {
                    return(ArrayUtils.getRandomElement(numbers));
                } else if (hintCount === 2) {
                    if (numbers.length === 2) {
                        return numbers[0] * 100 + numbers[1];
                    }
                    let omitted = Math.floor(Math.random() * 3);
                    let hintValue = 0;
                    for (let i = 0; i < 3; i++) {
                        if (i !== omitted) {
                            hintValue *= 100;
                            hintValue += numbers[i];
                        }
                    }
                    return hintValue;
                }
            }
            let hintValue = 0;
            for (let i = 0; i < numbers.length; i++) {
                hintValue *= 100;
                hintValue += numbers[i];
            }
            return hintValue;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let mask = 0;
            for (let i = 0; i < binaries.length; i++) {
                mask |= binaries[i];
            }
            let possibleHints: number[] = [];
            for (let i = 0; i < hintValues.length; i++) {
                let first = Math.floor(hintValues[i] / 10000);
                let second = Math.floor((hintValues[i] % 10000) / 100);
                let third = hintValues[i] % 100;
                if (
                    (first !== 0 && (mask & (1 << (first - 1))) === 0) ||
                    (second !== 0 && (mask & (1 << (second - 1))) === 0) ||
                    ((mask & (1 << (third - 1))) === 0)
                ) {
                    continue;
                }
                possibleHints.push(hintValues[i]);
            }
            return possibleHints;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            // TODO investigate whether this could be solved more if digitsRepeat === false;
            let first = Math.floor(hintValue / 10000);
            let second = Math.floor((hintValue % 10000) / 100);
            let third = hintValue % 100;
            let hintBinary = [1 << (third - 1)];
            if (first !== 0) {
                hintBinary.push(1 << (first - 1));
            }
            if (second !== 0) {
                hintBinary.push(1 << (second - 1));
            }
            let commonMask = 0;
            for (let i = 0; i < hintBinary.length; i++) {
                commonMask |= hintBinary[i];
            }
            if (hintBinary.length === 3) {
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= commonMask;
                }
                RegionRule.normal.solve(Rule.flags.NO_FLAG, binaries, commonMask);
            } else if (hintBinary.length === 2) {
                let counts = [0, 0];
                let secondLastPos = [-1, -1];
                let lastPos = [-1, -1];
                for (let i = 0; i < binaries.length; i++) {
                    for (let j = 0; j < 2; j++) {
                        if ((binaries[i] & hintBinary[j]) !== 0) {
                            counts[j]++;
                            secondLastPos[j] = lastPos[j];
                            lastPos[j] = i;
                        }
                    }
                }
                if (counts[0] === 0 || counts[1] === 0) {
                    binaries[0] = 0;
                    return;
                } else if (counts[0] === 2 && counts[1] === 2) {
                    if (secondLastPos[0] === secondLastPos[1] && lastPos[0] === lastPos[1]) {
                        binaries[secondLastPos[0]] = commonMask;
                        binaries[lastPos[0]] = commonMask;
                        return;
                    }
                } else if (counts[0] === 1 && counts[1] === 1) {
                    if (lastPos[0] === lastPos[1]) {
                        binaries[0] = 0;
                        return;
                    } else {
                        binaries[lastPos[0]] = hintBinary[0];
                        binaries[lastPos[1]] = hintBinary[1];
                    }
                } else if (counts[0] === 1 || counts[1] === 1) {
                    let once = counts[0] === 1 ? 0 : 1;
                    binaries[lastPos[once]] = hintBinary[once];
                    if (counts[0] === 2 || counts[1] === 2) {
                        let twice = counts[0] === 2 ? 0 : 1;
                        if (lastPos[once] === lastPos[twice]) {
                            binaries[secondLastPos[twice]] = hintBinary[twice];
                        } else if (lastPos[once] === secondLastPos[twice]) {
                            binaries[lastPos[twice]] = hintBinary[twice];
                        }
                    }
                }
            } else {
                let count = 0;
                let lastPos = -1;
                for (let i = 0; i < binaries.length; i++) {
                    if ((binaries[i] & commonMask) !== 0) {
                        count++;
                        lastPos = i;
                    }
                }
                if (count === 0) {
                    binaries[0] = 0;
                    return;
                } else if (count === 1) {
                    binaries[lastPos] = commonMask;
                    return;
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.outside;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, true)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    }

    // positions - 1, 2 - first or second of that parity
    // types - 0 even or odd(gets chosen randomly), 1 odd, 2 even, 3 same parity, 4 other parity
    // the order in which you enter positions and types is important, as the program is then able to easily
    // know which number from a hint is even/odd etc.
    // - for this reason you can't have repeating numbers in types!!! - AND type 0,  is incompatible with the other types
    public static firstSeenVariant = {
        getHint(binaries: number[], positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[], determinate: boolean): number[] {
            if (types[0] === 0) {
                let hintValues = [];
                let position = positions[0];
                let masks = [BinaryUtils.getOddMask(), BinaryUtils.getEvenMask()];
                for (let i = 0; i < 2; i++) {
                    let count = 0;
                    for (let j = 0; j < binaries.length; j++) {
                        if ((binaries[j] & masks[i]) !== 0) {
                            count++;
                        }
                        if (count === position) {
                            hintValues.push(BinaryUtils.getFirstBitShift(binaries[j]) + 1);
                            break;
                        }
                    }
                }
                if (hintValues.length === 0) {
                    return [];
                }
                return determinate ? [ArrayUtils.getRandomElement(hintValues)] : hintValues;
            } else {
                let values = [];
                for (let i = 0; i < positions.length; i++) {
                    let position = positions[i];
                    let type = types[i];
                    let mask: number;
                    if (type === 1 || type === 2) {
                        mask = type === 1 ? BinaryUtils.getOddMask() : BinaryUtils.getEvenMask();
                    } else {
                        let thisParityMask = BinaryUtils.getOddBits(binaries[0]) === 0 ? BinaryUtils.getEvenMask() : BinaryUtils.getOddMask();
                        mask = type === 3 ? thisParityMask : ~thisParityMask;
                    }
                    let count = 0;
                    for (let j = 0; j < binaries.length; j++) {
                        if ((binaries[j] & mask) !== 0) {
                            count++;
                        }
                        if (count === position) {
                            values.push(BinaryUtils.getFirstBitShift(binaries[j]) + 1);
                            break;
                        }
                    }
                    if (count !== position) {
                        return [];
                    }
                }
                let multiplier = 1;
                let hintValues = 0;
                for (let i = 0; i < values.length; i++) {
                    hintValues += values[i] * multiplier;
                    multiplier *= 100;
                }
                return [hintValues];
            }
        },

        solveHint(binaries: number[], hintValues: number[], positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): number[] {
            if (types[0] === 0) {
                let newHintValues = [];
                let position = positions[0];
                let masks = [BinaryUtils.getOddMask(), BinaryUtils.getEvenMask()];
                for (let i = 0; i < 2; i++) {
                    let count = 0;
                    for (let j = 0; j < binaries.length; j++) {
                        if ((binaries[j] & masks[i]) !== 0) {
                            count++;
                        }
                        if (count === position) {
                            let number = BinaryUtils.getFirstBitShift(binaries[j]) + 1;
                            if (hintValues.indexOf(number) !== -1) {
                                newHintValues.push(number);
                            }
                            break;
                        }
                    }
                }
                if (newHintValues.length === 0) {
                    binaries[0] = 0;
                }
                return newHintValues;
            } else {
                let newHintValues = LineRule.firstSeenVariant.getHint(binaries, positions, types, false);
                if (newHintValues.length === 0 || hintValues!.indexOf(newHintValues[0]) === -1) {
                    binaries[0] = 0;
                    return [];
                }
                return newHintValues;
            }
        },

        getHintBitsFromHintValue(hintValue: number): number[] {
            let bits = [];
            while (hintValue !== 0) {
                let nextNumber = hintValue % 100;
                bits.push(1 << (nextNumber - 1));
                hintValue = Math.floor(hintValue / 100);
            }
            return bits;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0]
            let positions: (1 | 2)[] = parameters[1];
            let types: (0 | 1 | 2 | 3 | 4)[] = parameters[2];
            let _this = LineRule.firstSeenVariant;
            let hintBits = _this.getHintBitsFromHintValue(hintValue);
            for (let i = 0; i < hintBits.length; i++) {
                let position = positions[i];
                let type = types[i];
                let hintBit = hintBits[i];
                let thisParityMask = BinaryUtils.getEvenBits(hintBit) === 0 ? BinaryUtils.getOddMask() : BinaryUtils.getEvenMask();
                let otherParityMask = ~thisParityMask;
                let fullThisParity = fullBinary & thisParityMask;
                let fullOtherParity = fullBinary & otherParityMask;

                // console.log(ArrayUtils.deepcopy(binaries));
                if (type === 3) {
                    binaries[0] &= thisParityMask;
                } else if (type === 4) {
                    binaries[0] &= otherParityMask;
                }
                if (binaries[0] === 0) {
                    return;
                }

                let presenceFound = false;
                let positionsLeft = position - 1;
                let thisParityFound = 0;
                let readyForPresence = true;
                for (let j = 0; j < binaries.length; j++) {
                    if (positionsLeft === 0) {
                        if ( !readyForPresence) {
                            break;
                        }
                        let presence = binaries[j] & hintBit;
                        if (presence !== 0) {
                            presenceFound = true;
                        }
                        binaries[j] &= fullOtherParity | presence;
                    } else {
                        if ((binaries[j] & thisParityMask) !== 0) {
                            thisParityFound++;
                            if ( !digitsRepeat && thisParityFound < position) {
                                binaries[j] &= ~hintBit;
                            }
                            if ((binaries[j] & otherParityMask) === 0) {
                                positionsLeft--;
                            } else {
                                readyForPresence = false;
                            }
                        }
                    }
                    if (binaries[j] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                    if (presenceFound) {
                        break;
                    }
                }
                if ( !presenceFound && readyForPresence) {
                    binaries[0] = 0;
                    return;
                }

                // from the other side
                if (digitsRepeat) {
                    return;
                }
                let fullRestOfThisParity = fullThisParity & ~hintBit;
                let bitsSurplus = binaries.length - BinaryUtils.countBits32(fullOtherParity) - position;
                let soFar = 0;
                let surplusFound = 0;
                for (let j = binaries.length - 1; j > -1; j--) {
                    if (surplusFound < bitsSurplus) {
                        binaries[j] &= ~hintBit;
                    }
                    soFar |= binaries[j] & fullRestOfThisParity;
                    if (surplusFound < BinaryUtils.countBits32(soFar)) {
                        surplusFound++;
                    }
                }
            }
        },

        solve(
            binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number,
            digitsRepeat: boolean, positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]
        ): HintValues {
            let _this = LineRule.firstSeenVariant;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return _this.getHint(binaries, positions, types, true);
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hintValues!, positions, types);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat, positions, types]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat, positions, types]);
                default:
                    return null;
            }
        },
    }

    // the threshold is the largest binary from fullBinary
    // hint - we add up the numbers from the last to the first number in the region. if we were to exceed the threshold,
    // we add the last sum to the hint and continue adding up again, so a sudoku row (5, 1, 4, 3, 6, 2) with the hint
    // on the right would have a region [2, 6, 3, 4, 1, 5] and a hint 6,4,3,6,2 which would be saved as string like "6 4 3 6 2"
    public static childSudoku = {
        getHint(binaries: number[], fullBinary: number): string {
            let threshold = BinaryUtils.getLastBitShift(fullBinary) + 1;
            let hint = "";
            let sum = 0;
            for (let i = binaries.length - 1; i > -1; i--) {
                let number = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if (sum + number > threshold) {
                    hint += `${sum} `;
                    sum = number;
                } else {
                    sum += number;
                }
            }
            hint += `${sum}`;
            return hint;
        },

        // todo - add assesHintLimit ?

        bruteforceCycle(binaries: number[], fullBinary: number, hintValue: string, digitsRepeat: boolean): number[] {
            let copy = ArrayUtils.deepcopy(binaries);

            let extraBitCount = Rule.common.getExtraBitCount(copy, fullBinary, digitsRepeat);

            if (extraBitCount === -1) {
                return [0]
            } else if (extraBitCount === 0) {
                if (LineRule.childSudoku.getHint(copy, fullBinary) === hintValue) {
                    return copy;
                } else {
                    return [0];
                }
            } else {
                let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                let before = copy[choice];
                let bitCount = BinaryUtils.countBits32(copy[choice]);
                for (let i = 0; bitCount > 0; i++) {
                    if ((copy[choice] & 1 << i) !== 0) {
                        copy[choice] = 1 << i;

                        let solution = LineRule.childSudoku.bruteforceCycle(copy, fullBinary, hintValue, digitsRepeat);
                        if (solution[0] !== 0) {
                            return solution;
                        }

                        copy[choice] = before;
                        bitCount -= 1;
                    }
                }
            }

            return [0];
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: string, digitsRepeat: boolean, possible: number[] | null): void {
            if (possible === null || possible.length === 0) {
                possible = ArrayUtils.createArray1d(binaries.length, 0);
            } else {
                // check if there is a solution for this hintValue
                let solution = LineRule.childSudoku.bruteforceCycle(binaries, fullBinary, hintValue, digitsRepeat);
                if (solution[0] === 0) {
                    binaries[0] = 0;
                    return;
                } else {
                    for (let i = 0; i < solution.length; i++) {
                        possible[i] |= solution[i];
                    }
                }
            }

            let toCheck = ArrayUtils.deepcopy(binaries);
            for (let i = 0; i < toCheck.length; i++) {
                while (toCheck[i] !== 0) {
                    let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                    toCheck[i] &= ~nextBit;
                    if ((possible[i] & nextBit) === 0) {
                        let copy = ArrayUtils.deepcopy(binaries);
                        copy[i] = nextBit;
                        let solution = LineRule.childSudoku.bruteforceCycle(copy, fullBinary, hintValue, digitsRepeat);
                        if (solution[0] === 0) {
                            binaries[i] &= ~nextBit;
                        } else {
                            for (let j = 0; j < solution.length; j++) {
                                possible[j] |= solution[j];
                            }
                        }
                    }
                }
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }
        },

        solveAll(binaries: number[], fullBinary: number, hintValues: string[], digitsRepeat: boolean): string[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHintValues: string[] = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hintValues.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.childSudoku.solveBinaries(copy, fullBinary, hintValues[i], digitsRepeat, commonPossibleBinaries);
                if (copy[0] !== 0) {
                    newHintValues.push(hintValues[i]);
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

        solve(binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.childSudoku;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, fullBinary)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValue = _this.getHint(binaries, fullBinary);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // hint - numbers that appear in the region right next to each other in the opposite order (is displayed in the right order)
    public static neighbors = {
        getHint(binaries: number[], length: number | null): string {
            if (length === null) {
                if (binaries.length < 3) {
                    throw "Can't use neighbors rule with regions of length smaller than 3.";
                }
                length = Math.floor(Math.random() * (binaries.length - 2)) + 2;
            } else {
                if (length > binaries.length) {
                    throw `Can't have hint lengths: ${length} for neighbors rule larger than binaries.length: ${binaries.length}`;
                }
            }
            let startingPos = Math.floor(Math.random() * (binaries.length - length + 1));
            let hintValue = (BinaryUtils.getFirstBitShift(binaries[startingPos + length - 1]) + 1).toString();
            for (let i = length - 2; i > -1; i--) {
                let nextI = startingPos + i;
                hintValue += ` ${BinaryUtils.getFirstBitShift(binaries[nextI]) + 1}`;
            }
            return hintValue;
        },

        getHintBitsFromHintValue(hintValue: string): number[] {
            let bits = [];
            let split = hintValue.split(" ");
            for (let i = 0; i < split.length; i++) {
                bits.unshift(1 << (parseInt(split[i]) - 1));
            }
            return bits;
        },

        solveHint(binaries: number[], hintValues: string[]): string[] {
            let newHintValues: string[] = [];

            for (let i = 0; i < hintValues.length; i++) {
                let hintBits = LineRule.neighbors.getHintBitsFromHintValue(hintValues[i]);
                for (let j = 0; j < binaries.length - hintBits.length + 1; j++) {
                    let fits = true;
                    for (let k = 0; k < hintBits.length; k++) {
                        let nextJ = j + k;
                        if ((binaries[nextJ] & hintBits[k]) === 0) {
                            fits = false;
                            break;
                        }
                    }
                    if (fits) {
                        newHintValues.push(hintValues[i]);
                        break;
                    }
                }
            }

            return newHintValues;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: string, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let hintBits = LineRule.neighbors.getHintBitsFromHintValue(hintValue);
            let possibleStarts = [];
            let possibleStartsThatHadOneBit = [];
            for (let i = 0; i < binaries.length - hintBits.length + 1; i++) {
                let fits = true;
                let hadOneBit = false;
                for (let j = 0; j < hintBits.length; j++) {
                    let nextI = i + j;
                    if ((binaries[nextI] & hintBits[j]) === 0) {
                        fits = false;
                    } else if (binaries[nextI] === hintBits[j]) {
                        hadOneBit = true;
                    }
                }
                if (fits) {
                    possibleStarts.push(i);
                    possibleStartsThatHadOneBit.push(hadOneBit);
                }
            }
            if (possibleStarts.length === 0) {
                binaries[0] = 0;
                return;
            } else {
                let hintBitsMask = 0;
                for (let i = 0; i < hintBits.length; i++) {
                    hintBitsMask |= hintBits[i];
                }
                let mask = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < possibleStarts.length; i++) {
                    let start = possibleStarts[i];
                    for (let j = 0; j < hintBits.length; j++) {
                        mask[start + j] |= hintBits[j];
                    }
                }
                let endFirst = possibleStarts[0] + hintBits.length - 1;
                let startLast = possibleStarts[possibleStarts.length - 1];
                for (let i = 0; i < binaries.length; i++) {
                    if (mask[i] === 0) {
                        if ( !digitsRepeat) {
                            binaries[i] &= ~hintBitsMask;
                            if (binaries[i] === 0) {
                                binaries[i] = 0;
                                return;
                            }
                        }
                    } else if (i >= startLast && i <= endFirst) {
                        binaries[i] = mask[i];
                    } else {
                        if ( !digitsRepeat) {
                            binaries[i] &= ~hintBitsMask | mask[i];
                        }
                    }
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: string[] | null, solveType: number, digitsRepeat: boolean, length: number | null): HintValues {
            let _this = LineRule.neighbors;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, length)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    }


    // the line read forwards and backwards must spell the same
    public static palindrome = {
        solve(binaries: number[]): void {
            let half = Math.ceil(binaries.length / 2);
            for (let i = 0; i < half; i++) {
                let common = binaries[i] & binaries[binaries.length - 1 - i];
                binaries[i] = common;
                binaries[binaries.length - 1 - i] = common;
            }
        },
    }

    // numbers along the line must form an arithmetic sequence (the difference of each adjacent pair is the same across the whole line)
    public static arithmeticSequence = {
        solve(binaries: number[], digitsRepeat: boolean): void {
            if (binaries.length < 3) {
                return;
            }
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < first.length; i++) {
                for (let j = 0; j < second.length; j++) {
                    if ( !digitsRepeat && first[i] === second[j]) {
                        continue;
                    }
                    let start = first[i];
                    let difference = second[j] - first[i];
                    let end = start + difference * (binaries.length - 1);
                    if (end > 32 || end < 1) {
                        continue;
                    }
                    let isPossible = true;
                    for (let k = 0; k < binaries.length; k++) {
                        if ((binaries[k] & (1 << (start + difference * k - 1))) === 0) {
                            isPossible = false;
                            break;
                        }
                    }
                    if (isPossible) {
                        for (let k = 0; k < binaries.length; k++) {
                            newBinaries[k] |= 1 << (start + difference * k - 1);
                        }
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] = newBinaries[i];
            }
        },
    }

    // numbers along the line must form a geometric sequence (the quotient of each adjacent pair is the same across the whole line)
    public static geometricSequence = {
        solve(binaries: number[], digitsRepeat: boolean): void {
            if (binaries.length < 3) {
                return;
            }
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < first.length; i++) {
                for (let j = 0; j < second.length; j++) {
                    if ( !digitsRepeat && first[i] === second[j]) {
                        continue;
                    }
                    let start = first[i];
                    let quotient = second[j] / first[i];
                    let end = start * quotient**(binaries.length - 1);
                    if (end > 32.1 || end < 0.9) {
                        continue;
                    }

                    let isPossible = true;
                    for (let k = 0; k < binaries.length; k++) {
                        let numbers = BinaryUtils.binary32ToNumbers(binaries[k]);
                        let expectedValue = Math.round(first[i] * quotient**(k) * 10**10) / (10**10);
                        let index = ArrayUtils.indexOfNumberSorted(numbers, expectedValue);
                        if (index === -1) {
                            isPossible = false;
                            break;
                        }
                    }
                    if (isPossible) {
                        for (let k = 0; k < binaries.length; k++) {
                            let expectedValue = Math.round(first[i] * quotient**(k) * 10**10) / (10**10);
                            newBinaries[k] |= 1 << (expectedValue - 1);
                        }
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] = newBinaries[i];
            }
        },
    }

    // numbers must grow from the bulb to the tip of the thermometer
    public static thermometer = {
        // first binary is the bulb
        solve(binaries: number[]): void {
            for (let i = 0; i < binaries.length - 1; i++) {
                binaries[i + 1] &= (~(BinaryUtils.getFirstBit(binaries[i]) - 1)) << 1;
            }
            for (let i = binaries.length - 1; i > 0; i--) {
                binaries[i - 1] &= BinaryUtils.getLastBit(binaries[i]) - 1;
            }
        },
    }

    // thermometer but we don't know the direction
    public static thermometerUnoriented = {
        solve(binaries: number[]): void {
            let oppositeBins = [];
            for (let i = 0; i < binaries.length; i++) {
                oppositeBins.push(binaries[binaries.length - i - 1]);
            }
            let arePossible = [true, true];
            for (let i = 0; i < 2; i++) {
                let current = i === 0 ? binaries : oppositeBins;
                for (let j = 0; j < current.length - 1; j++) {
                    current[j + 1] &= (~(BinaryUtils.getFirstBit(current[j]) - 1)) << 1;
                    if (current[j + 1] === 0) {
                        arePossible[i] = false;
                        break;
                    }
                }
                for (let j = current.length - 1; j > 0; j--) {
                    current[j - 1] &= BinaryUtils.getLastBit(current[j]) - 1;
                    if (current[j - 1] === 0) {
                        arePossible[i] = false;
                        break;
                    }
                }
            }

            if ( !arePossible[0] && !arePossible[1]) {
                binaries[0] = 0;
                return;
            }
            if ( !arePossible[1]) {
                return;
            }
            for (let i = 0; i < binaries.length; i++) {
                if ( !arePossible[0]) {
                    binaries[i] = oppositeBins[binaries.length - 1 - i];
                } else {
                    binaries[i] |= oppositeBins[binaries.length - 1 - i];
                }
            }
        },
    }

    // numbers along the line must go up and down repeatedly
    public static upAndDown = {
        solve(binaries: number[]): void {
            let newBinaries: number[][] = [binaries, ArrayUtils.deepcopy(binaries)];
            for (let i = 0; i < 2; i++) {
                let dir = i; // 0b0 or 0b1 - 0b0 means next is larger, 0b1 opposite
                for (let j = 0; j < binaries.length - 1; j++) {
                    if (dir === 0) {
                        newBinaries[i][j] &= BinaryUtils.getLastBit(newBinaries[i][j + 1]) - 1;
                        newBinaries[i][j + 1] &= (~(BinaryUtils.getFirstBit(newBinaries[i][j]) - 1)) << 1;
                    } else {
                        newBinaries[i][j] &= (~(BinaryUtils.getFirstBit(newBinaries[i][j + 1]) - 1)) << 1;
                        newBinaries[i][j + 1] &= BinaryUtils.getLastBit(newBinaries[i][j]) - 1;
                    }
                    if (newBinaries[i][j] === 0 || newBinaries[i][j + 1] === 0) {
                        newBinaries[i][0] = 0;
                        break;
                    }
                    dir ^= 0b1;
                }
            }
            if (newBinaries[1][0] === 0) {
                return;
            } else {
                let firstPossible = newBinaries[0][0] !== 0;
                for (let i = 0; i < binaries.length; i++) {
                    if ( !firstPossible) {
                        binaries[i] = newBinaries[1][i];
                    } else {
                        binaries[i] |= newBinaries[1][i];
                    }
                }
            }
        },
    }

    // hint is the count of the particular parity
    public static countTheParityOnes = {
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
            let _this = LineRule.countTheParityOnes;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, countEven)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValue = _this.getHint(binaries, countEven);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [countEven]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [countEven]);
                default:
                    return null;
            }
        },
    }

    // hint is the amount of distinct numbers
    public static countDifferentOnes = {
        getHint(binaries: number[]): number {
            let common = 0;
            for (let i = 0; i < binaries.length; i++) {
                common |= binaries[i];
            }
            return BinaryUtils.countBits32(common);
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            if (digitsRepeat) {
                if (hintValue > binaries.length) {
                    binaries[0] = 0;
                    return;
                } else if (hintValue === binaries.length) {
                    RegionRule.normal.solve(Rule.flags.NO_FLAG, binaries, fullBinary);
                    return;
                }

                let multiple = [];
                let multipleCount = [];
                let common = 0;
                let forcedSeen = 0;
                for (let i = 0; i < binaries.length; i++) {
                    let binary = binaries[i];
                    common |= binary;
                    if (BinaryUtils.countBits32(binary) === 1) {
                        forcedSeen |= binary;
                    } else {
                        let index = multiple.indexOf(binary);
                        if (index === -1) {
                            multiple.push(binary)
                            multipleCount.push(1);
                        } else {
                            multipleCount[index]++;
                        }
                    }
                }
                if (BinaryUtils.countBits32(common) < hintValue) {
                    binaries[0] = 0;
                    return;
                } else if (BinaryUtils.countBits32(common) === hintValue) {
                    RegionRule.normal.solve(Rule.flags.NO_FLAG, binaries, common);
                    return;
                }

                let seenMin = forcedSeen;
                let minCount = BinaryUtils.countBits32(seenMin);
                for (let i = 0; i < multiple.length; i++) {
                    if ((multiple[i] & seenMin) === 0) {
                        seenMin |= multiple[i];
                        minCount++;
                    }
                }
                if (minCount > hintValue) {
                    binaries[0] = 0;
                    return;
                } else if (minCount === hintValue) {
                    for (let i = 0; i < binaries.length; i++) {
                        binaries[i] &= seenMin;
                        if (binaries[i] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                }
            } else {
                if (hintValue !== binaries.length) {
                    binaries[0] = 0;
                    return;
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.countDifferentOnes;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [digitsRepeat]);
                default:
                    return null;
            }
        },
    }

    // sanmoku, yonmoku, gomoku - no hint - there must not be N of the same number following each other in the region
    // N is the order
    public static mokunarabe = {
        solve(binaries: number[], order: number): void {
            for (let i = 0; i < binaries.length - order + 1; i++) {
                let forced = 0;
                let notForcedCount = 0;
                let lastNotForcedPos = -1;
                for (let j = 0; j < order; j++) {
                    let nextBinary = binaries[i + j];
                    if (BinaryUtils.has1Bit32(nextBinary)) {
                        forced |= nextBinary;
                    } else {
                        notForcedCount++;
                        lastNotForcedPos = i + j;
                    }
                }
                if (BinaryUtils.has1Bit32(forced)) {
                    if (notForcedCount === 0) {
                        binaries[0] = 0;
                        return;
                    } else if (notForcedCount === 1) {
                        binaries[lastNotForcedPos] &= ~forced;
                    }
                }

            }
        },
    }

    // hint - 1 means the first numbers tells you, how many distinct numbers are in the next cells, 0 means this is not true
    public static japaneseArrow = {
        getHint(binaries: number[]): number {
            let allBits = 0;
            for (let i = 1; i < binaries.length; i++) {
                allBits |= binaries[i];
            }
            if (binaries[0] === 1 << (BinaryUtils.countBits32(allBits) - 1)) {
                return 1;
            } else {
                return 0;
            }
        },

        solveBinaries(firstNumber: number, binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 1) {
                LineRule.countDifferentOnes.solveBinaries(binaries, fullBinary, firstNumber, [digitsRepeat]);
                return;
            }
            if ( !digitsRepeat) {
                if (binaries.length === firstNumber) {
                    binaries[0] = 0;
                }
                return;
            }

            if (firstNumber > binaries.length) {
                return;
            }

            let multipleId = [];
            let multipleCount = [];
            let common = 0;
            let forcedSeen = 0;
            for (let i = 0; i < binaries.length; i++) {
                let binary = binaries[i];
                common |= binary;
                if (BinaryUtils.countBits32(binary) === 1) {
                    forcedSeen |= binary;
                } else {
                    let index = multipleId.indexOf(i);
                    if (index === -1) {
                        multipleId.push(i)
                        multipleCount.push(1);
                    } else {
                        multipleCount[index]++;
                    }
                }
            }
            let commonCount = BinaryUtils.countBits32(common);
            let forcedSeenCount = BinaryUtils.countBits32(forcedSeen);
            if (firstNumber < forcedSeenCount || firstNumber > commonCount) {
                return;
            }
            if (firstNumber === forcedSeenCount) {
                if (common === forcedSeen) {
                    binaries[0] = 0;
                    return;
                }
            } else if (firstNumber === forcedSeenCount + 1) {
                if (commonCount === forcedSeenCount + 1) {
                    let extraBit = common & ~forcedSeen;
                    for (let i = 0; i < binaries.length; i++) {
                        binaries[i] &= ~extraBit;
                        if (binaries[i] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                    return;
                }
            }

            let lastFound = -1;
            let foundCount = 0;
            for (let i = 0; i < binaries.length; i++) {
                if ((binaries[i] & ~forcedSeen) !== 0) {
                    if (foundCount === 1) {
                        foundCount++;
                        break;
                    }
                    lastFound = i;
                    foundCount++;
                }
            }
            if (foundCount === 1) {
                if (firstNumber === forcedSeenCount) {
                    binaries[lastFound] &= ~forcedSeen;
                } else if (firstNumber === forcedSeenCount + 1) {
                    binaries[lastFound] &= forcedSeen;
                }
                if (binaries[lastFound] === 0) {
                    binaries[0] = 0;
                }
                return;
            }

            let seenMin = forcedSeen;
            let minCount = BinaryUtils.countBits32(seenMin);
            let seenOverflow = seenMin;
            let interfereLast = -1;
            let interfereCount = 0;
            for (let i = 0; i < multipleId.length; i++) {
                let id = multipleId[i]
                let multiple = binaries[id];
                let hasCommon = false;
                if ((multiple & seenOverflow) !== 0 || multipleCount[i] !== 1) {
                    hasCommon = true;
                } else {
                    for (let j = i + 1; j < multipleId.length; j++) {
                        let nextMultiple = binaries[multipleId[j]];
                        if ((multiple & nextMultiple) !== 0) {
                            hasCommon = true;
                        }
                    }
                }
                if (hasCommon) {
                    seenOverflow |= multiple;
                    interfereLast = id;
                    interfereCount += multipleCount[i];
                } else {
                    seenMin |= multiple;
                    minCount++;
                }
            }
            if (firstNumber < minCount) {
                return;
            }
            if (interfereCount === 0 && minCount === firstNumber) {
                binaries[0] = 0;
                return;
            } else if (interfereCount === 1) {
                if (firstNumber === minCount) {
                    binaries[interfereLast] &= ~seenMin;
                } else if (firstNumber === minCount + 1) {
                    binaries[interfereLast] &= seenMin;
                }
                if (binaries[interfereLast] === 0) {
                    binaries[0] = 0;
                }
                return;
            } else if (commonCount === BinaryUtils.countBits32(seenMin) + 1 && firstNumber === minCount + 1) {
                let extraBit = common & ~seenMin;
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= ~extraBit;
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
                return;
            }
        },

        solveAll(binaries: number[], fullBinary: number, hintValues: number[], digitsRepeat: boolean): void {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < 32; i++) {
                if ((binaries[0] & (1 << i)) === 0) {
                    continue;
                }
                let copy = [];
                for (let i = 1; i < binaries.length; i++) {
                    copy.push(binaries[i]);
                }
                LineRule.japaneseArrow.solveBinaries(i + 1, copy, fullBinary, hintValues[0], digitsRepeat);
                if (copy[0] !== 0) {
                    newBinaries[0] |= 1 << i;
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j + 1] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.japaneseArrow;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveAll(binaries, fullBinary, hintValues!, digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    }

    // hint - 1 means the first number must appear in at least one more cell of the region, 0 means it must not
    public static detection = {
        getHint(binaries: number[]): number {
            for (let i = 1; i < binaries.length; i++) {
                if (binaries[i] === binaries[0]) {
                    return 1;
                }
            }
            return 0;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 0) {
                if ( !digitsRepeat) {
                    return;
                }
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    for (let i = 1; i < binaries.length; i++) {
                        binaries[i] &= ~binaries[0];
                        if (binaries[i] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                } else {
                    let forced = 0;
                    for (let i = 1; i < binaries.length; i++) {
                        if (BinaryUtils.countBits32(binaries[i]) === 1) {
                            forced |= binaries[i];
                        }
                    }
                    binaries[0] &= ~forced;
                }
            } else { // hintValue === 1
                if ( !digitsRepeat) {
                    binaries[0] = 0;
                    return;
                }
                let seenOnce = 0;
                let seenMultiple = 0;
                let mask = binaries[0];
                for (let i = 1; i < binaries.length; i++) {
                    seenMultiple |= binaries[i] & seenOnce;
                    seenOnce |= binaries[i] & mask;
                }
                binaries[0] = seenOnce;
                if (BinaryUtils.countBits32(binaries[0]) === 1 && (binaries[0] & seenMultiple) === 0) {
                    for (let i = 1; i < binaries.length; i++) {
                        if ((binaries[0] & binaries[i]) !== 0) {
                            binaries[i] = binaries[0];
                            return;
                        }
                    }
                }
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, digitsRepeat: boolean): HintValues {
            let _this = LineRule.detection;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    }

    // hint - 0 means the sought after number is not at the Xth position, 1 means it is
    // region - first number tells you X, the sought after number is either the smallest or the biggest number from fullBinary
    public static pointToSmallestBiggest = {
        getHint(binaries: number[], pointTo: number): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            return binaries[first] === pointTo ? 1 : 0;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean, pointTo: number): void {
            if (hintValue === 0) {
                let first = binaries[0];
                for (let i = 1; i < binaries.length; i++) {
                    let canBePointedAt = (first & 0b1) !== 0;
                    if (canBePointedAt && binaries[i] === pointTo) {
                        if (i < 33) {
                            binaries[0] &= ~(1 << (i - 1));
                        }
                    }
                    first >>>= 1;
                }
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    let firstNumber = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                    binaries[firstNumber] &= ~pointTo;
                }
            } else { // hintValue === 1
                if ( !digitsRepeat) {
                    binaries[0] &= ~pointTo;
                }
                let first = binaries[0];
                let i = 1;
                while (i < binaries.length) {
                    let canBePointedAt = (first & 1) !== 0;
                    if (canBePointedAt) {
                        if (binaries[i] === pointTo && !digitsRepeat) {
                            if (i > 32) {
                                binaries[0] = 0;
                                return;
                            } else {
                                binaries[0] &= 1 << (i - 1);
                            }
                        }
                    } else { // !canBePointedAt
                        if ( !digitsRepeat) {
                            binaries[0] &= ~(1 << (i - 1));
                        }
                    }
                    first >>>= 1;
                    i++;
                }
                if (first !== 0) {
                    binaries[0] &= (1 << (i - 1)) - 1
                }
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    let firstNumber = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                    binaries[firstNumber] &= pointTo;
                    if (binaries[firstNumber] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                    if ( !digitsRepeat) {
                        for (let i = 1; i < binaries.length; i++) {
                            if (binaries[i] !== pointTo) {
                                binaries[i] &= ~pointTo;
                                if (binaries[i] === 0) {
                                    binaries[0] = 0;
                                    return;
                                }
                            }
                        }
                    }
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean, isSmallest: boolean): HintValues {
            let _this = LineRule.pointToSmallestBiggest;
            let pointTo = isSmallest ? BinaryUtils.getFirstBit(fullBinary) : BinaryUtils.getLastBit(fullBinary);
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, pointTo)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValue = _this.getHint(binaries, pointTo);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], digitsRepeat, pointTo);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    }

    // region - first number is the number in a grey cell, the second number is the hint, then comes the next row
    // hint - tells at which position is the first number in the next row
    public static offset = {
        solve(binaries: number[], fullBinary: number): void {
            let lowestPossible = BinaryUtils.getFirstBitShift(fullBinary) + 1;
            if (lowestPossible > binaries.length) {
                throw "Can't use offset rule in a region where no number can be smaller than the sudoku width.";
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
    }
}