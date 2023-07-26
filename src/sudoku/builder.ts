class Builder {

    public static defaultTries: {
        SOLUTION: number,
        TASK_PER_SOLUTION: number,
        TASK: number,
    } = {
        SOLUTION: 200,
        TASK_PER_SOLUTION: 10,
        TASK: 500,
    }

    public static doPrintEach: boolean = false;
    public static doPrint: boolean = true;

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

            // TODO make it easier to count all solutions - eg. set binaries so that it doesn't do number permutations
            // console.log("ALL solution count", Solver.countSolutionsBruteforce(sudoku.solution, true));
            // return true;

            let solutionCount = Solver.countSolutionsUnsolved(sudoku.solution, 0);
            if (solutionCount === 0) {
                return false;
            }
            let extraBits = BinaryUtils.countExtraBits32(sudoku.solution.board);
            let chosenCell;

            let flags = (sudoku.solverFlags & (Solver.flags.NORMAL_TRIPLE)) | Solver.flags.NORMAL_DOUBLE;
            while (extraBits > 0) {
                Solver.solve(sudoku.solution, flags);
                // if (extraBits < 100) {
                //     Renderer.render(sudoku.solution);
                //     console.log("extraBits", extraBits);
                // }

                chosenCell = BinaryUtils.getBinaryIdWithLeastValues(sudoku.solution.board);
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
                (value: number | null) => { return value === 0; }
            ));
        },

        setClues(sudoku: Sudoku): void {
            // add all non-default clues
            for (let i = 0; i < sudoku.clues.length; i++) {
                if ( !sudoku.clues[i].isDefault) {
                    sudoku.task.clues.push(sudoku.clues[i].deepcopy());
                }
            }
            // solve ALL clues (and calculate their hint values) - non-default ones could have multiple default hintValues
            Solver.solveOnce(sudoku.task, sudoku.solverFlags);
        },

        getOptionalBinaries(sudoku: Sudoku): number[] { // index[]
            let optionals = [];
            for (let i = 0; i < sudoku.width * sudoku.height; i++) {
                if (sudoku.task.board[i] !== null && sudoku.board.defaults.task[i] === null) {
                    optionals.push(i);
                }
            }
            return optionals;
        },

        getOptionalClues(sudoku: Sudoku): [number[] ,number[]] { // [withHintIndex[], withoutHintIndex[]]
            let withH = [];
            let withoutH = [];
            for (let i = 0; i < sudoku.task.clues.length; i++) {
                let clue = sudoku.task.clues[i];
                if ( !clue.isForced) {
                    if ( clue.hasHint) {
                        withH.push(i);
                    } else {
                        withoutH.push(i);
                    }
                }
            }
            return [withH, withoutH];
        },

        checkForInitialGivensValidity(
            binMin: number | null, optBins: number[],
            withHMin: number | null, optCluesWithH: number[],
            withoutHMin: number | null, optCluesWithoutH: number[]
        ): void {
            // initial removability validity check
            if (
                (binMin !== null && optBins.length < binMin) ||
                (withHMin !== null && optCluesWithH.length < withHMin) ||
                (withoutHMin !== null && optCluesWithoutH.length < withoutHMin)
            ) {
                throw "InvalidGivensError: Can not give less optional binaries/clues than the specified minimal count in givens.";
            }
        },

        checkForFinalGivensValidity(
            binMax: number | null, binCount: number,
            withHMax: number | null, withHCount: number,
            withoutHMax: number | null, withoutHCount: number
        ): boolean {
            if (
                (binMax !== null && binCount > binMax) ||
                (withHMax !== null && withHCount > withHMax) ||
                (withoutHMax !== null && withoutHCount > withoutHMax)
            ) {
                return false;
            }
            return true!;
        },

        checkIfFitsMin(givenLeft: number[], min: number | null, count: number): boolean {
            if (givenLeft.length > 0 && min !== null && count <= min) {
                return false;
            }
            return true!;
        },

        correctIndexes(withH: number[], withoutH: number[], removed: number): void {
            for (let i = 0; i < withH.length; i++) {
                if (withH[i] > removed) {
                    withH[i] -= 1;
                }
            }
            for (let i = 0; i < withoutH.length; i++) {
                if (withoutH[i] > removed) {
                    withoutH[i] -= 1;
                }
            }
        },

        tryToCreate(sudoku: Sudoku): boolean {

            sudoku.task = sudoku.solution.deepcopy();
            Builder.task.setClues(sudoku); // this must be before setBoard because it solves the sudoku for hints
            sudoku.solutionWithTaskClues = sudoku.task.deepcopy();
            Builder.task.setBoard(sudoku);

            // can be removed (are not forced or board.defaults.task === null)
            let optionalBinaries = Builder.task.getOptionalBinaries(sudoku);
            let [optionalCluesWithH, optionalCluesWithoutH] = Builder.task.getOptionalClues(sudoku);
            ArrayUtils.shuffle(optionalBinaries);
            ArrayUtils.shuffle(optionalCluesWithH);
            ArrayUtils.shuffle(optionalCluesWithoutH);

            // ...Count is the count of optional binaries/clues currently present in sudoku.task
            let binMin = sudoku.givens.binaries.min;
            let binMax = sudoku.givens.binaries.max;
            let binCount = optionalBinaries.length;
            let withHMin = sudoku.givens.cluesWithHints.min;
            let withHMax = sudoku.givens.cluesWithHints.max;
            let withHCount = optionalCluesWithH.length;
            let withoutHMin = sudoku.givens.cluesWithoutHints.min;
            let withoutHMax = sudoku.givens.cluesWithoutHints.max;
            let withoutHCount = optionalCluesWithoutH.length;

            Builder.task.checkForInitialGivensValidity(binMin, optionalBinaries, withHMin, optionalCluesWithH, withoutHMin, optionalCluesWithoutH);

            // initial sudoku validity check
            let solutionCount = Solver.countSolutionsUnsolved(sudoku.task, sudoku.solverFlags);
            if (solutionCount === 0) {
                Renderer.render(sudoku.solutionWithTaskClues);
                Renderer.render(sudoku.task);
                console.log('CLUES', sudoku.task.clues.length);
                console.log(sudoku.task.clues);
                console.log(sudoku.board.fullBinary, sudoku.board.defaults.task);
                throw "UnexpectedOutcomeError: 0 solutions when checking initial sudoku validity.";
            } else if (solutionCount === 2) {
                return false;
            }

            let removedType: 0 | 1 | 2; // 0 - binary, 1 - clueWithH, 2 - clueWithoutH
            let removeId: number;
            let removedBin: number; // binary
            let removedClue: Clue;
            while (true) {
                // check min
                if ( !Builder.task.checkIfFitsMin(optionalBinaries, binMin, binCount)) { optionalBinaries = []; }
                if ( !Builder.task.checkIfFitsMin(optionalCluesWithH, withHMin, withHCount)) { optionalCluesWithH = []; }
                if ( !Builder.task.checkIfFitsMin(optionalCluesWithoutH, withoutHMin, withoutHCount)) { optionalCluesWithoutH = []; }

                // check if there is anything to remove left
                let optionalsCount = optionalBinaries.length + optionalCluesWithH.length + optionalCluesWithoutH.length
                if ( optionalsCount === 0) {
                    break;
                }

                // console.log("BEFORE");
                // for (let i = 0; i < 7; i++) {
                //     console.log(sudoku.task.board[i * 7], sudoku.task.board[i * 7 + 1], sudoku.task.board[i * 7 + 2], sudoku.task.board[i * 7 + 3], sudoku.task.board[i * 7 + 4], sudoku.task.board[i * 7 + 5], sudoku.task.board[i * 7 + 6]);
                // }
                // for (let i = 0; i < sudoku.task.clues.length; i++) {
                //     let clue = sudoku.task.clues[i];
                //     if (clue.hasHint) {
                //         console.log("  ---value:", clue.getHintValues(sudoku.task.board));
                //         console.log("     region", clue.region);
                //         console.log("");
                //     }
                // }

                // select what to remove and remove it
                if (Math.random() < optionalBinaries.length / (optionalsCount)) {
                    removedType = 0;
                    removeId = optionalBinaries.pop()!;
                    removedBin = sudoku.task.board[removeId]!;
                    sudoku.task.board[removeId] = sudoku.task.fullBinary[removeId];
                } else {
                    if (Math.random() < optionalCluesWithH.length / (optionalsCount - optionalBinaries.length)) {
                        removedType = 1;
                        removeId = optionalCluesWithH.pop()!;
                    } else {
                        removedType = 2;
                        removeId = optionalCluesWithoutH.pop()!;
                    }
                    removedClue = sudoku.task.clues[removeId];
                    sudoku.task.clues.splice(removeId, 1);
                    Builder.task.correctIndexes(optionalCluesWithH, optionalCluesWithoutH, removeId);
                }

                let solutionCount = Solver.countSolutionsUnsolved(sudoku.task, sudoku.solverFlags);
                // Renderer.render(sudoku.task);

                // console.log("AFTER", solutionCount);
                // for (let i = 0; i < 7; i++) {
                //     console.log(sudoku.task.board[i * 7], sudoku.task.board[i * 7 + 1], sudoku.task.board[i * 7 + 2], sudoku.task.board[i * 7 + 3], sudoku.task.board[i * 7 + 4], sudoku.task.board[i * 7 + 5], sudoku.task.board[i * 7 + 6]);
                // }
                // for (let i = 0; i < sudoku.task.clues.length; i++) {
                //     let clue = sudoku.task.clues[i];
                //     if (clue.hasHint) {
                //         console.log("  ---value:", clue.getHintValues(sudoku.task.board));
                //         console.log("     region", clue.region);
                //         console.log("");
                //     }
                // }

                if (solutionCount === 0) {
                    Renderer.render(sudoku.solutionWithTaskClues);
                    Renderer.render(sudoku.task);
                    console.log('CLUES', sudoku.task.clues.length);
                    console.log(sudoku.task.clues);
                    throw "UnexpectedOutcomeError: 0 solutions when removing clues and binaries in task.";
                } else if (solutionCount === 2) {
                    // restore
                    if (removedType === 0) {
                        sudoku.task.board[removeId] = removedBin!;
                    } else {
                        sudoku.task.clues.push(removedClue!);
                    }
                } else {
                    switch (removedType) {
                        case 0: binCount -= 1; break;
                        case 1: withHCount -= 1; break;
                        case 2: withoutHCount -= 1; break;
                    }
                }
            }

            if ((sudoku.solverFlags & Solver.flags.TASK_REQUIRE) !== 0 && sudoku.solverFlags !== Solver.flags.BASIC_STRATEGY) {
                if (Solver.countSolutionsUnsolved(sudoku.task, Solver.flags.BASIC_STRATEGY) !== 2) {
                    return false;
                }
            }

            // check if enough binaries and clues have been removed
            let isValid = Builder.task.checkForFinalGivensValidity(binMax, binCount, withHMax, withHCount, withoutHMax, withoutHCount);
            if (isValid) {
                sudoku.solutionWithTaskClues = sudoku.task.deepcopy();
                sudoku.solutionWithTaskClues.board = ArrayUtils.deepcopy(sudoku.solution.board);
            }
            return isValid;
        }
    }

    public static buildOnlySolution(sudoku: Sudoku): void {
        sudoku.hasSolution = false;

        let solutionTries = 0;

        while (solutionTries < sudoku.builderTries.solution && !sudoku.hasSolution) {
            if (this.doPrintEach) {
                console.log("new 'only' Solution try");
            }
            sudoku.hasSolution = Builder.solution.tryToCreate(sudoku);
            solutionTries++;
        }
        if (this.doPrint) {
            console.log(`tries S ${solutionTries} 'only'`);
        }
    }

    public static buildOnlyTask(sudoku: Sudoku): void {
        if ( !sudoku.hasSolution) {
            throw "Can't generate only task for a sudoku with no solution.";
        }
        sudoku.hasTask = false;

        let taskTriesPerSolution = 0;

        while (taskTriesPerSolution < sudoku.builderTries.taskPerSolution && !sudoku.hasTask) {
            if (this.doPrintEach) {
                console.log("new 'only' Task try");
            }
            sudoku.hasTask = Builder.task.tryToCreate(sudoku);
            taskTriesPerSolution++;
        }
        if (this.doPrint) {
            console.log(`tries T ${taskTriesPerSolution} 'only'`);
        }
    }

    public static build(sudoku: Sudoku): void {
        // building
        sudoku.hasSolution = false;
        sudoku.hasTask = false;

        let solutionTries = 0;
        let taskTriesPerSolution = 0;
        let taskTries = 0;

        while (solutionTries <= sudoku.builderTries.solution && !sudoku.hasTask && taskTries < sudoku.builderTries.task) {
            if (taskTriesPerSolution === sudoku.builderTries.taskPerSolution) {
                taskTriesPerSolution = 0;
                sudoku.hasSolution = false;
            }
            if (sudoku.hasSolution) {
                if (this.doPrintEach) {
                    console.log("new TASK try");
                }
                sudoku.hasTask = Builder.task.tryToCreate(sudoku);
                taskTriesPerSolution++;
                taskTries++;
            }
            if ( !sudoku.hasSolution) {
                if (solutionTries === sudoku.builderTries.solution) {
                    break;
                }
                if (this.doPrintEach) {
                    console.log("new SOLUTION try");
                }
                if (solutionTries % 1000 === 0 && solutionTries !== 0) {
                    console.log(`SOLUTION PERCENT: ${solutionTries / sudoku.builderTries.solution * 100}%`);
                }
                sudoku.hasSolution = Builder.solution.tryToCreate(sudoku);
                solutionTries++;
            }
        }

        if (this.doPrint) {
            console.log(`tries S ${solutionTries}  T ${taskTries}`);
        }
    }
}
