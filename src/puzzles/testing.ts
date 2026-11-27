import { Normal } from "../constraints/region/normal.js";
import { SudokuError } from "../errors.js";
import { Sudoku } from "../model/sudoku.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";

// Empty grids for printing: only the outline, or the id of each cell. The test puzzles are puzzle files in
// data/puzzles/testing/.
export const TestingPuzzles = {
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
