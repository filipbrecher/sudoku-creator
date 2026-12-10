import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Directions } from "../../regions/directions.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";

// Duodoku: two size x size sudokus overlapping, the second one a cell lower and further right (optionally with regions).
export function duodoku(size: number, hasRegions: boolean, subHeight: number | null = null, subWidth: number | null = null): Sudoku {
    if (hasRegions && (subHeight === null || subWidth === null)) {
        throw new SudokuError("InvalidArgument", "duodoku", "Can't make a duodoku that has regions without a given subHeight or subWidth.");
    }
    let sudoku = new Sudoku(size + 1, size + 1);
    sudoku.name = "duodoku";
    let fullBinary = (1 << size) - 1;

    let area = Shapes.getRectangle([1, 1], sudoku.width, size, size);
    sudoku.updateBoardPreset("fullBinary", area, fullBinary)
    sudoku.addCustomDisplay(Display.border.displayAreaDotted, area);
    let gridlines = Shapes.getGridlinesForArea(area, sudoku.width, Directions.RIGHT | Directions.DOWN);
    sudoku.addClues(gridlines, {
        solve: Normal.solve,
        levels: {normal: "triples"},
        display: Display.none,
        isDefault: true,
        isForced: true,
    })
    if (hasRegions) {
        let regions = Shapes.getRegionsForRectangle(area, subHeight!, subWidth!);
        sudoku.addClues(regions, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            display: Normal.displayDashedBorder,
            isDefault: true,
            isForced: true,
        })
    }

    SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, 0, size, size);
    if (hasRegions) {
        SudokuUtils.addNormalRegions(sudoku, 0, fullBinary, size, size, "region", subHeight, subWidth);
    }

    sudoku.updateBuilderTries(10, 1, 1);
    Builder.build(sudoku);
    return sudoku;
}
