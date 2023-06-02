class Renderer {
    public static cellSize = 50;

    constructor() {}

    public static render(sudoku: Sudoku, board: number[][]): void {

        let body = document.getElementById("body");

        let table = document.createElement("table");
        body!.appendChild(table);

        for (let y = 0; y < sudoku.height; y++) {
            let row = document.createElement("tr");

            for (let x = 0; x < sudoku.width; x++) {
                let column = document.createElement("td");

                let binary = board[y][x];
                if (binary !== null) {
                    column.classList.add("cell");

                    let hasOneValue = BinaryUtils.has1Bit32(binary);
                    column.textContent = this.binaryToText(binary, hasOneValue);
                    if ( !hasOneValue) {
                        column.style.setProperty("color", "lightgrey");
                    }
                    // column.style.setProperty("font-size", (
                    //     Math.min(this.cellSize/(column.textContent.length)*1.5, this.cellSize*0.85)
                    // ).toString() + "px");
                    // column.style.setProperty("line-height", this.cellSize.toString() + "px");
                }

                row.appendChild(column);

            }
            table.appendChild(row);
        }
    }

    private static binaryToText(binary: number, hasOneValue: boolean): string {
        if (hasOneValue) {
            return BinaryUtils.binary32ToNumbers(binary)[0].toString();
        }
        return binary.toString();
    }
}
