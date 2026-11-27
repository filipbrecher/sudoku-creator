import { Renban } from "../constraints/region/renban.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";

export class Creator {
    // GET

    public static get = {

        renban: {
            custom66region23(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "renban";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let renbanRegions = [[0, 1, 6], [29, 34, 35], [4, 5, 11], [24, 30, 31]];
                sudoku.addClues(renbanRegions, {
                    solve: Renban.solve,
                    display: Renban.displayGreyBackground,
                    isDefault: true,
                    isForced: true,
                });
                let renbanCells = renbanRegions[0].concat(renbanRegions[1], renbanRegions[2], renbanRegions[3]);

                sudoku.updateBoardPreset("task", renbanCells, 0);
                sudoku.updateGivens("binaries", null, 4);
                sudoku.updateBuilderTries(100, 10, 1000);
                Builder.build(sudoku);
                return sudoku;
            },
        },
    }
}