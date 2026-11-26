import { Normal } from "../constraints/region/normal.js";
import { ClueDisplay, CommonBruteforceRule, CommonSolveAllRule, CommonSolveHintRule, HintValue, HintValues, NullFreeHintValues } from "../model/types.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { InsideVariantName, OutsideVariantName, VariantName } from "../variants/index.js";

export class Rule {

    public static flags = {
        NO_FLAG: 0,
        DEFAULT: 1, // Clue.ruleFlags will be used when calling the _solve function in Clue
        EASY_STRATEGY_INPUT: 4, // input binaries are fullBinary for each cell, but those with 1 bit are with 1 bit
        EASY_STRATEGY_OUTPUT: 2, // only saves binaries and clues if the new bitCount/hintValues.length is 1
        NAKED_SINGLE: 8, // solve only naked single in normal region rule
        HIDDEN_SINGLE: 16, // solve only hidden single in normal region rule
        NORMAL_DOUBLE: 32,
        NORMAL_TRIPLE: 64,
        DEFAULT_NORMAL_REGION_FLAG: 64, // Rule.flags.NORMAL_TRIPLE - flag set by default to regions with Normal.solve in SudokuUtils
    }

    // CLUE WITH HINT
    public static IMPOSSIBLE = -1; // no possible solution
    public static VERIFY = 0; // is already solved
    public static GET_HINT = 1; // binaries are all known and there are no hintValues restrictions
    public static SOLVE_HINT = 2; // binaries are all known, and we have multiple hintValues
    public static SOLVE_BINARIES = 3; // we know the hintValues and want to solve binaries
    public static SOLVE_ALL = 4; // we know some binaries and have multiple hintValues


    // without 0, 1, 4, 9, 100, 361, 400, 441, 484, 576, 676, 784, 841, 900, 961, 1089, 1156, 1296, 1369, 1444,
    // 1600, 1681, 1764, 1849, 1936, 2209, 2304, 2401, 2500, 2601, 2704, 2809, 3025, 3136,
    public static NUMBER_SQUARES_3232: number[] = [
        16, 25, 36, 49, 64, 81, 121, 144, 169, 196, 225, 256, 289, 324, 529, 625, 729, 1024, 1225, 1521, 2025, 2116, 2916
    ];

    // without those that do repeat + 11
    public static PRIMES_3232: number[] = [
        13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,
        163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,
        317,331,419,421,431,521,523,613,617,619,631,719,727,811,821,823,827,829,911,919,929,1013,1019,1021,1031,1117,
        1123,1129,1213,1217,1223,1229,1231,1319,1321,1327,1423,1427,1429,1511,1523,1531,1613,1619,1621,1627,1721,1723,
        1811,1823,1831,1913,1931,2011,2017,2027,2029,2111,2113,2129,2131,2213,2221,2311,2411,2417,2423,2521,2531,2617,
        2621,2711,2713,2719,2729,2731,2819,2917,2927,3011,3019,3023,3119,3121,3217,3221,3229
    ];
    // without 2,3,5,7,337-409,433-509,541-607,641-709,733-809,839-907,937-1009,1033-1109,1151-1201,1237-1307,1361-1409,
    // 1433-1499,1543-1609,1637-1709,1733-1801,1847-1907,1933-2003,2039-2099,2137-2207,2237-2309,2333-2399,2437-2503,
    // 2539-2609,2633-2707,2741-2803,2833-2909,2939-3001,3037-3109,3137-3209,
    public static PRIMES_3232_DIGITS_REPEAT: number[] = [
        11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,
        163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,
        317,331,419,421,431,521,523,613,617,619,631,719,727,811,821,823,827,829,911,919,929,1013,1019,1021,1031,1117,
        1123,1129,1213,1217,1223,1229,1231,1319,1321,1327,1423,1427,1429,1511,1523,1531,1613,1619,1621,1627,1721,1723,
        1811,1823,1831,1913,1931,2011,2017,2027,2029,2111,2113,2129,2131,2213,2221,2311,2411,2417,2423,2521,2531,2617,
        2621,2711,2713,2719,2729,2731,2819,2917,2927,3011,3019,3023,3119,3121,3217,3221,3229
    ];

