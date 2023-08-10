class State {
    public sudoku: Sudoku;

    public board: (number | null)[]; // instance of binaries
    public readonly fullBinaries: (number | null)[]; // extent of values for each cell (empty cell values for each cell)

    public clues: Clue[] = [];

    constructor(sudoku: Sudoku, board: (number | null)[], clues: Clue[]) {
        this.sudoku = sudoku;
        this.fullBinaries = sudoku.board.fullBinaries;
        this.board = board;
        this.clues = clues;
    }

    // null values are ignored
    public updateBoard(binaries: (number | null)[]): void {
        for (let i = 0; i < binaries.length; i++) {
            if (binaries[i] !== null && this.fullBinaries[i] !== null) {
                this.board[i] = this.fullBinaries[i]! & binaries[i]!;
            }
        }
    }

    public setEmptySquares(binaries: boolean[]): void {
        for (let i = 0; i < binaries.length; i++) {
            if (binaries[i]) {
                this.board[i] = this.fullBinaries[i];
            }
        }
    }

    public deepcopy(): State {
        let newClues = [];
        for (let i = 0; i < this.clues.length; i++) {
            newClues.push(this.clues[i].deepcopy())
        }
        return new State(
            this.sudoku,
            ArrayUtils.deepcopy(this.board),
            newClues,
        );
    }
}