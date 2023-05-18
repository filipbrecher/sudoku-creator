class Renderer {
    public static render(sudoku: Sudoku, board: number[][]): void {
        let body = document.getElementById("sudoku-container");

        let table = document.createElement("table");
        body?.appendChild(table);

        for (let y = 0; y < sudoku.size; y++) {
            let row = document.createElement("tr");
            table.appendChild(row);
            for (let x = 0; x < sudoku.size; x++) {
                let column = document.createElement("td");
                row.appendChild(column);

                // this.addHoverHighlight(column, board, y, x);

                column.textContent = this.binaryToText(board[y][x]);
            }
        }
    }

    private static binaryToText(binary: number): string {
        return binary.toString();
    }

    // private static addHoverHighlight(e: HTMLElement, board: number[][], y: number, x: number): void {
    //
    //     e.addEventListener("mouseenter", function(){
    //         e.classList.add("highlight");
    //         e.textContent = y.toString() + "," + x.toString() + "ffefjei";
    //     });
    //     e.addEventListener("mouseleave", function(){
    //         e.classList.remove("highlight");
    //         e.textContent = Renderer.binaryToText(board[y][x]);
    //     });
    //
    //     console.log(y, x);
    // }
}
