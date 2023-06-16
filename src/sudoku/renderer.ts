class Renderer {
    // public static cellSize = 50;

    constructor() {}

    public static render(state: State, height: number | null = null, width: number | null = null): void {
        let sudokuHeight = state.sudoku.height;
        let sudokuWidth = state.sudoku.width;

        if (width === null && height === null) {
            height = sudokuHeight * Style.DEFAULT_CELL_SIZE;
            width = sudokuWidth * Style.DEFAULT_CELL_SIZE;
        } else if (width === null || height === null) {
            if (width === null) {
                width = height! * sudokuWidth / sudokuHeight;
            } else {
                height = width * sudokuHeight / sudokuWidth;
            }
        }
        let cellHeight = height! / sudokuHeight;
        let cellWidth = width / sudokuWidth;

        let frame = new Frame(state, cellHeight, cellWidth);

        // TODO
        //  -render binaries
        //  -render custom - and make a custom one for rendering area - strong border around and normal border in-between cells
        //  -render clues
    }

    // public static render(sudoku: Sudoku, board: number[][]): void {
    //
    //     let body = document.getElementById("body");
    //
    //     let table = document.createElement("table");
    //     body!.appendChild(table);
    //
    //     for (let y = 0; y < sudoku.height; y++) {
    //         let row = document.createElement("tr");
    //
    //         for (let x = 0; x < sudoku.width; x++) {
    //             let column = document.createElement("td");
    //
    //             let binary = board[y][x];
    //             if (binary !== null) {
    //                 let cell = document.createElement("div");
    //                 cell.classList.add("cell");
    //
    //                 let hasOneValue = BinaryUtils.has1Bit32(binary);
    //                 if ( hasOneValue) {
    //                     cell.textContent = this.binaryToText(binary, hasOneValue);
    //                     cell.style.setProperty("color", "black");
    //                 } else {
    //                     let fullBinary = sudoku.board.fullBinary[y * sudoku.width + x];
    //                     if ((fullBinary! & ~binary) !== 0) {
    //                         this.addHints(binary, cell);
    //                     }
    //                 }
    //                 if ( !hasOneValue) {
    //                 }
    //
    //                 // column.style.setProperty("font-size", (
    //                 //     Math.min(this.cellSize/(column.textContent.length)*1.5, this.cellSize*0.85)
    //                 // ).toString() + "px");
    //                 // column.style.setProperty("line-height", this.cellSize.toString() + "px");
    //
    //                 column.appendChild(cell);
    //             } else {
    //                 column.style.setProperty("border", "none");
    //             }
    //
    //             row.appendChild(column);
    //
    //         }
    //         table.appendChild(row);
    //     }
    //     body!.appendChild(document.createElement("br"));
    // }
}
