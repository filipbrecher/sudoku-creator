class LineRule {
    // region - a line of cells which is considered to be in order (but the order may not matter for some rules), has length bigger than 1
    
    
    
    // the hint tells you how many skyscrapers are seen, where a skyscraper is visible only if all the preceding skyscrapers are smaller
    public static skyscraper = {
        getHint(binaries: number[]): number {
            let highest = -1;
            let hint = 0;
            for (let i = 0; i < binaries.length; i++) {
                if (binaries[i] > highest) {
                    highest = binaries[i];
                    hint += 1;
                } else if (binaries[i] === 1 << 31) {
                    return hint + 1;
                }
            }
            return hint;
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
            if (possible === null) {
                possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
            } else {
                // check if the hint has any solution
                let solution = Rule.clue.solveBruteforceCommon(
                    binaries, fullBinary, hintValue, digitsRepeat, LineRule.skyscraper.getHint, LineRule.skyscraper.assessHintLimit
                );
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
                        let solution = Rule.clue.solveBruteforceCommon(
                            copy, fullBinary, hintValue, digitsRepeat, LineRule.skyscraper.getHint, LineRule.skyscraper.assessHintLimit
                        );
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);

                // get all possible binaries for a hint;
                LineRule.skyscraper.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
                if (copy[0] !== 0) { // if the hint is possible
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            // update binaries
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.skyscraper;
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
                    return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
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
            let possibleHintVals = LineRule.skyscraperVisible.getHint(binaries, false);
            let commonHint: number[] = [];
            let i = 0;
            let j = 0;
            while (i < possibleHintVals.length && j < hintValues.length) {
                if (possibleHintVals[i] < hintValues[j]) {
                    i++;
                } else if (possibleHintVals[i] > hintValues[j]) {
                    j++;
                } else {
                    commonHint.push(possibleHintVals[i]);
                    i++;
                    j++;
                }
            }
            return commonHint;
        },

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);

                LineRule.skyscraperVisible.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                if (copy[0] !== 0) { // if the hint is possible
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.skyscraperVisible;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return _this.getHint(binaries, true);
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hint!);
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
            if (hintValue === 0) {
                LineRule.thermometer.solve(binaries);
                for (let i = 0; i < binaries.length; i++) {
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        break;
                    }
                }
                return;
            }
            if (possible === null) {
                possible = ArrayUtils.createArray1d(binaries.length, 0);
            } else {
                // check if the hint has any solution
                let solution = Rule.clue.solveBruteforceCommon(
                    binaries, fullBinary, hintValue, digitsRepeat, LineRule.skyscraperFirstHidden.getHint, LineRule.skyscraperFirstHidden.assessHintLimit
                );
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
                        let solution = Rule.clue.solveBruteforceCommon(
                            copy, fullBinary, hintValue, digitsRepeat, LineRule.skyscraperFirstHidden.getHint, LineRule.skyscraperFirstHidden.assessHintLimit
                        );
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);

                LineRule.skyscraperFirstHidden.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
                if (copy[0] !== 0) {
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.skyscraperFirstHidden;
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
                    return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
            possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible

            let toCheck = ArrayUtils.deepcopy(binaries); // we remove bits to make sure we went through all of them
            for (let i = 0; i < toCheck.length; i++) {
                while (toCheck[i] !== 0) {
                    let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                    toCheck[i] &= ~nextBit;
                    // console.log("toCheck", toCheck[i], nextBit);
                    if ((possible[i] & nextBit) === 0) {
                        let copy = ArrayUtils.deepcopy(binaries);
                        copy[i] = nextBit;
                        // console.log("trying", copy);
                        let solution = Rule.clue.solveBruteforceCommon(
                            copy, fullBinary, hintValue, digitsRepeat, LineRule.xSkyscraperVisible.getHint, LineRule.xSkyscraperVisible.assessHintLimit
                        );

                        if (solution[0] === 0) { // unsuccessful
                            binaries[i] &= ~nextBit;
                        } else { // successful
                            // console.log("-adding before", possible);
                            for (let j = 0; j < solution.length; j++) {
                                possible[j] |= solution[j];
                            }
                            // console.log("       after", possible);
                        }
                    }
                }
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.xSkyscraperVisible;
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
            if (possible === null) {
                possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
            } else {
                // check if the hint has any solution
                let solution = Rule.clue.solveBruteforceCommon(
                    binaries, fullBinary, hintValue, digitsRepeat, LineRule.xSum.getHint, LineRule.xSum.assessHintLimit
                );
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
                        let solution = Rule.clue.solveBruteforceCommon(
                            copy, fullBinary, hintValue, digitsRepeat, LineRule.xSum.getHint, LineRule.xSum.assessHintLimit
                        );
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.xSum.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
                if (copy[0] !== 0) {
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.xSum;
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
                    return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // the hint is the sum of all the numbers in front of the first number of the opposite parity (to the first number)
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
            if (possible === null) {
                possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
            } else {
                // check if the hint has any solution
                let solution = Rule.clue.solveBruteforceCommon(
                    binaries, fullBinary, hintValue, digitsRepeat, LineRule.evenOddSum.getHint, LineRule.evenOddSum.assessHintLimit
                );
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
                        let solution = Rule.clue.solveBruteforceCommon(
                            copy, fullBinary, hintValue, digitsRepeat, LineRule.evenOddSum.getHint, LineRule.evenOddSum.assessHintLimit
                        );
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.evenOddSum.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
                if (copy[0] !== 0) {
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.evenOddSum;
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
                    return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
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

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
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

        solveAll(binaries: number[], hint: number[], digitsRepeat: boolean): number[] {
            if (hint.length === 3) {
                return hint;
            }
            let newBinaries = [0, 0, 0];
            let newHint: number[] = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.rossini.solveBinaries(binaries, hint[i], digitsRepeat);
                if (copy[0] !== 0) {
                    newHint.push(hint[i]);
                    for (let j = 0; j < 3; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < 3; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.rossini;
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

                    return _this.solveAll(binaries, hint!, digitsRepeat);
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.xPositionValue.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                if (copy[0] !== 0) { // if the hint is possible
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.xPositionValue;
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
                    return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // the hint tells you two(or one if at the edge) numbers that are next to the middle number
    // saved like this: 1203 = 12, 3 - 0 as a hint is not possible
    public static nextToSmallBig = {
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
                throw "Can't use nextToSmallBig rule with regions that may not contain the middle number.";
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

        solveHint(binaries: number[], middleBit: number, hint: number[]): number[] {
            let possibleHintValues: number[][] = [];
            for (let i = 0; i < binaries.length; i++) {
                if (binaries[i] === middleBit) {
                    let hintValues = [];
                    if (i !== 0) {
                        hintValues.push(BinaryUtils.getFirstBitShift(binaries[i - 1]) + 1);
                    }
                    if (i !== binaries.length - 1) {
                        hintValues.push(BinaryUtils.getFirstBitShift(binaries[i + 1]) + 1);
                    }
                    ArrayUtils.sortNumbers(hintValues);
                    possibleHintValues.push(hintValues);
                }
            }
            let possibleHints: number[] = [];
            for (let i = 0; i < hint.length; i++) {
                let nextHintValue = hint[i];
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
                    possibleHints.push(hint[i]);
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
                binaries[0] = 0;
                return;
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

        solveBinaries(binaries: number[], middleBit: number, hintValue: number, digitsRepeat: boolean): void {
            let binaryValues = [];
            let hintValueCopy = hintValue;
            while (hintValueCopy !== 0) {
                binaryValues.push(1 << (hintValueCopy % 100 - 1));
                hintValueCopy = Math.floor(hintValueCopy / 100);
            }
            if (binaryValues.length === 1) { // is at the edge
                LineRule.nextToSmallBig.solveEdges(binaries, middleBit, binaryValues[0], digitsRepeat)
            } else { // is in the middle
                LineRule.nextToSmallBig.solveInMiddle(binaries, middleBit, binaryValues, digitsRepeat);
            }
        },

        solveAll(binaries: number[], middleBit: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.nextToSmallBig.solveBinaries(copy, middleBit, hint[i], digitsRepeat);
                if (copy[0] !== 0) { // if the hint is possible
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean, isSmall: boolean): number[] | null {
            let _this = LineRule.nextToSmallBig;
            let middleBit = isSmall ? BinaryUtils.getFirstBit(fullBinary) : BinaryUtils.getLastBit(fullBinary);
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, middleBit)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, middleBit, hint!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, middleBit, hint![0], digitsRepeat);
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, middleBit, hint!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // the hint tells you the numbers that appear in the region (3 cells), saved like this: 120305 = 12, 3, 5 or 104 = 1, 4
    public static outside = {
        getHint(binaries: number[], determinate: boolean): number {
            let hint = [];
            for (let i = 0; i < binaries.length; i++) {
                let next = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                if (hint.indexOf(next) === -1) {
                    hint.push(next);
                }
            }
            if (determinate) {
                let hintCount = Math.floor(Math.random() * hint.length) + 1;
                if (hintCount === 1) {
                    return(ArrayUtils.getRandomElement(hint));
                } else if (hintCount === 2) {
                    if (hint.length === 2) {
                        return hint[0] * 100 + hint[1];
                    }
                    let ommited = Math.floor(Math.random() * 3);
                    let multiplier = 1;
                    let hintValue = 0;
                    for (let i = 0; i < 3; i++) {
                        if (i !== ommited) {
                            hintValue += hint[i] * multiplier;
                            multiplier *= 100;
                        }
                    }
                    return hintValue;
                }
            }
            let multiplier = 100;
            let hintValue = hint[0];
            for (let i = 1; i < hint.length; i++) {
                hintValue += hint[i] * multiplier;
                multiplier *= 100;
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

        solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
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
                RegionRule.normal.solve(Solver.flags.BASIC_STRATEGY, binaries, commonMask);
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

        solveAll(binaries: number[], hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.outside.solveBinaries(copy, hint[i], digitsRepeat);
                if (copy[0] !== 0) { // if the hint is possible
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.outside;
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
                    return _this.solveAll(binaries, hint!, digitsRepeat);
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
        getHint(binaries: number[], positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): number[] {
            if (types[0] === 0) {
                let hint = [];
                let position = positions[0];
                let masks = [BinaryUtils.getOddMask(), BinaryUtils.getEvenMask()];
                for (let i = 0; i < 2; i++) {
                    let count = 0;
                    for (let j = 0; j < binaries.length; j++) {
                        if ((binaries[j] & masks[i]) !== 0) {
                            count++;
                        }
                        if (count === position) {
                            hint.push(BinaryUtils.getFirstBitShift(binaries[j]) + 1);
                            break;
                        }
                    }
                }
                if (hint.length === 0) {
                    binaries[0] = 0;
                }
                return hint;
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
                        binaries[0] = 0;
                        return [];
                    }
                }
                let multiplier = 1;
                let hint = 0;
                for (let i = 0; i < values.length; i++) {
                    hint += values[i] * multiplier;
                    multiplier *= 100;
                }
                return [hint];
            }
        },

        solveHint(binaries: number[], hint: number[], positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): number[] {
            if (types[0] === 0) {
                let newHints = [];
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
                            if (hint.indexOf(number) !== -1) {
                                newHints.push(number);
                            }
                            break;
                        }
                    }
                }
                if (newHints.length === 0) {
                    binaries[0] = 0;
                }
                return newHints;
            } else {
                let newHint = LineRule.firstSeenVariant.getHint(binaries, positions, types);
                if (newHint.length === 0 || hint!.indexOf(newHint[0]) === -1) {
                    binaries[0] = 0;
                    return [];
                }
                return newHint;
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): void {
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean, positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.firstSeenVariant.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, positions, types);
                if (copy[0] !== 0) { // if the hint is possible
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(
            binaries: number[], fullBinary: number, hint: number[] | null, solveType: number,
            digitsRepeat: boolean, positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]
        ): number[] | null {
            let _this = LineRule.firstSeenVariant;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return _this.getHint(binaries, positions, types);
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hint!, positions, types);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat, positions, types);
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat, positions, types);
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, countEven: boolean): void {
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], countEven: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.countTheParityOnes.solveBinaries(copy, fullBinary, hint[i], countEven);
                if (copy[0] !== 0) { // if the hint is possible
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, countEven: boolean): number[] | null {
            let _this = LineRule.countTheParityOnes;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries, countEven)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHint = _this.getHint(binaries, countEven);
                    if (hint!.indexOf(newHint) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHint];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, fullBinary, hint![0], countEven);
                    return null;
                case (Rule.SOLVE_ALL):
                    return _this.solveAll(binaries, fullBinary, hint!, countEven);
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

        solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
            if (digitsRepeat) {
                if (hintValue > binaries.length) {
                    binaries[0] = 0;
                    return;
                } else if (hintValue === binaries.length) {
                    RegionRule.normal.solve(Solver.flags.BASIC_STRATEGY, binaries, fullBinary);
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
                    RegionRule.normal.solve(Solver.flags.BASIC_STRATEGY, binaries, common);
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                LineRule.countDifferentOnes.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                if (copy[0] !== 0) { // if the hint is possible
                    newHint.push(hint[i])
                    for (let j = 0; j < copy.length; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }
            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.countDifferentOnes;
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
                    return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                default:
                    return null;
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
                LineRule.countDifferentOnes.solveBinaries(binaries, fullBinary, firstNumber, digitsRepeat);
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

        solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): void {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < 32; i++) {
                if ((binaries[0] & (1 << i)) === 0) {
                    continue;
                }
                let copy = [];
                for (let i = 1; i < binaries.length; i++) {
                    copy.push(binaries[i]);
                }
                LineRule.japaneseArrow.solveBinaries(i + 1, copy, fullBinary, hint[0], digitsRepeat);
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

        solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.japaneseArrow;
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
                    _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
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

        solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = LineRule.detection;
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
                    return null;
                default:
                    return null;
            }
        },
    }
}