import { Clone } from "../constraints/region/clone.js";
import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { SudokuError } from "../errors.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";
import { Variants } from "../variants/index.js";

// Small puzzles for testing the generator and the rendering.
export const TestingPuzzles = {
    _44region22(): Sudoku {
        let sudoku = new Sudoku(6, 6);

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

        let area = Shapes.getRectangle([1, 1], sudoku.width, 4, 4);
        sudoku = Variants.add(sudoku, "sum", {area, height: 4, width: 4, normalRegions, digitsRepeat: false, noGivens: true});
        // sudoku = Variants.add(sudoku, "firstSeenEvenFirstOdd", {area, height: 4, width: 4, normalRegions, digitsRepeat: false, hasHintPos: false, noGivens: true});

        sudoku.addCustomDisplay(Display.custom.testing.displayLine, [7]);
        sudoku.updateBoardPreset("task", [7], 0);
        sudoku.updateLevels({solver: "child"});

        Builder.build(sudoku);
        return sudoku;
    },

    _66Irreg(): Sudoku {
        let sudoku = new Sudoku(6, 6);

        SudokuUtils.addNonRegionSudoku(sudoku, 63, 0, 6, 6);

        let regions: number[][] = [[], [], [], [], [], []];
        let board = [
            0, 1, 2, 2, 2, 2,
            0, 1, 1, 1, 1, 2,
            0, 0, 0, 1, 3, 2,
            0, 4, 4, 3, 3, 5,
            4, 4, 3, 3, 5, 5,
            4, 4, 3, 5, 5, 5,
        ];
        for (let i = 0; i < sudoku.height * sudoku.width; i++) {
            regions[board[i]].push(i);
        }
        sudoku.addClues(regions, {
            solve: Normal.solve,
            display: Normal.display,
            isDefault: true,
            isForced: true,
        })

        sudoku.addClue([8, 21, 21, 28], {
            solve: Clone.solve,
            display: Display.none,
            isDefault: true,
            isForced: true,
        })

        sudoku.updateGivens("binaries", null, 3);
        sudoku.updateBoardPreset("task", [8, 21, 28, 14], 0);
        sudoku.updateBoardPreset("task", [12, 30], 1);

        sudoku.updateBuilderTries(1000, 20, 20000);
        Builder.build(sudoku);
        return sudoku;
    },

    idBackground(size: number, width: number | null = null, subHeight: number | null = null, subWidth: number | null = null): Sudoku {
        if (width === null) {
            width = size;
        }
        if (size < 1 || width < 1) {
            throw new SudokuError("InvalidArgument", "TestingPuzzles.idBackground", "Can not generate sudoku of size/width smaller than 1");
        }
        size = Math.floor(size);
        let sudoku = new Sudoku(size, width);

        let area = Shapes.getRectangle(0, sudoku.width, size, width);

        sudoku.addBinaryDisplay(Display.binary.testing.displayIdText, area);
        sudoku.addCustomDisplay(Display.border.displayArea, area);
        if (subHeight !== null && subWidth !== null) {
            let regions = Shapes.getRegionsForRectangle(area, subHeight, subWidth);
            sudoku.addCustomDisplays(Normal.display, regions);
        }

        sudoku.hasTask = true;
        return sudoku;
    },

    onlyOutline(size: number, width: number | null = null, subHeight: number | null = null, subWidth: number | null = null): Sudoku {
        if (width === null) {
            width = size;
        }
        if (size < 1 || width < 1) {
            throw new SudokuError("InvalidArgument", "TestingPuzzles.onlyOutline", "Can not generate sudoku of size/width smaller than 1");
        }
        size = Math.floor(size);
        let sudoku = new Sudoku(size, width);

        let area = Shapes.getRectangle(0, sudoku.width, size, width);

        sudoku.addCustomDisplay(Display.border.displayArea, area);
        if (subHeight !== null && subWidth !== null) {
            let regions = Shapes.getRegionsForRectangle(area, subHeight, subWidth);
            sudoku.addCustomDisplays(Normal.display, regions);
        }

        sudoku.hasTask = true;
        return sudoku;
    },
};
