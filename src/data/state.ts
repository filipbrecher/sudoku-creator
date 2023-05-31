class State {
    public sudoku: Sudoku;

    public board: number[];
    public readonly fullBinary: number[];

    public clues: Clue[] = [];

    constructor(sudoku: Sudoku) {
        this.sudoku = sudoku;
        this.fullBinary = sudoku.fullBinary;
        this.board = ArrayUtils.createArray1d(sudoku.height * sudoku.width, this.fullBinary)
    }

    public deepcopy(): State {
        return new State(
            this.sudoku
        )
    }
}