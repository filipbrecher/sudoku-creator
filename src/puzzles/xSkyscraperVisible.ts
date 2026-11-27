import { XSkyscraperVisible } from "../constraints/line/xSkyscraperVisible.js";
import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { Directions } from "../regions/directions.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";
import { Variants } from "../variants/index.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

// Sudokus with only x-skyscraper-visible clues and random irregular regions. The others are puzzle files in
// data/puzzles/xSkyscraperVisible/.
export const XSkyscraperVisiblePuzzles = {
    noClues77IrregularRegionDiagonalBruteforce(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "X viditelné mrakodrapy";

        let area = Shapes.getRectangle([1, 1], sudoku.width, 7, 7);

        SudokuUtils.addNonRegionSudoku(sudoku, 127, [1, 1], 7, 7);

        let diagonals = Shapes.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7);
        sudoku.addClues(diagonals, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            display: Display.line.diagonal.display,
            isDefault: true,
            isForced: true,
        });

        let xSkyscraperRegions = Shapes.getGridlinesForArea(area, sudoku.width, Directions.ALL_DIRS_4);
        let allDiagonals = Shapes.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7, Directions.ALL_DIRS_DIAGONAL);
        xSkyscraperRegions = xSkyscraperRegions.concat(allDiagonals);
        sudoku.addClues(xSkyscraperRegions, {
            solve: XSkyscraperVisible.solve,
            display: XSkyscraperVisible.display,
            isDefault: false,
            isForced: true,
            hasHint: true,
        });

        sudoku.updateBoardPreset("task", area, 0);
        sudoku.updateBuilderTries(5, 1, 50);
        sudoku.updateLevels({solver: "bruteforce"});

        let regionCreator = new RegionCreator(area, sudoku.width);
        regionCreator.setRegionConditions(1, 1, true, 7, 7, 7);
        regionCreator.createNewRegionSizes();
        SudokuUtils.buildSudokuSolutionWithIrregularRegions(sudoku, regionCreator, 1000, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });

        sudoku.updateBuilderTries(100, 2, 200);
        Builder.build(sudoku);
        return sudoku;
    },

    noClues66IrregularRegion(): Sudoku {
        let sudoku = new Sudoku(8, 8);
        sudoku.name = "X viditelné mrakodrapy";

        let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 63, [1, 1], 6, 6);

        let area = Shapes.getRectangle([1, 1], sudoku.width, 6, 6);
        sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: Directions.ALL_DIRS_4});

        sudoku.updateBoardPreset("task", area, 0);
        sudoku.updateBuilderTries(2000, 1, 2000);

        let regionCreator = new RegionCreator(area, sudoku.width);
        regionCreator.setRegionConditions(1, 1, true, 6, 6, 6);
        regionCreator.createNewRegionSizes();
        SudokuUtils.buildSudokuSolutionWithIrregularRegions(sudoku, regionCreator, 200, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });

        Builder.build(sudoku);
        return sudoku;
    },

};
