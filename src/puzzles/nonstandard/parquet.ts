import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";
import { Style } from "../../rendering/style.js";

// Parquet ("parkety"): a sudoku whose cells are laid out like a parquet floor.
export function parquet(size: 4 | 6 | 9, hintsInBig: boolean = false): Sudoku {
    let sudoku: Sudoku;
    let area: number[];
    let rows: number[][];
    let columns: number[][];
    let regions: number[][];
    let topLeftCorners: number[]; let normal: number[]; let big: number[];
    let topLeftDiagonal: number[]; let bottomLeftDiagonal: number[];
    switch (size) {
        case 4: {
            sudoku = new Sudoku(6, 6);

            area = [
                0, 2, 3, 4,
                7, 9,
                12, 17,
                18, 19, 21, 23,
                24, 28,
                32, 33
            ];

            rows = [
                [0, 2, 3, 4],
                [0, 7, 9, 4],
                [12, 7, 9, 17],
                [18, 19, 21, 23],
                [24, 19, 21, 28],
                [24, 32, 33, 28],
            ];

            columns = [
                [0, 12, 18, 24],
                [0, 7, 19, 24],
                [2, 7, 19, 32],
                [3, 9, 21, 33],
                [4, 9, 21, 28],
                [4, 17, 23, 28],
            ];

            regions = [
                [0, 2, 7, 12],
                [3, 4, 9, 17],
                [18, 19, 24, 32],
                [21, 23, 28, 33],
            ];

            sudoku.addClues(rows.concat(columns, regions), {
                solve: Normal.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
            });

            topLeftCorners = Shapes.getRectangleStretched(0, sudoku.width, 2, 2, 3, 3);
            let regs3x3: number[][] = [];
            for (let i = 0; i < topLeftCorners.length; i++) {
                regs3x3.push(Shapes.getRectangle(topLeftCorners[i], sudoku.width, 3, 3));
            }
            sudoku.addCustomDisplays(Normal.display, regs3x3);

            normal = [2, 3, 12, 17, 18, 23, 32, 33];
            sudoku.addCustomDisplay(Display.border.displayNormalBorders, normal);

            topLeftDiagonal = [10, 25];
            bottomLeftDiagonal = [7, 28];
            sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayTopLeftDiagonal, topLeftDiagonal);
            sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayBottomLeftDiagonal, bottomLeftDiagonal);

            // add binary displays
            big = [0, 4, 7, 9, 19, 21, 24, 28];
            sudoku.addBinaryDisplay(Display.binary.default.display, normal);
            sudoku.addBinaryDisplay(Display.binary.parquet.displayByDir, big, [Style.BOTTOM_RIGHT]);

            if ( !hintsInBig) {
                sudoku.updateBoardPreset("task", big, 0);
            }

            sudoku.updateBoardPreset("fullBinary", area, 15);
            sudoku.updateGivens("binaries", null, 3);
            sudoku.updateBuilderTries(100, 2, 200);
            sudoku.updateLevels({normal: "doubles"});
            sudoku.updateLevels({solver: "bruteforce"});
            break;
        }
        case 6: {
            sudoku = new Sudoku(9, 8);

            area = [
                0, 1, 3, 4, 5, 7,
                10, 12,
                16, 17, 22, 23,
                24, 25, 26, 28, 30, 31,
                32, 33, 37, 39,
                43, 44,
                48, 49, 51, 52, 53, 55,
                58, 60,
                64, 65, 70, 71
            ];

            rows = [
                [0, 1, 3, 4, 5, 7],
                [0, 1, 10, 12, 5, 7],
                [16, 17, 10, 12, 22, 23],
                [24, 25, 26, 28, 30, 31],
                [32, 33, 26, 28, 37, 39],
                [32, 33, 43, 44, 37, 39],
                [48, 49, 51, 52, 53, 55],
                [48, 49, 58, 60, 53, 55],
                [64, 65, 58, 60, 70, 71],
            ];

            columns = [
                [0, 16, 24, 32, 48, 64],
                [1, 17, 25, 33, 49, 65],
                [1, 10, 26, 33, 49, 58],
                [3, 10, 26, 43, 51, 58],
                [4, 12, 28, 44, 52, 60],
                [5, 12, 28, 37, 53, 60],
                [5, 22, 30, 37, 53, 70],
                [7, 23, 31, 39, 55, 71],
            ];

            regions = [
                [0, 1, 3, 10, 16, 17],
                [4, 5, 7, 12, 22, 23],
                [24, 25, 26, 32, 33, 43],
                [28, 30, 31, 37, 39, 44],
                [48, 49, 51, 58, 64, 65],
                [52, 53, 55, 60, 70, 71],
            ]

            sudoku.addClues(rows.concat(columns, regions), {
                solve: Normal.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
            });

            topLeftCorners = Shapes.getRectangleStretched(0, sudoku.width, 3, 2, 3, 4);
            let regs3x4: number[][] = [];
            for (let i = 0; i < topLeftCorners.length; i++) {
                regs3x4.push(Shapes.getRectangle(topLeftCorners[i], sudoku.width, 3, 4));
            }
            sudoku.addCustomDisplays(Normal.display, regs3x4);

            normal = [3, 4, 16, 17, 22, 23, 24, 25, 30, 31, 43, 44, 51, 52, 64, 65, 70, 71];
            let rightBorder = [0, 8, 6, 14, 32, 40, 38, 46, 48, 56, 54, 62];
            sudoku.addCustomDisplay(Display.border.displayNormalBorders, normal);
            sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayRightBorderNormal, rightBorder);


            topLeftDiagonal = [13, 34, 61];
            bottomLeftDiagonal = [10, 37, 58];
            sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayTopLeftDiagonal, topLeftDiagonal);
            sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayBottomLeftDiagonal, bottomLeftDiagonal);

            // add binary displays
            let bottom = [0, 7, 32, 39, 48, 55];
            let bottomRight = [1, 5, 10, 12, 26, 28, 33, 37, 49, 53, 58, 60];
            sudoku.addBinaryDisplay(Display.binary.default.display, normal);
            sudoku.addBinaryDisplay(Display.binary.parquet.displayByDir, bottom, [Style.BOTTOM]);
            sudoku.addBinaryDisplay(Display.binary.parquet.displayByDir, bottomRight, [Style.BOTTOM_RIGHT]);

            if ( !hintsInBig) {
                sudoku.updateBoardPreset("task", bottom.concat(bottomRight), 0);
            }

            sudoku.updateBoardPreset("fullBinary", area, 63);
            // sudoku.updateGivens("binaries", null, 6);
            sudoku.updateBuilderTries(100, 2, 200);
            sudoku.updateLevels({normal: "triples"});
            sudoku.updateLevels({solver: "bruteforce"});
            break;
        }
        case 9: {
            sudoku = new Sudoku(12, 12);

            area = [
                0, 2, 3, 4, 5, 6, 8, 10, 11,
                13, 15, 16, 17, 21, 23,
                24, 26, 28, 31, 32, 34,
                36, 37, 42, 43, 44, 45,
                48, 49, 50, 52, 54, 55, 56, 57, 58,
                60, 61, 65, 67, 68, 69,
                72, 75, 76, 78, 80, 83,
                86, 87, 88, 89, 94, 95,
                96, 98, 99, 100, 101, 102, 104, 106, 107,
                109, 111, 112, 113, 117, 119,
                120, 122, 124, 127, 128, 130,
                132, 133, 138, 139, 140, 141,
            ];

            rows = [
                [0, 2, 3, 4, 5, 6, 8, 10, 11],
                [0, 13, 15, 16, 17, 6, 8, 21, 23],
                [24, 13, 26, 28, 17, 31, 32, 21, 34],
                [36, 37, 26, 28, 42, 43, 44, 45, 34],
                [48, 49, 50, 52, 54, 55, 56, 57, 58],
                [60, 61, 50, 52, 65, 67, 68, 69, 58],
                [72, 61, 75, 76, 65, 78, 80, 69, 83],
                [72, 86, 87, 88, 89, 78, 80, 94, 95],
                [96, 98, 99, 100, 101, 102, 104, 106, 107],
                [96, 109, 111, 112, 113, 102, 104, 117, 119],
                [120, 109, 122, 124, 113, 127, 128, 117, 130],
                [132, 133, 122, 124, 138, 139, 140, 141, 130],
            ];

            columns = [
                [0, 24, 36, 48, 60, 72, 96, 120, 132],
                [0, 13, 37, 49, 61, 72, 96, 109, 133],
                [2, 13, 26, 50, 61, 86, 98, 109, 122],
                [3, 15, 26, 50, 75, 87, 99, 111, 122],
                [4, 16, 28, 52, 76, 88, 100, 112, 124],
                [5, 17, 28, 52, 65, 89, 101, 113, 124],
                [6, 17, 42, 54, 65, 78, 102, 113, 138],
                [6, 31, 43, 55, 67, 78, 102, 127, 139],
                [8, 32, 44, 56, 68, 80, 104, 128, 140],
                [8, 21, 45, 57, 69, 80, 104, 117, 141],
                [10, 21, 34, 58, 69, 94, 106, 117, 130],
                [11, 23, 34, 58, 83, 95, 107, 119, 130],
            ];

            regions = [
                [0, 2, 3, 15, 24, 13, 36, 37, 26],
                [4, 5, 6, 16, 17, 31, 28, 42, 43],
                [8, 10, 11, 23, 32, 21, 44, 45, 34],
                [48, 49, 50, 60, 61, 75, 72, 86, 87],
                [52, 54, 55, 67, 76, 65, 88, 89, 78],
                [56, 57, 58, 68, 69, 83, 80, 94, 95],
                [96, 98, 99, 111, 120, 109, 132, 133, 122],
                [100, 101, 102, 112, 113, 127, 124, 138, 139],
                [104, 106, 107, 119, 128, 117, 140, 141, 130],
            ];

            let bigGridlines = [
                [0, 13, 26, 28, 17, 6, 8, 21, 34],
                [72, 61, 50, 52, 65, 78, 80, 69, 58],
                [96, 109, 122, 124, 113, 102, 104, 117, 130],
                [0, 13, 26, 50, 61, 72, 96, 109, 122],
                [6, 17, 28, 52, 65, 78, 102, 113, 124],
                [8, 21, 34, 58, 69, 80, 104, 117, 130]
            ];

            sudoku.addClues(rows.concat(columns, regions, bigGridlines), {
                solve: Normal.solve,
                display: Display.none,
                isDefault: true,
                isForced: true,
            });

            topLeftCorners = Shapes.getRectangleStretched(0, sudoku.width, 3, 3, 4, 4);
            let regs4x4: number[][] = [];
            for (let i = 0; i < topLeftCorners.length; i++) {
                regs4x4.push(Shapes.getRectangle(topLeftCorners[i], sudoku.width, 4, 4));
            }
            sudoku.addCustomDisplays(Normal.display, regs4x4);

            normal = [
                2, 3, 4, 5, 10, 11, 15, 16, 23, 24, 31, 32, 36, 37, 42, 43, 44, 45,
                48, 49, 54, 55, 56, 57, 60, 67, 68, 75, 76, 83, 86, 87, 88, 89, 94, 95,
                98, 99, 100, 101, 106, 107, 111, 112, 119, 120, 127, 128, 132, 133, 138, 139, 140, 141
            ];
            sudoku.addCustomDisplay(Display.border.displayNormalBorders, normal);

            topLeftDiagonal = [18, 29, 62, 73, 70, 81, 114, 125];
            bottomLeftDiagonal = [13, 26, 21, 34, 65, 78, 109, 122, 117, 130];
            sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayTopLeftDiagonal, topLeftDiagonal);
            sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayBottomLeftDiagonal, bottomLeftDiagonal);

            // add binary displays
            big = [
                0, 13, 26, 28, 17, 6, 8, 21, 34,
                72, 61, 50, 52, 65, 78, 80, 69, 58,
                96, 109, 122, 124, 113, 102, 104, 117, 130
            ];
            sudoku.addBinaryDisplay(Display.binary.default.display, normal);
            sudoku.addBinaryDisplay(Display.binary.parquet.displayByDir, big, [Style.BOTTOM_RIGHT]);

            // custom task bins
            // let haveTask = [10, 23, 32, 45, 54, 67, 76, 89, 120, 133, 98, 111,];
            // haveTask = [2, 15, 24, 37, 54, 67, 76, 89, 106, 119, 128, 141];
            // sudoku.updateBoardPreset("task", area, 0);
            // sudoku.updateBoardPreset("task", haveTask, 1);

            if ( !hintsInBig) {
                sudoku.updateBoardPreset("task", big, 0);
            }

            sudoku.updateBoardPreset("fullBinary", area, 511);
            // sudoku.updateGivens("binaries", null, 9);
            sudoku.updateBuilderTries(1000, 20, 20000);
            sudoku.updateLevels({normal: "triples"});
            break;
        }
        default:
            throw new SudokuError("InvalidArgument", "parquet", "Invalid parquet size: " + size);
    }
    sudoku.name = "parkety";
    Builder.build(sudoku);
    return sudoku;
}

