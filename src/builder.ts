class Builder {

    public static SOLUTION_TRIES: number = 5;
    public static TASK_TRIES_PER_SOLUTION: number = 100;

    public static solution = {
        setBoard(sudoku: Sudoku): void {
            sudoku.solution.updateBoard(sudoku.board.fullBinary);
            sudoku.solution.updateBoard(sudoku.board.defaults.solution);
            return;
        },

        setClues(sudoku: Sudoku): void {
            // todo
            return;
        },

        tryToCreate(sudoku: Sudoku): boolean { // tries to create a solution
            Builder.solution.setBoard(sudoku);
            Builder.solution.setClues(sudoku);

            let extraBits = BinaryUtils.countExtraBits32(sudoku.solution.board);

            while (extraBits > 0) {
                let chosenCell = BinaryUtils.getBinaryWithLeastValues(sudoku.solution.board);
                sudoku.solution.board[chosenCell] = BinaryUtils.getRandomBit(sudoku.solution.board[chosenCell]!);

                Solver.solve(sudoku.solution);

                extraBits = BinaryUtils.countExtraBits32(sudoku.solution.board);
            }

            return extraBits === 0;
        },
    }

    public static task = {
        tryToCreate(sudoku: Sudoku): boolean {
            // TODO
            return false;
        }
    }

    public static build(sudoku: Sudoku): void {
        // building
        sudoku.hasSolution = false;
        sudoku.hasTask = false;

        let solutionTries = 0;
        let taskTriesPerSolution = 0;

        while (solutionTries <= this.SOLUTION_TRIES && !sudoku.hasTask) {
            if (taskTriesPerSolution === this.TASK_TRIES_PER_SOLUTION) {
                sudoku.hasSolution = false;
                taskTriesPerSolution = 0;
            }
            if ( !sudoku.hasSolution) {
                sudoku.hasSolution = Builder.solution.tryToCreate(sudoku);
                solutionTries++;
            }
            if (sudoku.hasSolution) {
                sudoku.hasTask = Builder.task.tryToCreate(sudoku);
                taskTriesPerSolution++;
            }
        }
    }
}
