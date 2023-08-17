class QuadRule {
    // region - always four squares in the order from top left in the clockwise direction
    
    
    
    // rule must have a solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {}; function
    private static solveAllCommon(rule: any, binaries: number[], hintValues: number[], parameters: any[]): number[] {
        let newBinaries = [0, 0, 0, 0];
        let newHintValues: number[] = [];
        for (let i = 0; i < hintValues.length; i++) {
            let copy = ArrayUtils.deepcopy(binaries);
            rule.solveBinaries(copy, hintValues[i], parameters);
            if (copy[0] !== 0) {
                newHintValues.push(hintValues[i]);
                for (let j = 0; j < 4; j++) {
                    newBinaries[j] |= copy[j];
                }
            }
        }
        for (let i = 0; i < 4; i++) {
            binaries[i] &= newBinaries[i];
        }
        return newHintValues;
    }

    // hint - four numbers that appear in the 2x2 region
    public static quadruple = {
        getHint(binaries: number[]): number {
            let hintValue = 0;
            let multiplier = 1;
            for (let i = 0; i < 4; i++) {
                hintValue += (BinaryUtils.getFirstBitShift(binaries[i]) + 1) * multiplier;
                multiplier *= 100;
            }
            return hintValue;
        },

        solveHint(binaries: number[], hintValues: number[]): number[] {
            let actualHintValue = 0;
            let multiplier = 1;
            let actualHintValues = [];
            for (let i = 0; i < 4; i++) {
                let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                actualHintValues.push(value);
                actualHintValue += value * multiplier;
                multiplier *= 100;
            }
            if (hintValues[0] === actualHintValue) {
                return [actualHintValue];
            }
            ArrayUtils.sortNumbers(actualHintValues);
            for (let i = 0; i < hintValues.length; i++) {
                let nextHintValues = hintValues[i];
                let nextNumbers = [];
                for (let j = 0; j < 4; j++) {
                    nextNumbers.push(nextHintValues % 100);
                    nextHintValues = Math.floor(nextHintValues / 100);
                }
                ArrayUtils.sortNumbers(nextNumbers);
                let isPossible = true;
                for (let j = 0; j < 4; j++) {
                    if (actualHintValues[j] !== nextNumbers[j]) {
                        isPossible = false;
                        break;
                    }
                }
                if (isPossible) {
                    return [actualHintValue];
                }
            }
            binaries[0] = 0;
            return [];
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let once = 0;
            let twice = 0;
            let thrice = 0;
            let fourTimes = 0;
            for (let j = 0; j < 4; j++) {
                let hintBinary = 1 << (hintValue % 100 - 1);
                hintValue = Math.floor(hintValue / 100);
                fourTimes |= thrice & hintBinary;
                thrice |= twice & hintBinary;
                twice |= once & hintBinary;
                once |= hintBinary;
            }
            let all = once;
            once &= ~twice;
            twice &= ~thrice;
            thrice &= ~fourTimes;

            for (let i = 0; i < binaries.length; i++) {
                binaries[i] &= all;
                if (binaries[i] === 0) {
                    binaries[0] = 0;
                    return;
                }
            }

            if (fourTimes !== 0) {
                return;
            } else if (thrice !== 0) {
                let threeCount = 0;
                let oneCount = 0;
                let bothPos = [];
                for (let i = 0; i < binaries.length; i++) {
                    if (binaries[i] === once) {
                        oneCount++;
                    } else if (binaries[i] === thrice) {
                        threeCount++;
                    } else {
                        bothPos.push(i);
                        oneCount++;
                        threeCount++;
                    }
                }
                if (oneCount < 1 || threeCount < 3) {
                    binaries[0] = 0;
                    return;
                }
                if (oneCount === 1 || threeCount === 3) {
                    for (let i = 0; i < bothPos.length; i++) {
                        binaries[bothPos[i]] = oneCount === 1 ? once : thrice;
                    }
                }
            } else if (twice !== 0) {
                if (once === 0) { // has two times two numbers
                    let first = BinaryUtils.getFirstBit(twice);
                    let second = BinaryUtils.getLastBit(twice);
                    let firstCount = 0;
                    let secondCount = 0;
                    let bothPos = [];
                    for (let i = 0; i < binaries.length; i++) {
                        if (binaries[i] === first) {
                            firstCount++;
                        } else if (binaries[i] === second) {
                            secondCount++;
                        } else {
                            bothPos.push(i);
                            firstCount++;
                            secondCount++;
                        }
                    }
                    if (firstCount < 2 || secondCount < 2) {
                        binaries[0] = 0;
                        return;
                    }
                    if (firstCount === 2 || secondCount === 2) {
                        for (let i = 0; i < bothPos.length; i++) {
                            binaries[bothPos[i]] = firstCount === 2 ? first : second;
                        }
                    }
                } else { // has exactly one number twice
                    let twiceCount = 0;
                    let twicePos = [];
                    for (let i = 0; i < binaries.length; i++) {
                        if ((binaries[i] & twice) !== 0) {
                            twiceCount++;
                            twicePos.push(i);
                        }
                    }
                    if (twiceCount < 2) {
                        binaries[0] = 0;
                        return;
                    } else if (twiceCount === 2) {
                        for (let i = 0; i < twicePos.length; i++) {
                            binaries[twicePos[i]] = twice;
                        }
                    }
                    let first = BinaryUtils.getFirstBit(once);
                    let second = BinaryUtils.getLastBit(once);
                    let firstCount = 0;
                    let secondCount = 0;
                    let bothPos = [];
                    let lastPos = [-1, -1];
                    for (let i = 0; i < binaries.length; i++) {
                        let onceBits = binaries[i] & once;
                        if (onceBits === first) {
                            firstCount++;
                            lastPos[0] = i;
                        } else if (onceBits === second) {
                            secondCount++;
                            lastPos[1] = i;
                        } else if (onceBits !== 0) {
                            bothPos.push(i);
                            firstCount++;
                            secondCount++;
                        }
                    }
                    if (firstCount < 1 || secondCount < 1) {
                        binaries[0] = 0;
                        return;
                    } else if (firstCount === 1 && secondCount === 1) {
                        if (bothPos.length === 1) {
                            binaries[0] = 0;
                            return;
                        } else {
                            binaries[lastPos[0]] = first;
                            binaries[lastPos[1]] = second;
                        }
                    } else if (firstCount === 1 || secondCount === 1) {
                        if (bothPos.length === 1) {
                            binaries[bothPos[0]] = firstCount === 1 ? first : second;
                            if (firstCount === 2 || secondCount === 2) {
                                binaries[lastPos[firstCount === 2 ? 0 : 1]] = firstCount === 2 ? first : second;
                            }
                        } else {
                            binaries[lastPos[firstCount === 1 ? 0 : 1]] = firstCount === 1 ? first : second;
                        }
                    } else if (firstCount === 2 && secondCount === 2) {
                        if (bothPos.length === 2) {
                            binaries[bothPos[0]] = once;
                            binaries[bothPos[1]] = once;
                        }
                    }
                }
            } else { // numbers do not repeat
                RegionRule.normal.solve(Rule.flags.NORMAL_DOUBLE, binaries, once);
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number): number[] | null {
            let _this = QuadRule.quadruple;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    return _this.solveHint(binaries, hintValues!);
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], []);
                    return null;
                case (Rule.SOLVE_ALL):
                    return QuadRule.solveAllCommon(_this, binaries, hintValues!, []);
                default:
                    return null;
            }
        },
    }

    // no hint - there is at least one odd and one even number in a 2x2 region
    public static quadro = {
        solve(binaries: number[]): void {
            let oddCount = 0;
            let evenCount = 0;
            for (let i = 0; i < 4; i++) {
                if (BinaryUtils.getOddBits(binaries[i]) !== 0) {
                    oddCount++;
                }
                if (BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                    evenCount++;
                }
            }
            if (oddCount !== 1 && evenCount !== 1) {
                if (oddCount === 0 || evenCount === 0) {
                    binaries[0] = 0;
                }
                return;
            }

            for (let i = 0; i < 4; i++) {
                if (oddCount === 1 && BinaryUtils.getOddBits(binaries[i]) !== 0) {
                    binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                }
                if (evenCount === 1 && BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                    binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                }
            }
        },
    }
    
    // with hint - 0 means all four numbers are either odd or even, 1 means there is exactly one even or one odd number,
    // 2 means that two numbers are odd and two numbers are even
    public static fullOrHalf = {
        getHint(binaries: number[]): number {
            let oddCount = 0;
            let evenCount = 0;
            for (let i = 0; i < 4; i++) {
                if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                    evenCount++;
                } else {
                    oddCount++;
                }
            }
            if (oddCount === 2) {
                return 2;
            } else if (oddCount === 0 || oddCount === 4) {
                return 0;
            } else {
                return 1;
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            if (hintValue === 1) {
                let oddCount = 0;
                let evenCount = 0;
                let onlyOdd = 0;
                let onlyEven = 0;
                for (let i = 0; i < 4; i++) {
                    if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                        onlyEven++;
                    } else {
                        oddCount++;
                    }
                    if (BinaryUtils.getEvenBits(binaries[i]) === 0) {
                        onlyOdd++;
                    } else {
                        evenCount++;
                    }
                }
                if ((oddCount < 3 && evenCount < 3) || oddCount === 0 || evenCount === 0) {
                    binaries[0] = 0;
                    return;
                }
                if (oddCount + evenCount === 5) {
                    let noMoreOdd = (onlyOdd === 1 || onlyOdd === 3);
                    for (let i = 0; i < 4; i++) {
                        if (BinaryUtils.getOddBits(binaries[i]) !== 0 && BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                            if (noMoreOdd) {
                                binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                            } else {
                                binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                            }
                        }
                    }
                }
            } else if (hintValue === 0) {
                let mustBeOdd = false;
                let mustBeEven = false;
                for (let i = 0; i < 4; i++) {
                    if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                        mustBeEven = true;
                    } else if (BinaryUtils.getEvenBits(binaries[i]) === 0) {
                        mustBeOdd = true;
                    }
                }
                if (mustBeEven || mustBeOdd) {
                    for (let i = 0; i < 4; i++) {
                        if (mustBeOdd) {
                            binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                        }
                        if (mustBeEven) {
                            binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                        }
                    }
                }
            } else { // hintValue === 2
                let oddCount = 0;
                let evenCount = 0;
                for (let i = 0; i < 4; i++) {
                    if (BinaryUtils.getOddBits(binaries[i]) !== 0) {
                        oddCount++;
                    }
                    if (BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                        evenCount++;
                    }
                }
                if (oddCount < 2 || evenCount < 2) {
                    binaries[0] = 0;
                    return;
                }
                if (oddCount === 2) {
                    for (let i = 0; i < 4; i++) {
                        let oddBits = BinaryUtils.getOddBits(binaries[i]);
                        if (oddBits !== 0) {
                            binaries[i] = oddBits;
                        }
                    }
                } else if (evenCount === 2) {
                    for (let i = 0; i < 4; i++) {
                        let evenBits = BinaryUtils.getEvenBits(binaries[i]);
                        if (evenBits !== 0) {
                            binaries[i] = evenBits;
                        }
                    }
                }
            }
        },

        solve(binaries: number[], hintValues: number[] | null, solveType: number): number[] | null {
            let _this = QuadRule.fullOrHalf;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValue = _this.getHint(binaries);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], []);
                    return null;
                case (Rule.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return QuadRule.solveAllCommon(_this, binaries, hintValues!, []);
                default:
                    return null;
            }
        },
    }

    // hint - 0 means none of the numbers are the sum of the other numbers, 1 means one of the numbers is a sum of the other numbers
    public static quadSum = {
        getHint(binaries: number[]): number {
            let sum = 0;
            let highest = 0;
            for (let i = 0; i < binaries.length; i++) {
                let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                sum += value;
                if (value > highest) {
                    highest = value;
                }
            }
            return (sum - highest === highest) ? 1 : 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            return true;
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = QuadRule.quadSum;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValue = _this.getHint(binaries);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                case (Rule.SOLVE_BINARIES):
                    Rule.common.solveBinariesWithBruteforce(_this, binaries, fullBinary, hintValues![0], digitsRepeat, null);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        }
    }

    // 1 means numbers increase in the clockwise direction(white), 2 means they increase in the anti-clockwise direction(black), 0 means neither 1 nor 2
    public static clockface = {
        getHint(binaries: number[]): number {
            let smallerCount = 0;
            let biggerCount = 0;
            for (let i = 0; i < 4; i++) {
                let first = binaries[i];
                let second = binaries[(i + 1) % 4];
                if ((first & (second - 1)) !== 0) {
                    smallerCount++;
                } else if ((second & (first - 1)) !== 0) {
                    biggerCount++;
                } else {
                    return 0;
                }
            }
            if (smallerCount === 3 && biggerCount === 1) {
                return 1;
            } else if (smallerCount === 1 && biggerCount === 3) {
                return 2;
            }
            return 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            return true;
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let fullBinary: number = parameters[1];
            if (hintValue === 0) {
                Rule.common.solveBinariesWithBruteforce(QuadRule.clockface, binaries, fullBinary, hintValue, digitsRepeat, null);
            } else {
                let newBinaries = [0, 0, 0, 0];
                for (let i = 0; i < 4; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    let isPossible = true;
                    let increment = hintValue === 1 ? 1 : -1;
                    for (let j = 0; j * increment < 3; j += increment) {
                        let idOne = (i + j + 4) % 4;
                        let idTwo = (idOne + 4 + increment) % 4;
                        copy[idTwo] &= (~(BinaryUtils.getFirstBit(copy[idOne]) - 1)) << 1;
                        if (copy[idTwo] === 0) {
                            isPossible = false;
                            break;
                        }
                    }
                    if ( !isPossible) {
                        continue;
                    }
                    increment = hintValue === 1 ? -1 : 1;
                    for (let j = 0; j < 3; j++) {
                        let idOne = (hintValue === 1 ? (i + 3 - j) : (i + 1 + j)) % 4;
                        let idTwo = (idOne + 4 + increment) % 4;
                        copy[idTwo] &= BinaryUtils.getLastBit(copy[idOne]) - 1;
                        if (copy[idTwo] === 0) {
                            isPossible = false;
                            break;
                        }
                    }
                    if (isPossible) {
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < newBinaries.length; i++) {
                    binaries[i] = newBinaries[i];
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = QuadRule.clockface;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValue = _this.getHint(binaries);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], [digitsRepeat, fullBinary]);
                    return null;
                case (Rule.SOLVE_ALL):
                    if (hintValues!.length === 3) {
                        return null;
                    }
                    return QuadRule.solveAllCommon(_this, binaries, hintValues!, [digitsRepeat, fullBinary]);
                default:
                    return null;
            }
        }
    }

    // hint - 1 means that the number below(read from left to right - so 2 and 10 is 210) is the product of the two numbers above
    // 0 means the condition is not valid
    public static productInASquare = {
        getHint(binaries: number[]): number {
            let numbers = [];
            for (let i = 0; i < binaries.length; i++) {
                numbers.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
            }
            let product = BinaryUtils.concatenateTwoDigitNumbers(numbers[3], numbers[2]);
            return product === numbers[0] * numbers[1] ? 1 : 0;
        },

        assessHintLimit(binaries: number[], hintValue: number): boolean {
            return true;
        },

        solveForProduct(binaries: number[], newBinaries: number[], one: number, two: number, digitsRepeat: boolean): void {
            let product = one * two;
            let leftSides: number[] = [];
            let rightSides: number[] = [];
            if (product < 10) {
                return;
            } else if (product < 100) {
                leftSides.push(Math.floor(product / 10));
                rightSides.push(product % 10);
            } else if (product < 1000) {
                leftSides.push(Math.floor(product / 10));
                rightSides.push(product % 10);
                leftSides.push(Math.floor(product / 100));
                rightSides.push(product % 100);
            } else {
                leftSides.push(Math.floor(product / 100));
                rightSides.push(product % 100);
            }
            let oneBinary = 1 << (one - 1);
            let twoBinary = 1 << (two - 1);
            for (let i = 0; i < leftSides.length; i++) {
                let leftSide = leftSides[i];
                if (leftSide === 0 || leftSide > 32) {
                    continue;
                }
                let leftBinary = 1 << (leftSide - 1);
                if ((binaries[3] & leftBinary) === 0) {
                    continue;
                }
                for (let j = 0; j < rightSides.length; j++) {
                    let rightSide = rightSides[j];
                    if (rightSide === 0 || rightSide > 32) {
                        continue;
                    }
                    let rightBinary = 1 << (rightSide - 1);
                    if ((binaries[2] & rightBinary) === 0) {
                        continue;
                    }

                    if ( !digitsRepeat) {
                        let commonBinary = oneBinary | twoBinary | leftBinary | rightBinary;
                        if (BinaryUtils.countBits32(commonBinary) !== 4) {
                            continue;
                        }
                    }
                    newBinaries[0] |= oneBinary;
                    newBinaries[1] |= twoBinary;
                    newBinaries[2] |= rightBinary;
                    newBinaries[3] |= leftBinary;
                }
            }
        },

        solveBinaries(binaries: number[], hintValue: number, parameters: any[]): void {
            let digitsRepeat: boolean = parameters[0];
            let fullBinary: number = parameters[1];
            if (hintValue === 0) {
                Rule.common.solveBinariesWithBruteforce(QuadRule.productInASquare, binaries, fullBinary, hintValue, digitsRepeat, null);
            } else {
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                let newBinaries = [0, 0, 0, 0];
                for (let i = 0; i < first.length; i++) {
                    let one = first[i];
                    for (let j = 0; j < second.length; j++) {
                        let two = second[j];
                        if ( !digitsRepeat && one === two) {
                            continue;
                        }
                        QuadRule.productInASquare.solveForProduct(binaries, newBinaries, one, two, digitsRepeat);
                    }
                }
                for (let i = 0; i < newBinaries.length; i++) {
                    binaries[i] = newBinaries[i];
                }
            }
        },

        solve(binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
            let _this = QuadRule.productInASquare;
            switch (solveType) {
                case (Rule.GET_HINT):
                    return [_this.getHint(binaries)];
                case (Rule.VERIFY):
                case (Rule.SOLVE_HINT):
                    let newHintValue = _this.getHint(binaries);
                    if (hintValues!.indexOf(newHintValue) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return [newHintValue];
                case (Rule.SOLVE_BINARIES):
                    _this.solveBinaries(binaries, hintValues![0], [digitsRepeat, fullBinary]);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        }
    }
}