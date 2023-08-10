class Clue {

    private static INFINITY: number = 1000; // how many hints is worth a hint whose hintCount is unknown( null )

    public _solve: ClueSolve = Solve.doNothing;
    private flags: number = Solver.flags.BASIC_STRATEGY;
    public _display: ClueDisplay = Display.none;

    public readonly isDefault: boolean;
    public readonly isForced: boolean;
    public readonly removePriority: number;

    public readonly region: number[]; // indexes of board cells

    public readonly hasHint: boolean;
    private hintValues: number[] | null = null; // null means that there can be any hint ([] means no hint is possible with values in the region)
    public readonly hintPos: number | null; // if this is set, hintValues is null and the hint is saved as binary in the board at this position

    constructor(
        solve: ClueSolve,
        flags: number | null,
        display: ClueDisplay | null,
        isDefault: boolean, // if the solution depends on it, then it needs to be applied to the State for creating solution
        isForced: boolean, // task must include this clue
        region: number[], // positions of the binaries
        hasHint: boolean = false,
        hintPos: (number | null) = null, // if the hint is saved as binary on the board
        defaultObjectHint: number[] | null = null, // this MUST BE SET if isDefault === true && this.hasHint && hintPos === null
        removePriority: number | null = null, // 2 by default, -1 means it will be removed last
    ) {
        this._solve = solve;
        if (flags !== null) {
            this.flags = flags;
        }
        if (display !== null) {
            this._display = display;
        }

        this.isDefault = isDefault;
        this.isForced = isForced;
        if (removePriority === null) {
            removePriority = 2;
        } else if (removePriority < -1) {
            throw "Can't set a removePriority of binaries to a value smaller than -1";
        }
        this.removePriority = removePriority;

        this.region = region;

        this.hasHint = hasHint;
        this.hintPos = hintPos;

        if (defaultObjectHint !== null && defaultObjectHint.length === 0) {
            throw "ClueConstructorError: defaultObjectHint can not be an empty array []";
        }

        if ( !this.hasHint) {
            if ( !this.isDefault) {
                throw "ClueConstructorError: A region clue (with no hints) must be default.";
            } else if (defaultObjectHint !== null || this.hintPos !== null) { // && this.isDefault
                throw "ClueConstructorError: A default region clue (with no hints) can not have a hintPos or a defaultObjectHint";
            }
        } else { // this.hasHint
            if ( !this.isDefault) {
                if (defaultObjectHint !== null) {
                    throw "ClueConstructorError: A non-default clue a with hint can not have a defaultObjectHint";
                }
            } else { // this.isDefault
                if (this.hintPos === null) { // hint is saved in this object
                    if (defaultObjectHint === null) { // VERY IMPORTANT
                        throw "ClueConstructorError: A default clue with a hint saved in the object must have a defaultObjectHint." +
                        " Because then this clue would be redundant and could just be set to non-default.";
                    }
                    this.setObjectHint(defaultObjectHint);
                } else { // hint is saved as binary
                    if (defaultObjectHint !== null) {
                        throw "ClueConstructorError: A default clue with a hint saved as binary can not have a defaultObjectHint." +
                        " To set a default value, set it in sudoku.board.fullBinary[hintPos]";
                    }
                }
            }
        }
    }

    public getHintValues(board: (number | null)[]): number[] | null { // array of possible hint values, if null then there is an infinite amount of hint values
        if ( !this.hasHint) {
            throw "UnexpectedCall: can't get hintValues of a clue with no hints.";
        }
        if (this.hintPos === null) {
            return this.hintValues;
        } else {
            return BinaryUtils.binary32ToNumbers(board[this.hintPos]!);
        }
    }

    public getHintCount(board: (number | null)[]): number { // count of possible hint values saved in this object
        if ( !this.hasHint || this.hintPos !== null) {
            return 0;
        }
        if (this.hintValues === null) {
            return Clue.INFINITY;
        }
        return this.hintValues.length;
    }

    public setBoardHint(board: (number | null)[], values: number[]): void {
        if ( !this.hasHint || this.hintPos === null) {
            return;
        }
        board[this.hintPos] = BinaryUtils.numbersToBinary32(values);
    }

    public setObjectHint(values: number[] | null): void { // can't call on a clue with hints saved on the board
        if ( !this.hasHint || this.hintPos !== null) { // redundant
            return;
        }
        this.hintValues = values;
    }

    public solve(board: (number | null)[], fullBinaries: (number | null)[], solverFlags: number): void {
        let flags = this.flags;
        if (solverFlags !== Solver.flags.RULE_FLAGS) {
            flags = solverFlags;
        }

        let binaries = [];
        let maxBinary = 0;
        for (let i = 0; i < this.region.length; i++) {
            binaries.push(board[this.region[i]]!);
            maxBinary |= fullBinaries[this.region[i]]!;
        }

        // binaries get changed within the solve function
        let hintValues: number[] | null;
        if (this.hasHint) {
            let solveType = Rule.getSolveType(binaries, this.getHintValues(board));
            if (solveType === Rule.IMPOSSIBLE) {
                binaries[0] = 0;
                hintValues = [];
            } else {
                hintValues = this._solve(flags, binaries, maxBinary, ArrayUtils.deepcopy(this.getHintValues(board)), solveType)!;
            }
            if (hintValues !== null) {
                if (this.hintPos === null) {
                    this.setObjectHint(hintValues);
                } else {
                    this.setBoardHint(board, hintValues);
                }
            }
        } else { // !this.hasHint
            this._solve(flags, binaries, maxBinary, null, -1); // the third and fourth parameter should be non-existent
        }

        for (let i = 0; i < this.region.length; i++) {
            board[this.region[i]] = binaries[i];
        }
    }

    public display(frame: Frame): void {
        let region = ArrayUtils.createArrayXYFrom1d(this.region, frame.sudokuWidth);
        let hintPos: [number, number] | null;
        if (this.hintPos !== null) {
            hintPos = ArrayUtils.getPosXYFromId(this.hintPos, frame.sudokuWidth);
        } else {
            hintPos = null;
        }

        this._display(frame, region, this.hintValues, hintPos, null);
    }


    public deepcopy(): Clue {
        let clue = new Clue(
            this._solve,
            this.flags,
            this._display,
            this.isDefault,
            this.isForced,
            this.region,
            this.hasHint,
            this.hintPos,
            (this.isDefault && this.hasHint && this.hintPos === null) ? ArrayUtils.deepcopy(this.hintValues) : null,
            this.removePriority,
        );
        if (this.hasHint && this.hintPos === null) { // if this has a hint whose values are saved in this object
            clue.setObjectHint(ArrayUtils.deepcopy(this.hintValues));
        }
        return clue;
    }
}
