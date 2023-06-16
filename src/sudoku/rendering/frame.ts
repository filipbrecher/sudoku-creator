class Frame {
    public readonly sudokuHeight: number;
    public readonly sudokuWidth: number;

    private readonly cellHeight: number;
    private readonly cellWidth: number;

    private table: HTMLTableElement;
    public squares: Square[][];

    constructor(state: State, cellHeight: number, cellWidth: number) {
        this.sudokuHeight = state.sudoku.height;
        this.sudokuWidth = state.sudoku.width;

        this.cellHeight = cellHeight;
        this.cellWidth = cellWidth

        let body = document.getElementById("body");

        console.log("here");
        let table = document.createElement("table");
        body!.appendChild(table);

        this.table = table;
        this.squares = [];

        for (let y = 0; y < this.sudokuHeight; y++) {
            let row = document.createElement("tr");
            let squareRow = [];

            for (let x = 0; x < this.sudokuWidth; x++) {
                let column = document.createElement("td");

                let cell = document.createElement("div");
                cell.setAttribute("class", "cell");
                cell.style.setProperty("--cell-height", this.cellHeight + "px");
                cell.style.setProperty("--cell-width", this.cellWidth + "px");
                column.appendChild(cell);

                let square = new Square(this, column, cell, y, x);

                row.appendChild(column);
                squareRow.push(square);
            }
            table.appendChild(row);
            this.squares.push(squareRow);
        }
    }
}