class Builder {

    public static SOLUTION_TRIES: number = 10;
    public static TASK_TRIES_PER_SOLUTION: number = 100;

    public static solution = {
        setBoard(sudoku: Sudoku): void {
            sudoku.solution.updateBoard(sudoku.board.fullBinary);
            sudoku.solution.updateBoard(sudoku.board.defaults.solution);
        },

        setClues(sudoku: Sudoku): void {
            for (let i = 0; i < sudoku.clues.length; i++) {
                if (sudoku.clues[i].isDefault) {
                    sudoku.solution.clues.push(sudoku.clues[i].deepcopy());
                }
            }
        },

        tryToCreate(sudoku: Sudoku): boolean { // tries to create a solution
            sudoku.solution = new State(sudoku, ArrayUtils.deepcopy(sudoku.board.fullBinary), []);
            Builder.solution.setBoard(sudoku);
            Builder.solution.setClues(sudoku);

            let extraBits = BinaryUtils.countExtraBits32(sudoku.solution.board);
            let chosenCell;

            while (extraBits > 0) {
                Solver.solve(sudoku.solution);
                Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));

                chosenCell = BinaryUtils.getBinaryWithLeastValues(sudoku.solution.board);
                if (chosenCell !== -1) {
                    sudoku.solution.board[chosenCell] = BinaryUtils.getRandomBit(sudoku.solution.board[chosenCell]!);
                }

                extraBits = BinaryUtils.countExtraBits32(sudoku.solution.board);
            }

            return extraBits === 0;
        },
    }

    public static task = {
        setBoard(sudoku: Sudoku): void {
            // delete binaries according to sudoku.board.defaults.task
            sudoku.task.setEmptySquares(sudoku.board.defaults.task.map(
                (value: number) => { return value === 0; }
            ));
        },

        setClues(sudoku: Sudoku): void {
            // add all non-default clues
            for (let i = 0; i < sudoku.clues.length; i++) {
                if ( !sudoku.clues[i].isDefault) {
                    sudoku.task.clues.push(sudoku.clues[i].deepcopy());
                }
            }
            // solve ALL clues (calculate their hint values) - non-default ones could have multiple default hintValues
            Solver.solveOnce(sudoku.task);
        },

        tryToCreate(sudoku: Sudoku): boolean {

            sudoku.task = sudoku.solution.deepcopy();
            Builder.task.setBoard(sudoku);
            Builder.task.setClues(sudoku);

            // TODO - shuffle optional binaries with multiple values to be then removed (sudoku.board.defaults.task[i] === -1]
            //  - shuffle all isForced === false clues to be then removed (removed randomly with binaries)
            //  - gradually try to remove optional binaries and clues and always call solver to check for multiple solutions
            //     - take in account sudoku.givens

            return true;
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
                taskTriesPerSolution = 0;
                sudoku.hasSolution = false;
            }
            if (sudoku.hasSolution) {
                sudoku.hasTask = Builder.task.tryToCreate(sudoku);
                console.log("new task try");
                taskTriesPerSolution++;
            }
            if ( !sudoku.hasSolution) {
                if (solutionTries === this.SOLUTION_TRIES) {
                    break;
                }
                sudoku.hasSolution = Builder.solution.tryToCreate(sudoku);
                console.log("new solution try");
                solutionTries++;
            }
        }
    }
}
