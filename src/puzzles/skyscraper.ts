import { Skyscraper } from "../constraints/line/skyscraper.js";
import { Nonconsecutive } from "../constraints/pair/nonconsecutive.js";
import { Renban } from "../constraints/region/renban.js";
import { Builder } from "../engine/builder.js";
import { Log } from "../log.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { Directions } from "../regions/directions.js";
import { HintPositions } from "../regions/hintPositions.js";
import { RenbanRegions } from "../regions/renban.js";
import { Shapes } from "../regions/shapes.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Variants } from "../variants/index.js";

// Hand-made skyscraper sudokus, some of them recursive (the hints form a smaller sudoku).
export const SkyscraperPuzzles = {
    nonconsecutiveHints66region23(): Sudoku {
        let sudoku = new Sudoku(7, 7);
        sudoku.name = "mrakodrapy s nesouslednými nápovědami";

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height - 1, 1, 1), 63);
        let area = Shapes.getRectangle([1, 1], sudoku.width, 6, 6);

        SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

        let skyscraperRegions = Shapes.getGridlinesForArea(area, sudoku.width);
        let skyscraperHintPoss = HintPositions.getHintPosForDirectionalRegions(skyscraperRegions);
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solve,
            display: Skyscraper.display,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: skyscraperHintPoss});

        let nonconsecRegions = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 14], [14, 21], [21, 28], [28, 35], [35, 42]];
        sudoku.addClues(nonconsecRegions, {
            solve: Nonconsecutive.solve,
            isDefault: true,
            isForced: true,
        });

        sudoku.updateBoardPreset("solution", [0], 14);
        Builder.build(sudoku);
        return sudoku;
    },

    recursionTopLeft66region23(): Sudoku {
        let sudoku = new Sudoku(7, 7);
        sudoku.name = "rekurzivní mrakodrapy nahoře vlevo";

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
        let area = Shapes.getRectangle([1, 1], sudoku.width, 6, 6);

        SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

        let skyscraperRegions = Shapes.getGridlinesForArea(area, sudoku.width);
        let skyscraperHintPoss = HintPositions.getHintPosForDirectionalRegions(skyscraperRegions);
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solve,
            display: Skyscraper.display,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: skyscraperHintPoss});
        skyscraperRegions = [[1, 2, 3, 4, 5, 6], [7, 14, 21, 28, 35, 42]];
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solveDigitsRepeat,
            display: Skyscraper.displayForRecursion,
            isDefault: true,
            isForced: true,
            hasHint: true,
            hintPos: 0,
        });

        sudoku.updateBoardPreset("solution", [0], 14);
        // sudoku.updateBoardPreset("task", [0, 1, 2, 3, 4, 5, 6, 7, 14, 21, 28, 35, 42], 0);
        Builder.build(sudoku);
        return sudoku;
    },

    recursion99region33(): Sudoku {
        let sudoku = new Sudoku(11, 11);
        sudoku.name = "rekurzivní mrakodrapy";

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 511);
        let area = Shapes.getRectangle([1, 1], sudoku.width, 9, 9);

        SudokuUtils.addRegionSudoku(sudoku, 511, [1, 1], 9, 9, 3, 3);

        let skyscraperRegions = Shapes.getGridlinesForArea(area, sudoku.width, Directions.ALL_DIRS_4);
        let skyscraperHintPoss = HintPositions.getHintPosForDirectionalRegions(skyscraperRegions);
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solve,
            display: Skyscraper.display,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: skyscraperHintPoss});
        skyscraperRegions = [
            [11, 22, 33, 44, 55, 66, 77, 88, 99], [1, 2, 3, 4, 5, 6, 7, 8, 9],
            [9, 8, 7, 6, 5, 4, 3, 2, 1], [21, 32, 43, 54, 65, 76, 87, 98, 109],
            [109, 98, 87, 76, 65, 54, 43, 32, 21], [119, 118, 117, 116, 115, 114, 113, 112, 111],
            [111, 112, 113, 114, 115, 116, 117, 118, 119], [99, 88, 77, 66, 55, 44, 33, 22, 11]
        ];
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solveDigitsRepeat,
            display: Skyscraper.displayForRecursion,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: [0, 0, 10, 10, 120, 120, 110, 110]});
        sudoku.updateBoardPreset("solution", skyscraperHintPoss, 127);
        sudoku.updateBoardPreset("solution", [0, 10, 110, 120], 126);
        Builder.build(sudoku);
        return sudoku;
    },

    recursion66region23(): Sudoku {
        let sudoku = new Sudoku(8, 8);
        sudoku.name = "rekurzivní mrakodrapy";

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
        let area = Shapes.getRectangle([1, 1], sudoku.width, 6, 6);

        SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

        let skyscraperRegions = Shapes.getGridlinesForArea(area, sudoku.width, Directions.ALL_DIRS_4);
        let skyscraperHintPoss = HintPositions.getHintPosForDirectionalRegions(skyscraperRegions);
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solve,
            display: Skyscraper.display,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: skyscraperHintPoss});
        skyscraperRegions = [[8, 16, 24, 32, 40, 48], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [15, 23, 31, 39, 47, 55],
            [55, 47, 39, 31, 23, 15], [62, 61, 60, 59, 58, 57], [57, 58, 59, 60, 61, 62], [48, 40, 32, 24, 16, 8]];
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solveDigitsRepeat,
            display: Skyscraper.displayForRecursion,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: [0, 0, 7, 7, 63, 63, 56, 56]});
        // sudoku.updateBoardPreset("solution", [0, 7, 56, 63], 14);
        // sudoku.updateGivens("binaries", null, 4);
        // sudoku.updateBoardPreset("task", [0, 1, 2, 3, 4, 5, 6, 7, 14, 21, 28, 35, 42], 0);
        Builder.build(sudoku);
        return sudoku;
    },

    recursion44region22(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "rekurzivní mrakodrapy";

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 15);
        let area = Shapes.getRectangle([1, 1], sudoku.width, 4, 4);

        SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

        let skyscraperRegions = Shapes.getGridlinesForArea(area, sudoku.width, Directions.ALL_DIRS_4);
        let skyscraperHintPoss = HintPositions.getHintPosForDirectionalRegions(skyscraperRegions);
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solve,
            display: Skyscraper.display,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: skyscraperHintPoss});
        skyscraperRegions = [[6, 12, 18, 24], [1, 2, 3, 4], [4, 3, 2, 1], [11, 17, 23, 29],
            [29, 23, 17, 11], [34, 33, 32, 31], [31, 32, 33, 34], [24, 18, 12, 6]];
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solveDigitsRepeat,
            display: Skyscraper.displayForRecursion,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: [0, 0, 5, 5, 35, 35, 30, 30]});
        // sudoku.updateBoardPreset("solution", [0, 7, 56, 63], 14);
        sudoku.updateGivens("binaries", null, 2);
        Builder.build(sudoku);
        return sudoku;
    },

    renbanRegionsInHintsRecursion66region23(): Sudoku {
        let sudoku = new Sudoku(8, 8);
        sudoku.name = "renban rekurzivní mrakodrapy";

        let allArea = Shapes.getRectangle(0, sudoku.width, 8, 8);
        sudoku.updateBoardPreset("fullBinary", allArea, 63);

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

        let area = Shapes.getRectangle([1, 1], sudoku.width, 6, 6);
        sudoku = Variants.add(sudoku, "skyscraper", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: true});

        let skyscraperRegions = [[8, 16, 24, 32, 40, 48], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [15, 23, 31, 39, 47, 55],
            [55, 47, 39, 31, 23, 15], [62, 61, 60, 59, 58, 57], [57, 58, 59, 60, 61, 62], [48, 40, 32, 24, 16, 8]];
        sudoku.addClues(skyscraperRegions, {
            solve: Skyscraper.solveDigitsRepeat,
            display: Skyscraper.displayForRecursion,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: [0, 0, 7, 7, 63, 63, 56, 56]});

        sudoku.updateBuilderTries(5, 1, 10);
        let triesLeft = 1000;
        sudoku.hasTask = false;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasTask && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let renbanRegions = RenbanRegions.getRenbanRegionsForArea(allArea, sudoku.width, 4, 6, 3, false);
            if (renbanRegions !== null) {
                sudoku.addClues(renbanRegions, {
                    solve: Renban.solve,
                    display: Renban.displayGreyBackground,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku);
            }
            triesLeft--;
        }
        if ( !sudoku.hasTask) {
            Log.warning("SkyscraperPuzzles.renbanRegionsInHintsRecursion66region23", "renban region creation was unsuccessful");
        }
        return sudoku;
    },
};
