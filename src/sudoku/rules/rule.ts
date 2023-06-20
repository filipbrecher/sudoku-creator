class Rule {

    // CLUE
    public static IMPOSSIBLE = -1; // no possible solution
    private static VERIFY = 0; // is already solved
    private static GET_HINT = 1; // binaries are all known and there are no hint restrictions
    private static SOLVE_HINT = 2; // binaries are all known, and we have multiple hint values
    private static SOLVE_BINARIES = 3; // we know the hint and want to solve binaries
    private static SOLVE_ALL = 4; // we know some binaries and have multiple hint values

    public static flags = {
        BASIC_STRATEGY: 0,
        NORMAL_DOUBLE: 1,
        NORMAL_TRIPLE: 1 << 1,
        DIGITS_CAN_REPEAT: 1 << 2, // for skyscraper, killer and other such clues with hints
    }

    public static doNothing(flags: number, binaries: number[], maxBinary: number, hint: number[] | null = null): null {
        return null;
    }

    // returning null means that no hint values changed
    // has a hint
    public static clue = {
        getSolveType(binaries: number[], fullBinary: number, hint: number[] | null): number {
            // todo - only works with N binaries with the possible values of 1-N
            let binariesAreKnown = true;
            for (let i = 0; i < binaries.length; i++) {
                let bitCount = BinaryUtils.countBits32(binaries[i])
                if (bitCount === 0) {
                    return Rule.IMPOSSIBLE;
                }
                binariesAreKnown = bitCount === 1 ? binariesAreKnown : false;
            }
            if (hint !== null && hint.length === 0) { // no possible hint
                return Rule.IMPOSSIBLE;
            }

            if (hint === null) { // if hint is null, then binaries must be known (clue is non-default with hints saved in object)
                if ( !binariesAreKnown) {
                    throw "UnreachableStateError: Binaries are not all known and hint === null, calling to solve." +
                    "By the time we call a non-default clue with a hint saved in the object, all binaries should be solved(solution found).";
                }
                return Rule.GET_HINT;
            } else if (binariesAreKnown) {
                if (hint.length > 1) { // get a hint
                    return Rule.SOLVE_HINT;
                }
            } else { // !binariesAreKnown
                if (hint.length === 1) { // we know the hint but no binaries
                    return Rule.SOLVE_BINARIES;
                } else { // hint.length > 1 - we know some hints and some binaries
                    return Rule.SOLVE_ALL;
                }
            }
            return Rule.VERIFY;
        },

        // region - first one is the closest to the hint, the last one is the furthest, region has to have length >= 2
        skyscraper: {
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

            solveBruteforce(binaries: number[], hintValue: number, flags: number): number[] { // bruteforce until we find a solution
                let copy = ArrayUtils.deepcopy(binaries);

                let extraBitCount = BinaryUtils.countExtraBits32(copy);
                if ((flags & Rule.flags.DIGITS_CAN_REPEAT) === 0) { // solve
                    let previousBitCount = null;
                    while (previousBitCount !== extraBitCount) {
                        Rule.region.normal.solveNakedSingle(copy);
                        // Rule.region.normal.solveHiddenSingle(copy, null); // Feels like this makes it a bit slower
                        previousBitCount = extraBitCount;
                        extraBitCount = BinaryUtils.countExtraBits32(copy);
                    }
                }

                if (extraBitCount === -1) {
                    return [0]
                } else if (extraBitCount === 0) {
                    if (Rule.clue.skyscraper.getHint(copy) === hintValue) {
                        return copy;
                    } else {
                        return [0];
                    }
                } else {
                    let [minHint, maxHint] = Rule.clue.skyscraper.getHintLimit(copy);
                    if (hintValue < minHint || hintValue > maxHint) {
                        return [0];
                    }

                    let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                    let before = copy[choice];
                    let bitCount = BinaryUtils.countBits32(copy[choice]);
                    for (let i = 0; bitCount > 0; i++) {
                        if ((copy[choice] & 1 << i) !== 0) {
                            copy[choice] = 1 << i;

                            // console.log("   copy", copy[choice], choice);
                            let solution = Rule.clue.skyscraper.solveBruteforce(copy, hintValue, flags);
                            // console.log(" return");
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

            solveBinaries(binaries: number[], hintValue: number, flags: number, possible: number[] | null = null): void {
                if (possible === null) {
                    possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
                } else {
                    // check if the hint has any solution
                    let solution = Rule.clue.skyscraper.solveBruteforce(binaries, hintValue, flags);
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
                            let solution = Rule.clue.skyscraper.solveBruteforce(copy, hintValue, flags);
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

            solveAll(binaries: number[], hint: number[], flags: number): void {
                // todo - possibly not allow to solve this if there are too many hintValues
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);

                    // get all possible binaries for a hint;
                    Rule.clue.skyscraper.solveBinaries(copy, hint[i], flags, commonPossibleBinaries);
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
                // console.log("BEFORE", hint);
                // update hintValues
                let length = hint.length;
                while (hint.length > 0) {
                    hint.pop()
                }
                for (let i = 0; i < newHint.length; i++) {
                    hint.push(newHint[i]);
                }
                // console.log("   AFTER", hint);
            },

            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                let _this = Rule.clue.skyscraper;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) { // correct hint doesn't match possible hint values
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], flags);
                        return null;
                    case (Rule.SOLVE_ALL):
                        _this.solveAll(binaries, hint!, flags);
                        return hint;
                    default: // should never happen
                        return null;
                }
            }
        },

        // isDefault must be false, hint is either 0 or 1
        xSkyscraperVisible: {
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

            solveBruteforce(binaries: number[], hintValue: number, flags: number): number[] { // bruteforce until we find a solution
                let copy = ArrayUtils.deepcopy(binaries);

                let extraBitCount = BinaryUtils.countExtraBits32(copy);
                if ((flags & Rule.flags.DIGITS_CAN_REPEAT) === 0) { // solve
                    let previousBitCount = null;
                    while (previousBitCount !== extraBitCount) {
                        Rule.region.normal.solveNakedSingle(copy);
                        // Rule.region.normal.solveHiddenSingle(copy, null); // Feels like this makes it a bit slower
                        previousBitCount = extraBitCount;
                        extraBitCount = BinaryUtils.countExtraBits32(copy);
                    }
                }

                if (extraBitCount === -1) {
                    return [0]
                } else if (extraBitCount === 0) {
                    if (Rule.clue.xSkyscraperVisible.getHint(copy) === hintValue) {
                        return copy;
                    } else {
                        return [0];
                    }
                } else {
                    let [minHint, maxHint] = Rule.clue.skyscraper.getHintLimit(copy);
                    if (hintValue === 0) {
                        if (minHint === maxHint && 1 << (minHint - 1) === copy[0]) {
                            // console.log("NO 1");
                            // console.log("  ", copy[0], minHint, maxHint, "   ", 1 << (minHint - 1), 1 << (maxHint - 1));
                            return [0];
                        }
                    } else { // hintValue === 1
                        let matches = false;
                        let leftValues = copy[0];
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
                            // console.log("NO 2");
                            // console.log("  ", copy[0], minHint, maxHint, "   ", minHintValue, maxHintValue);
                            return [0];
                        }
                    }
                    // console.log("YES");

                    let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                    let before = copy[choice];
                    let bitCount = BinaryUtils.countBits32(copy[choice]);
                    for (let i = 0; bitCount > 0; i++) {
                        if ((copy[choice] & 1 << i) !== 0) {
                            copy[choice] = 1 << i;

                            // console.log("   copy", copy[choice], choice);
                            let solution = Rule.clue.xSkyscraperVisible.solveBruteforce(copy, hintValue, flags);
                            // console.log(" return");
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

            solveBinaries(binaries: number[], hintValue: number, flags: number, possible: number[] | null = null): void {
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
                            let solution = Rule.clue.xSkyscraperVisible.solveBruteforce(copy, hintValue, flags);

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

            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                let _this = Rule.clue.xSkyscraperVisible;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) { // correct hint doesn't match possible hint values
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        // console.log("BEFORE", hint![0], binaries);
                        _this.solveBinaries(binaries, hint![0], flags);
                        // console.log("   AFTER", hint![0], binaries);
                        return null;
                    case (Rule.SOLVE_ALL): // if we don't know the hintValues (0 or 1) - then literally anything can be anywhere
                        return null;
                    default: // should never happen
                        return null;
                }
            }
        },

        killer : {
            // TODO add killer (flags either BASIC_STRATEGY or CAN_REPEAT)
        },
    }

    // no hint
    public static region = {
        // region - cells can be in any order
        normal: {
            solveNakedSingle(binaries: number[]): void {
                let once = 0;
                let multiple = 0;
                for (let i = 0; i < binaries.length; i++) {
                    if (BinaryUtils.has1Bit32(binaries[i])) {
                        multiple |= once & binaries[i];
                        once |= binaries[i];
                    }
                }

                if (multiple !== 0) {
                    // console.log("WRONG WRONG");
                    // console.log("bins", binaries);
                    binaries[0] = 0;
                    return;
                }

                for (let i = 0; i < binaries.length; i++) {
                    if ( !BinaryUtils.has1Bit32(binaries[i])) {
                        binaries[i] &= ~once;
                    }
                }
            },

            solveHiddenSingle(binaries: number[], fullBinary: number | null): void {
                let once = 0;
                let multiple = 0;
                for (let i = 0; i < binaries.length; i++) {
                    multiple |= once & binaries[i];
                    once |= binaries[i];
                }

                let hidden = once & ~multiple;

                for (let i = 0; i < binaries.length; i++) {
                    let newBinary = hidden & binaries[i]
                    if (newBinary !== 0) {
                        if ( !BinaryUtils.has1Bit32(newBinary)) {
                            binaries[0] = 0;
                            return;
                        }
                        binaries[i] = newBinary;
                    }
                }

                // check, if a number can't be anywhere
                if (fullBinary !== null && (fullBinary & ~once) !== 0) {
                    binaries[0] = 0;
                }
            },

            solveNakedDouble(binaries: number[]): void {

                let once = new Set<number>();
                let twice = new Set<number>();
                let multiple = false;
                for (let i = 0; i < binaries.length; i++) {
                    let binary = binaries[i]
                    if (BinaryUtils.countBits32(binary) === 2) {
                        if (twice.has(binary)) {
                            multiple = true;
                        } else if (once.has(binary)) {
                            twice.add(binary);
                        } else {
                            once.add(binary);
                        }
                    }
                }

                if (multiple) {
                    // console.log("MULTIPLE double naked");
                    // console.log("  -", binaries);
                    binaries[0] = 0;
                    return;
                }

                twice.forEach(
                    (value: number) => {
                        for (let i = 0; i < binaries.length; i++) {
                            if (value !== binaries[i]) {
                                binaries[i] &= ~value;
                            }
                        }
                    }
                );
            },

            solveHiddenDouble(binaries: number[]): void {
                BinaryUtils.diagonallyReflectBits32Array1d(binaries);
                Rule.region.normal.solveNakedDouble(binaries);
                BinaryUtils.diagonallyReflectBits32Array1d(binaries);
            },

            // assumes that naked single and double have been solved
            solveNakedTriple(binaries: number[]): void {let once = new Set<number>();
                let twice = new Set<number>();
                let thrice = new Set<number>();
                let multiple = false;
                for (let i = 0; i < binaries.length; i++) {
                    let bitCount = BinaryUtils.countBits32(binaries[i]);
                    if (bitCount === 2 || bitCount === 3) {
                        thrice.forEach(
                            (value: number) => {
                                if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                    multiple = true;
                                }
                            }
                        );
                        twice.forEach(
                            (value: number) => {
                                if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                    thrice.add(value);
                                }
                            }
                        );
                        once.forEach(
                            (value: number) => {
                                if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                    twice.add(value | binaries[i]);
                                }
                            }
                        );
                        once.add(binaries[i]);
                    }
                }

                if (multiple) {
                    // console.log("MULTIPLE triple naked");
                    // console.log("  -", binaries);
                    binaries[0] = 0;
                    return;
                }

                thrice.forEach(
                    (value: number) => {
                        for (let i = 0; i < binaries.length; i++) {
                            if (BinaryUtils.countBits32(value | binaries[i]) !== 3) {
                                binaries[i] &= ~value;
                            }
                        }
                    }
                );
            },

            solveHiddenTriple(binaries: number[]): void {
                BinaryUtils.diagonallyReflectBits32Array1d(binaries);
                Rule.region.normal.solveNakedTriple(binaries);
                BinaryUtils.diagonallyReflectBits32Array1d(binaries);
            },

            solve(flags: number, binaries: number[], fullBinary: number): void {
                let bitCount = BinaryUtils.countBits32(fullBinary);

                let _this = Rule.region.normal;
                if (bitCount < binaries.length) {
                    // todo
                } else if (bitCount > binaries.length) {
                    // todo
                } else { // normal case
                    _this.solveHiddenSingle(binaries, fullBinary);
                    _this.solveNakedSingle(binaries);
                    if ((flags & (Rule.flags.NORMAL_DOUBLE | Rule.flags.NORMAL_TRIPLE)) !== 0) {
                        _this.solveHiddenDouble(binaries);
                        _this.solveNakedDouble(binaries);
                    }
                    if ((flags & Rule.flags.NORMAL_TRIPLE) !== 0) {
                        _this.solveHiddenTriple(binaries);
                        _this.solveNakedTriple(binaries);
                    }
                }
            }
        },
    }

    // no hint
    // region - always a pair of two adjacent cells
    public static orthogonal = {
        nonconsecutive: {
            solveOneWay(first: number ,second: number): number {
                let bitCount = BinaryUtils.countBits32(first);
                if (bitCount === 1) {
                    let firstBit = BinaryUtils.getFirstBit(first);
                    let mask = firstBit | firstBit << 1 | firstBit >> 1;
                    second &= ~mask;
                } else if (bitCount === 2) {
                    let firstBit = BinaryUtils.getFirstBit(first);
                    let secondBit = BinaryUtils.getFirstBit(first & ~firstBit);
                    if (firstBit << 1 === secondBit) {
                        second &= ~(firstBit | secondBit);
                    } else if (firstBit << 2 === secondBit) {
                        second &= ~(firstBit << 1);
                    }
                } else if (bitCount === 3) {
                    if ((first & (first >> 1) & (first >> 2)) !== 0) {
                        second &= ~(BinaryUtils.getFirstBit(first) << 1);
                    }
                }
                return second;
            },

            solve(flags: number, binaries: number[], fullBinary: number): void {
                let first = binaries[0];
                let second = binaries[1];

                let _this = Rule.orthogonal.nonconsecutive;
                let wasDifferent = true;
                while (wasDifferent) {
                    let oldFirst = first;
                    let oldSecond = second;
                    second = _this.solveOneWay(oldFirst, oldSecond);
                    first = _this.solveOneWay(second, oldFirst);
                    if (oldFirst === first && oldSecond === second) {
                        wasDifferent = false;
                    }
                }

                binaries[0] = first;
                binaries[1] = second;
            }
        },
    }


}