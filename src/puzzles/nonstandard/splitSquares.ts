import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";
import { Style } from "../../rendering/style.js";

// Split squares ("rozštěpené čtverce"): a sudoku where some cells are split.
export function splitSquares(size: 4 | 6): Sudoku {
    let height = size * 1.5;
    let width = size;
    let sudoku = new Sudoku(height, width);
    sudoku.name = "rozštěpené čtverce";
    sudoku.setRenderScope({from: {y: 0, x: 0}, to: {y: size - 1, x: size - 1}});
    let area = Shapes.getRectangle(0, sudoku.width, height, width);
    let rows: number[][]; let cols: number[][]; let regions: number[][];
    let visibleArea: number[]; let visibleRegions: number[][];
    let horizontalLines: number[]; let verticalLines: number[];
    switch (size) {
        case 4:
            rows = [
                [0, 1, 2, 3],
                [16, 1, 18, 3],
                [4, 5, 6, 7, 17, 19],
                [8, 9, 10, 11],
                [20, 9, 22, 11],
                [12, 13, 14, 15, 21, 23],
            ];
            cols = [
                [0, 4, 8, 12, 16, 20],
                [1, 5, 9, 13],
                [1, 17, 9, 21],
                [2, 6, 10, 14, 18, 22],
                [3, 7, 11, 15],
                [3, 19, 11, 23],
            ];
            regions = [
                [0, 1, 4, 5, 16, 17],
                [2, 3, 6, 7, 18, 19],
                [8, 9, 12, 13, 20, 21],
                [10, 11, 14, 15, 22, 23],
            ];
            sudoku.addClues(rows.concat(cols, regions), {
                solve: Normal.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
            });

            visibleArea = Shapes.getRectangle(0, sudoku.width, 4, 4);
            visibleRegions = Shapes.getRegionsForRectangle(visibleArea, 2, 2);
            sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
            sudoku.addCustomDisplays(Normal.display, visibleRegions);
            horizontalLines = [0, 2, 8, 10];
            verticalLines = [5, 7, 13, 15];
            sudoku.addCustomDisplay(Display.custom.nonstandard.splitSquares.displayHorizontalLine, horizontalLines);
            sudoku.addCustomDisplay(Display.custom.nonstandard.splitSquares.displayVerticalLine, verticalLines);

            sudoku.addBinaryDisplay(Display.binary.default.display, [1, 3, 4, 6, 9, 11, 12, 14]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, horizontalLines, [Style.TOP, 0]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, verticalLines, [Style.LEFT, 0]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [20, 22], [Style.BOTTOM, 3]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [16, 18], [Style.BOTTOM, 4]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [21, 23], [Style.RIGHT, 2]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [17, 19], [Style.RIGHT, 3]);
            break;
        case 6:
            rows = [
                [0, 1, 2, 3, 4, 5],
                [36, 1, 38, 3, 40, 5],
                [6, 7, 8, 9, 10, 11, 37, 39, 41],
                [12, 13, 14, 15, 16, 17],
                [42, 13, 44, 15, 46, 17],
                [18, 19, 20, 21, 22, 23, 43, 45, 47],
                [24, 25, 26, 27, 28, 29],
                [48, 25, 50, 27, 52, 29],
                [30, 31, 32, 33, 34, 35, 49, 51, 53],
            ];
            cols = [
                [0, 6, 12, 18, 24, 30, 36, 42, 48],
                [1, 7, 13, 19, 25, 31],
                [1, 37, 13, 43, 25, 49],
                [2, 8, 14, 20, 26, 32, 38, 44, 50],
                [3, 9, 15, 21, 27, 33],
                [3, 39, 15, 45, 27, 51],
                [4, 10, 16, 22, 28, 34, 40, 46, 52],
                [5, 11, 17, 23, 29, 35],
                [5, 41, 17, 47, 29, 53],
            ];
            regions = [
                [0, 1, 2, 6, 7, 8, 36, 37, 38],
                [3, 4, 5, 9, 10, 11, 39, 40, 41],
                [12, 13, 14, 18, 19, 20, 42, 43, 44],
                [15, 16, 17, 21, 22, 23, 45, 46, 47],
                [24, 25, 26, 30, 31, 32, 48, 49, 50],
                [27, 28, 29, 33, 34, 35, 51, 52, 53],
            ];
            sudoku.addClues(rows.concat(cols, regions), {
                solve: Normal.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
            });

            visibleArea = Shapes.getRectangle(0, sudoku.width, 6, 6);
            visibleRegions = Shapes.getRegionsForRectangle(visibleArea, 2, 3);
            sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
            sudoku.addCustomDisplays(Normal.display, visibleRegions);
            horizontalLines = [0, 2, 4, 12, 14, 16, 24, 26, 28];
            verticalLines = [7, 9, 11, 19, 21, 23, 31, 33, 35];
            sudoku.addCustomDisplay(Display.custom.nonstandard.splitSquares.displayHorizontalLine, horizontalLines);
            sudoku.addCustomDisplay(Display.custom.nonstandard.splitSquares.displayVerticalLine, verticalLines);

            sudoku.addBinaryDisplay(Display.binary.default.display, [1, 3, 5, 6, 8, 10, 13, 15, 17, 18, 20, 22, 25, 27, 29, 30, 32, 34]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, horizontalLines, [Style.TOP, 0]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, verticalLines, [Style.LEFT, 0]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [48, 50, 52], [Style.BOTTOM, 4]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [42, 44, 46], [Style.BOTTOM, 5]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [36, 38, 40], [Style.BOTTOM, 6]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [49, 51, 53], [Style.RIGHT, 3]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [43, 45, 47], [Style.RIGHT, 4]);
            sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, [37, 39, 41], [Style.RIGHT, 5]);
            break;
        default:
            throw new SudokuError("InvalidArgument", "splitSquares", "Invalid splitSquares size: " + size);
    }
    sudoku.updateBoardPreset("fullBinary", area, (1 << height) - 1);
    Builder.build(sudoku);
    return sudoku;
}

