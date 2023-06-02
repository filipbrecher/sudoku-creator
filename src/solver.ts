class Solver {

    public static countSolutionsUnsolved(state: State): number {
        let stateCopy = state.deepcopy();
        Solver.solve(stateCopy);
        return Solver.countSolutionsSolved(stateCopy);
    }

    public static countSolutionsSolved(state: State): number {
        switch (BinaryUtils.countExtraBits32(state.board)) {
            case -1: return -1;
            case 0 : return 0;
            default: return 2;
        }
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

}