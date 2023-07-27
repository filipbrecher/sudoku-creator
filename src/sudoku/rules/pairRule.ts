class PairRule {
    // region - always a pair of two cells
    
    
    
    // common is for greaterThanOrEqual, kropki, kropkiSquared, sum, difference, product, quotient, etc.
    private static solveAllCommon(solveBinaries: PairSolveBinaries, binaries: number[], hint: number[], digitsRepeat: boolean): number[] {
        let newBinaries = [0, 0];
        let newHint: number[] = [];
        for (let i = 0; i < hint.length; i++) {
            let copy = ArrayUtils.deepcopy(binaries);
            solveBinaries(copy, hint[i], digitsRepeat);
            if (copy[0] !== 0) {
                newHint.push(hint[i]);
                newBinaries[0] |= copy[0];
                newBinaries[1] |= copy[1];
            }
        }

        binaries[0] &= newBinaries[0];
        binaries[1] &= newBinaries[1];
        return newHint;
    }

    // no hint - digits aren't the same - antiknight, antiking, etc.
    public static anti = {
        solve(binaries: number[]): void {
            if (BinaryUtils.countBits32(binaries[0]) === 1) {
                binaries[1] &= ~binaries[0];
            }
            if (BinaryUtils.countBits32(binaries[1]) === 1) {
                binaries[0] &= ~binaries[1];
            }
        },
    }

    // no hint
    public static nonconsecutive = {
        solveOneWay(first: number, second: number, digitsRepeat: boolean): number {
            let bitCount = BinaryUtils.countBits32(first);
            if (bitCount === 1) {
                let firstBit = BinaryUtils.getFirstBit(first);
                let mask = firstBit << 1 | firstBit >>> 1;
                if ( !digitsRepeat) {
                    mask |= firstBit;
                }
                second &= ~mask;
            } else if (bitCount === 2) {
                let firstBit = BinaryUtils.getFirstBit(first);
                let secondBit = BinaryUtils.getFirstBit(first & ~firstBit);
                if (firstBit << 1 === secondBit && !digitsRepeat) {
                    second &= ~(firstBit | secondBit);
                } else if (firstBit << 2 === secondBit) {
                    second &= ~(firstBit << 1);
                }
            } else if (bitCount === 3 && !digitsRepeat) {
                if ((first & (first >>> 1) & (first >>> 2)) !== 0) {
                    second &= ~(BinaryUtils.getFirstBit(first) << 1);
                }
            }
            return second;
        },

        solve(binaries: number[], digitsRepeat: boolean): void {
            let first = binaries[0];
            let second = binaries[1];

            let _this = PairRule.nonconsecutive;
            let wasDifferent = true;
            while (wasDifferent) {
                let oldFirst = first;
                let oldSecond = second;
                second = _this.solveOneWay(oldFirst, oldSecond, digitsRepeat);
                first = _this.solveOneWay(second, oldFirst, digitsRepeat);
                if (oldFirst === first && oldSecond === second) {
                    wasDifferent = false;
                }
            }

            binaries[0] = first;
            binaries[1] = second;
        },
    }

    // with hint, 0 means nonconsecutive, 1 means consecutive
    public static consecutive = {
        getHint(binaries: number[]): number {
            return (binaries[0] << 1 === binaries[1]) || (binaries[1] << 1 === binaries[0]) ? 1 : 0;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 0) {
                PairRule.nonconsecutive.solve(binaries, digitsRepeat);
            } else {
                binaries[1] &= (binaries[0] << 1) | (binaries[0] >>> 1);
                binaries[0] &= (binaries[1] << 1) | (binaries[1] >>> 1);
            }
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.consecutive;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    }

    //with hint, -1 means the first one is smaller by exactly one, 0 means nonconsecutive, 1 means the first one is larger by exactly one
    public static greaterThanConsecutive = {
        getHint(binaries: number[]): number {
            if (binaries[0] === binaries[1] >> 1) {
                return -1;
            } else if (binaries[0] === binaries[1] << 1) {
                return 1;
            } else {
                return 0;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 0) {
                PairRule.nonconsecutive.solve(binaries, digitsRepeat);
            } else if (hintValue === -1) {
                binaries[1] &= (binaries[0] << 1);
                binaries[0] &= (binaries[1] >> 1);
            } else if (hintValue === 1) {
                binaries[1] &= (binaries[0] >> 1);
                binaries[0] &= (binaries[1] << 1);
            }
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.greaterThanConsecutive;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint, -1 means first is smaller, 0 is equal and 1 means the first one is larger
    public static greaterThanOrEqual = {
        getHint(binaries: number[]): number {
            if (binaries[0] === binaries[1]) {
                return 0;
            } else if (binaries[0] === 1 << 31 || (binaries[0] > binaries[1] && binaries[1] !== 1 << 31)) {
                return 1;
            } else {
                return -1;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean = true): void {
            if (hintValue === 0) {
                binaries[0] &= binaries[1];
                binaries[1] = binaries[0];
                return;
            } else if (hintValue === -1) {
                binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[0]) << 1) - 1)
                binaries[0] &= BinaryUtils.getLastBit(binaries[1]) - 1;
            } else if (hintValue === 1) {
                binaries[0] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
                binaries[1] &= BinaryUtils.getLastBit(binaries[0]) - 1;
            }
            if (binaries[1] === 0) {
                binaries[0] = 0;
            }
        },

        solve(binaries: number[], hint: number[] | null, solveType: number): number[] | null {
            let _this = PairRule.greaterThanOrEqual;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, true);
                default:
                    return null;
            }
        },
    }

    // with hint - 0 means nothing, 1 means difference of one, 2 means one is two times bigger
    public static kropki = {
        getHint(binaries: number[], determinate: boolean): number {
            let hint = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            hint |= (first === second + 1 || first + 1 === second) ? 1 : 0; // are consecutive
            hint |= (first === second * 2 || first * 2 === second) ? 2 : 0; // are double
            if (determinate) {
                return BinaryUtils.getRandomBit(hint);
            }
            return hint;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let hint = PairRule.kropki.getHint(binaries, false);
            if (hint < 3) {
                return hintValues.indexOf(hint) === -1 ? [] : [hint];
            } else if (hint === 3) {
                let possible = [];
                if (hintValues.indexOf(1) !== -1) {
                    possible.push(1);
                }
                if (hintValues.indexOf(2) !== -1) {
                    possible.push(2);
                }
                if (possible.length === 2) {
                    return [BinaryUtils.getRandomBit(3)];
                }
                return possible;
            }
            return [];
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 0) {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    for (let j = 0; j < second.length; j++) {
                        if (
                            first[i] === second[j] + 1 || first[i] + 1 === second[j] ||
                            first[i] === second[j] * 2 || first[i] * 2 === second[j] ||
                            ( !digitsRepeat && first[i] === second[j])
                        ) {
                            continue;
                        }
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= 1 << (second[j] - 1);
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            } else if (hintValue === 1) {
                binaries[1] &= (binaries[0] << 1) | (binaries[0] >>> 1);
                binaries[0] &= (binaries[1] << 1) | (binaries[1] >>> 1);
            } else if (hintValue === 2) {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    if (second.indexOf(first[i] * 2) !== -1) {
                        newSecond |= 1 << (first[i] * 2 - 1);
                    }
                    if (second.indexOf(first[i] / 2) !== -1) {
                        newSecond |= 1 << (first[i] / 2 - 1);
                    }
                }
                for (let i = 0; i < second.length; i++) {
                    if (first.indexOf(second[i] * 2) !== -1) {
                        newFirst |= 1 << (second[i] * 2 - 1);
                    }
                    if (first.indexOf(second[i] / 2) !== -1) {
                        newFirst |= 1 << (second[i] / 2 - 1);
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            }
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.kropki;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, true)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hint!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - 0 means nothing, 1 means either difference of one or one is two times bigger
    public static fadedKropki = {
        getHint(binaries: number[]): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let hasSymbol = first === second + 1 || first + 1 === second || first === second * 2 || first * 2 === second;
            return hasSymbol ? 1 : 0;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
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
                    let hasSymbol = one === two + 1 || one + 1 === two || one === two * 2 || one * 2 === two;
                    if ((hintValue === 0 && !hasSymbol) || (hintValue === 1 && hasSymbol)) {
                        newFirst |= 1 << (one - 1);
                        newSecond |= 1 << (two - 1);
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.fadedKropki;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - 0 means nothing, 1 means difference of two, 2 means one is three times bigger
    public static twoThreeKropki = {
        getHint(binaries: number[], determinate: boolean): number {
            let hint = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            hint |= (first === second + 2 || first + 2 === second) ? 1 : 0; // white
            hint |= (first === second * 3 || first * 3 === second) ? 2 : 0; // black
            if (determinate) {
                return BinaryUtils.getRandomBit(hint);
            }
            return hint;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let hint = PairRule.twoThreeKropki.getHint(binaries, false);
            if (hint < 3) {
                return hintValues.indexOf(hint) === -1 ? [] : [hint];
            } else if (hint === 3) {
                let possible = [];
                if (hintValues.indexOf(1) !== -1) {
                    possible.push(1);
                }
                if (hintValues.indexOf(2) !== -1) {
                    possible.push(2);
                }
                if (possible.length === 2) {
                    return [BinaryUtils.getRandomBit(3)];
                }
                return possible;
            }
            return [];
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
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

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.twoThreeKropki;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, true)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hint!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - 0 means nothing, 1 means difference of two, 2 means one is four times bigger
    public static doubleKropki = {
        getHint(binaries: number[]): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            if (first === second + 2 || first + 2 === second) {
                return 1;
            } else if (first === second * 4 || first * 4 === second) {
                return 2;
            }
            return 0;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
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
                            isValid = (one !== two + 2 && one + 2 !== two && one !== two * 4 && one * 4 !== two);
                        } else { // hintValue === 2
                            isValid = one === two * 4 || one * 4 === two;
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

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.doubleKropki;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - 0 1 2 is the same as in kropki, 4 means one is a square of the other one
    public static kropkiSquared = {
        getHint(binaries: number[], determinate: boolean): number {
            let hint = 0;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            hint |= (first === second + 1 || first + 1 === second) ? 1 : 0; // are consecutive
            hint |= (first === second * 2 || first * 2 === second) ? 2 : 0; // are double
            hint |= (first === second ** 2 || first ** 2 === second) ? 4 : 0; // are squares
            if (determinate) {
                return BinaryUtils.getRandomBit(hint);
            }
            return hint;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let hint = PairRule.kropkiSquared.getHint(binaries, false);
            if (hint < 3 || hint === 4) {
                return hintValues.indexOf(hint) === -1 ? [] : [hint];
            } else {
                let possible = [];
                if ((hint & 1) !== 0 && hintValues.indexOf(1) !== -1) {
                    possible.push(1);
                }
                if ((hint & 2) !== 0 && hintValues.indexOf(2) !== -1) {
                    possible.push(2);
                }
                if ((hint & 4) !== 0 && hintValues.indexOf(4) !== -1) {
                    possible.push(4);
                }
                if (possible.length > 1) {
                    return [ArrayUtils.getRandomElement(possible)];
                }
                return possible;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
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
                PairRule.kropki.solveBinaries(binaries, hintValue, digitsRepeat);
            }
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.kropkiSquared;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, true)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hint!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    public static romanIntersection = {
        getHint(binaries: number[]): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]);
            let second = BinaryUtils.getFirstBitShift(binaries[1]);
            return Rule.ROMAN_INTERSECTION_3232[first][second];
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToShifts(binaries[0]);
            let second = BinaryUtils.binary32ToShifts(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                let one = first[i];
                for (let j = 0; j < second.length; j++) {
                    let two = second[j];
                    if ( !digitsRepeat && one === two) {
                        continue;
                    }
                    if (Rule.ROMAN_INTERSECTION_3232[one][two] === hintValue) {
                        newFirst |= 1 << one;
                        newSecond |= 1 << two;
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.romanIntersection;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // XV, XVIXV, ...
    public static romanSum = {
        getHint(binaries: number[], sums: number[]): number {
            let sum = BinaryUtils.getFirstBitShift(binaries[0]) + BinaryUtils.getFirstBitShift(binaries[1]) + 2;
            if (sums.indexOf(sum) === -1) {
                return 0;
            }
            return sum;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean, sums: number[]): void {
            if (hintValue === 0) {
                let firstBitCount = BinaryUtils.countBits32(binaries[0]);
                let secondBitCount = BinaryUtils.countBits32(binaries[0]);
                let singleId = 0;
                let multipleId = 0;
                if (firstBitCount === 0) {
                    multipleId = 1;
                } else if (secondBitCount === 0) {
                    singleId = 1;
                } else {
                    return;
                }
                let single = BinaryUtils.getFirstBitShift(binaries[singleId]) + 1;
                let multiple = BinaryUtils.binary32ToNumbers(binaries[multipleId]);
                let newMultiple = 0;
                for (let i = 0; i < multiple.length; i++) {
                    let sum = single + multiple[i];
                    if (sums.indexOf(sum) === -1) {
                        if ( !digitsRepeat && single === multiple[i]) {
                            continue;
                        }
                        newMultiple |= 1 << (multiple[i] - 1);
                    }
                }
                if (newMultiple === 0) {
                    binaries[0] = 0;
                    return;
                }
                binaries[multipleId] = newMultiple;
            } else {
                let newFirst = 0;
                let newSecond = 0;
                for (let i = 0; i < hintValue - 1; i++) {
                    let first = 1 << i;
                    let second = 1 << (hintValue - i - 2);
                    if ((binaries[0] & first) !== 0 && (binaries[1] & second) !== 0) {
                        if ( !digitsRepeat && first === second) {
                            continue;
                        }
                        newFirst |= first;
                        newSecond |= second;
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            }
        },

        solveAll(binaries: number[], hint: number[], digitsRepeat: boolean, sums: number[]): number[] {
            let newBinaries = [0, 0];
            let newHint: number[] = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                PairRule.romanSum.solveBinaries(copy, hint[i], digitsRepeat, sums);
                if (copy[0] !== 0) {
                    newHint.push(hint[i]);
                    newBinaries[0] |= copy[0];
                    newBinaries[1] |= copy[1];
                }
            }

            binaries[0] &= newBinaries[0];
            binaries[1] &= newBinaries[1];
            return newHint;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean, sums: number[]): number[] | null {
            let _this = PairRule.romanSum;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, sums)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries, sums);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat, sums);
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, hint!, digitsRepeat, sums);
                default:
                    return null;
            }
        },
    }

    // with hint - the sum of two numbers
    public static sum = {
        getHint(binaries: number[]): number {
            return BinaryUtils.getFirstBitShift(binaries[0]) + BinaryUtils.getFirstBitShift(binaries[1]) + 2;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            let newFirst = 0;
            let newSecond = 0;
            for (let i = 0; i < hintValue - 1; i++) {
                let first = 1 << i;
                let second = 1 << (hintValue - i - 2);
                if ((binaries[0] & first) !== 0 && (binaries[1] & second) !== 0) {
                    if ( !digitsRepeat && first === second) {
                        continue;
                    }
                    newFirst |= first;
                    newSecond |= second;
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.sum;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - the difference of two numbers - can be zero if digitsRepeat === true
    public static difference = {
        getHint(binaries: number[]): number {
            let first = binaries[0];
            let second = binaries[1];
            if (first === second) {
                return 0;
            }
            while (first !== 0 && second !== 0) {
                first >>>= 1;
                second >>>= 1;
            }

            let hasBit = first === 0 ? second : first;
            return BinaryUtils.getFirstBitShift(hasBit) + 1;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            if ( !digitsRepeat && hintValue === 0) {
                binaries[0] = 0;
                return;
            }
            binaries[1] &= (binaries[0] << hintValue) | (binaries[0] >>> hintValue);
            binaries[0] &= (binaries[1] << hintValue) | (binaries[1] >>> hintValue);
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.difference
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - either the sum or the difference of two numbers
    public static sumOrDifference = {
        getHint(binaries: number[], determinate: boolean): number[] {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let hint = [first + second, first > second ? first - second : second - first];
            if (determinate) {
                return [ArrayUtils.getRandomElement(hint)];
            }
            return hint;
        },

        solveHint(binaries: number[], hint: number[]): number[] {
            let actualHint = PairRule.sumOrDifference.getHint(binaries, false);
            let possibleHints = [];
            for (let i = 0; i < hint.length; i++) {
                if (actualHint[0] === hint[i] || actualHint[1] === hint[i]) {
                    possibleHints.push(hint[i]);
                }
            }
            return possibleHints;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                let one = first[i];
                for (let j = 0; j < second.length; j++) {
                    let two = second[j];
                    if ( !digitsRepeat && one === two) {
                        continue;
                    }
                    if (one + two === hintValue || (one > two ? one - two : two - one) === hintValue) {
                        newFirst |= 1 << (one - 1);
                        newSecond |= 1 << (two - 1);
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.sumOrDifference;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return _this.getHint(binaries, true);
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hint!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // if the sum of the numbers is not larger than the largest number in fullBinary, then the hint is the sum, otherwise the hint is their difference
    public static sumThenDifference = {
        getHint(binaries: number[], fullBinary: number): number {
            let lastBit = BinaryUtils.getLastBit(fullBinary);
            let mask = (lastBit - 1) | lastBit;
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let sum = first + second;
            if (sum < 33 && (mask & (1 << (sum - 1))) !== 0) {
                return sum;
            } else {
                return first > second ? first - second : second - first;
            }
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
            let lastBit = BinaryUtils.getLastBit(fullBinary);
            let mask = (lastBit - 1) | lastBit;
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                let one = first[i];
                for (let j = 0; j < second.length; j++) {
                    let two = second[j];
                    if ( !digitsRepeat && one === two) {
                        continue;
                    }
                    let sum = one + two;
                    if (sum < 33 && (mask & (1 << (sum - 1))) !== 0) { // do sum
                        if (sum === hintValue) {
                            newFirst |= 1 << (one - 1);
                            newSecond |= 1 << (two - 1);
                        }
                    } else { // do difference
                        if ((one > two ? one - two : two - one) === hintValue) {
                            newFirst |= 1 << (one - 1);
                            newSecond |= 1 << (two - 1);
                        }
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = [0, 0];
            let newHint: number[] = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                PairRule.sumThenDifference.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                if (copy[0] !== 0) {
                    newHint.push(hint[i]);
                    newBinaries[0] |= copy[0];
                    newBinaries[1] |= copy[1];
                }
            }
            binaries[0] &= newBinaries[0];
            binaries[1] &= newBinaries[1];
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.sumThenDifference;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, fullBinary)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries, fullBinary);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - 0 means not true, 1 means true
    public static plusMinusLine = {
        getHint(binaries: number[], isPlus: boolean): number {
            let result = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let first = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[2]) + 1;
            if (isPlus) {
                return (first + second) === result ? 1 : 0;
            } else {
                if (first > second) {
                    return (first - second) === result ? 1 : 0;
                } else {
                    return (second - first) === result ? 1 : 0;
                }
            }
        },

        solveBinaries(firstNumber: number, binaries: number[], hintValue: number, digitsRepeat: boolean, isPlus: boolean): void {
            if (hintValue === 0) {
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                    let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                    let newSecond = 0;
                    for (let i = 0; i < second.length; i++) {
                        let isNotTrue = isPlus ? (first + second[i] !== firstNumber) : (first - second[i] !== firstNumber && second[i] - first !== firstNumber);
                        if (isNotTrue) {
                            if ( !digitsRepeat && first === second[i]) {
                                continue;
                            }
                            newSecond |= 1 << (second[i] - 1);
                        }
                    }
                    if (newSecond === 0) {
                        binaries[0] = 0;
                        return;
                    }
                    binaries[1] = newSecond
                } else if (BinaryUtils.countBits32(binaries[1]) === 1) {
                    let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                    let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                    let newFirst = 0;
                    for (let i = 0; i < first.length; i++) {
                        let isNotTrue = isPlus ? (second + first[i] !== firstNumber) : (second - first[i] !== firstNumber && first[i] - second !== firstNumber);
                        if (isNotTrue) {
                            if ( !digitsRepeat && second === first[i]) {
                                continue;
                            }
                            newFirst |= 1 << (first[i] - 1);
                        }
                    }
                    binaries[0] = newFirst
                }
            } else {
                if (isPlus) {
                    PairRule.sum.solveBinaries(binaries, firstNumber, digitsRepeat);
                } else {
                    PairRule.difference.solveBinaries(binaries, firstNumber, digitsRepeat);
                }
            }
        },

        solveAll(binaries: number[], hintValue: number, digitsRepeat: boolean, isPlus: boolean): void {
            let newBinaries = [0, 0, 0];
            for (let i = 0; i < 32; i++) {
                if ((binaries[0] & (1 << i)) === 0) {
                    continue;
                }
                let copy = [binaries[1], binaries[2]];
                PairRule.plusMinusLine.solveBinaries(i + 1, copy, hintValue, digitsRepeat, isPlus);
                if (copy[0] !== 0) {
                    newBinaries[0] |= 1 << i;
                    newBinaries[1] |= copy[0];
                    newBinaries[2] |= copy[1];
                }
            }
            binaries[0] &= newBinaries[0];
            binaries[1] &= newBinaries[1];
            binaries[2] &= newBinaries[2];
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean, isPlus: boolean): number[] | null {
            let _this = PairRule.plusMinusLine;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, isPlus)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries, isPlus);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveAll(binaries, hint![0], digitsRepeat, isPlus);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    }

    // with hint - the product of the two numbers
    public static product = {
        getHint(binaries: number[]): number {
            return (BinaryUtils.getFirstBitShift(binaries[0]) + 1) * (BinaryUtils.getFirstBitShift(binaries[1]) + 1);
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                if (hintValue % first[i] === 0) {
                    if (hintValue / first[i] > 32) {
                        continue;
                    }
                    for (let j = 0; j < second.length; j++) {
                        if (first[i] * second[j] === hintValue) {
                            if ( !digitsRepeat && first[i] === second[j]) {
                                continue;
                            }
                            newFirst |= 1 << (first[i] - 1);
                            newSecond |= 1 << (second[j] - 1);
                        }
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.product;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - the simplest form of the fraction first/second but the first is 100x so 17/31 would be saved as 1731
    // the fraction is always smaller or equal to one (smaller/larger)
    public static quotient = {
        getHint(binaries: number[]): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let smaller = first > second ? second : first;
            let bigger = first > second ? first : second;
            for (let i = 2; i <= smaller; i++) {
                if (smaller % i === 0 && bigger % i === 0) {
                    smaller = Math.round(smaller / i);
                    bigger = Math.round(bigger / i);
                    i -= 1;
                }
            }
            return smaller * 100 + bigger;
        },

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
            if (hintValue === 101 && !digitsRepeat) {
                binaries[0] = 0;
                return;
            }
            let numerator = Math.floor(hintValue / 100);
            let denominator = hintValue % 100;
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                for (let j = 0; j < second.length; j++) {
                    let smaller = first[i] > second[j] ? second[j] : first[i];
                    let bigger = first[i] > second[j] ? first[i] : second[j];
                    if ((smaller / numerator).toFixed(10) === (bigger / denominator).toFixed(10)) {
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= 1 << (second[j] - 1);
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.quotient;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return PairRule.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - 0 not desired(depending on doSquare and doPrime), 1 square, 2 prime - one of doSquare and doPrime must be true
    public static squarePrime = {
        getHint(binaries: number[], doSquare: boolean, doPrime: boolean): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            let joined: number;
            if (second < 10) {
                joined = first * 10 + second;
            } else {
                joined = first * 100 + second;
            }
            if ( !doSquare) { // doPrime only
                return ArrayUtils.indexOfNumberSorted(Rule.PRIMES_3232_DIGITS_REPEAT, joined) === -1 ? 0 : 2;
            } else if ( !doPrime) { // doSquare only
                return ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1 ? 0 : 1;
            } else { /// doSquare && doPrime
                if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) !== -1) {
                    return 1;
                } else if (ArrayUtils.indexOfNumberSorted(Rule.PRIMES_3232_DIGITS_REPEAT, joined) !== -1) {
                    return 2;
                } else {
                    return 0;
                }
            }
        },

        solveBinaries(binaries: number[], hintValue: number, doSquare: boolean, doPrime: boolean, digitsRepeat: boolean): void {
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            for (let i = 0; i < first.length; i++) {
                for (let j = 0; j < second.length; j++) {
                    let multiplier = second[j] < 10 ? 10 : 100;
                    let joined = first[i] * multiplier + second[j];
                    let isPossible = false;
                    if (hintValue === 0) {
                        if ( !doSquare) { // only doPrime
                            if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) === -1) {
                                isPossible = true;
                            }
                        } else if ( !doPrime) { // only doSquare
                            if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1) {
                                isPossible = true;
                            }
                        } else { // doSquare && doPrime
                            if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) === -1 &&
                                ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1) {
                                isPossible = true;
                            }
                        }
                    } else if (hintValue === 1) {
                        if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) !== -1) {
                            isPossible = true;
                        }
                    } else { // hintValue === 2
                        if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) !== -1) {
                            isPossible = true;
                        }
                    }
                    if (isPossible) {
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= 1 << (second[j] - 1);
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solveAll(binaries: number[], hint: number[], doSquare: boolean, doPrime: boolean, digitsRepeat: boolean): number[] {
            let newBinaries = [0, 0];
            let newHint: number[] = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                PairRule.squarePrime.solveBinaries(copy, hint[i], doSquare, doPrime, digitsRepeat);
                if (copy[0] !== 0) {
                    newHint.push(hint[i]);
                    newBinaries[0] |= copy[0];
                    newBinaries[1] |= copy[1];
                }
            }
            binaries[0] &= newBinaries[0];
            binaries[1] &= newBinaries[1];
            return newHint;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, doSquare: boolean, doPrime: boolean, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.squarePrime;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, doSquare, doPrime)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries, doSquare, doPrime);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], doSquare, doPrime, digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, hint!, doSquare, doPrime, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // with hint - 0 means the sum and product is more than 9, 1 means the sum is smaller than 10 and the product is bigger than 9,
    // 2 means the product is smaller than 10
    public static makodoku = {
        getHint(binaries: number[], maxSize: number): number {
            let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
            let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
            if (first * second <= maxSize) {
                return 2;
            } else if (first + second <= maxSize) {
                return 1;
            }
            return 0;
        },

        solveBinaries(binaries: number[], hintValue: number, maxSize: number, digitsRepeat: boolean): void {
            let newFirst = 0;
            let newSecond = 0;
            let first = BinaryUtils.binary32ToNumbers(binaries[0]);
            let second = BinaryUtils.binary32ToNumbers(binaries[1]);
            if (hintValue === 0) {
                for (let i = 0; i < first.length; i++) {
                    if (first[i] <= maxSize) {
                        for (let j = 0; j < second.length; j++) {
                            if (first[i] + second[j] > maxSize && first[i] * second[j] > maxSize) {
                                if ( !digitsRepeat && first[i] === second[j]) {
                                    continue;
                                }
                                newFirst |= 1 << (first[i] - 1);
                                newSecond |= 1 << (second[j] - 1);
                            }
                        }
                    } else {
                        newFirst |= 1 << (first[i] - 1);
                        newSecond |= binaries[1];
                    }
                }
            } else if (hintValue === 1) {
                for (let i = 0; i < first.length; i++) {
                    if (first[i] <= maxSize) {
                        for (let j = 0; j < second.length; j++) {
                            if (first[i] + second[j] <= maxSize && first[i] * second[j] > maxSize) {
                                if ( !digitsRepeat && first[i] === second[j]) {
                                    continue;
                                }
                                newFirst |= 1 << (first[i] - 1);
                                newSecond |= 1 << (second[j] - 1);
                            }
                        }
                    }
                }
            } else { // hintValue === 2;
                for (let i = 0; i < first.length; i++) {
                    if (first[i] <= maxSize) {
                        for (let j = 0; j < second.length; j++) {
                            if (first[i] * second[j] <= maxSize) {
                                if ( !digitsRepeat && first[i] === second[j]) {
                                    continue;
                                }
                                newFirst |= 1 << (first[i] - 1);
                                newSecond |= 1 << (second[j] - 1);
                            }
                        }
                    }
                }
            }
            binaries[0] = newFirst;
            binaries[1] = newSecond;
        },

        solveAll(binaries: number[], hint: number[], maxSize: number, digitsRepeat: boolean): number[] {
            let newBinaries = [0, 0];
            let newHint: number[] = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                PairRule.makodoku.solveBinaries(copy, hint[i], maxSize, digitsRepeat);
                if (copy[0] !== 0) {
                    newHint.push(hint[i]);
                    newBinaries[0] |= copy[0];
                    newBinaries[1] |= copy[1];
                }
            }

            binaries[0] &= newBinaries[0];
            binaries[1] &= newBinaries[1];
            return newHint;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, maxSize: number, digitsRepeat: boolean): number[] | null {
            let _this = PairRule.makodoku;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, maxSize)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries, maxSize);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hint![0], maxSize, digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, hint!, maxSize, digitsRepeat);
                default:
                    return null;
            }
        },
    }
}