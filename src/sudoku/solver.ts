class Solver {

    public static flags = {
        BASIC_STRATEGY: 0,
        BRUTEFORCE: 1, // 1 << 0
    }

    public static solveOnce(state: State): void {
        for (let i = 0; i < state.clues.length; i++) {
            state.clues[i].solve(state.board, state.fullBinary);
        }
    }

    public static solve(state: State): void {
        let extraBitCount = BinaryUtils.countExtraBits32(state.board);
        let previousBitCount = -2;
        while (previousBitCount !== extraBitCount) {
            Solver.solveOnce(state);
            previousBitCount = extraBitCount;
            extraBitCount = BinaryUtils.countExtraBits32(state.board);
        }
    }

    public static countSolutionsBruteforce(state: State, solutionCount: number): number {
        let copy = state.deepcopy();
        Solver.solve(copy);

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
                solutionCount = Solver.countSolutionsBruteforce(copy, solutionCount);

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

    public static countSolutionsUnsolved(state: State): number {
        if ((state.sudoku.flags.solver & Solver.flags.BRUTEFORCE) !== 0) {
            return Solver.countSolutionsBruteforce(state, 0);
        } else {
            let stateCopy = state.deepcopy();
            Solver.solve(stateCopy);
            return Solver.countSolutionsSolved(stateCopy);
        }
    }
}