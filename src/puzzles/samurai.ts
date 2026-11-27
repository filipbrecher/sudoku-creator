import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";

// Samurai-like puzzles of several overlapping sudokus, rows x columns of them. The hand-made samurai puzzles are
// puzzle files in data/puzzles/samurai/.
export const SamuraiPuzzles = {
    custom(sudokuRows: number = 2, sudokuColumns: number = 2): Sudoku {
        let fullBinary = 511;
        let sudoku = new Sudoku(12 * sudokuRows - 3, 12 * sudokuColumns - 3);

        for (let i = 0; i < sudokuRows; i++) {
            for (let j = 0; j < sudokuColumns; j++) {
                let y = i * 12;
                let x = j * 12;
                SudokuUtils.addRegionSudoku(sudoku, fullBinary, [y, x], 9, 9, 3, 3);
            }
        }
        for (let i = 0; i < sudokuRows - 1; i++) {
            for (let j = 0; j < sudokuColumns - 1; j++) {
                let y = i * 12 + 6;
                let x = j * 12 + 6;
                SudokuUtils.addRegionSudoku(sudoku, fullBinary, [y, x], 9, 9, 3, 3);
            }
        }

        Builder.build(sudoku);
        return sudoku;
    },

};
