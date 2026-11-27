import { ArrayUtils } from "../utils/arrayUtils.js";
import { Hint } from "./hint.js";
import { Sudoku } from "./sudoku.js";

// One state of a sudoku's board: the possible numbers of each cell (as bits), which clues are present and their
// hints. The solution and the task of a Sudoku are States.
export class State {
    public sudoku: Sudoku;

    public board: (number | null)[]; // instance of binaries
    public readonly fullBinaries: (number | null)[]; // extent of values for each cell (empty cell values for each cell)

    public cluesArePresent: boolean[] = [];
    public hints: (Hint | null)[] = [];

    constructor(sudoku: Sudoku, board: (number | null)[], cluesArePresent: boolean[], hints: (Hint | null)[]) {
        this.sudoku = sudoku;
        this.fullBinaries = sudoku.board.fullBinaries;
        this.board = board;
        this.cluesArePresent = cluesArePresent;
        this.hints = hints;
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

    // sudoku: the Sudoku the copy belongs to (when copying a whole Sudoku, the new one)
    public deepcopy(sudoku: Sudoku = this.sudoku): State {
        let newHints: (Hint | null)[] = [];
        for (let i = 0; i < this.hints.length; i++) {
            let hint = this.hints[i];
            if (hint === null) {
                newHints.push(null);
            } else {
                newHints.push(hint.deepcopy());
            }
        }
        return new State(
            sudoku,
            ArrayUtils.deepcopy(this.board),
            ArrayUtils.deepcopy(this.cluesArePresent),
            newHints
        );
    }
}