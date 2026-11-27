import { Skyscraper } from "../constraints/line/skyscraper.js";
import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { Directions } from "../regions/directions.js";
import { HintPositions } from "../regions/hintPositions.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";

// Samurai-like puzzles: several sudokus overlapping or stretched into one puzzle.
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

    _99699(): Sudoku {
        let sudoku = new Sudoku(20, 20);

        SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [0, 11], 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [11, 0], 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [11, 11], 9, 9, 3, 3);

        SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

        sudoku.updateGivens("binaries", null, 85);

        Builder.build(sudoku);
        return sudoku;
    },

    stretched9999(): Sudoku {
        let sudoku = new Sudoku(19, 19);
        sudoku.name = "šedá políčka jsou další sudoku 9x9 s regiony 3x3";

        SudokuUtils.addRegionSudoku(sudoku, 511, [0, 0], 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [0, 10], 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [10, 0], 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [10, 10], 9, 9, 3, 3);

        let stretchedArea = Shapes.getRectangleStretched([1, 1], sudoku.width, 9, 9, 2, 2);
        sudoku.updateBoardPreset("fullBinary", stretchedArea, 511);
        let stretchedRegions = Shapes.getRegionSudokuRegionsForRectangle(stretchedArea, sudoku.width, 3, 3);
        sudoku.addClues(stretchedRegions, {
            solve: Normal.solve,
            display: Normal.displayGreyBackground,
            isDefault: true,
            isForced: true,
        })

        Builder.build(sudoku);
        return sudoku;
    },

    skyscraperMiddleRecursion9999region33(): Sudoku {
        let sudoku = new Sudoku(19, 19);
        sudoku.name = "rekurzivní mrakodrapy uprostřed";

        SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [0, 10], 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [10, 0], 9, 9, 3, 3);
        SudokuUtils.addRegionSudoku(sudoku, 511, [10, 10], 9, 9, 3, 3);

        let areas = {
            first: Shapes.getRectangle(0, sudoku.width, 9, 9),
            second: Shapes.getRectangle([0, 10], sudoku.width, 9, 9),
            third: Shapes.getRectangle([10, 0], sudoku.width, 9, 9),
            fourth: Shapes.getRectangle([10, 10], sudoku.width, 9, 9),
        }

        let skyscraperRegions = {
            first: Shapes.getGridlinesForArea(areas.first, sudoku.width, Directions.LEFT | Directions.UP),
            second: Shapes.getGridlinesForArea(areas.second, sudoku.width, Directions.UP | Directions.RIGHT),
            third: Shapes.getGridlinesForArea(areas.third, sudoku.width, Directions.DOWN | Directions.LEFT),
            fourth: Shapes.getGridlinesForArea(areas.fourth, sudoku.width, Directions.RIGHT | Directions.DOWN),
        }
        let allSkyscraperRegions = skyscraperRegions.first.concat(skyscraperRegions.second, skyscraperRegions.third, skyscraperRegions.fourth);
        let hintPoss = HintPositions.getHintPosForDirectionalRegions(allSkyscraperRegions);
        sudoku.addClues(allSkyscraperRegions, {
            solve: Skyscraper.solve,
            display: Skyscraper.display,
            isDefault: true,
            isForced: true,
            hasHint: true,
        }, {hintPos: hintPoss});

        let secondSkyRegions = [
            [161, 142, 123, 104, 85, 66, 47, 28, 9],
            [181, 182, 183, 184, 185, 186, 187, 188, 189],
            [179, 178, 177, 176, 175, 174, 173, 172, 171],
            [199, 218, 237, 256, 275, 294, 313, 332, 351]
        ];
        sudoku.addClues(secondSkyRegions, {
            solve: Skyscraper.solveDigitsRepeat,
            display: Skyscraper.displayForRecursion,
            isDefault: true,
            isForced: true,
            hasHint: true,
            hintPos: 180,
        });

        sudoku.updateBoardPreset("fullBinary", [
            161, 142, 123, 104, 85, 66, 47, 28, 9,
            181, 182, 183, 184, 185, 186, 187, 188, 189,
            179, 178, 177, 176, 175, 174, 173, 172, 171,
            199, 218, 237, 256, 275, 294, 313, 332, 351
        ], 63);
        sudoku.updateBoardPreset("fullBinary", [180], 30);
        // sudoku.updateGivens("binaries", 85, null);

        Builder.build(sudoku);
        return sudoku;
    },

    _66666region23_32(): Sudoku {
        let sudoku = new Sudoku(14, 14);

        SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [0, 8], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [4, 4], 6, 6, 3, 2);
        SudokuUtils.addRegionSudoku(sudoku, 63, [8, 0], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [8, 8], 6, 6, 2, 3);

        Builder.build(sudoku);
        return sudoku;
    },

    _6666Circle(): Sudoku {
        let sudoku = new Sudoku(14, 14);

        SudokuUtils.addRegionSudoku(sudoku, 63, [0, 4], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [8, 4], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [4, 0], 6, 6, 3, 2);
        SudokuUtils.addRegionSudoku(sudoku, 63, [4, 8], 6, 6, 3, 2);

        Builder.build(sudoku);
        return sudoku;
    },

    _66444Circle(): Sudoku {
        let sudoku = new Sudoku(24, 21);

        SudokuUtils.addRegionSudoku(sudoku, 63, [0, 9], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [4, 6], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [6, 15], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [10, 0], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [11, 14], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [16, 6], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [16, 13], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 15, [4, 13], 4, 4, 2, 2);
        SudokuUtils.addRegionSudoku(sudoku, 15, [8, 4], 4, 4, 2, 2);
        SudokuUtils.addRegionSudoku(sudoku, 15, [15, 3], 4, 4, 2, 2);
        SudokuUtils.addRegionSudoku(sudoku, 15, [20, 10], 4, 4, 2, 2);

        Builder.build(sudoku);
        return sudoku;
    },

    stretched6666(): Sudoku {
        let sudoku = new Sudoku(13, 13);
        sudoku.name = "šedá políčka jsou další sudoku 6x6 se stejnými regiony 2x3";

        SudokuUtils.addRegionSudoku(sudoku, 63, [0, 0], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [0, 7], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [7, 0], 6, 6, 2, 3);
        SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

        let stretchedArea = Shapes.getRectangleStretched([1, 1], sudoku.width, 6, 6, 2, 2);
        sudoku.updateBoardPreset("fullBinary", stretchedArea, 63);
        let stretchedRegions = Shapes.getRegionSudokuRegionsForRectangle(stretchedArea, sudoku.width, 2, 3);
        sudoku.addClues(stretchedRegions, {
            solve: Normal.solve,
            display: Normal.displayGreyBackground,
            isDefault: true,
            isForced: true,
        })
        sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [14, 16, 18, 40, 42, 44]);
        sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [72, 74, 76, 98, 100, 102]);
        sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [118, 120, 122, 144, 146, 148]);

        Builder.build(sudoku);
        return sudoku;
    },

    surplusDeficit(): Sudoku {
        let sudoku = new Sudoku(23, 23);
        sudoku.name = "Surplus Deficit Samurai";

        SudokuUtils.addRegionSudoku(sudoku, 2047, [13, 13], 9, 9, 3, 3, null);
        SudokuUtils.addRegionSudoku(sudoku, 1023, [13, 1], 9, 9, 3, 3, null);
        SudokuUtils.addRegionSudoku(sudoku, 511, [7, 7], 9, 9, 3, 3, null);
        SudokuUtils.addRegionSudoku(sudoku, 255, [0, 13], 9, 9, 3, 3, null);
        SudokuUtils.addRegionSudoku(sudoku, 127, [0, 0], 9, 9, 3, 3, null);

        sudoku.updateBuilderTries(10000, 10, 10);
        // sudoku.updateGivens("binaries", 300, null);
        Builder.build(sudoku);
        return sudoku;
    }
};
