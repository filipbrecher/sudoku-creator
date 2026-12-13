import { SudokuError } from "../errors.js";
import { Log } from "../log.js";
import { Clue } from "../model/clue.js";
import { Hint } from "../model/hint.js";
import { State } from "../model/state.js";
import { Sudoku } from "../model/sudoku.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { LevelAxes, LevelAxis, Levels } from "./levels.js";
import { Solver } from "./solver.js";

// Builds a sudoku: first a solution (gives the cell with the fewest possible numbers a random one and solves, until
// every cell has one number), then the task (removes numbers and clues while the task can still be solved with the
// strategy levels, and checks sudoku.givens and sudoku.require).
export class Builder {

    public static flags = {
        NO_FLAG: 0,
        BUILD_ONLY_SOLUTION: 1,
        BUILD_ONLY_TASK: 2,
    }

    public static defaultTries: {
        SOLUTION: number,
        TASK_PER_SOLUTION: number,
        TASK: number,
    } = {
        SOLUTION: 200,
        TASK_PER_SOLUTION: 10,
        TASK: 500,
    }


    public static solution = {
        getEmptyState(sudoku: Sudoku): State {
            let boardCopy = ArrayUtils.deepcopy(sudoku.board.fullBinaries);
            let cluesArePresent = ArrayUtils.createArray1d(sudoku.clues.length, false);
            let hints = ArrayUtils.createArray1d(sudoku.clues.length, null);
            let state = new State(sudoku, boardCopy, cluesArePresent, hints);

            // set board
            state.updateBoard(sudoku.board.fullBinaries);
            state.updateBoard(sudoku.board.defaults.solution);

            // set clues: the default ones, which guide the builder (with their default hint values; a clue whose hint is
            // a cell's number is always default); the task can still leave them out unless they are forced
            for (let i = 0; i < sudoku.clues.length; i++) {
                let clue = sudoku.clues[i];
                if (clue.isDefault) {
                    state.cluesArePresent[i] = true;
                    if (clue.hasHint) {
                        state.hints[i] = new Hint(clue.hintIsSavedInBoard, clue.defaultHintValues);
                    }
                }
            }

            return state;
        },

        tryToCreate(sudoku: Sudoku): boolean { // tries to create a solution
            sudoku.solution = Builder.solution.getEmptyState(sudoku);

            let solutionCount = Solver.countSolutionsUnsolved(sudoku.solution, {normal: "singles"});
            if (solutionCount === 0) {
                return false;
            }

            Solver.solve(sudoku.solution, {normal: "doubles"});
            let extraBits = BinaryUtils.countExtraBits32(sudoku.solution.board);

            while (extraBits > 0) {
                let chosenCell = BinaryUtils.getBinaryIdWithLeastValues(sudoku.solution.board);
                if (chosenCell === -1) {
                    throw new SudokuError("Internal", "Builder.solution.tryToCreate", "chosenCell was -1.");
                }
                sudoku.solution.board[chosenCell] = BinaryUtils.getRandomBit(sudoku.solution.board[chosenCell]!);

                Solver.solve(sudoku.solution, {normal: "doubles"});

                extraBits = BinaryUtils.countExtraBits32(sudoku.solution.board);
            }

            return extraBits === 0;
        },
    }

