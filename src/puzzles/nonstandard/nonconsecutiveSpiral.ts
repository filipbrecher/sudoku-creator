import { Nonconsecutive } from "../../constraints/pair/nonconsecutive.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { ClueDisplay } from "../../model/types.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";

// Nonconsecutive spiral: a sudoku where neighboring cells along a spiral through the grid can't hold consecutive numbers.
export function nonconsecutiveSpiral(size: number): Sudoku {
    let sudoku = new Sudoku(size, size);
    sudoku.name = "nesousledná spirála";

    SudokuUtils.addNonRegionSudoku(sudoku, (1 << size) - 1, 0, size, size);

    let area = Shapes.getRectangle(0, sudoku.width, size, size);
    let displayGrey: boolean[] = [];
    let subHeight: number | null = null;
    let subWidth: number | null = null;
    switch (size) {
        case 6: displayGrey = [false, true, true, false, false, true]; subHeight = 2; subWidth = 3; break;
        case 8: displayGrey = [false, true, true, false, false, true, true, false]; subHeight = 2; subWidth = 4; break;
        case 9: displayGrey = [false, true, false, true, false, true, false, true, false]; subHeight = 3; subWidth = 3; break;
        case 10: displayGrey = [false, true, true, false, false, true, true, false, false, true]; subHeight = 2; subWidth = 5; break;
        case 12: displayGrey = [false, true, false, true, false, true, false, true, false, true, false, true]; subHeight = 3; subWidth = 4; break;
        case 16:
            displayGrey = [false, true, false, true, true, false, true, false, false, true, false, true, true, false, true, false];
            subHeight = 4; subWidth = 4; break;
    }
    if (subHeight !== null && subWidth !== null) {
        let regions = Shapes.getRegionsForRectangle(area, subHeight, subWidth);
        let displays: (ClueDisplay | null)[] = [];
        for (let i = 0; i < displayGrey.length; i++) {
            displays.push(displayGrey[i] ? Normal.displayGreyBackground : null);
        }
        sudoku.addClues(regions, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            isDefault: true,
            isForced: true,
        }, {display: displays});
    }

    let spiral = Shapes.getSpiralForRectangle(0, sudoku.width, size, size);
    for (let i = 0; i < spiral.length - 1; i++) {
        sudoku.addClue([spiral[i], spiral[i + 1]], {
            solve: Nonconsecutive.solve,
            isDefault: true,
            isForced: true,
        });
    }
    sudoku.addCustomDisplay(Display.border.displaySpiral, spiral);

    Builder.build(sudoku);
    return sudoku;
}
