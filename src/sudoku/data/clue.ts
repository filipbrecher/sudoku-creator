class Clue {
    public _solve: ClueSolve = Solve.doNothing;
    private ruleFlags: number = Rule.flags.NO_FLAG;
    public _display: ClueDisplay = Display.none;

    public readonly isDefault: boolean;
    public readonly isForced: boolean;
    public readonly removePriority: number;

    public readonly region: number[]; // indexes of board cells

    public readonly hasHint: boolean;
    public readonly hintIsSavedInBoard: boolean;
    public readonly hintPos: number | null; // if this is set, hintValues in Hint is null and is saved as binary in the board at this position instead
    public readonly defaultHintValues: HintValues;

    constructor(
        solve: ClueSolve,
        ruleFlags: number | null,
        display: ClueDisplay | null,
        isDefault: boolean, // if the solution depends on it, then it needs to be applied to the State for creating solution
        isForced: boolean, // task must include this clue
        region: number[], // positions of the binaries
        hasHint: boolean = false,
        hintPos: (number | null) = null, // whether we save hintValues in Hint or on the board
        defaultHintValues: HintValues = null, // this MUST BE SET if isDefault === true && this.hasHint && hintPos === null
        removePriority: number | null = null, // 2 by default, -1 means it will be removed last
    ) {
        this._solve = solve;
        if (ruleFlags !== null) {
            this.ruleFlags = ruleFlags;
        }
        if (display !== null) {
            this._display = display;
        }

        this.isDefault = isDefault;
        this.isForced = isForced;
        if (removePriority === null) {
            removePriority = 2;
        } else if (removePriority < -1) {
            throw "Can't set a removePriority of binaries to a value smaller than -1.";
        }
        this.removePriority = removePriority;

        this.region = region;

        this.hasHint = hasHint;
        this.hintIsSavedInBoard = hintPos !== null;
        this.hintPos = hintPos;

        if (defaultHintValues !== null) {
            if (defaultHintValues.length === 0) {
                throw "ClueConstructorError: defaultHintValues can not be an empty array [].";
            } else if (this.hintIsSavedInBoard && typeof defaultHintValues[0] === "string") {
                throw "ClueConstructorError: defaultHintValues can't be of type string[] and the hint saved in the board.";
            }
        }
        this.defaultHintValues = defaultHintValues;

        // parameter collision inspection
        if ( !this.hasHint) {
            if ( !this.isDefault) {
                throw "ClueConstructorError: A Clue without a Hint must be default.";
            } else if (this.defaultHintValues !== null || this.hintPos !== null) { // && this.isDefault
                throw "ClueConstructorError: A default Clue without a Hint can not have a hintPos or defaultHintValues";
            }
        } else { // this.hasHint
            if ( !this.isDefault) {
                if (this.defaultHintValues !== null) {
                    throw "ClueConstructorError: A non-default Clue with a Hint can not have a defaultHintValues";
                }
            } else { // this.isDefault
                if (this.hintIsSavedInBoard) {
                    if (this.defaultHintValues !== null) {
                        throw "ClueConstructorError: A default Clue with hintValues saved as binary can not have defaultHintValues." +
                        " To set a default value, set it in sudoku.board.fullBinary[hintPos]";
                    }
                } else { // hintValues are not saved in the board
                    if (this.defaultHintValues === null) { // VERY IMPORTANT
                        throw "ClueConstructorError: A default Clue with hintValues saved in Hint must have defaultHintValues." +
                        " Because then this Clue could just be set to non-default and work the same way.";
                    }
                }
            }
        }
    }

    public solve(board: (number | null)[], hint: (Hint | null), fullBinaries: (number | null)[], ruleFlags: number): void {
        let flags = ruleFlags === Rule.flags.DEFAULT ? this.ruleFlags : ruleFlags;

        let binaries: number[] = [];
        let maxBinary = 0;
        for (let i = 0; i < this.region.length; i++) {
            let binary = <number>board[this.region[i]];
            let fullBinary = <number>fullBinaries[this.region[i]];
            if ((flags & Rule.flags.EASY_STRATEGY_INPUT) === 0 || BinaryUtils.countBits32(binary) === 1) {
                binaries.push(binary);
            } else {
                binaries.push(fullBinary);
            }
            maxBinary |= fullBinary;
        }

        // binaries get changed within the solve function
        let newHintValues: HintValues;
        if (this.hasHint) {
            if (hint === null) {
                throw "ClueSolveFunctionError: Clue's this.hasHint is true but given hint is null.";
            }
            let oldHintValues = hint.getHintValues(board, this.hintPos);
            let solveType = Rule.getSolveType(binaries, oldHintValues);
            if (solveType === Rule.IMPOSSIBLE) {
                binaries[0] = 0;
                newHintValues = [];
            } else {
                newHintValues = this._solve(flags, binaries, maxBinary, ArrayUtils.deepcopy(oldHintValues), solveType)!;
            }
            let setHintValues = false;
            if (oldHintValues !== null && newHintValues !== null && (flags & Rule.flags.EASY_STRATEGY_OUTPUT) !== 0) {
                if (newHintValues.length < 2) {
                    setHintValues = true;
                }
            } else {
                setHintValues = true;
            }
            if (oldHintValues === null && newHintValues === null) {
                throw "ClueSolveFunctionError: OldHintValues and NewHintValues are both null. This state should be impossible to reach.";
            }
            if (setHintValues) {
                hint.setHintValues(board, this.hintPos, newHintValues);
            }
        } else { // !this.hasHint
            this._solve(flags, binaries, maxBinary, null, -1); // the third and fourth parameter should be non-existent
        }

        for (let i = 0; i < this.region.length; i++) {
            if ((flags & Rule.flags.EASY_STRATEGY_OUTPUT) === 0 || BinaryUtils.countBits32(binaries[i]) < 2) {
                board[this.region[i]]! = binaries[i];
            }
        }
    }

    public display(frame: Frame, hint: Hint | null): void {
        let region = ArrayUtils.createArrayXYFrom1d(this.region, frame.sudokuWidth);
        let hintPos: [number, number] | null;
        if (this.hintPos !== null) {
            hintPos = ArrayUtils.getPosXYFromId(this.hintPos, frame.sudokuWidth);
        } else {
            hintPos = null;
        }
        let hintValues: HintValues = null;
        if (this.hasHint && !this.hintIsSavedInBoard) {
            if (hint === null) {
                throw "ClueDisplayFunctionError: Clue object's hasHint === true but given hint is null.";
            } else {
                hintValues = hint.getHintValues(frame.state.board, this.hintPos);
            }
        }
        this._display(frame, region, <(number[] & string[]) | null>hintValues, hintPos, null);
    }

    // is called before every trying of creating solution - right after setting state to empty
    // return false to throw away attempt
    public callBeforeSolution(solution: State): boolean {
        return true;
    }

    // is called after every trying of creating solution
    // return false to throw away attempt
    public callAfterSolution(solution: State): boolean {
        return true;
    }

    // is called before every trying of creating task - right after setting state to modified version of solution
    // return false to throw away attempt
    public callBeforeTask(solution: State, task: State): boolean {
        return true;
    }

    // is called after every trying of creating task - right after removing clues, before validating task correctness
    // return false to throw away attempt
    public callAfterTask(solution: State, task: State): boolean {
        return true;
    }

    public deepcopy(): Clue {
        return new Clue(
            this._solve,
            this.ruleFlags,
            this._display,
            this.isDefault,
            this.isForced,
            this.region,
            this.hasHint,
            this.hintPos,
            this.defaultHintValues,
            this.removePriority,
        );
    }
}
