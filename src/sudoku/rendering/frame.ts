class Frame {
    private readonly sudokuHeight: number;
    public readonly sudokuWidth: number;

    private readonly cellHeight: number;
    private readonly cellWidth: number;

    private table: HTMLTableElement;
    private readonly cells: Cell[][];

    constructor(state: State, cellHeight: number, cellWidth: number) {
        this.sudokuHeight = state.sudoku.height;
        this.sudokuWidth = state.sudoku.width;

        this.cellHeight = cellHeight;
        this.cellWidth = cellWidth

        let body = document.getElementById("body");

        let table = document.createElement("table");
        body!.appendChild(table);

        this.table = table;
        this.cells = [];

        for (let y = 0; y < this.sudokuHeight; y++) {
            let row = document.createElement("tr");
            let cellRow = [];

            for (let x = 0; x < this.sudokuWidth; x++) {
                let column = document.createElement("td");

                let cell = new Cell(this, column, y, x);

                row.appendChild(column);
                cellRow.push(cell);
            }
            table.appendChild(row);
            this.cells.push(cellRow);
        }
    }
}