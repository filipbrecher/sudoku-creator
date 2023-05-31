// class Renderer {
//     public static cellSize = 50;
//
//     constructor() {}
//
//     public static render(sudoku: Sudoku, board: number[][]): void {
//
//         let body = document.getElementById("body");
//
//         let table = document.createElement("table");
//         body!.appendChild(table);
//
//         for (let y = 0; y < sudoku.size; y++) {
//             for (let x = 0; x < sudoku.size; x++) {
//                 let cell = document.createElement("div");
//                 cell.classList.add("cell");
//                 cell.style.setProperty("width", this.cellSize.toString() + "px");
//                 cell.style.setProperty("height", this.cellSize.toString() + "px");
//                 cell.style.setProperty("top", (this.cellSize*y).toString() + "px");
//                 cell.style.setProperty("left", (this.cellSize*x).toString() + "px");
//
//                 cell.textContent = this.binaryToText(board[y][x]);
//                 cell.style.setProperty("font-size", (
//                     Math.min(this.cellSize/(cell.textContent.length)*1.5, this.cellSize*0.85)
//                 ).toString() + "px");
//                 cell.style.setProperty("line-height", this.cellSize.toString() + "px");
//
//                 table.appendChild(cell);
//
//             }
//         }
//     }
//
//     private static binaryToText(binary: number): string {
//         return binary.toString();
//     }
// }