    public static task = {
        setState(sudoku: Sudoku): void {
            sudoku.task = sudoku.solution.deepcopy();

            // SET CLUES - must be before setBoard because it solves the sudoku for hints
            // the solution has the clues it obeys (the default ones it was built with, or the present ones of the task it
            // was found for); add every other clue whose hint isn't a cell's number: its hint is worked out from the
            // solution (a clue without a hint or with a hintPos that the solution doesn't have isn't added: the solution
            // might not obey it)
            for (let i = 0; i < sudoku.clues.length; i++) {
                let clue = sudoku.clues[i];
                if ( !sudoku.task.cluesArePresent[i] && clue.hasHint && !clue.hintIsSavedInBoard) {
                    sudoku.task.cluesArePresent[i] = true;
                    sudoku.task.hints[i] = new Hint(false, null);
                }
            }
            // solve ALL clues (and calculate their hintValues)
            Solver.solveOnce(sudoku.task, {normal: "singles"});
            // leave out clues that have no hint for this solution (e.g. firstSeenEven in a row without an even digit)
            for (let i = 0; i < sudoku.clues.length; i++) {
                let hint = sudoku.task.hints[i];
                if (hint !== null && !hint.isSavedInBoard && hint.getHintValues(sudoku.task.board, null)?.length === 0) {
                    sudoku.task.cluesArePresent[i] = false;
                    sudoku.task.hints[i] = null;
                }
            }

            sudoku.solutionWithTaskClues = sudoku.task.deepcopy();

            // SET BOARD delete binaries according to sudoku.board.defaults.task
            sudoku.task.setEmptySquares(sudoku.board.defaults.task.map(
                (value: number | null) => { return value === 0; }
            ));
        },

        // sudoku.require: the levels the task is checked with, one for each required level that isn't the easiest of its
        // axis: the sudoku's levels with that axis lowered to the level before the required one. The task must not be
        // solved with any of them. Throws if a required level is harder than the level that is set.
        getRequireFallbacks(sudoku: Sudoku): Levels[] {
            let fallbacks: Levels[] = [];
            for (const requirement of sudoku.require) {
                for (const axis of <LevelAxis[]>Object.keys(requirement)) {
                    const order: readonly string[] = LevelAxes[axis].order;
                    const required = requirement[axis]!;
                    const index = order.indexOf(required);
                    if (index === -1) {
                        throw new SudokuError("Require", "Builder.task.getRequireFallbacks", `"${required}" is not a level of ${axis}.`);
                    }
                    const setIndex = Builder.task.getSetLevelIndex(sudoku, axis);
                    if (index > setIndex) {
                        throw new SudokuError("Require", "Builder.task.getRequireFallbacks", `The required ${axis} level "${required}" is harder than the level that is set ("${order[setIndex]}").`);
                    }
                    if (index === 0) {
                        continue; // there is no easier level
                    }
                    fallbacks.push({...sudoku.levels, [axis]: order[index - 1]});
                }
            }
            return fallbacks;
        },

        // the index (in the axis order) of the level a sudoku uses: its own, or the hardest of its clues
        getSetLevelIndex(sudoku: Sudoku, axis: LevelAxis): number {
            const order: readonly string[] = LevelAxes[axis].order;
            if (sudoku.levels[axis] !== undefined) {
                return order.indexOf(sudoku.levels[axis]!);
            }
            let hardest = order.indexOf(LevelAxes[axis].default);
            for (const clue of sudoku.clues) {
                const level = clue.levels[axis];
                if (level !== undefined) {
                    hardest = Math.max(hardest, order.indexOf(level));
                }
            }
            return hardest;
        },

        getOptionalBinaries(sudoku: Sudoku): number[] { // index[]
            let optionals = [];
            for (let i = 0; i < sudoku.height * sudoku.width; i++) {
                if (sudoku.task.board[i] !== null && sudoku.board.defaults.task[i] === null) {
                    optionals.push(i);
                }
            }
            return optionals;
        },

        getOptionalClues(sudoku: Sudoku): number[] { // index[]
            let optionals = [];
            let cluesArePresent = sudoku.task.cluesArePresent;
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = sudoku.clues[i];
                if (cluesArePresent[i] && !clue.isForced) {
                    optionals.push(i);
                }
            }
            return optionals;
        },