export function splitSquaresEverywhere(size: 4 | 6): Sudoku {
    let height = size * 2;
    let width = size;
    let subHeight = 2;
    let subWidth = size === 4 ? 2 : 3;

    let sudoku = new Sudoku(height, width);
    sudoku.name = "rozštěpené čtverce";
    sudoku.setRenderScope({from: {y: 0, x: 0}, to: {y: size - 1, x: size - 1}});

    // add clues
    let area = Shapes.getRectangle(0, size, height, width);
    let visibleArea = Shapes.getRectangle(0, sudoku.width, size, size);

    let rows: number[][] = [];
    for (let i = 0; i < size * 2; i++) {
        let rowId = Math.floor(i / 2);
        let isOddRow = rowId % 2 === 0;
        let isTopRow = i % 2 === 0;
        let row: number[] = [];
        for (let j = 0; j < size; j++) {
            let cellId = rowId * size + j;
            let isOddCol = j % 2 === 0;
            let isHorizontallySplit = (isOddRow && isOddCol) || ( !isOddRow && !isOddCol);
            if (isHorizontallySplit) {
                row.push(cellId + (isTopRow ? 0 : size**2));
            } else {
                row.push(cellId);
                row.push(cellId + size**2);
            }
        }
        rows.push(row);
    }

    let cols: number[][] = [];
    for (let i = 0; i < size * 2; i++) {
        let colId = Math.floor(i / 2);
        let isOddCol = colId % 2 === 0;
        let isLeftCol = i % 2 === 0;
        let col: number[] = [];
        for (let j = 0; j < size; j++) {
            let cellId = j * size + colId;
            let isOddRow = j % 2 === 0;
            let isVerticallySplit = (isOddRow && !isOddCol) || ( !isOddRow && isOddCol);
            if (isVerticallySplit) {
                col.push(cellId + (isLeftCol ? 0 : size**2));
            } else {
                col.push(cellId);
                col.push(cellId + size**2);
            }
        }
        cols.push(col);
    }

    let regions = Shapes.getRegionsForRectangle(visibleArea, subHeight, subWidth);
    for (let i = 0; i < regions.length; i++) {
        let region = regions[i];
        let regLength = region.length;
        for (let j = 0; j < regLength; j++) {
            region.push(region[j] + size**2);
        }
    }

    sudoku.addClues(rows.concat(cols, regions), {
        solve: Normal.solve,
        display: Display.none,
        isDefault: true,
        isForced: true,
    });

    // add custom displays and binary displays
    let visibleRegions = Shapes.getRegionsForRectangle(visibleArea, subHeight, subWidth);
    sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
    sudoku.addCustomDisplays(Normal.display, visibleRegions);

    let horizontalLines = [];
    let verticalLines = [];
    let bottomAbove = [];
    let rightAbove = [];
    for (let i = 0; i < size**2; i++) {
        let isOddRow = (Math.floor(i / size)) % 2 === 0;
        let isOddCol = (i % size) % 2 === 0;
        if ((isOddRow && isOddCol) || ( !isOddRow && !isOddCol)) {
            horizontalLines.push(i);
            bottomAbove.push(i + size**2);
        } else {
            verticalLines.push(i);
            rightAbove.push(i + size**2);
        }
    }
    sudoku.addCustomDisplay(Display.custom.nonstandard.splitSquares.displayHorizontalLine, horizontalLines);
    sudoku.addCustomDisplay(Display.custom.nonstandard.splitSquares.displayVerticalLine, verticalLines);

    sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, horizontalLines, [Style.TOP, 0]);
    sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, verticalLines, [Style.LEFT, 0]);
    sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, bottomAbove, [Style.BOTTOM, size]);
    sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, rightAbove, [Style.RIGHT, size]);
    sudoku.updateBoardPreset("fullBinary", area, (1 << height) - 1);
    Builder.build(sudoku);
    return sudoku;
}
