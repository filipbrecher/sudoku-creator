import { Skyscraper } from "../constraints/line/skyscraper.js";
import { XSkyscraperVisible } from "../constraints/line/xSkyscraperVisible.js";
import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { RegionUtils } from "../regions/regionUtils.js";
import { Display } from "../rendering/display.js";
import { Variants } from "../variants/index.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

export const XSkyscraperVisiblePuzzles = {
    noClues77IrregularRegionDiagonalBruteforce(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "X viditelné mrakodrapy";

        let area = RegionUtils.getRectangle([1, 1], sudoku.width, 7, 7);

        SudokuUtils.addNonRegionSudoku(sudoku, 127, [1, 1], 7, 7);

        let diagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7);
        sudoku.addClues(diagonals, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            display: Display.line.diagonal.display,
            isDefault: true,
            isForced: true,
        });

        let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
        let allDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7, RegionUtils.ALL_DIRS_DIAGONAL);
        xSkyscraperRegs = xSkyscraperRegs.concat(allDiagonals);
        sudoku.addClues(xSkyscraperRegs, {
            solve: XSkyscraperVisible.solve,
            display: XSkyscraperVisible.display,
            isDefault: false,
            isForced: true,
            hasHint: true,
        });

        sudoku.updateBoardPreset("task", area, 0);
        sudoku.updateBuilderTries(5, 1, 50);
        sudoku.updateLevels({solver: "bruteforce"});

        let regCreator = new RegionCreator(area, sudoku.width);
        regCreator.setRegionConditions(1, 1, true, 7, 7, 7);
        regCreator.createNewRegionSizes();
        SudokuUtils.buildSudokuSolutionWithIrregularRegions(sudoku, regCreator, 1000, {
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

    topLeft66region23(): Sudoku {
        let sudoku = new Sudoku(7, 7);
        sudoku.name = "X viditelné mrakodrapy";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

        let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
        sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.UP | RegionUtils.LEFT});

        Builder.build(sudoku);
        return sudoku;
    },

    noClues66IrregularRegion(): Sudoku {
        let sudoku = new Sudoku(8, 8);
        sudoku.name = "X viditelné mrakodrapy";

        let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 63, [1, 1], 6, 6);

        let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
        sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_4});

        sudoku.updateBoardPreset("task", area, 0);
        sudoku.updateBuilderTries(2000, 1, 2000);

        let regCreator = new RegionCreator(area, sudoku.width);
        regCreator.setRegionConditions(1, 1, true, 6, 6, 6);
        regCreator.createNewRegionSizes();
        SudokuUtils.buildSudokuSolutionWithIrregularRegions(sudoku, regCreator, 200, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });

        Builder.build(sudoku);
        return sudoku;
    },

    noClues66region23Diagonal(): Sudoku {
        let sudoku = new Sudoku(8, 8);
        sudoku.name = "X viditelné mrakodrapy";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

        let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
        sudoku = Variants.add(sudoku, "diagonal", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, noGivens: true});
        sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_8});

        sudoku.updateBoardPreset("task", area, 0);
        sudoku.updateBuilderTries(3000, 1, 3000);
        Builder.build(sudoku);
        return sudoku;
    },

    noClues55(): Sudoku {
        let sudoku = new Sudoku(7, 7);
        sudoku.name = "X viditelné mrakodrapy";

        let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 31, [1, 1], 5, 5);

        let area = RegionUtils.getRectangle([1, 1], sudoku.width, 5, 5);
        sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 5, width: 5, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_4});

        sudoku.updateBoardPreset("task", area, 0);
        sudoku.updateBuilderTries(1000, 1, 1000);
        Builder.build(sudoku);
        return sudoku;
    },

    noClues55Diagonal(): Sudoku {
        let sudoku = new Sudoku(7, 7);
        sudoku.name = "X viditelné mrakodrapy";

        let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 31, [1, 1], 5, 5);

        let area = RegionUtils.getRectangle([1, 1], sudoku.width, 5, 5);
        sudoku = Variants.add(sudoku, "diagonal", {area, height: 5, width: 5, normalRegions, digitsRepeat: false, noGivens: true});
        sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 5, width: 5, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_8});

        sudoku.updateBoardPreset("task", area, 0);
        Builder.build(sudoku);
        return sudoku;
    },

    noClues44region22(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "X viditelné mrakodrapy";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

        let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4)
        sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 4, width: 4, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_4});

        sudoku.updateBoardPreset("task", area, 0);
        Builder.build(sudoku);
        return sudoku;
    },

    noClues44(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "X viditelné mrakodrapy";

        let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 15, [1, 1], 4, 4);

        let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);
        sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 4, width: 4, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_4});

        sudoku.updateBoardPreset("task", area, 0);
        Builder.build(sudoku);
        return sudoku;
    },

    quadrupleSkyscraperRecursionQuadruple66region23(): Sudoku {
        let sudoku = new Sudoku(10, 10);
        sudoku.name = "X viditelné mrakodrapy platící i na rekurzivní mrakodrapy";

        let sudokuArea = RegionUtils.getRectangle([2, 2], sudoku.width, 6, 6);
        let hintArea = RegionUtils.getRectangle([1, 1], sudoku.width, 8, 8);
        sudoku.updateBoardPreset("fullBinary", hintArea, 63);

        sudoku.updateGivens("binaries", null, 5);
        // sudoku.updateBoardPreset("task", hintArea, 0);

        SudokuUtils.addRegionSudoku(sudoku, 63, [2, 2], 6, 6, 2, 3);

        let skyscraperRegs = RegionUtils.getGridlinesForArea(sudokuArea, sudoku.width, RegionUtils.ALL_DIRS_4);
        let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
        sudoku.addClues(skyscraperRegs, {
            solve: Skyscraper.solve,
            display: Skyscraper.display,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: skyscraperHintPoss});
        skyscraperRegs = [
            RegionUtils.getStraightLineByDirection([1, 2], sudoku.width, 6, RegionUtils.RIGHT),
            RegionUtils.getStraightLineByDirection([1, 7], sudoku.width, 6, RegionUtils.LEFT),
            RegionUtils.getStraightLineByDirection([2, 8], sudoku.width, 6, RegionUtils.DOWN),
            RegionUtils.getStraightLineByDirection([7, 8], sudoku.width, 6, RegionUtils.UP),
            RegionUtils.getStraightLineByDirection([8, 2], sudoku.width, 6, RegionUtils.RIGHT),
            RegionUtils.getStraightLineByDirection([8, 7], sudoku.width, 6, RegionUtils.LEFT),
            RegionUtils.getStraightLineByDirection([2, 1], sudoku.width, 6, RegionUtils.DOWN),
            RegionUtils.getStraightLineByDirection([7, 1], sudoku.width, 6, RegionUtils.UP),
        ];
        skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
        sudoku.addClues(skyscraperRegs, {
            solve: Skyscraper.solveDigitsRepeat,
            display: Skyscraper.displayForRecursion,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: skyscraperHintPoss});

        let xRegs = RegionUtils.getGridlinesForArea(hintArea, sudoku.width, RegionUtils.ALL_DIRS_4);
        let xDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 8, 8, RegionUtils.ALL_DIRS_DIAGONAL);
        xRegs = xRegs.concat(xDiagonals);
        sudoku.addClues(xRegs, {
            solve: XSkyscraperVisible.solveDigitsRepeat,
            display: XSkyscraperVisible.display,
            isDefault: false,
            isForced: true,
            hasHint: true,
        });

        Builder.build(sudoku);
        return sudoku;
    },
};
