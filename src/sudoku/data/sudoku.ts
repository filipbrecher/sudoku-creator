class Sudoku {
    public name: string | null = null;
    public renderScope: {from: {y: number, x: number}, to: {y: number, x: number}} | null = null; // anything outside the renderScope won't be rendered

    public readonly height: number;
    public readonly width: number;

    public clues: Clue[] = [];
    public customBinaryDisplays: CustomBinaryDisplay[] = []; // if empty, use default display
    public customDisplays: CustomDisplay[] = [];

    public hasSolution: boolean = false;
    public hasTask: boolean = false;

    public solution: State;
    public task: State;
    public solutionWithTaskClues: State;

    public solverFlags: number = Solver.flags.RULE_FLAGS;

    public board: {
        fullBinary: (number | null)[], // binary value of each square, null means there is no cell
        defaults: {
            solution: (number | null)[], // null - unknown value(whatever value), otherwise default binary (should never equal to 0)
            task: (number | null)[], // null - unknown, 0 - must not be present, 1 - must be present
        }
    };

    public givens: { // how many of what must be in the final task -- board.defaults.task === 1 AND isForced === true DO NOT count
        binaries: {
            min: number | null,
            max: number | null,
        },
        cluesWithHints: {
            min: number | null,
            max: number | null,
        },
        cluesWithoutHints: {
            min: number | null,
            max: number | null,
        },
    } = {
        binaries: {
            min: null,
            max: null,
        },
        cluesWithHints: {
            min: null,
            max: null,
        },
        cluesWithoutHints: {
            min: null,
            max: null,
        }
    }

    public builderTries: {
        solution: number,
        taskPerSolution: number,
        task: number,
    } = {
        solution: Builder.defaultTries.SOLUTION,
        taskPerSolution: Builder.defaultTries.TASK_PER_SOLUTION,
        task: Builder.defaultTries.TASK,
    }

    constructor(height: number, width: number) {
        this.height = height;
        this.width = width;

        let cellCount = this.height * this.width;

        this.board = {
            fullBinary: ArrayUtils.createArray1d(cellCount, null),
            defaults: {
                solution: ArrayUtils.createArray1d(cellCount, null),
                task: ArrayUtils.createArray1d(cellCount, null),
            },
        };

        this.solution = new State(this, ArrayUtils.deepcopy(this.board.fullBinary), []);
        this.task = this.solution.deepcopy();
        this.solutionWithTaskClues = this.task.deepcopy();
    }

    public setRenderScope(renderScope: {from: {y: number, x: number}, to: {y: number, x: number}} | null) {
        this.renderScope = renderScope;
    }

    public addBinaryDisplay(
        binaryDisplay: BinaryDisplay,
        region: number[]
    ): void {
        let customBinaryDisplay = new CustomBinaryDisplay(binaryDisplay, region);
        this.customBinaryDisplays.push(customBinaryDisplay);
    }

    public addBinaryDisplays(
        displays: BinaryDisplay[] | BinaryDisplay,
        regions: number[][],
    ): void {
        for (let i = 0; i < regions.length; i++) {
            let display = Array.isArray(displays) ? displays[i] : displays;
            this.addBinaryDisplay(display, regions[i]);
        }
    }

    public addCustomDisplay(
        display: ClueDisplay,
        region: number[]
    ): void {
        let customDisplay = new CustomDisplay(display, region);
        this.customDisplays.push(customDisplay);
    }

    public addCustomDisplays(
        displays: ClueDisplay[] | ClueDisplay,
        regions: number[][],
    ): void {
        for (let i = 0; i < regions.length; i++) {
            let display = Array.isArray(displays) ? displays[i] : displays;
            this.addCustomDisplay(display, regions[i]);
        }
    }

    public updateSolverFlags(flags: number): void {
        this.solverFlags = flags;
    }

    // null will reset the value to default (it will set it to -1 for "task")
    public updateBoardPreset(type: "fullBinary" | "solution" | "task", indexes: number[], binary: (number | null)[] | (number | null)): void {
        if (typeof binary !== "number" && binary !== null && binary.length !== indexes.length) {
            throw "UnexpectedValue: indexes and binary arrays are not the same length.";
        }
        let array;
        switch (type) {
            case "fullBinary":
                array = this.board.fullBinary;
                break;
            case "solution":
                array = this.board.defaults.solution;
                break;
            case "task":
                array = this.board.defaults.task;
                break;
            default:
                throw "Invalid board preset type: " + type;
        }
        let isArray = Array.isArray(binary);
        for (let i = 0; i < indexes.length; i++) {
            if (isArray) {
                // @ts-ignore
                array[indexes[i]] = binary[i];
            } else {
                // @ts-ignore
                array[indexes[i]] = binary;
            }
        }
    }

    public updateGivens(type: "binaries" | "cluesWithHints" | "cluesWithoutHints", min: number | null, max: number | null): void {
        switch (type) {
            case "binaries":
                this.givens.binaries.min = min;
                this.givens.binaries.max = max;
                break;
            case "cluesWithHints":
                this.givens.cluesWithHints.min = min;
                this.givens.cluesWithHints.max = max;
                break;
            case "cluesWithoutHints":
                this.givens.cluesWithoutHints.min = min;
                this.givens.cluesWithoutHints.max = max;
                break;
            default:
                throw "Invalid givens type: " + type;
        }
    }

    public updateBuilderTries(solutionTries: number | null, taskTriesPerSolution: number | null, taskTries: number | null): void {
        if (solutionTries !== null) {
            this.builderTries.solution = solutionTries;
        }
        if (taskTriesPerSolution !== null) {
            this.builderTries.taskPerSolution = taskTriesPerSolution;
        }
        if (taskTries !== null) {
            this.builderTries.task = taskTries;
        }
    }

    public addClue(
        solve: ClueSolve,
        flags: number | null,
        display: ClueDisplay | null,
        isDefault: boolean,
        isForced: boolean,
        region: number[],
        hasHint: boolean = false,
        hintPos: (number | null) = null,
        defaultObjectHint: number[] | null = null
    ): void {
        let clue = new Clue(solve, flags, display, isDefault, isForced, region, hasHint, hintPos, defaultObjectHint);
        this.clues.push(clue);
    }

    public addSameCluesDiffRegions(
        solve: ClueSolve,
        flags: number | null,
        display: ClueDisplay | null,
        isDefault: boolean,
        isForced: boolean,
        regions: number[][],
        hasHint: boolean = false,
        hintPos: (number | null) = null,
        defaultObjectHint: number[] | null = null
    ): void {
        for (let i = 0; i < regions.length; i++) {
            this.addClue(solve, flags, display, isDefault, isForced, regions[i], hasHint, hintPos, defaultObjectHint);
        }
    }

    public addClues(
        count: number,
        solves: ClueSolve[] | ClueSolve,
        flagss: (number | null)[] | (number | null),
        displays: (ClueDisplay | null)[] | ClueDisplay | null,
        areDefault: boolean[] | boolean,
        areForced: boolean[] | boolean,
        regions: number[][] | number[],
        haveHint: boolean[] | boolean = false,
        hintPoss: (number | null)[] | (number | null) = null,
        defaultObjectHints: (number[] | null)[] | (number[] | null) = null
    ): void {
        for (let i = 0; i < count; i++) {

            let solve = Array.isArray(solves) ? solves[i] : solves;
            let flags = Array.isArray(flagss) ? flagss[i] : flagss;
            let display = Array.isArray(displays) ? displays[i] : displays;
            let isDefault = Array.isArray(areDefault) ? areDefault[i] : areDefault;
            let isForced = Array.isArray(areForced) ? areForced[i] : areForced;
            // @ts-ignore
            let region: number[] = ArrayUtils.isArrayToDepth(regions, 2) ? regions[i] : regions;
            let hasHint = Array.isArray(haveHint) ? haveHint[i] : haveHint;
            let hintPos = Array.isArray(hintPoss) ? hintPoss[i] : hintPoss;

            let defaultObjectHint: number[] | null;
            if (defaultObjectHints === null) {
                defaultObjectHint = null;
            } else if (defaultObjectHints.length === 0) {
                throw "addCluesError: defaultObjectHints cannot be an empty array [].";
            } else if (typeof defaultObjectHints[0] === "number") {
                // @ts-ignore
                defaultObjectHint = defaultObjectHints;
            } else {
                // @ts-ignore
                defaultObjectHint = defaultObjectHints[i];
            }

            this.addClue(solve, flags, display, isDefault, isForced, region, hasHint, hintPos, defaultObjectHint);
        }
    }

    public deepcopy(): Sudoku {
        let sudoku = new Sudoku(this.height, this.width);
        sudoku.name = this.name;

        for (let i = 0; i < this.clues.length; i++) {
            let clue = this.clues[i].deepcopy();
            sudoku.clues.push(clue);
        }
        for (let i = 0; i < this.customBinaryDisplays.length; i++) {
            let binaryDisplay = this.customBinaryDisplays[i].deepcopy();
            sudoku.customBinaryDisplays.push(binaryDisplay);
        }
        for (let i = 0; i < this.customDisplays.length; i++) {
            let customDisplay = this.customDisplays[i].deepcopy();
            sudoku.customDisplays.push(customDisplay);
        }

        sudoku.hasSolution = this.hasSolution;
        sudoku.hasTask = this.hasTask;
        sudoku.solution = this.solution.deepcopy();
        sudoku.task = this.task.deepcopy();
        sudoku.solutionWithTaskClues = this.solutionWithTaskClues.deepcopy();

        let area = ArrayUtils.createArray1dIncremented(this.height * this.width, 0, 1);
        sudoku.updateBoardPreset("fullBinary", area, this.board.fullBinary);
        sudoku.updateBoardPreset("solution", area, this.board.defaults.solution);
        sudoku.updateBoardPreset("task", area, this.board.defaults.task);

        sudoku.updateGivens("binaries", this.givens.binaries.min, this.givens.binaries.max);
        sudoku.updateGivens("cluesWithHints", this.givens.cluesWithHints.min, this.givens.cluesWithHints.max);
        sudoku.updateGivens("cluesWithoutHints", this.givens.cluesWithoutHints.min, this.givens.cluesWithoutHints.max);

        sudoku.updateSolverFlags(this.solverFlags);
        sudoku.updateBuilderTries(this.builderTries.solution, this.builderTries.taskPerSolution, this.builderTries.task);

        return sudoku;
    }
}