class Clue {
    // public static INFINITY: number = 1000; // how many hints is worth a hint whose hintCount is unknown( null )

    public readonly isDefault: boolean;
    public readonly isForced: boolean;

    private readonly region: number[]; // indexes of board cells

    private hasHint: boolean;
    private hintValues: number[] | null = null; // null means that there can be any hint ([] means no hint is possible with values in the region)
    private hintPos: number | null; // if this is set, hintValues is null and the hint is saved as binary in the board at this position
    private readonly defaultHint: number[] | null;


    private rule: {
        solve: ((binaries: number[], hint: number[]) => number[]) // returns hint
            |
            ((binaries: number[]) => void),
    } = {
        solve: (binaries: number[], hint: number[]): number[] => { return hint; },
    };

    constructor(
        solve: ((binaries: number[], hint: number[]) => number[]) | ((binaries: number[]) => void),
        isDefault: boolean, // if the solution depends on it, then it needs to be applied to the State for creating solution
        isForced: boolean, // must be a clue in the final task
        region: number[], // positions of the binaries
        hasHint: boolean = false,
        hintPos: (number | null) = null, // if the hint is saved as binary on the board
        defaultHint: number[] | null = null // hintValues that are set when creating the initial state of the solution
    ) {
        this.rule.solve = solve;

        this.isDefault = isDefault;
        this.isForced = isForced;

        this.region = region;

        this.hasHint = hasHint;
        this.hintPos = hintPos;
        this.defaultHint = defaultHint;
    }

    public getHintValues(board: number[]): number[] | null { // array of possible hint values, if null then there is an infinite amount of hint values
        if (this.hintPos === null) {
            return this.hintValues;
        } else {
            return BinaryUtils.binary32ToNumbers(board[this.hintPos]);
        }
    }

    public getHintCount(board: number[]): number { // count of possible hint values
        if (this.hintPos === null) { // we don't really care for this if the hint affects only this Clue
            // if (this.hintValues === null) {
            //     return Clue.INFINITY;
            // }
            // return this.hintValues.length;
            return 0;
        } else {
            return BinaryUtils.countBits32(board[this.hintPos]);
        }
    }

    public setHints(board: number[], values: number[] | null): void {
        if (values === null) {
            return;
        }
        if (this.hintPos === null) {
            this.hintValues = values;
        } else {
            board[this.hintPos] = BinaryUtils.valuesToBinary32(values);
        }
    }

    public solve(board: number[]): void {
        let binaries = [];
        for (let i = 0; i < this.region.length; i++) {
            binaries.push(board[this.region[i]]);
        }

        if (this.hasHint) {
            let hintValues = this.rule.solve(binaries, ArrayUtils.deepcopy(this.getHintValues(board)));
            this.setHints(board, hintValues!);
        } else {
            this.rule.solve(binaries, []); // the second parameter should be non-existent
        }

        for (let i = 0; i < this.region.length; i++) {
            board[this.region[i]] = binaries[i];
        }
    }

    public deepcopy(newState: State): Clue {
        let clue = new Clue(
            this.rule.solve,
            this.isDefault,
            this.isForced,
            this.region,
            this.hasHint,
            this.hintPos,
            this.defaultHint,
        );
        if (this.hasHint && this.hintPos === null) { // if this has a hint whose values are saved in this object
            clue.setHints(newState.board, this.getHintValues(newState.board));
        }
        return clue;
    }
}
