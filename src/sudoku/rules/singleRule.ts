class SingleRule {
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

        solve(binaries: number[], hintValues: number[] | null, solveType: number, solveEven: boolean, solveOdd: boolean): number[] | null {
            let _this = SingleRule.evenOdd;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hintValues!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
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
    public static smallestbiggestGiven = {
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

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, isBiggest: boolean): number[] | null {
            let _this = SingleRule.smallestbiggestGiven;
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
                    Rule.clue.solveAllCommon(_this, binaries, fullBinary, hintValues!, [isBiggest]);
                    return null;
                default:
                    return null;
            }
        },
    }

    // hint tells you, that the binary is smaller or equal/bigger or equal
    // first binary tells you whether to use this clue - 1 means do use it, second binary is the correct binary, third you solve
    public static smallestbiggestGivenVariation = {
        solveHint(binaries: number[], fullBinary: number, hintValues: number[], isBiggest: boolean): number[] {
            if (BinaryUtils.countBits32(binaries[1]) !== 1) { // if the solution wasn't generated yet
                return hintValues;
            }
            if (hintValues.length > 1) {
                throw "hintValues.length must not be greater than 1 for smallestbiggestGivenVariation rule";
            }
            let correctValue = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            if ((isBiggest && correctValue > hintValues[0]) || ( !isBiggest && correctValue < hintValues[0])) { // if the hintValue isn't valid
                binaries[0] = 0b100;
                return hintValues;
            }
            if (binaries[0] !== 1) { // if this clue should not solve the binary
                return hintValues;
            }
            let binary = binaries[1];
            let mask = isBiggest ? ~(binary - 1) : binary | (binary - 1);
            let possibleBitHintValues = fullBinary & mask;
            let bitHintValues = BinaryUtils.numbersToBinary32(hintValues);
            let newBitHintValues = possibleBitHintValues & bitHintValues;
            let newHint = BinaryUtils.binary32ToNumbers(newBitHintValues);
            if (newHint.length === 0) {
                binaries[1] = 0;
                binaries[2] = 0;
            }
            return newHint;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {
            let isBiggest: boolean = parameters[0];
            if (BinaryUtils.countBits32(binaries[1]) !== 1) { // if the solution wasn't generated yet
                return;
            }
            let correctValue = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            if ((isBiggest && correctValue > hintValue) || ( !isBiggest && correctValue < hintValue)) { // if the hint isn't valid
                binaries[0] = 0b100;
                return;
            }
            if (binaries[0] !== 1) { // if this clue should not solve the binary
                binaries[0] = 2;
                return;
            }
            if (isBiggest) {
                let highestBit = 1 << (hintValue - 1);
                binaries[2] &= highestBit | (highestBit - 1);
            } else { // isSmallest
                let smallestBit = 1 << (hintValue - 1);
                binaries[2] &= ~(smallestBit - 1);
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, isBiggest: boolean): number[] | null {
            let _this = SingleRule.smallestbiggestGivenVariation;
            switch (solveType) {
                case (Rule.GET_HINT):
                    throw "Can't use smallestbiggestGivenVariation with non-default clues";
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, fullBinary, hintValues!, isBiggest);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hintValues![0], [isBiggest]);
                    return null;
                case (Rule.SOLVE_ALL):
                    Rule.clue.solveAllCommon(_this, binaries, fullBinary, hintValues!, [isBiggest]);
                    return null;
                default:
                    return null;
            }
        },
    }
}