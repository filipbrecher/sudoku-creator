import { Mokunarabe } from "../../constraints/line/mokunarabe.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { BinaryUtils } from "../../utils/binaryUtils.js";
import { SudokuError } from "../../errors.js";

export function mokunarabe(height: number, width: number, type: "sanmoku" | "yonmoku" | "gomoku", doOrthogonal: boolean = true, doDiagonal: boolean = true, fullBinary: number = 0b11): Sudoku {
    if ( !doOrthogonal && !doDiagonal) {
        throw new SudokuError("InvalidArgument", "mokunarabe", "Mokunarabe variation must be either orthogonal or diagonal, or both.");
    }
    let sudoku = new Sudoku(height, width);
    if ( !doOrthogonal) {
        sudoku.name = `diagonální ${type}`;
    } else if ( !doDiagonal) {
        sudoku.name = `ortogonální ${type}`;
    } else {
        sudoku.name = `osmisměrné ${type}`;
    }
    let bitCount = BinaryUtils.countBits32(fullBinary);
    if (bitCount !== 2) {
        sudoku.name += ` - ${bitCount} ${bitCount < 5 ? "symboly" : "symbolů"}`;
    }

    let area = RegionUtils.getRectangle(0, sudoku.width, height, width);
    sudoku.updateBoardPreset("fullBinary", area, fullBinary);

    if (doOrthogonal) {
        let orthogonals = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
        sudoku.addClues(orthogonals, {
            solve: Mokunarabe[type].solve,
            isDefault: true,
            isForced: true,
        });
    }
    if (doDiagonal) {
        let diagonals = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_DIAGONAL);
        sudoku.addClues(diagonals, {
            solve: Mokunarabe[type].solve,
            isDefault: true,
            isForced: true,
        });
    }

    sudoku.addBinaryDisplay(Display.binary.mokunarabe.display, area);
    sudoku.addCustomDisplay(Display.border.displayArea, area);

    Builder.build(sudoku);
    return sudoku;
}
