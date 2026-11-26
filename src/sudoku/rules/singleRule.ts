import { HintValues } from "../../model/types.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { Rule } from "./rule.js";

export class SingleRule {
    // region - one cell

    // 1 means odd, 2 means even
    public static evenOdd = {
        getHint(binaries: number[]): number {
            return BinaryUtils.getEvenBits(binaries[0]) === 0 ? 1 : 2;
        },

        solveBinaries(binaries: number[], hintValue: number, solveEven: boolean, solveOdd: boolean): void {
            if (hintValue === 1 && solveOdd) {
                binaries[0] = BinaryUtils.getOddBits(binaries[0]);
            } else if (hintValue === 2 && solveEven) {
                binaries[0] = BinaryUtils.getEvenBits(binaries[0]);
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number, solveEven: boolean, solveOdd: boolean): HintValues {
            let _this = SingleRule.evenOdd;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return Rule.common.solveHint(_this, binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], solveEven, solveOdd);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    }

    // hint tells you, that the binary is smaller or equal/bigger or equal
    public static lowerUpperEstimate = {
        getHint(binaries: number[], fullBinary: number, isBiggest: boolean): number {
            let binary = binaries[0];
            let mask = isBiggest ? ~(binary - 1) : binary | (binary - 1);
            let hintBit = BinaryUtils.getRandomBit(fullBinary & mask);
            return BinaryUtils.getFirstBitShift(hintBit) + 1;
        },

        solveHint(binaries: number[], fullBinary: number, hintValues: number[], isBiggest: boolean): number[] {
            let binary = binaries[0];
            let mask = isBiggest ? ~(binary - 1) : binary | (binary - 1);
            let possibleBitHintValues = fullBinary & mask;
            let bitHintValues = BinaryUtils.numbersToBinary32(hintValues);
            let newBitHintValues = possibleBitHintValues & bitHintValues;
            let newHintValues = BinaryUtils.binary32ToNumbers(newBitHintValues);
            if (newHintValues.length === 0) {
                binaries[0] = 0;
            }
            return newHintValues;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let isBiggest: boolean = parameters[0];
            if (isBiggest) {
                let highestBit = 1 << (hintValue - 1);
                binaries[0] &= highestBit | (highestBit - 1);
            } else { // isSmallest
                let smallestBit = 1 << (hintValue - 1);
                binaries[0] &= ~(smallestBit - 1);
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, isBiggest: boolean): HintValues {
            let _this = SingleRule.lowerUpperEstimate;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, fullBinary, isBiggest)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, fullBinary, hintValues!, isBiggest);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [isBiggest]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.common.solveAll(_this, binaries, fullBinary, hintValues!, [isBiggest]);
                default:
                    return null;
            }
        },
    }

    // hint tells you, that the binary is smaller or equal/bigger or equal
    // first binary tells you whether to use this clue - 1 means do use it, second binary is the correct binary, third you solve
    public static lowerUpperEstimateVariation = {
        verify(binaries: number[], fullBinary: number, hintValue: number, isBiggest: boolean): number[] | null {
            let binary = binaries[2];

            let hintBinary = 1 << (hintValue - 1);
            let mask = isBiggest ? hintBinary | hintBinary - 1 : ~(hintBinary - 1);
            if ((binary & mask) === 0) {
                binaries[2] = 0;
                return [];
            }

            return null;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let isBiggest: boolean = parameters[0];

            let hintBinary = 1 << (hintValue - 1);
            let mask = isBiggest ? hintBinary | hintBinary - 1 : ~(hintBinary - 1);
            binaries[2] &= mask;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, isBiggest: boolean): HintValues {
            let _this = SingleRule.lowerUpperEstimateVariation;
            if (hintValues === null) {
                throw "HintValues is null in lowerUpperEstimateVariation.";
            }
            let hintValue = hintValues[0];

            if (BinaryUtils.countBits32(binaries[0]) !== 1) { // skip this clue
                binaries[0] = 0b10;
            }
            if (binaries[0] === 0b10) {
                return null;
            }
            let solutionBinary = binaries[1];
            if (BinaryUtils.countBits32(solutionBinary) !== 1) { // does not have solution
                return null;
            }
            let solutionValue = BinaryUtils.getFirstBitShift(solutionBinary) + 1;
            if ((isBiggest && hintValue < solutionValue) || ( !isBiggest && hintValue > solutionValue)) { // hint impossible for the solution
                binaries[0] = 0b10;
                return null;
            }
            switch (solveType) {
                case (Rule.GET_HINT):
                    throw "Can't use lowerUpperEstimateVariation with non-default clues";
                case (Rule.VERIFY):
                    if (hintValues!.length > 1) {
                        throw "hintValues.length must not be greater than 1 for lowerUpperEstimateVariation rule";
                    }
                    return _this.verify(binaries, fullBinary, hintValue, isBiggest);
                case (Rule.SOLVE_HINT):
                    throw "Solve hint solve type should not be able to be called on lowerUpperEstimateVariation rule.";
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValue, [isBiggest]);
                    return null;
                case (Rule.SOLVE_ALL):
                    throw "LowerUpperEstimateVariation cannot have more than one hintValue.";
                default:
                    return null;
            }
        },
    }
}