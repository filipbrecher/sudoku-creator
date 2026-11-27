import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Shapes } from "../../regions/shapes.js";

// Disjoint groups ("duhové"): a sudoku where the cells at the same position in each region also hold different numbers.
export function disjointGroups(size: 4 | 6 | 8 | 9): Sudoku {
    let sudoku = new Sudoku(size, size);
    sudoku.name = "duhové";
    let fullBinary = (1 << size) - 1;

    let subHeight = 2;
    let subWidth = 2;
    if (size === 9) {
        subHeight = 3;
    }
    if (size === 6 || size === 9) {
        subWidth = 3;
    } else if (size === 8) {
        subWidth = 4;
    }
    SudokuUtils.addRegionSudoku(sudoku, fullBinary, 0, size, size, subHeight, subWidth);

    let disjointRegions = [];
    for (let i = 0; i < subHeight; i++) {
        for (let j = 0; j < subWidth; j++) {
            disjointRegions.push(Shapes.getRectangleStretched([i, j], sudoku.width, subWidth!, subHeight!, subHeight, subWidth));
        }
    }
    sudoku.addClues(disjointRegions, {
        solve: Normal.solve,
        isDefault: true,
        isForced: true,
    })

    Builder.build(sudoku);
    return sudoku;
}
