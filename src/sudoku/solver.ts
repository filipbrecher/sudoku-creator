class Solver {

    public static flags = {
        RULE_FLAGS: 0, // rules use their own flags, otherwise they use solverFlags
        CHILD_STRATEGY: 1, // should be easier than basic strategy
        BASIC_STRATEGY: 2,
        NAKED_SINGLE: 4,
        HIDDEN_SINGLE: 8,
        NORMAL_DOUBLE: 16,
        NORMAL_TRIPLE: 32,
        BRUTEFORCE: 64,
        TASK_REQUIRE: 128, // task must not be solvable by basic strategy
    }

    public static solveOnce(state: State, solverFlags: number): void {
        if ((solverFlags & Solver.flags.CHILD_STRATEGY) === 0) {
            for (let i = 0; i < state.clues.length; i++) {
                state.clues[i].solve(state.board, state.fullBinary, solverFlags);
            }
        } else {
            for (let i = 0; i < state.clues.length; i++) {
                if (state.clues[i]._solve === Rule.solve.region.normal.solve) {
                    state.clues[i].solve(state.board, state.fullBinary, Solver.flags.NAKED_SINGLE);
                }
            }
            for (let i = 0; i < state.clues.length; i++) {
                if (state.clues[i]._solve !== Rule.solve.region.normal.solve) {
                    state.clues[i].solve(state.board, state.fullBinary, solverFlags);
                }
            }
            for (let i = 0; i < state.clues.length; i++) {
                if (state.clues[i]._solve === Rule.solve.region.normal.solve) {
                    state.clues[i].solve(state.board, state.fullBinary, Solver.flags.HIDDEN_SINGLE);
                }
            }
            for (let i = 0; i < state.board.length; i++) {
                if (state.board[i] !== null && BinaryUtils.countBits32(state.board[i]!) > 1) {
                    state.board[i] = state.fullBinary[i];
                }
            }
        }
    }

    public static solve(state: State, solverFlags: number): void {
        let extraBitCount = BinaryUtils.countExtraBits32(state.board);
        let previousBitCount = -2;
        while (previousBitCount !== extraBitCount) {
            Solver.solveOnce(state, solverFlags);
            previousBitCount = extraBitCount;
            extraBitCount = BinaryUtils.countExtraBits32(state.board);
        }
    }

    public static countSolutionsBruteforce(state: State, solverFlags: number, solutionCount: number): number {
        let copy = state.deepcopy();
        Solver.solve(copy, solverFlags);

        let thisSolutionCount = Solver.countSolutionsSolved(copy);
        if (thisSolutionCount === 0) {
            return solutionCount;
        } else if (thisSolutionCount === 1) {
            return solutionCount + 1;
        } else {
            let chosenCell = BinaryUtils.getBinaryIdWithLeastValues(copy.board);
            let chosenBinary: number = copy.board[chosenCell]!;
            while (chosenBinary !== 0) {
                let nextBit = BinaryUtils.getFirstBit(chosenBinary);
                chosenBinary &= ~nextBit;
                copy.board[chosenCell] = nextBit;
                solutionCount = Solver.countSolutionsBruteforce(copy, solverFlags, solutionCount);

                if (solutionCount > 1) {
                    return solutionCount;
                }
            }
        }
        return solutionCount;
    }

    public static countSolutionsSolved(state: State): number {
        switch (BinaryUtils.countExtraBits32(state.board)) {
            case -1: return 0;
            case 0 : return 1;
            default: return 2;
        }
    }

    public static countSolutionsUnsolved(state: State, solverFlags: number): number {
        if ((state.sudoku.solverFlags & Solver.flags.BRUTEFORCE) !== 0) {
            return Solver.countSolutionsBruteforce(state, solverFlags, 0);
        } else {
            let stateCopy = state.deepcopy();
            Solver.solve(stateCopy, solverFlags);
            return Solver.countSolutionsSolved(stateCopy);
        }
    }
}