    public static ROMAN_INTERSECTION_3232: number[][] = [
        [1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1],
        [1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2],
        [1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2],
        [1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1],
        [0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0],
        [1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1],
        [1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2],
        [1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11],
        [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11],
        [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12],
        [1, 2, 3, 1, 0, 1, 2, 3, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12],
        [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11],
        [0, 0, 0, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 10, 10, 10, 10],
        [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11],
        [1, 2, 2, 6, 5, 6, 7, 7, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 11, 10, 11, 12],
        [1, 2, 3, 6, 5, 6, 7, 8, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 11, 10, 11, 12],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 21, 20, 21, 21],
        [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 21, 20, 21, 21],
        [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 21, 20, 21, 22, 22, 21, 20, 21, 22, 22, 21, 20, 21, 22],
        [1, 2, 3, 1, 0, 1, 2, 3, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 21, 20, 21, 22, 23, 21, 20, 21, 22, 23, 21, 20, 21, 22],
        [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 21, 20, 21, 21, 21, 26, 25, 26, 26, 26, 21, 20, 21, 21],
        [0, 0, 0, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 20, 20, 20, 20, 20, 25, 25, 25, 25, 25, 20, 20, 20, 20],
        [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 21, 20, 21, 21, 21, 26, 25, 26, 26, 26, 21, 20, 21, 21],
        [1, 2, 2, 6, 5, 6, 7, 7, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 21, 20, 21, 22, 22, 26, 25, 26, 27, 27, 21, 20, 21, 22],
        [1, 2, 3, 6, 5, 6, 7, 8, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 21, 20, 21, 22, 23, 26, 25, 26, 27, 28, 21, 20, 21, 22],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 31, 30, 31, 31],
        [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 30, 30, 30, 30],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 31, 30, 31, 31],
        [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 21, 20, 21, 22, 22, 21, 20, 21, 22, 22, 31, 30, 31, 32]
    ];


    public static getSolveType(binaries: number[], hintValues: HintValues): number {
        let binariesAreKnown = true;
        for (let i = 0; i < binaries.length; i++) {
            let bitCount = BinaryUtils.countBits32(binaries[i])
            if (bitCount === 0) {
                return Rule.IMPOSSIBLE;
            }
            binariesAreKnown = bitCount === 1 ? binariesAreKnown : false;
        }
        if (hintValues !== null && hintValues.length === 0) { // no possible hintValues
            return Rule.IMPOSSIBLE;
        }

        if (hintValues === null) { // if hintValues is null, then binaries must be known (clue is non-default with hints saved in object)
            if ( !binariesAreKnown) {
                throw "UnreachableStateError: Binaries are not all known and hintValues === null, calling to solve." +
                "By the time we call a non-default clue with a hintValues saved in the object, all binaries should be solved(solution found).";
            }
            return Rule.GET_HINT;
        } else if (binariesAreKnown) {
            if (hintValues.length > 1) {
                return Rule.SOLVE_HINT;
            }
        } else { // !binariesAreKnown
            if (hintValues.length === 1) {
                return Rule.SOLVE_BINARIES;
            } else { // hintValues.length > 1
                return Rule.SOLVE_ALL;
            }
        }
        return Rule.VERIFY;
    }


    // with hint, returning null means that no hintValues changed
    public static common = {
        // BRUTEFORCE

        getExtraBitCount(binaries: number[], fullBinary: number, digitsRepeat: boolean): number {
            let extraBitCount = BinaryUtils.countExtraBits32(binaries);
            if ( !digitsRepeat) {
                let previousBitCount = null;
                while (previousBitCount !== extraBitCount) {
                    Normal.logic.solveNakedSingle(binaries, fullBinary);
                    previousBitCount = extraBitCount;
                    extraBitCount = BinaryUtils.countExtraBits32(binaries);
                }
            }
            return extraBitCount;
        },

        bruteforceCycle(rule: CommonBruteforceRule, binaries: number[], fullBinary: number, hintValue: HintValue, digitsRepeat: boolean): number[] {
            let copy = ArrayUtils.deepcopy(binaries);

            let extraBitCount = Rule.common.getExtraBitCount(copy, fullBinary, digitsRepeat);

            if (extraBitCount === -1) {
                return [0]
            } else if (extraBitCount === 0) {
                if (rule.getHint(copy) === hintValue) {
                    return copy;
                } else {
                    return [0];
                }
            } else {
                if ( !rule.assessHintLimit(copy, hintValue)) {
                    return [0];
                }

                let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                let before = copy[choice];
                let bitCount = BinaryUtils.countBits32(copy[choice]);
                for (let i = 0; bitCount > 0; i++) {
                    if ((copy[choice] & 1 << i) !== 0) {
                        copy[choice] = 1 << i;

                        let solution = Rule.common.bruteforceCycle(rule, copy, fullBinary, hintValue, digitsRepeat);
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

        solveBinariesWithBruteforce(rule: CommonBruteforceRule, binaries: number[], fullBinary: number, hintValue: HintValue, digitsRepeat: boolean, possible: number[] | null): void {
            if (possible === null || possible.length === 0) {
                possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
            } else {
                // check if there is a solution for this hintValue
                let solution = Rule.common.bruteforceCycle(rule, binaries, fullBinary, hintValue, digitsRepeat);
                if (solution[0] === 0) {
                    binaries[0] = 0;
                    return;
                } else {
                    for (let i = 0; i < solution.length; i++) {
                        possible[i] |= solution[i];
                    }
                }
            }

            let toCheck = ArrayUtils.deepcopy(binaries); // we remove bits to make sure we went through all of them
            for (let i = 0; i < toCheck.length; i++) {
                while (toCheck[i] !== 0) {
                    let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                    toCheck[i] &= ~nextBit;
                    if ((possible[i] & nextBit) === 0) {
                        let copy = ArrayUtils.deepcopy(binaries);
                        copy[i] = nextBit;
                        let solution = Rule.common.bruteforceCycle(rule, copy, fullBinary, hintValue, digitsRepeat);
                        if (solution[0] === 0) { // unsuccessful
                            binaries[i] &= ~nextBit;
                        } else { // successful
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

        solveAllWithBruteforce(rule: CommonBruteforceRule, binaries: number[], fullBinary: number, hintValues: NullFreeHintValues, digitsRepeat: boolean): NullFreeHintValues {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHintValues = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hintValues.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);

                // get all possible binaries for a hintValue;
                Rule.common.solveBinariesWithBruteforce(rule, copy, fullBinary, hintValues[i], digitsRepeat, commonPossibleBinaries);
                if (copy[0] !== 0) { // if the hintValue is possible
                    newHintValues.push(hintValues[i]);
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            // update binaries
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return <NullFreeHintValues>newHintValues;
        },

        // NO BRUTEFORCE

        // VERIFY, SOLVE_HINT
        solveHint(rule: CommonSolveHintRule, binaries: number[], hintValues: NullFreeHintValues): NullFreeHintValues {
            // let newHintValue = rule.getHint(binaries);
            // if (hintValues.indexOf(newHintValue) === -1) {
            //     binaries[0] = 0;
            //     return [];
            // }
            // return [newHintValue];
            let newHintValue = rule.getHint(binaries);
            for (let i = 0; i < hintValues.length; i++) {
                if (hintValues[i] === newHintValue) {
                    return <NullFreeHintValues>[newHintValue];
                }
            }
            binaries[0] = 0;
            return [];
        },

        solveAll(rule: CommonSolveAllRule, binaries: number[], fullBinary: number, hintValues: NullFreeHintValues, parameters: any[]): NullFreeHintValues {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHintValues = [];
            for (let i = 0; i < hintValues.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);

                rule.solveBinaries(copy, fullBinary, hintValues[i], parameters);
                if (copy[0] !== 0) { // if the hintValue is possible
                    newHintValues.push(hintValues[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return <NullFreeHintValues>newHintValues;
        },
    }
}