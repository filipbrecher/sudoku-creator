type ruleSolve =
    ((binaries: number[], maxBinary: number, hint: number[] | null) => number[] | null) |
    ((binaries: number[], maxBinary: number) => void);

class Clue {

    public static INFINITY: number = 1000; // how many hints is worth a hint whose hintCount is unknown( null )

    public readonly isDefault: boolean;
    public readonly isForced: boolean;

    private readonly region: number[]; // indexes of board cells

    public readonly hasHint: boolean;
    private hintValues: number[] | null = null; // null means that there can be any hint ([] means no hint is possible with values in the region)
    private readonly hintPos: number | null; // if this is set, hintValues is null and the hint is saved as binary in the board at this position

    private rule: {
        solve: ruleSolve,
    } = {
        solve: (binaries: number[], maxBinary: number, hint: number[] | null): number[] | null => { return hint; },
    };

    constructor(
        solve: ruleSolve,
        isDefault: boolean, // if the solution depends on it, then it needs to be applied to the State for creating solution
        isForced: boolean, // must be a clue in the final task
        region: number[], // positions of the binaries
        hasHint: boolean = false,
        hintPos: (number | null) = null, // if the hint is saved as binary on the board
        defaultObjectHint: number[] | null = null // this MUST BE SET if isDefault === true && this.hasHint && hintPos === null
    ) {
        this.rule.solve = solve;

        this.isDefault = isDefault;
        this.isForced = isForced;

        this.region = region;

        this.hasHint = hasHint;
        this.hintPos = hintPos;
        if ( !this.hasHint && this.hintPos !== null) { // this isn't technically needed
            throw "UnexpectedValue: Clue without a hint can not have a hintPos.";
        }
        if (this.isDefault && this.hasHint && this.hintPos === null) {
            if (defaultObjectHint === null) { // this isn't technically needed as this clue just wouldn't help during the making of the solution
                throw "MissingArgument: Default Clue with a hint that is saved in the object must have a defaultObjectHint.";
            }
            this.setObjectHint(defaultObjectHint);
        }
        if ( !this.isDefault && this.hasHint && this.hintPos !== null) {
            throw "UnexpectedValue: Non-default Clue can not have a hint saved as a binary.";
        }
    }

    public getHintValues(board: (number | null)[]): number[] | null { // array of possible hint values, if null then there is an infinite amount of hint values
        if ( !this.hasHint) {
            throw "UnexpectedCall: can't get hintValues of a Clue with no hints.";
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
        if ( !this.hasHint || this.hintPos !== null) {
            return;
        }
        this.hintValues = values;
    }

    public solve(board: (number | null)[], fullBinary: (number | null)[]): void {
        let binaries = [];
        let maxBinary = 0;
        for (let i = 0; i < this.region.length; i++) {
            binaries.push(board[this.region[i]]!);
            maxBinary |= fullBinary[this.region[i]]!;
        }

        // binaries get changed within the solve function
        if (this.hasHint) {
            let hintValues = this.rule.solve(binaries, maxBinary, ArrayUtils.deepcopy(this.getHintValues(board)));
            if (this.hintPos === null) {
                this.setObjectHint(hintValues!);
            } else {
                this.setBoardHint(board, hintValues!);
            }
        } else {
            this.rule.solve(binaries, maxBinary, null); // the third parameter should be non-existent
        }

        for (let i = 0; i < this.region.length; i++) {
            board[this.region[i]] = binaries[i];
        }
    }

    public deepcopy(): Clue {
        let clue = new Clue(
            this.rule.solve,
            this.isDefault,
            this.isForced,
            this.region,
            this.hasHint,
            this.hintPos,
            null,
        );
        if (this.hasHint && this.hintPos === null) { // if this has a hint whose values are saved in this object
            clue.setObjectHint(ArrayUtils.deepcopy(this.hintValues));
        }
        return clue;
    }
}
