import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { ConstraintCommon } from "../constraintCommon.js";
import { HintFormat, HintFormats } from "../hintFormat.js";
import { SolveType } from "../solveType.js";

// positions - 1, 2 - first or second of that parity
// types - 0 even or odd(gets chosen randomly), 1 odd, 2 even, 3 same parity, 4 other parity
// the order in which you enter positions and types is important, as the program is then able to easily
// know which number from a hint is even/odd etc.
// - for this reason you can't have repeating numbers in types!!! - AND type 0,  is incompatible with the other types
export const FirstSeen = {
    logic: {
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
                let newHintValues = FirstSeen.logic.getHint(binaries, positions, types, false);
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
            let hintBits = FirstSeen.logic.getHintBitsFromHintValue(hintValue);
            for (let i = 0; i < hintBits.length; i++) {
                let position = positions[i];
                let type = types[i];
                let hintBit = hintBits[i];
                let thisParityMask = BinaryUtils.getEvenBits(hintBit) === 0 ? BinaryUtils.getOddMask() : BinaryUtils.getEvenMask();
                let otherParityMask = ~thisParityMask;
                let fullThisParity = fullBinary & thisParityMask;
                let fullOtherParity = fullBinary & otherParityMask;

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
            switch (solveType) {
                case (SolveType.GET_HINT):
                    return FirstSeen.logic.getHint(binaries, positions, types, true);
                case (SolveType.VERIFY):
                case (SolveType.SOLVE_HINT):
                    return FirstSeen.logic.solveHint(binaries, hintValues!, positions, types);
                case (SolveType.SOLVE_BINARIES):
                    FirstSeen.logic.solveBinaries(binaries, fullBinary, hintValues![0], [digitsRepeat, positions, types]);
                    return null;
                case (SolveType.SOLVE_ALL):
                    return ConstraintCommon.solveAll(FirstSeen.logic, binaries, fullBinary, hintValues!, [digitsRepeat, positions, types]);
                default:
                    return null;
            }
        },
    },

    firstSeenEven: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [1], [2]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [1], [2]);
        },
    },

    secondSeenEven: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [2], [2]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [2], [2]);
        },
    },

    firstSeenOdd: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [1], [1]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [1], [1]);
        },
    },

    secondSeenOdd: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [2], [1]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [2], [1]);
        },
    },

    firstSeenEvenOrFirstOdd: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [1], [0]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [1], [0]);
        },
    },

    secondSeenEvenOrSecondOdd: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [2], [0]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [2], [0]);
        },
    },

    firstSeenEvenFirstOdd: {

        hint: <HintFormat>{kind: "numbers", order: "firstLowest", sorted: false, count: {min: 1, max: 2}, labels: ["first even", "first odd"]},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [1, 1], [2, 1]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [1, 1], [2, 1]);
        },
    },

    firstSeenEvenSecondOdd: {

        hint: <HintFormat>{kind: "numbers", order: "firstLowest", sorted: false, count: {min: 1, max: 2}, labels: ["first even", "second odd"]},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [1, 2], [2, 1]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [1, 2], [2, 1]);
        },
    },

    secondSeenEvenFirstOdd: {

        hint: <HintFormat>{kind: "numbers", order: "firstLowest", sorted: false, count: {min: 1, max: 2}, labels: ["second even", "first odd"]},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [2, 1], [2, 1]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [2, 1], [2, 1]);
        },
    },

    secondSeenEvenSecondOdd: {

        hint: <HintFormat>{kind: "numbers", order: "firstLowest", sorted: false, count: {min: 1, max: 2}, labels: ["second even", "second odd"]},
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [2, 2], [2, 1]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [2, 2], [2, 1]);
        },
    },

    secondSeenSameParity: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [2], [3]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [2], [3]);
        },
    },

    firstSeenOtherParity: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [1], [4]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [1], [4]);
        },
    },

    secondSeenOtherParity: {

        hint: HintFormats.positive,
        solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, false, [2], [4]);
        },
        solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
            return FirstSeen.logic.solve(binaries, fullBinary, hintValues, solveType, true, [2], [4]);
        },
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayLikeOutside(frame, region, hintValues, hintPos, false, false);
    },
};
