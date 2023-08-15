class RegionRule {
    // region - cells can be in any order and form an area of interconnected cells


    public static normal = {
        solveNakedSingle(binaries: number[], fullBinary: number): void {
            let once = 0;
            let onceCount = 0;
            for (let i = 0; i < binaries.length; i++) {
                if (BinaryUtils.has1Bit32(binaries[i])) {
                    once |= binaries[i];
                    onceCount++;
                }
            }

            let extraCount = onceCount - BinaryUtils.countBits32(once)
            let extraBinary = binaries.length - BinaryUtils.countBits32(fullBinary)
            if (extraCount !== 0) {
                if (extraBinary < extraCount) {
                    binaries[0] = 0;
                    return;
                }
            }
            if (extraBinary > 0 && extraCount !== extraBinary) {
                return;
            }

            for (let i = 0; i < binaries.length; i++) {
                if ( !BinaryUtils.has1Bit32(binaries[i])) {
                    binaries[i] &= ~once;
                }
            }
        },

        solveHiddenSingle(binaries: number[], fullBinary: number): void {
            let once = 0;
            let multiple = 0;
            for (let i = 0; i < binaries.length; i++) {
                multiple |= once & binaries[i];
                once |= binaries[i];
            }

            let hidden = once & ~multiple;

            for (let i = 0; i < binaries.length; i++) {
                let commonHidden = hidden & binaries[i]
                if (commonHidden !== 0) {
                    if ( !BinaryUtils.has1Bit32(commonHidden)) {
                        binaries[0] = 0;
                        return;
                    }
                    binaries[i] = commonHidden;
                }
            }

            if ((fullBinary & ~(once)) !== 0) {
                binaries[0] = 0;
                return;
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

        solveHiddenDouble(binaries: number[], fullBinary: number): void {
            let toFullBinary = (1 << binaries.length) - 1;
            BinaryUtils.diagonallyReflectBits32Array1d(binaries, fullBinary, toFullBinary);
            RegionRule.normal.solveNakedDouble(binaries);
            BinaryUtils.diagonallyReflectBits32Array1d(binaries, toFullBinary, fullBinary);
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

        solveHiddenTriple(binaries: number[], fullBinary: number): void {
            let toFullBinary = (1 << binaries.length) - 1;
            BinaryUtils.diagonallyReflectBits32Array1d(binaries, fullBinary, toFullBinary);
            RegionRule.normal.solveNakedTriple(binaries);
            BinaryUtils.diagonallyReflectBits32Array1d(binaries, toFullBinary, fullBinary);
        },

        solve(flags: number, binaries: number[], fullBinary: number): void {
            // todo - hidden solves only work with N binaries with the possible values of 1-N
            let _this = RegionRule.normal;

            let binarySize = BinaryUtils.countBits32(fullBinary);
            if ((flags & Solver.flags.NAKED_SINGLE) !== 0) {
                _this.solveNakedSingle(binaries, fullBinary);
                return;
            }
            if ((flags & Solver.flags.HIDDEN_SINGLE) !== 0) {
                if (binarySize <= binaries.length) {
                    _this.solveHiddenSingle(binaries, fullBinary);
                }
                return;
            }

            _this.solveNakedSingle(binaries, fullBinary);
            if (binarySize < binaries.length) { // every value must be present at least once
                _this.solveHiddenSingle(binaries, fullBinary);
                if ((flags & (Solver.flags.NORMAL_DOUBLE | Solver.flags.NORMAL_TRIPLE)) !== 0) {
                    _this.solveHiddenDouble(binaries, fullBinary);
                }
                if ((flags & Solver.flags.NORMAL_TRIPLE) !== 0) {
                    _this.solveHiddenTriple(binaries, fullBinary);
                }
            } else if (binarySize > binaries.length) { // every value must be present at most once
                if ((flags & (Solver.flags.NORMAL_DOUBLE | Solver.flags.NORMAL_TRIPLE)) !== 0) {
                    _this.solveNakedDouble(binaries);
                }
                if ((flags & Solver.flags.NORMAL_TRIPLE) !== 0) {
                    _this.solveNakedTriple(binaries);
                }
            } else { // normal case
                _this.solveHiddenSingle(binaries, fullBinary);
                if ((flags & (Solver.flags.NORMAL_DOUBLE | Solver.flags.NORMAL_TRIPLE)) !== 0) {
                    _this.solveHiddenDouble(binaries, fullBinary);
                    _this.solveNakedDouble(binaries);
                }
                if ((flags & Solver.flags.NORMAL_TRIPLE) !== 0) {
                    _this.solveHiddenTriple(binaries, fullBinary);
                    _this.solveNakedTriple(binaries);
                }
            }
        },
    }

    // first half of binaries is the first region, second half is the second region, digits are the same on the same positions
    public static clone = {
        solve(binaries: number[]): void {
            let half = Math.floor(binaries.length / 2);
            for (let i = 0; i < half; i++) {
                binaries[half + i] &= binaries[i];
                binaries[i] &= binaries[half + i];
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }
        }
    }

    // hint is the sum of all binaries
    public static killer = {
        getHint(binaries: number[]): number {
            let sum = 0;
            for (let i = 0; i < binaries.length; i++) {
                sum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
            }
            return sum;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let newHintValues = RegionRule.killer.getHint(binaries);
            if (hintValues.indexOf(newHintValues) === -1) {
                binaries[0] = 0;
                return [];
            }
            return [newHintValues];
        },

        getHintLimit(binaries: number[]): [number, number] {
            let minSum = 0;
            let maxSum = 0;
            for (let i = 0; i < binaries.length; i++) {
                minSum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
            }
            return [minSum, maxSum];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = RegionRule.killer.getHintLimit(binaries);
            if (hintValue < minHint || hintValue > maxHint) {
                return false;
            }
            return true!;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = RegionRule.killer;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    Rule.clue.solveBinariesWithBruteforceCommon(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return Rule.clue.solveAllWithBruteforceCommon(_this, binaries, fullBinary, hintValues!, digitsRepeat);
                default:
                    return null;
            }
        },
    }

    // hint is the average of all the binaries
    public static mean = {
        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let killer = RegionRule.killer;
            let killerHintValues: number[] | null;
            if (hintValues === null) {
                killerHintValues = null;
            } else {
                killerHintValues = [];
                for (let i = 0; i < hintValues.length; i++) {
                    killerHintValues.push(hintValues[i] * binaries.length);
                }
            }
            let newHintValues: number[] | null = null;
            switch (solveType) {
                case (Rule.GET_HINT):
                    newHintValues = [killer.getHint(binaries)];
                    if (newHintValues[0] % binaries.length !== 0) {
                        binaries[0] = 0;
                        return [];
                    }
                    break;
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    newHintValues = killer.solveHint(binaries, killerHintValues!);
                    break;
                case (Rule.SOLVE_BINARIES):
                    Rule.clue.solveBinariesWithBruteforceCommon(killer, binaries, fullBinary, killerHintValues![0], digitsRepeat, null);
                    break;
                case (Rule.SOLVE_ALL):
                    newHintValues = Rule.clue.solveAllWithBruteforceCommon(killer, binaries, fullBinary, killerHintValues!, digitsRepeat);
                    break;
                default:
                    break;
            }
            if (newHintValues === null) {
                return null;
            } else {
                let hintOut: number[] = [];
                for (let i = 0; i < newHintValues.length; i++) {
                    hintOut.push(Math.round(newHintValues[i] / binaries.length));
                }
                return hintOut;
            }
        },
    }

    // first value is not used for solving
    public static starProduct = {
        getHint(binaries: number[]): number {
            let product = 1;
            for (let i = 0; i < binaries.length; i++) {
                product *= BinaryUtils.getFirstBitShift(binaries[i]) + 1;
            }
            return product;
        },

        getHintLimit(binaries: number[]): [number, number] {
            let minProduct = 1;
            let maxProduct = 1;
            for (let i = 0; i < binaries.length; i++) {
                minProduct *= BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                maxProduct *= BinaryUtils.getLastBitShift(binaries[i]) + 1;
            }
            return [minProduct, maxProduct];
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            let [minHint, maxHint] = RegionRule.starProduct.getHintLimit(binaries);
            if (hintValue < minHint || hintValue > maxHint) {
                return false;
            }
            return true!;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = RegionRule.starProduct;
            let actualBins = [];
            for (let i = 1; i < binaries.length; i++) {
                actualBins.push(binaries[i]);
            }
            let updatedHintValues: number[] | null;
            switch (solveType) {
                case (Rule.GET_HINT):
                    updatedHintValues = [_this.getHint(actualBins)];
                    break;
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValues = _this.getHint(actualBins);
                    if (hintValues!.indexOf(newHintValues) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    updatedHintValues = [newHintValues];
                    break;
                case (Rule.SOLVE_BINARIES):
                    Rule.clue.solveBinariesWithBruteforceCommon(_this, actualBins, fullBinary, hintValues![0], digitsRepeat, null);
                    for (let i = 0; i < actualBins.length; i++) {
                        binaries[i + 1] = actualBins[i];
                    }
                    updatedHintValues = null;
                    break;
                case (Rule.SOLVE_ALL):
                    updatedHintValues = Rule.clue.solveAllWithBruteforceCommon(_this, actualBins, fullBinary, hintValues!, digitsRepeat);
                    for (let i = 0; i < actualBins.length; i++) {
                        binaries[i + 1] = actualBins[i];
                    }
                    break;
                default:
                    updatedHintValues = null;
                    break;
            }
            return updatedHintValues;
        },
    }

    // numbers must not repeat in regions and if you sort them, they are consecutive
    public static renban = {
        solve(binaries: number[]): void {
            let commonBits = 0;
            for (let i = 0; i < binaries.length; i++) {
                commonBits |= binaries[i];
            }
            let firstBitShift = BinaryUtils.getFirstBitShift(commonBits);
            let lastBitShift = BinaryUtils.getLastBitShift(commonBits);
            let mask = (1 << binaries.length) - 1;
            mask <<= firstBitShift;
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = firstBitShift; i < lastBitShift - binaries.length + 2; i++) {
                if (BinaryUtils.countBits32(commonBits & mask) === binaries.length) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    for (let j = 0; j < copy.length; j++) {
                        copy[j] &= mask;
                    }
                    let extraBitCount = BinaryUtils.countExtraBits32(copy);
                    let previousBitCount = -2;
                    while (previousBitCount !== extraBitCount) {
                        RegionRule.normal.solveNakedSingle(copy, mask);
                        previousBitCount = extraBitCount;
                        extraBitCount = BinaryUtils.countExtraBits32(copy);
                    }
                    if (extraBitCount !== -1) {
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                mask <<= 1;
            }

            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= newBinaries[i];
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
            let newHint = 0;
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
                        newHint |= 1 << (i - 2);
                        lastHint = i;
                    }
                }
                hint >>>= 1;
                i++;
            }
            binaries[0] = newGrey;
            binaries[1] = newHint;
            if (BinaryUtils.countBits32(newHint) === 1) {
                binaries[lastHint] = newGrey;
            }
        },
    }
}