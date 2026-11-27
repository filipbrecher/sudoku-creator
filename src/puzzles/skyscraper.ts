import { Skyscraper } from "../constraints/line/skyscraper.js";
import { Renban } from "../constraints/region/renban.js";
import { Builder } from "../engine/builder.js";
import { Log } from "../log.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { RenbanRegions } from "../regions/renban.js";
import { Shapes } from "../regions/shapes.js";
import { Variants } from "../variants/index.js";

// A recursive skyscraper sudoku (the hints form a smaller sudoku) with random renban regions in its hints. The other
// skyscraper sudokus are puzzle files in data/puzzles/skyscraper/.
export const SkyscraperPuzzles = {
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
