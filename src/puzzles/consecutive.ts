import { Consecutive } from "../constraints/pair/consecutive.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { LineRegions } from "../regions/lines.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";

// Consecutive sudokus with random consecutive lines.
export const ConsecutivePuzzles = {
    line66region23(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "sousledné na čáře";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

        let area = Shapes.getRectangle(0, sudoku.width, 6, 6);

        sudoku.updateBuilderTries(10, 10, 100);
        let snakes: number[][] = [];
        let copy = sudoku.deepcopy();
        let triesLeft = 10000;
        while ( !sudoku.hasSolution && triesLeft > 0) {
            triesLeft--;
            sudoku = copy.deepcopy();
            snakes = LineRegions.getLinesForArea(area, sudoku.width, LineRegions.TURNABILITY._0 | LineRegions.TURNABILITY._45, 15, 25, 1);
            if (snakes[0].length < 15) {
                continue;
            }
            let pairs = [];
            for (let i = 0; i < snakes.length; i++) {
                for (let j = 0; j < snakes[i].length - 1; j++) {
                    pairs.push([snakes[i][j], snakes[i][j + 1]]);
                }
            }
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                false,
                true,
                Consecutive.solve,
                Consecutive.solveDigitsRepeat,
                pairs,
                {
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                    defaultHintValues: [1],
                }
            );
            for (let i = 0; i < snakes.length; i++) {
                sudoku.addCustomDisplay(Display.line.sequence.display, snakes[i]);
                sudoku.updateBoardPreset("task", snakes[i], 0);
            }
            sudoku.updateGivens("binaries", null, 3);
            Builder.build(sudoku);
        }

        return sudoku;
    },

    line99region33(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "sousledné na čáře";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);

        sudoku.updateBuilderTries(5, 1, 5);
        let snakes: number[][] = [];
        let copy = sudoku.deepcopy();
        let triesLeft = 10000;
        while ( !sudoku.hasSolution && triesLeft > 0) {
            triesLeft--;
            sudoku = copy.deepcopy();
            snakes = LineRegions.getLinesForArea(area, sudoku.width, LineRegions.TURNABILITY._0 | LineRegions.TURNABILITY._45, 15, 20, 2);
            if ((snakes[0].length < 15 || snakes[1].length < 15) ) {
                continue;
            }
            let pairs = [];
            for (let i = 0; i < snakes.length; i++) {
                for (let j = 0; j < snakes[i].length - 1; j++) {
                    pairs.push([snakes[i][j], snakes[i][j + 1]]);
                }
            }
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                false,
                true,
                Consecutive.solve,
                Consecutive.solveDigitsRepeat,
                pairs,
                {
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                    defaultHintValues: [1],
                }
            );
            for (let i = 0; i < snakes.length; i++) {
                sudoku.addCustomDisplay(Display.line.sequence.display, snakes[i]);
                sudoku.updateBoardPreset("task", snakes[i], 0);
            }
            Builder.build(sudoku);
        }

        return sudoku;
    },
};
