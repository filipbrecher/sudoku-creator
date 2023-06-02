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
                    console.log("WRONG WRONG");
                    console.log("bins", binaries);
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

                let hidden = once - multiple;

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

                if ((fullBinary & ~once) !== 0) {
                    binaries[0] = 0;
                }
            },

            solveNakedDouble(binaries: number[]): void {
                // todo
            },

            solveHiddenDouble(binaries: number[]): void {
                // todo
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
                }
            }
        },
    }


}