export function parquetOther66(hintsInBig: boolean = false): Sudoku {
    let sudoku = new Sudoku(12, 12);
    sudoku.name = "parkety";

    let area = [
        0, 2, 9, 11,
        16, 18,
        24, 27, 32, 34,
        41, 42,
        51, 53, 54, 56,
        60, 70,
        74, 76, 78, 81,
        84, 95,
        96, 98, 105, 107,
        112, 114,
        120, 123, 128, 130,
        137, 138
    ];

    let rows = [
        [0, 2, 16, 18, 9, 11],
        [24, 2, 16, 18, 9, 34],
        [24, 27, 16, 18, 32, 34],
        [24, 27, 41, 42, 32, 34],
        [60, 51, 53, 54, 56, 70],
        [60, 51, 76, 78, 56, 70],
        [60, 74, 76, 78, 81, 70],
        [84, 74, 76, 78, 81, 95],
        [96, 98, 112, 114, 105, 107],
        [120, 98, 112, 114, 105, 130],
        [120, 123, 112, 114, 128, 130],
        [120, 123, 137, 138, 128, 130],
    ];

    let columns = [
        [0, 24, 60, 84, 96, 120],
        [2, 24, 60, 74, 98, 120],
        [2, 27, 51, 74, 98, 123],
        [2, 27, 51, 74, 98, 123],
        [16, 27, 51, 76, 112, 123],
        [16, 41, 53, 76, 112, 137],
        [18, 42, 54, 78, 114, 138],
        [18, 32, 56, 78, 114, 128],
        [9, 32, 56, 81, 105, 128],
        [9, 32, 56, 81, 105, 128],
        [9, 34, 70, 81, 105, 130],
        [11, 34, 70, 95, 107, 130],
    ];

    let regions = [
        [0, 2, 16, 24, 27, 41],
        [9, 11, 18, 32, 34, 42],
        [51, 53, 60, 74, 76, 84],
        [54, 56, 70, 78, 81, 95],
        [96, 98, 112, 120, 123, 137],
        [105, 107, 114, 128, 130, 138],
    ];

    sudoku.addClues(rows.concat(columns, regions), {
        solve: Normal.solve,
        display: Display.none,
        isDefault: true,
        isForced: true,
    });

    let topLeftCorners = Shapes.getRectangleStretched(0, sudoku.width, 3, 2, 4, 6);
    let regs4x6: number[][] = [];
    for (let i = 0; i < topLeftCorners.length; i++) {
        regs4x6.push(Shapes.getRectangle(topLeftCorners[i], sudoku.width, 4, 6));
    }
    sudoku.addCustomDisplays(Normal.display, regs4x6);

    let normal = [0, 11, 41, 42, 53, 54, 84, 95, 96, 107, 137, 138];
    let normalS = [
        [3, 15, 26, 38],
        [8, 20, 33, 45],
        [50, 62, 75, 87],
        [57, 69, 80, 92],
        [99, 111, 122, 134],
        [104, 116, 129, 141],
    ];
    sudoku.addCustomDisplay(Display.border.displayNormalBorders, normal);
    sudoku.addCustomDisplays(Display.custom.nonstandard.parquet.displayLightningStrike, normalS);

    let topLeftDiagonal = [13, 28, 67, 82, 109, 124];
    let bottomLeftDiagonal = [22, 31, 64, 73, 118, 127];
    sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayTopLeftDiagonal, topLeftDiagonal);
    sudoku.addCustomDisplay(Display.custom.nonstandard.parquet.displayBottomLeftDiagonal, bottomLeftDiagonal);

    // add binary displays
    let bigDown = [2, 9, 27, 32, 51, 56, 74, 81, 98, 105, 123, 128];
    let bigRight = [16, 18, 24, 34, 60, 70, 76, 78, 112, 114, 120, 130];
    sudoku.addBinaryDisplay(Display.binary.default.display, normal);
    sudoku.addBinaryDisplay(Display.binary.parquet.displayByDir, bigDown, [Style.BOTTOM]);
    sudoku.addBinaryDisplay(Display.binary.parquet.displayByDir, bigRight, [Style.RIGHT]);

    if ( !hintsInBig) {
        sudoku.updateBoardPreset("task", bigDown.concat(bigRight), 0);
    }

    sudoku.updateBoardPreset("fullBinary", area, 63);
    // sudoku.updateGivens("binaries", null, 5);
    sudoku.updateBuilderTries(100, 2, 200);
    sudoku.updateLevels({normal: "triples"});
    sudoku.updateLevels({solver: "bruteforce"});
    Builder.build(sudoku);
    return sudoku;
}
