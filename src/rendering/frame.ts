import { State } from "../model/state.js";
import { Square } from "./square.js";

// The drawn grid of one State: a table of Squares with its cell size.
export class Frame {
    public state: State;

    public readonly sudokuHeight: number;
    public readonly sudokuWidth: number;

    public readonly cellHeight: number;
    public readonly cellWidth: number;

    public squares: Square[][];

    constructor(state: State, table: HTMLTableElement, cellHeight: number, cellWidth: number) {
        this.state = state;

        this.sudokuHeight = state.sudoku.height;
        this.sudokuWidth = state.sudoku.width;

        this.cellHeight = cellHeight;
        this.cellWidth = cellWidth

        this.squares = [];

        let renderScope = state.sudoku.renderScope;

        for (let y = 0; y < this.sudokuHeight; y++) {
            let row = document.createElement("tr");
            let squareRow = [];

            for (let x = 0; x < this.sudokuWidth; x++) {
                let column = document.createElement("td");

                let cell = document.createElement("div");
                cell.setAttribute("class", "cell");
                cell.style.setProperty("--cell-height", `${this.cellHeight}px`);
                cell.style.setProperty("--cell-width", `${this.cellWidth}px`);
                column.appendChild(cell);

                let id = y * this.sudokuWidth + x;
                let doRender = true;
                if (renderScope !== null) {
                    doRender = y >= renderScope.from.y && y <= renderScope.to.y && x >= renderScope.from.x && x <= renderScope.to.x;
                }
                let square = new Square(this, column, cell, y, x, state.board[id], state.fullBinaries[id], doRender);

                row.appendChild(column);
                squareRow.push(square);
            }
            table.appendChild(row);
            this.squares.push(squareRow);
        }
    }
}