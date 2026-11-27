import { Parity } from "../constraints/cell/parity.js";
import { Anti } from "../constraints/pair/anti.js";
import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { Directions } from "../regions/directions.js";
import { Pairs } from "../regions/pairs.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

// Figural sudokus, whose shape makes a picture (a beer, Mario, a knight, a fish).
export const FiguralPuzzles = {
    beer10x10(): Sudoku {
        let sudoku = new Sudoku(10, 9);
        sudoku.name = "pivo";

        let regions = [
            [4, 5, 11, 12, 13, 14, 20, 21, 22, 23],
            [6, 7, 8, 15, 16, 17, 24, 25, 26, 35],
            [27, 28, 29, 36, 38, 45, 47, 54, 63, 64],
            [30, 31, 32, 33, 34, 40, 42, 49, 51, 60],
            [44, 53, 62, 69, 71, 78, 80, 87, 88, 89],
            [56, 58, 65, 67, 74, 76, 83, 84, 85, 86],
        ];
        sudoku.addClues(regions, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            display: Normal.display,
            isDefault: true,
            isForced: true,
        })
        sudoku.addCustomDisplay(Display.custom.figural.beer.displayRightBorder, [21]);

        let odd = [39, 48, 57, 66, 75];
        for (let i = 0; i < odd.length; i++) {
            sudoku.addClue([odd[i]], {
                solve: Parity.odd.solve,
                display: Parity.odd.display,
                isDefault: true,
                isForced: true,
                hasHint: true,
                defaultHintValues: [1],
            });
        }
        let even = [43, 52, 61, 70, 79];
        for (let i = 0; i < even.length; i++) {
            sudoku.addClue([even[i]], {
                solve: Parity.even.solve,
                display: Parity.even.display,
                isDefault: true,
                isForced: true,
                hasHint: true,
                defaultHintValues: [2],
            });
        }

        let moreRegions = [
            [39, 48, 57, 66, 75],
            [41, 50, 59, 68, 77],
            [43, 52, 61, 70, 79],
        ];
        let area: number[] = [];
        for (let i = 0; i < regions.length; i++) {
            for (let j = 0; j < regions[i].length; j++) {
                area.push(regions[i][j]);
            }
        }
        for (let i = 0; i < moreRegions.length; i++) {
            for (let j = 0; j < moreRegions[i].length; j++) {
                area.push(moreRegions[i][j]);
            }
            sudoku.updateRemovePriority(moreRegions[i], 0);
        }
        let gridlines = Shapes.getGridlinesForArea(area, sudoku.width, Directions.RIGHT | Directions.DOWN);
        sudoku.addClues(gridlines, {
            solve: Normal.solve,
            levels: {normal: "triples"},
            display: Display.none,
            isDefault: true,
            isForced: true,
        })

        sudoku.addCustomDisplay(Display.border.displayArea, area);
        sudoku.updateBoardPreset("fullBinary", area, (1 << 10) - 1);
        Builder.build(sudoku);
        return sudoku;
    },

    mario16x12(): Sudoku {
        let sudoku = new Sudoku(16, 12);
        sudoku.name = "1-10 diagonální mario";

        let area = ArrayUtils.createArray1dFromSections(
            [[3, 7], [14, 22], [26, 32], [37, 46], [49, 59], [62, 70], [75, 80], [86, 93],
            [97, 106], [108, 155], [158, 160], [163, 165], [169, 171], [176, 178], [181, 184], [188, 191]]
        );
        let gridlines = Shapes.getGridlinesForArea(area, sudoku.width, Directions.DOWN_RIGHT | Directions.DOWN_LEFT);
        sudoku.addClues(gridlines, {
            solve: Normal.solve,
            display: Display.none,
            isDefault: true,
            isForced: true,
        });

        let regions: number[][] = [
            [3, 4, 5, 6, 7, 14, 15, 16, 17, 18], [19, 20, 21, 22], [26, 27, 28, 37, 38, 39, 49, 50, 51, 52],
            [29, 30, 40, 41, 42, 53, 54, 55], [31, 43], [32, 44, 45, 46, 57, 58, 59],
            [56, 67, 68, 69, 70], [62], [63, 64, 65, 66, 75, 76, 77, 78, 79, 80],
            [86, 87, 97, 98, 99, 108, 109, 110, 111, 122], [88], [89, 90, 101, 102], [91],
            [92, 93, 104, 105, 106, 116, 117, 118, 119, 129], [100, 103, 112, 113, 114, 115, 125, 126, 137, 138],
            [120, 121, 132, 133, 134, 144, 145], [123, 135, 136, 146, 147, 148, 149, 158, 159, 160], [124], [127],
            [128, 139, 140, 150, 151, 152, 153, 163, 164, 165], [130, 131, 141, 142, 143, 154, 155],
            [169, 170, 171, 181, 182, 183, 184], [176, 177, 178, 188, 189, 190, 191]
        ];
        sudoku.addClues(regions, {
            solve: Normal.solve,
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });

        let forcedBinaries = [31, 43, 62, 88, 91, 124, 127];
        sudoku.updateBoardPreset("task", forcedBinaries, 1);

        sudoku.addCustomDisplay(Display.border.displayArea, area);
        sudoku.addCustomDisplays(Normal.display, regions);
        sudoku.addCustomDisplays(Display.line.diagonal.display, gridlines);

        sudoku.updateBoardPreset("fullBinary", area, 1023);
        sudoku.updateLevels({normal: "singles"});
        Builder.build(sudoku);
        return sudoku;
    },

    knight16x16(): Sudoku {
        let sudoku = new Sudoku(16, 16);
        sudoku.name = "1-6 antiknight";

        let area = ArrayUtils.createArray1dFromSections([
            [8, 8], [23, 24], [36, 38], [40, 40], [51, 51], [53, 57], [66, 66], [68, 74], [81, 81], [83, 88],
            [91, 91], [96, 96], [98, 102], [104, 104], [107, 108], [112, 112], [114, 117], [119, 125], [128, 128],
            [130, 133], [135, 142], [144, 144], [146, 150], [152, 157], [159, 160], [162, 166], [169, 176],
            [178, 183], [189, 191], [193, 193], [195, 201], [205, 206], [225, 235], [240, 252]
            ]);
        let areaOut = ArrayUtils.sortedArray1dDifference(ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), area);
        let regions = [
            [8, 23, 24, 40, 56, 57], [36, 37, 38, 53, 54, 55], [68, 69, 83, 84, 85, 99], [70, 71, 86, 87, 101, 102],
            [72, 73, 74, 88, 104, 120], [91, 107, 108, 123, 124, 125], [96, 112, 128, 144, 160, 176],
            [98, 100, 114, 115, 116, 117], [119, 121, 122, 135, 136, 137], [130, 146, 162], [131, 132, 133, 148, 149, 150],
            [138, 139, 152, 153, 154, 155], [140, 156, 169, 170, 171, 172], [141, 142, 157, 173, 174, 189],
            [147, 163, 178, 179, 180, 195], [159, 175, 190, 191, 205, 206], [164, 165, 166, 181, 196, 197],
            [182, 183, 198, 199, 200, 201], [225, 226, 240, 241, 242, 243], [227, 228, 229, 230, 244, 245],
            [231, 232, 246, 247, 248, 249], [233, 234, 235, 250, 251, 252]
        ];
        let pairs = Pairs.getPairsForVariantForArea(area, sudoku.width, Pairs.PAIR_VARIANTS.knight);

        sudoku.updateBoardPreset("fullBinary", area, (1 << 6) - 1);
        sudoku.addClues(regions, {
            solve: Normal.solve,
            levels: {normal: "doubles"},
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });
        sudoku.addClues(pairs, {
            solve: Anti.solve,
            display: Display.none,
            isDefault: true,
            isForced: true,
        });
        sudoku.addCustomDisplay(Display.border.displayArea, area);
        sudoku.addCustomDisplay(Normal.displayGreyBackground, areaOut);

        sudoku.updateBuilderTries(100, 30, 3000);
        sudoku.updateRequire([{normal: "doubles"}]);
        Builder.build(sudoku);
        return sudoku;
    },

    fish12x12(): Sudoku {
        let sudoku = new Sudoku(12, 12);
        sudoku.name = "(𒌶 𒉏 𒆩 𒋦 𒀝) antifish(1-1, 2-2)";

        let area = ArrayUtils.createArray1dFromSections([
            [8, 9], [20, 22], [27, 28], [31, 35], [39, 47], [51, 57], [62, 68], [74, 79],
            [85, 91], [97, 102], [108, 113], [120, 123], [133, 134]
        ]);
        let areaOut = ArrayUtils.sortedArray1dDifference(ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1), area);
        const pairs1 = Pairs.getPairsForVariantForArea(area, sudoku.width, Pairs.PAIR_VARIANTS.ferz);
        const pairs2 = Pairs.getPairsForVariantForArea(area, sudoku.width, Pairs.PAIR_VARIANTS.elephant);
        const pairs = pairs1.concat(pairs2);

        let regionCreator = new RegionCreator(ArrayUtils.createArray1dFromSections([
            [8, 9], [20, 22], [27, 28], [31, 35], [39, 47], [51, 57], [62, 68], [74, 79],
            [85, 91], [97, 102], [108, 108], [110, 113], [120, 123], [133, 134]
        ]), sudoku.width);
        regionCreator.setRegionConditions(1, null, null, 5, 5, 5);
        regionCreator.createNewRegionSizes();
        regionCreator.mode = "blob";
        while ( !regionCreator.hasBoard) {
            regionCreator.createNewBoard();
        }
        let regions = regionCreator.regions;

        sudoku.updateBoardPreset("fullBinary", area, (1 << 5) - 1);
        sudoku.addClues(regions, {
            solve: Normal.solve,
            levels: {normal: "doubles"},
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });
        sudoku.addClues(pairs, {
            solve: Anti.solve,
            display: Display.none,
            isDefault: true,
            isForced: true,
        });
        sudoku.addCustomDisplay(Display.border.displayArea, area);
        sudoku.addCustomDisplay(Normal.displayGreyBackground, areaOut);
        sudoku.addBinaryDisplay(
            Display.binary.default.displayMapped,
            ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
            ["𒌶", "𒉏", "𒆩", "𒋦", "𒀝"]
        );

        sudoku.updateBoardPreset("task", [109], 0);
        sudoku.updateBuilderTries(100, 30, 3000);
        sudoku.updateRequire([{normal: "doubles"}]);
        Builder.build(sudoku);
        return sudoku;
    },
};
