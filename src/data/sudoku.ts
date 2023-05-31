class Sudoku {
    public readonly height: number;
    public readonly width: number;

    public readonly fullBinary: number[]; // binary value of each square, -1 means there is no cell

    private clues: Clue[] = [];

    public hasSolution: boolean = false;
    public hasTask: boolean = false;

    public solution: State;
    public task: State;

    constructor(height: number, width: number) {
        this.height = height;
        this.width = width;

        this.fullBinary = ArrayUtils.createArray1d(this.height * this.width, -1);

        this.solution = new State(this);
        this.task = this.solution.deepcopy();
    }

    public updateFullBinary(indexes: number[], binary: number) {
        for (let i = 0; i < indexes.length; i++) {
            this.fullBinary[indexes[i]] = binary;
        }
    }

}