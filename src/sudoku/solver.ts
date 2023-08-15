class Solver {

    public static flags = {
        RULE_FLAGS: 0, // rules use their own flags, otherwise they use solverFlags
        BABY_STRATEGY: 1, // easier than child strategy
        CHILD_STRATEGY: 2, // should be easier than basic strategy
        BASIC_STRATEGY: 4,
        NAKED_SINGLE: 8,
        HIDDEN_SINGLE: 16,
        NORMAL_DOUBLE: 32,
        NORMAL_TRIPLE: 64,
        BRUTEFORCE: 128,
        TASK_REQUIRE: 256, // task must not be solvable by basic strategy
    }

    public static solveOnce(state: State, solverFlags: number): void {
        let cluesArePresent = state.cluesArePresent;
        let clues = state.sudoku.clues;
        let hints = state.hints;
        if ((solverFlags & Solver.flags.BABY_STRATEGY) !== 0) {
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i]._solve === Solve.region.normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Solver.flags.NAKED_SINGLE);
                }
            }
            let boardCopy = ArrayUtils.deepcopy(state.board);
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = clues[i];
                let hint = hints[i];
                if (cluesArePresent[i] && clue._solve !== Solve.region.normal.solve) {
                    if (clue.hasHint && hint === null) {
                        throw "BabyStrategySolverError: Hint is null for a Clue which hasHint === true.";
                    }
                    let hintValuesBefore = null;
                    if (clue.hasHint) {
                        hintValuesBefore = ArrayUtils.deepcopy(hint!.getHintValues(state.board, clue.hintPos));
                    }
                    clue.solve(state.board, hint, state.fullBinaries, solverFlags);
                    for (let j = 0; j < cluesArePresent.length; j++) {
                        if (cluesArePresent[j] && clues[j]._solve === Solve.region.normal.solve) {
                            clues[j].solve(state.board, hints[j], state.fullBinaries, Solver.flags.HIDDEN_SINGLE);
                        }
                    }
                    for (let j = 0; j < state.board.length; j++) {
                        if (state.board[j] !== null && BinaryUtils.countBits32(state.board[j]!) > 1) {
                            state.board[j] = boardCopy[j];
                        }
                    }
                    if (hintValuesBefore !== null && hint!.getHintValues(state.board, clue.hintPos)!.length > 1) {
                        hint!.setHintValues(state.board, clue.hintPos, hintValuesBefore);
                    }
                }
            }
        } else if ((solverFlags & Solver.flags.CHILD_STRATEGY) !== 0) {
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i]._solve === Solve.region.normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Solver.flags.NAKED_SINGLE);
                }
            }
            let boardBefore = ArrayUtils.deepcopy(state.board);
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = clues[i];
                let hint = hints[i];
                if (cluesArePresent[i] && clue._solve !== Solve.region.normal.solve) {
                    let boardCopy = ArrayUtils.deepcopy(boardBefore);
                    clue.solve(boardCopy, hint, state.fullBinaries, solverFlags);
                    for (let j = 0; j < boardCopy.length; j++) {
                        if (boardCopy[j] !== null) {
                            state.board[j]! &= boardCopy[j];
                        }
                    }
                }
            }
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i] && clues[i]._solve === Solve.region.normal.solve) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, Solver.flags.HIDDEN_SINGLE);
                }
            }
            for (let i = 0; i < state.board.length; i++) {
                if (state.board[i] !== null && BinaryUtils.countBits32(state.board[i]!) > 1) {
                    state.board[i] = state.fullBinaries[i];
                }
            }
        } else {
            for (let i = 0; i < cluesArePresent.length; i++) {
                if (cluesArePresent[i]) {
                    clues[i].solve(state.board, hints[i], state.fullBinaries, solverFlags);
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

    public static countSolutionsBruteforce(state: State, countAll: boolean): number {
        let copy = state.deepcopy();
        Solver.solve(copy, Solver.flags.NORMAL_DOUBLE);

        let thisSolutionCount = Solver.countSolutionsSolved(copy);
        if (thisSolutionCount === 0) {
            return 0;
        } else if (thisSolutionCount === 1) {
            // Renderer.render(copy.deepcopy(), null, 200, false);
            return 1;
        } else {
            let solutionCount = 0;
            let chosenCell = BinaryUtils.getBinaryIdWithLeastValues(copy.board);
            let chosenBinary: number = copy.board[chosenCell]!;
            while (chosenBinary !== 0) {
                let nextBit = BinaryUtils.getFirstBit(chosenBinary);
                chosenBinary &= ~nextBit;
                copy.board[chosenCell] = nextBit;
                solutionCount += Solver.countSolutionsBruteforce(copy, countAll);

                if ( !countAll && solutionCount > 1) {
                    return 2;
                }
            }
            return solutionCount;
        }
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
            return Solver.countSolutionsBruteforce(state, false);
        } else {
            let stateCopy = state.deepcopy();
            Solver.solve(stateCopy, solverFlags);
            return Solver.countSolutionsSolved(stateCopy);
        }
    }
}