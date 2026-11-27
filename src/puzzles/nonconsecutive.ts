import { Nonconsecutive } from "../constraints/pair/nonconsecutive.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { Display } from "../rendering/display.js";

// Nonconsecutive sudokus along the lines given as the argument. The hand-made nonconsecutive sudokus are
// puzzle files in data/puzzles/nonconsecutive/.
export const NonconsecutivePuzzles = {
    byLines99region33(lines: number[][]): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "nesousledné na čáře";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            normalRegions,
            false,
            true,
            Nonconsecutive.solve,
            Nonconsecutive.solveDigitsRepeat,
            lines,
            {
                display: Display.orthogonal.displayLineNormal,
                isDefault: true,
                isForced: true,
            }
        )

        let linesArea: number[] = [];
        for (let i = 0; i < lines.length; i++) {
            for (let j = 0; j < lines[i].length; j++) {
                linesArea.push(lines[i][j]);
            }
        }
        sudoku.updateBoardPreset("task", linesArea, 0);

        sudoku.updateLevels({normal: "doubles"});
        sudoku.updateRequire([{normal: "doubles"}]);
        sudoku.updateBuilderTries(10000, 1, 10000);
        Builder.build(sudoku);
        return sudoku;
    },

};