        checkForInitialGivensValidity(
            binMin: number | null, binMax: number | null, binCount: number,
            cluesMin: number | null, cluesMax: number | null, clueCount: number,
        ): void {
            // initial removability validity check
            if (
                (binMin !== null && binCount < binMin) ||
                (cluesMin !== null && clueCount < cluesMin)
            ) {
                throw new SudokuError("InvalidArgument", "Builder.task.checkForInitialGivensValidity", "Can not give less optional binaries/clues than the specified minimal count in givens.");
            }
            if (
                (binMin !== null && binMax !== null && binMin > binMax) ||
                (cluesMin !== null && cluesMax !== null && cluesMin > cluesMax)
            ) {
                throw new SudokuError("InvalidArgument", "Builder.task.checkForInitialGivensValidity", "Can not generate sudoku task with smaller max than min for binaries/clues");
            }
        },

        checkForInitialValidity(sudoku: Sudoku): boolean {
            let solutionCount = Solver.countSolutionsUnsolved(sudoku.task, sudoku.levels);
            if (solutionCount === 0) {
                Builder.task.logZeroSolutionsOccasion(sudoku, true);
                throw new SudokuError("Internal", "Builder.task.checkForInitialValidity", "0 solutions when checking initial sudoku validity.");
            } else if (solutionCount === 2) {
                return false;
            }
            return true;
        },

        getPriorities(sudoku: Sudoku): number[] {
            let values: number[] = [];

            for (let i = 0; i < sudoku.height * sudoku.width; i++) {
                if (sudoku.task.board[i] !== null && sudoku.board.defaults.task[i] === null) {
                    let value = sudoku.board.removePriority[i];
                    values.push(value);
                }
            }
            let cluesArePresent = sudoku.task.cluesArePresent;
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = sudoku.clues[i];
                if (cluesArePresent[i]) {
                    let value = clue.removePriority;
                    values.push(value);
                }
            }
            ArrayUtils.sortNumbers(values, true);

