import { GreaterThanOrEqual } from "../../constraints/pair/greaterThanOrEqual.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { Directions } from "../../regions/directions.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";
import { Style } from "../../rendering/style.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";

// Halved squares ("půlené čtverce"): a sudoku where some cells are halved.
export function halvedSquares(size: 4 | 6 | 8, hintsInHalved: boolean = false): Sudoku {
    let height = size * 1.5;
    let width = size;
    let sudoku = new Sudoku(height, width);
    sudoku.name = "půlené čtverce";
    sudoku.setRenderScope({from: {y: 0, x: 0}, to: {y: size - 1, x: size - 1}});
    let area: number[];
    let rows: number[][];
    let cols: number[][];
    let regions: number[][];
    let pairs: [number, number][];
    let visibleArea: number[]; let visibleRegions: number[][]; let diagonals: number[];
    switch (size) {
        case 4:
            area = Shapes.getRectangle(0, sudoku.width, 6, 4);

            rows = [
                [0, 1, 2, 3, 16, 18],
                [4, 5, 6, 7, 17, 19],
                [8, 9, 10, 11, 20, 22],
                [12, 13, 14, 15, 21, 23],
            ];
            cols = Shapes.getGridlinesForArea(area, sudoku.width, Directions.DOWN);
            regions = [
                [0, 1, 4, 5, 16, 17],
                [2, 3, 6, 7, 18, 19],
                [8, 9, 12, 13, 20, 21],
                [10, 11, 14, 15, 22, 23]
            ];
            sudoku.addClues(rows.concat(cols, regions), {
                solve: Normal.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
            });

            pairs = [[0, 16], [2, 18], [5, 17], [7, 19], [8, 20], [10, 22], [13, 21], [15, 23]]; // first is smaller
            sudoku.addClues(pairs, {
                solve: GreaterThanOrEqual.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
                hasHint: true,
                defaultHintValues: [-1],
            });

            visibleArea = Shapes.getRectangle(0, sudoku.width, 4, 4);
            visibleRegions = Shapes.getRegionsForRectangle(visibleArea, 2, 2);
            sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
            sudoku.addCustomDisplays(Normal.display, visibleRegions);
            diagonals = [0, 2, 5, 7, 8, 10, 13, 15];
            sudoku.addCustomDisplay(Display.custom.nonstandard.halvedSquares.displayDiagonals, diagonals);

            sudoku.addBinaryDisplay(Display.binary.default.display, [1, 3, 4, 6, 9, 11, 12, 14]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, diagonals, [Style.TOP_LEFT, 0]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [21, 23], [Style.BOTTOM_RIGHT, 2]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [17, 19, 20, 22], [Style.BOTTOM_RIGHT, 3]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [16, 18], [Style.BOTTOM_RIGHT, 4]);

            if ( !hintsInHalved) {
                let halved = diagonals.concat(ArrayUtils.createArray1dIncremented(8, 16, 1));
                sudoku.updateBoardPreset("task", halved, 0);
            }
            break;
        case 6:
            area = Shapes.getRectangle(0, sudoku.width, 9, 6);

            rows = [
                [0, 1, 2, 3, 4, 5, 36, 38, 40],
                [6, 7, 8, 9, 10, 11, 37, 39, 41],
                [12, 13, 14, 15, 16, 17, 42, 44, 46],
                [18, 19, 20, 21, 22, 23, 43, 45, 47],
                [24, 25, 26, 27, 28, 29, 48, 50, 52],
                [30, 31, 32, 33, 34, 35, 49, 51, 53],
            ];
            cols = Shapes.getGridlinesForArea(area, sudoku.width, Directions.DOWN);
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

            pairs = [
                [0, 36], [2, 38], [4, 40], [7, 37], [9, 39], [11, 41], [12, 42], [14, 44], [16, 46],
                [19, 43], [21, 45], [23, 47], [24, 48], [26, 50], [28, 52], [31, 49], [33, 51], [35, 53],
            ]; // first is smaller
            sudoku.addClues(pairs, {
                solve: GreaterThanOrEqual.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
                hasHint: true,
                defaultHintValues: [-1],
            });

            visibleArea = Shapes.getRectangle(0, sudoku.width, 6, 6);
            visibleRegions = Shapes.getRegionsForRectangle(visibleArea, 2, 3);
            sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
            sudoku.addCustomDisplays(Normal.display, visibleRegions);
            diagonals = [0, 2, 4, 7, 9, 11, 12, 14, 16, 19, 21, 23, 24, 26, 28, 31, 33, 35];
            sudoku.addCustomDisplay(Display.custom.nonstandard.halvedSquares.displayDiagonals, diagonals);

            sudoku.addBinaryDisplay(Display.binary.default.display, [1, 3, 5, 6, 8, 10, 13, 15, 17, 18, 20, 22, 25, 27, 29, 30, 32, 34]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, diagonals, [Style.TOP_LEFT, 0]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [49, 51, 53], [Style.BOTTOM_RIGHT, 3]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [43, 45, 47, 48, 50, 52], [Style.BOTTOM_RIGHT, 4]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [37, 39, 41, 42, 44, 46], [Style.BOTTOM_RIGHT, 5]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [36, 38, 40], [Style.BOTTOM_RIGHT, 6]);

            if ( !hintsInHalved) {
                let halved = diagonals.concat(ArrayUtils.createArray1dIncremented(18, 36, 1));
                sudoku.updateBoardPreset("task", halved, 0);
                sudoku.updateBuilderTries(1000, 1, 1000);
            }
            break;
        case 8: {
            area = Shapes.getRectangle(0, sudoku.width, 12, 8);

            rows = [
                [0, 1, 2, 3, 4, 5, 6, 7, 64, 66, 68, 70],
                [8, 9, 10, 11, 12, 13, 14, 15, 65, 67, 69, 71],
                [16, 17, 18, 19, 20, 21, 22, 23, 72, 74, 76, 78],
                [24, 25, 26, 27, 28, 29, 30, 31, 73, 75, 77, 79],
                [32, 33, 34, 35, 36, 37, 38, 39, 80, 82, 84, 86],
                [40, 41, 42, 43, 44, 45, 46, 47, 81, 83, 85, 87],
                [48, 49, 50, 51, 52, 53, 54, 55, 88, 90, 92, 94],
                [56, 57, 58, 59, 60, 61, 62, 63, 89, 91, 93, 95],
            ];
            cols = Shapes.getGridlinesForArea(area, sudoku.width, Directions.DOWN);
            regions = [
                [0, 1, 2, 3, 8, 9, 10, 11, 64, 65, 66, 67],
                [4, 5, 6, 7, 12, 13, 14, 15, 68, 69, 70, 71],
                [16, 17, 18, 19, 24, 25, 26, 27, 72, 73, 74, 75],
                [20, 21, 22, 23, 28, 29, 30, 31, 76, 77, 78, 79],
                [32, 33, 34, 35, 40, 41, 42, 43, 80, 81, 82, 83],
                [36, 37, 38, 39, 44, 45, 46, 47, 84, 85, 86, 87],
                [48, 49, 50, 51, 56, 57, 58, 59, 88, 89, 90, 91],
                [52, 53, 54, 55, 60, 61, 62, 63, 92, 93, 94, 95],
            ];
            sudoku.addClues(rows.concat(cols, regions), {
                solve: Normal.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
            });

            pairs = [
                [0, 64], [2, 66], [4, 68], [6, 70], [9, 65], [11, 67], [13, 69], [15, 71],
                [16, 72], [18, 74], [20, 76], [22, 78], [25, 73], [27, 75], [29, 77], [31, 79],
                [32, 80], [34, 82], [36, 84], [38, 86], [41, 81], [43, 83], [45, 85], [47, 87],
                [48, 88], [50, 90], [52, 92], [54, 94], [57, 89], [59, 91], [61, 93], [63, 95],
            ]; // first is smaller
            sudoku.addClues(pairs, {
                solve: GreaterThanOrEqual.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
                hasHint: true,
                defaultHintValues: [-1],
            });

            visibleArea = Shapes.getRectangle(0, sudoku.width, 8, 8);
            visibleRegions = Shapes.getRegionsForRectangle(visibleArea, 2, 4);
            sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
            sudoku.addCustomDisplays(Normal.display, visibleRegions);
            diagonals = [0, 2, 4, 6, 9, 11, 13, 15, 16, 18, 20, 22, 25, 27, 29, 31,
                32, 34, 36, 38, 41, 43, 45, 47, 48, 50, 52, 54, 57, 59, 61, 63];
            sudoku.addCustomDisplay(Display.custom.nonstandard.halvedSquares.displayDiagonals, diagonals);

            let normalDisplay = [1, 3, 5, 7, 8, 10, 12, 14, 17, 19, 21, 23, 24, 26, 28, 30,
                33, 35, 37, 39, 40, 42, 44, 46, 49, 51, 53, 55, 56, 58, 60, 62];
            sudoku.addBinaryDisplay(Display.binary.default.display, normalDisplay);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, diagonals, [Style.TOP_LEFT, 0]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [89, 91, 93, 95], [Style.BOTTOM_RIGHT, 4]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [81, 83, 85, 87, 88, 90, 92, 94], [Style.BOTTOM_RIGHT, 5]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [73, 75, 77, 79, 80, 82, 84, 86], [Style.BOTTOM_RIGHT, 6]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [65, 67, 69, 71, 72, 74, 76, 78], [Style.BOTTOM_RIGHT, 7]);
            sudoku.addBinaryDisplay(Display.binary.halvedSquares.displayByDirAndAbovePos, [64, 66, 68, 70], [Style.BOTTOM_RIGHT, 8]);

            if ( !hintsInHalved) {
                throw new SudokuError("Unsupported", "halvedSquares", "8x8 size is not possible without any hints in halved cells.");
            }
            break;
        }
        default:
            throw new SudokuError("InvalidArgument", "halvedSquares", "Invalid halvedSquares size: " + size);
    }
    sudoku.updateBoardPreset("fullBinary", area, (1 << height) - 1);
    Builder.build(sudoku);
    return sudoku;
}
