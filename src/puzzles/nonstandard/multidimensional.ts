import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Levels } from "../../engine/levels.js";
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";

// A 3 or 4 dimensional sudoku drawn as size x size grids next to each other.
export function multidimensional(size: number, dimensions: 3 | 4, diagonal: boolean = false, doDoubles: boolean = false): Sudoku {
    if (size < 2) {
        throw new SudokuError("InvalidArgument", "multidimensional", "Can't create a multidimensional sudoku of size smaller than 2.");
    }
    let clueLevels: Levels = doDoubles ? {normal: "doubles"} : {};

    let height = dimensions === 3 ? size : size * (size + 1) - 1;
    let width = size * (size + 1) - 1;
    let sudoku = new Sudoku(height, width);
    sudoku.name = `${size}`;
    for (let i = 1; i < dimensions; i++) {
        sudoku.name += `x${size}`;
    }
    sudoku.name += " sudoku";
    if (diagonal) {
        sudoku.name += " diagonální";
    }
    let fullBinary = (1 << size) - 1;

    let incrementsByDir = [1, sudoku.width, size + 1, sudoku.width * (size + 1)];
    let indexes = ArrayUtils.createArray1d(dimensions, 0);
    indexes[0] = -1;
    let end = false;
    let edgeCount = dimensions; // count of indexes which values are 0 or size-1
    while (true) {
        // iterates through indexes
        for (let i = 0; i < dimensions; i++) {
            indexes[i] += 1;
            if (indexes[i] === 1 && indexes[i] < size - 1) {
                edgeCount--;
            } else if (indexes[i] === size - 1 && indexes[i] > 1) {
                edgeCount++;
            }
            if (indexes[i]!==size) {
                break;
            } else if (i === dimensions - 1) {
                end = true;
                break;
            }
            indexes[i] = 0;
        }
        if (end) {
            break;
        }

        let cellId = 0;
        for (let dir = 0; dir < dimensions; dir++) {
            cellId += indexes[dir] * incrementsByDir[dir];
        }
        sudoku.updateBoardPreset("fullBinary", [cellId], fullBinary);

        for (let dir = 0; dir < dimensions; dir++) {
            if (indexes[dir]!==0) {
                continue;
            }

            let line = ArrayUtils.createArray1dIncremented(size, cellId, incrementsByDir[dir]);
            sudoku.addClue(line, {
                solve: Normal.solve,
                levels: clueLevels,
                display: Display.none,
                isDefault: true,
                isForced: true,
            });
        }

        if ( !diagonal || edgeCount!==dimensions || indexes[dimensions - 1]!==0) {
            continue;
        }
        // do diagonal and this is one of the half of the vertices
        let increment = 0;
        for (let i = 0; i < dimensions; i++) {
            increment += (indexes[i] === 0 ? 1 : -1) * incrementsByDir[i];
        }
        let line = ArrayUtils.createArray1dIncremented(size, cellId, increment);
        sudoku.addClue(line, {
            solve: Normal.solve,
            levels: clueLevels,
            display: Normal.displayGreyBackground,
            isDefault: true,
            isForced: true,
        });
    }

    let max = size ** (dimensions - 2);
    for (let i = 0; i < max; i++) {
        let rowId = Math.floor(i / size);
        let colId = i % size;
        let region = Shapes.getRectangle([rowId * (size + 1), colId * (size + 1)], sudoku.width, size, size);
        sudoku.addCustomDisplay(Display.border.displayArea, region);
    }

    sudoku.updateBuilderTries(1000 * size, 1, 100);
    Builder.build(sudoku);
    return sudoku;
}