            let priorityValues: number[] = [];
            let hasDefaultValue = false;
            let lastValue = NaN;
            for (let i = 0; i < values.length; i++) {
                if (values[i] < 0) {
                    hasDefaultValue = true;
                } else {
                    if (lastValue !== values[i]) {
                        priorityValues.push(values[i]);
                        lastValue = values[i];
                    }
                }
            }
            if (hasDefaultValue) {
                priorityValues.push(-1);
            }
            return priorityValues;
        },

        // return [binsToRemove, cluesToRemove]
        getToRemoveByPriority(sudoku: Sudoku, optBinaries: number[], optClues: number[], priority: number): [number[], number[]] { // [bins, clues]
            let priorityIsDefault = priority < 0;

            let binsToRemove: number[] = [];
            let boardPriorities = sudoku.board.removePriority;
            for (let i = 0; i < optBinaries.length; i++) {
                let index = optBinaries[i];
                if (priorityIsDefault) {
                    if (boardPriorities[index] < 0) {
                        binsToRemove.push(index);
                    }
                } else {
                    if (boardPriorities[index] === priority) {
                        binsToRemove.push(index);
                    }
                }
            }

            let cluesToRemove: number[] = [];
            for (let i = 0; i < optClues.length; i++) {
                let index = optClues[i];
                if (priorityIsDefault) {
                    if (sudoku.clues[index].removePriority < 0) {
                        cluesToRemove.push(index);
                    }
                } else {
                    if (sudoku.clues[index].removePriority === priority) {
                        cluesToRemove.push(index);
                    }
                }
            }

            ArrayUtils.shuffle(binsToRemove);
            ArrayUtils.shuffle(cluesToRemove);
            return [binsToRemove, cluesToRemove];
        },

        // return [binsToRemove, cluesToRemove][]
        getToRemoveByPriorities(sudoku: Sudoku, optBinaries: number[], optClues: number[], priorityValues: number[]): [number[], number[]][] { // [bins, clues][]
            let toRemove: [number[], number[]][] = [];
            for (let i = 0; i < priorityValues.length; i++) {
                toRemove.push(Builder.task.getToRemoveByPriority(sudoku, optBinaries, optClues, priorityValues[i]));
            }
            return toRemove;
        },

        getTypeToRemove(
            binMin: number | null, binMax: number | null, binCount: number, binToRemoveCount: number,
            cluesMin: number | null, cluesMax: number | null, clueCount: number, cluesToRemoveCount: number,
            priorities: number[], toRemoveByPriorities: [number[], number[]][], toRemoveIndexes: [0 | 1, 0 | 1],
        ): -1 | 0 | 1 {
            if (binToRemoveCount !== 0 && binMax !== null && binMax < binCount) {
                return 0;
            } else if (cluesToRemoveCount !== 0 && cluesMax !== null && cluesMax < clueCount) {
                return 1;
            }
            let canRemoveBins = binToRemoveCount !== 0 && (binMin === null || binCount > binMin);
            let canRemoveClues = cluesToRemoveCount !== 0 && (cluesMin === null || clueCount > cluesMin);
            if (canRemoveBins && !canRemoveClues) {
                return 0;
            } else if ( !canRemoveBins && canRemoveClues) {
                return 1;
            } else if ( !canRemoveBins || !canRemoveClues) {
                return -1;
            }
            let binPriorityIndex = toRemoveIndexes[0];
            let cluePriorityIndex = toRemoveIndexes[1];
            let lastBinCount = toRemoveByPriorities[binPriorityIndex][0].length;
            let lastClueCount = toRemoveByPriorities[cluePriorityIndex][1].length;
            while (lastBinCount === 0 || lastClueCount === 0) {
                if (lastBinCount === 0) {
                    binPriorityIndex++;
                    lastBinCount = toRemoveByPriorities[binPriorityIndex][0].length;
                }
                if (lastClueCount === 0) {
                    cluePriorityIndex++;
                    lastClueCount = toRemoveByPriorities[cluePriorityIndex][1].length;
                }
            }
            let binPriority = priorities[binPriorityIndex];
            let cluePriority = priorities[cluePriorityIndex];
            if (binPriority === cluePriority || (binPriority < 0 && cluePriority < 0)) {
                return Math.random() < lastBinCount / (lastBinCount + lastClueCount) ? 0 : 1;
            } else if (cluePriority < 0 || (binPriority >= 0 && binPriority < cluePriority)) {
                return 0;
            } else {
                return 1;
            }
        },

        checkForFinalGivensValidity(binMax: number | null, binCount: number, cluesMax: number | null, clueCount: number,): boolean {
            if (
                (binMax !== null && binCount > binMax) ||
                (cluesMax !== null && clueCount > cluesMax)
            ) {
                return false;
            }
            return true!;
        },

        checkIfFitsMin(givenLeftCount: number, min: number | null, count: number): boolean {
            if (givenLeftCount > 0 && min !== null && count <= min) {
                return false;
            }
            return true!;
        },

        logZeroSolutionsOccasion(sudoku: Sudoku, isInitial: boolean): void {
            Log.debug("Builder.task", `0 solutions ${isInitial ? "in the initial sudoku" : "while removing givens"}`);
            let cluesCount = 0;
            for (let i = 0; i < sudoku.task.cluesArePresent.length; i++) {
                if (sudoku.task.cluesArePresent[i]) {
                    cluesCount++;
                }
            }
            Log.debug("Builder.task", `clue count: ${cluesCount}`);
            let clues: [Clue, Hint | null][] = [];
            for (let i = 0; i < sudoku.task.cluesArePresent.length; i++) {
                if (sudoku.task.cluesArePresent[i]) {
                    clues.push([sudoku.clues[i], sudoku.task.hints[i]]);
                }
            }
            Log.debug("Builder.task", "clues:", clues);
            Log.debug("Builder.task", "full binaries:", sudoku.board.fullBinaries, sudoku.board.defaults.task);
            Log.debug("Builder.task", "solution:\n" + sudoku.solution.boardText());
        },

        logState(sudoku: Sudoku, isBefore: boolean): void {
            console.log(isBefore ? "BEFORE" : "AFTER");
            for (let i = 0; i < sudoku.task.board.length; i++) {
                console.log(sudoku.task.board[i]);
            }
            for (let i = 0; i < sudoku.task.cluesArePresent.length; i++) {
                let clue = sudoku.clues[i];
                let hint = sudoku.task.hints[i];
                if (sudoku.task.cluesArePresent[i] && clue.hasHint) {
                    if (hint === null) {
                        throw new SudokuError("Internal", "Builder.task.logState", "clue.hasHint === true, but hint === null");
                    }
                    console.log("  ---value:", hint.getHintValues(sudoku.task.board, clue.hintPos));
                    console.log("     region", clue.region);
                    console.log("");
                }
            }
        },

        tryToCreate(sudoku: Sudoku): boolean {
            Builder.task.setState(sudoku);

            // can be removed (are not forced or board.defaults.task === null)
            let optBinaries = Builder.task.getOptionalBinaries(sudoku);
            let optClues = Builder.task.getOptionalClues(sudoku);

            // ...Count is the count of optional binaries/clues currently present in sudoku.task
            // ...RemoveCount is the count of optional binaries/clues that are not forced and which we still have to try to remove
            let binMin = sudoku.givens.binaries.min;
            let binMax = sudoku.givens.binaries.max;
            let binCount = optBinaries.length;
            let binToRemoveCount = optBinaries.length;
            let cluesMin = sudoku.givens.clues.min;
            let cluesMax = sudoku.givens.clues.max;
            let clueCount = optClues.length;
            let cluesToRemoveCount = optClues.length;
            Builder.task.checkForInitialGivensValidity(binMin, binMax, binCount, cluesMin, cluesMax, clueCount);

            let isInitiallyValid = Builder.task.checkForInitialValidity(sudoku);
            if ( !isInitiallyValid) {
                return false;
            }

            let priorities = Builder.task.getPriorities(sudoku);
            let toRemoveByPriorities = Builder.task.getToRemoveByPriorities(sudoku, optBinaries, optClues, priorities);
            let toRemoveIndexes: [(0 | 1), (0 | 1)] = [0, 0];

            let removeId: number;
            let removedBinary: number; // binary
            while (true) {
                // get type to remove
                let typeToRemove = Builder.task.getTypeToRemove(binMin, binMax, binCount, binToRemoveCount, cluesMin, cluesMax, clueCount, cluesToRemoveCount, priorities, toRemoveByPriorities, toRemoveIndexes);
                if (typeToRemove === -1) {
                    break;
                }
                while (toRemoveByPriorities[toRemoveIndexes[typeToRemove]][typeToRemove].length === 0) {
                    toRemoveIndexes[typeToRemove]++;
                    if (toRemoveIndexes[typeToRemove] === toRemoveByPriorities.length) {
                        throw new SudokuError("Internal", "Builder.task.tryToCreate", "Out of range when selecting the next binary/clue to remove");
                    }
                }
                let toRemoveByPriority = toRemoveByPriorities[toRemoveIndexes[typeToRemove]][typeToRemove];

                // select what to remove and remove it
                switch (typeToRemove) {
                    case 0:
                        removeId = <number>toRemoveByPriority.pop();
                        removedBinary = sudoku.task.board[removeId]!;
                        sudoku.task.board[removeId] = sudoku.task.fullBinaries[removeId];
                        binToRemoveCount--;
                        break;
                    case 1:
                        removeId = <number>toRemoveByPriority.pop();
                        sudoku.task.cluesArePresent[removeId] = false;
                        cluesToRemoveCount--;
                        break;
                }

                let solutionCount = Solver.countSolutionsUnsolved(sudoku.task, sudoku.levels);


                if (solutionCount === 0) {
                    Builder.task.logZeroSolutionsOccasion(sudoku, false);
                    throw new SudokuError("Internal", "Builder.task.tryToCreate", "0 solutions when removing clues and binaries in task.");
                } else if (solutionCount === 2) {
                    // restore
                    switch (typeToRemove) {
                        case 0: sudoku.task.board[removeId] = removedBinary!; break;
                        case 1: sudoku.task.cluesArePresent[removeId] = true; break;
                    }
                } else {
                    switch (typeToRemove) {
                        case 0: binCount -= 1; break;
                        case 1: clueCount -= 1; sudoku.task.hints[removeId] = null; break;
                    }
                }
            }

            for (const fallback of Builder.task.getRequireFallbacks(sudoku)) {
                if (Solver.countSolutionsUnsolved(sudoku.task, fallback) !== 2) {
                    return false;
                }
            }

            // check if enough binaries and clues have been removed
            let isValid = Builder.task.checkForFinalGivensValidity(binMax, binCount, cluesMax, clueCount);
            if (isValid) {
                sudoku.solutionWithTaskClues = sudoku.task.deepcopy();
                sudoku.solutionWithTaskClues.board = ArrayUtils.deepcopy(sudoku.solution.board);
            }
            return isValid;
        }
    }

    private static buildOnlySolution(sudoku: Sudoku): void {
        sudoku.hasSolution = false;
        sudoku.hasTask = false;

        let solutionTries = 0;

        while (solutionTries < sudoku.builderTries.solution && !sudoku.hasSolution) {
            Log.debug("Builder.build", "new 'only' Solution try");
            sudoku.hasSolution = Builder.solution.tryToCreate(sudoku);
            solutionTries++;
        }
        Log.debug("Builder.build", `tries S ${solutionTries} 'only'`);
    }

    private static buildOnlyTask(sudoku: Sudoku): void {
        if ( !sudoku.hasSolution) {
            throw new SudokuError("InvalidArgument", "Builder.buildOnlyTask", "Can't generate only task for a sudoku with no solution.");
        }
        if (sudoku.clues.length !== sudoku.solution.cluesArePresent.length) {
            throw new SudokuError("InvalidArgument", "Builder.buildOnlyTask", "Can't generate sudoku task for sudoku in which sudoku.clues.length differs from sudoku.solution.cluesArePresent.length.");
        }
        sudoku.hasTask = false;

        let taskTriesPerSolution = 0;

        while (taskTriesPerSolution < sudoku.builderTries.taskPerSolution && !sudoku.hasTask) {
            Log.debug("Builder.build", "new 'only' Task try");
            sudoku.hasTask = Builder.task.tryToCreate(sudoku);
            taskTriesPerSolution++;
        }
        Log.debug("Builder.build", `tries T ${taskTriesPerSolution} 'only'`);
    }

    private static buildAll(sudoku: Sudoku): void {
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
                Log.debug("Builder.build", "new TASK try");
                sudoku.hasTask = Builder.task.tryToCreate(sudoku);
                taskTriesPerSolution++;
                taskTries++;
            }
            if ( !sudoku.hasSolution) {
                if (solutionTries === sudoku.builderTries.solution) {
                    break;
                }
                Log.debug("Builder.build", "new SOLUTION try");
                if (solutionTries % 1000 === 0 && solutionTries !== 0) {
                    Log.debug("Builder.build", `solution tries: ${solutionTries / sudoku.builderTries.solution * 100}%`);
                }
                sudoku.hasSolution = Builder.solution.tryToCreate(sudoku);
                solutionTries++;
            }
        }

        Log.debug("Builder.build", `tries S ${solutionTries}  T ${taskTries}`);
    }

    public static build(sudoku: Sudoku, builderFlags: number = Builder.flags.NO_FLAG): void {
        Builder.task.getRequireFallbacks(sudoku); // throws before building if a requirement can never be met
        if ((builderFlags & Builder.flags.BUILD_ONLY_SOLUTION) !== 0) {
            Builder.buildOnlySolution(sudoku);
        } else if ((builderFlags & Builder.flags.BUILD_ONLY_TASK) !== 0) {
            Builder.buildOnlyTask(sudoku);
        } else {
            Builder.buildAll(sudoku);
        }
    }
}
