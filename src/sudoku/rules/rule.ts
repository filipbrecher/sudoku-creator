class Rule {

    // can return null, but only if the hints count is bigger than 32
    // can receive hint as null, but that means there is a large amount of possible hints
    // return hintValues or null
    public static clue = {
        skyscraper: {
            solve(binaries: number[], hint: number[] | null): number[] | null {
                return hint;
                // todo
            }

        }
    }

    public static region = {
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

            solveHiddenSingle(binaries: number[], fullBinary: number): void {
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
                if ((fullBinary & ~once) !== 0) {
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
            solveNakedTriple(binaries: number[]): void {
                // TODO - try if it is faster to go through all possible combinations of three (of bitCount === 2 || 3)
                let once = new Set<number>();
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

            solve(binaries: number[], fullBinary: number): void {
                let bitCount = BinaryUtils.countBits32(fullBinary);

                let _this = Rule.region.normal;
                if (bitCount < binaries.length) {
                    // todo
                } else if (bitCount > binaries.length) {
                    // todo
                } else { // normal case
                    _this.solveHiddenSingle(binaries, fullBinary);
                    _this.solveNakedSingle(binaries);
                    _this.solveHiddenDouble(binaries);
                    _this.solveNakedDouble(binaries);
                    _this.solveHiddenTriple(binaries);
                    _this.solveNakedTriple(binaries);
                }
            }
        },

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

            solve(binaries: number[], fullBinary: number): void {
                let first = binaries[0];
                let second = binaries[1];

                let wasDifferent = true;
                while (wasDifferent) {
                    let oldFirst = first;
                    let oldSecond = second;
                    second = Rule.region.nonconsecutive.solveOneWay(oldFirst, oldSecond);
                    first = Rule.region.nonconsecutive.solveOneWay(second, oldFirst);
                    if (oldFirst === first && oldSecond === second) {
                        wasDifferent = false;
                    }
                }
                // let bef = false;
                // if (binaries[0] !== first || binaries[1] !== second) {
                //     console.log("BEFORE");
                //     console.log(BinaryUtils.binary32ToNumbers(binaries[0]), BinaryUtils.binary32ToNumbers(binaries[1]));
                //     bef = true;
                // }
                binaries[0] = first;
                binaries[1] = second;
                // if (bef) {
                //     console.log("after");
                //     console.log(BinaryUtils.binary32ToNumbers(binaries[0]), BinaryUtils.binary32ToNumbers(binaries[1]));
                // }
            }
        },
    }


}