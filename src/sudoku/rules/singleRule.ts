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

        solve(binaries: number[], hint: number[] | null, solveType: number, solveEven: boolean, solveOdd: boolean): number[] | null {
            let _this = SingleRule.evenOdd;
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
                    _this.solveBinaries(binaries, hint![0], solveEven, solveOdd);
                    return null;
                case (Rule.SOLVE_ALL):
                    return null;
                default:
                    return null;
            }
        },
    }
}