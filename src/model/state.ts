import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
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

    // the board as text, a row per line: a cell's number if it has one, "." if it has more, "x" if none, " " if
    // it isn't a cell (for logs)
    public boardText(): string {
        const cells = this.board.map(binary => binary === null ? "" : binary === 0 ? "x"
            : BinaryUtils.countBits32(binary) === 1 ? String(BinaryUtils.getFirstBitShift(binary) + 1) : ".");
        const width = Math.max(1, ...cells.map(cell => cell.length));
        let rows: string[] = [];
        for (let y = 0; y < this.sudoku.height; y++) {
            rows.push(cells.slice(y * this.sudoku.width, (y + 1) * this.sudoku.width).map(cell => " ".repeat(width - cell.length) + cell).join(" "));
        }
        return rows.join("\n");
    }
}
