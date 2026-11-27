import { Killer } from "../constraints/region/killer.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { KillerRegions } from "../regions/killer.js";
import { Shapes } from "../regions/shapes.js";

// Killer sudokus with random cages (some in a fixed area, like a donut or with holes).
export const KillerPuzzles = {
    noClues99IrregularRegion(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "killer";

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);
        let normalRegions = SudokuUtils.addNormalRegions(sudoku, 0, 511, 9, 9, "irregular");

        sudoku.updateBoardPreset("task", area, 0);

        let triesLeft = 1000;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasTask && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let killerRegions = KillerRegions.getKillerRegionsForArea(area, sudoku.width, 2, 5);
            if (killerRegions !== null) {
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    false,
                    false,
                    Killer.solve,
                    Killer.solveDigitsRepeat,
                    killerRegions,
                    {
                        display: Killer.display,
                        isDefault: false,
                        isForced: true,
                        hasHint: true,
                    }
                );
            }
            Builder.build(sudoku);
            triesLeft--;
        }

        return sudoku;
    },

    noClues99region33(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "killer";

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);
        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        sudoku.updateBoardPreset("task", area, 0);
        sudoku.updateBuilderTries(50, 1, 50);

        let triesLeft = 100;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasTask && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let killerRegions = KillerRegions.getKillerRegionsForArea(area, sudoku.width, 2, 5);
            if (killerRegions !== null) {
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    false,
                    false,
                    Killer.solve,
                    Killer.solveDigitsRepeat,
                    killerRegions,
                    {
                        display: Killer.display,
                        isDefault: false,
                        isForced: true,
                        hasHint: true,
                    }
                );
            }
            Builder.build(sudoku);
            triesLeft--;
        }

        return sudoku;
    },

    customDonut99region33(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "killer";

        let killerArea = [12, 13, 14, 20, 21, 22, 23, 24, 28, 29, 33, 34, 37, 38, 42, 43, 46, 47, 51, 52, 56, 57, 58, 59, 60, 66, 67, 68, 30, 32, 48, 50];
        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        sudoku.updateBoardPreset("task", killerArea.concat([31, 39, 40, 41, 49]), 0);
        sudoku.updateBuilderTries(50, 1, 50);

        let triesLeft = 100;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let killerRegions = KillerRegions.getKillerRegionsForArea(killerArea, sudoku.width, 2, 5);
            if (killerRegions !== null) {
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    false,
                    false,
                    Killer.solve,
                    Killer.solveDigitsRepeat,
                    killerRegions,
                    {
                        display: Killer.display,
                        isDefault: false,
                        isForced: true,
                        hasHint: true,
                    }
                );
            }
            Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            triesLeft--;
        }

        Builder.build(sudoku);
        return sudoku;
    },

    customHoles99region33(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "killer";

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);
        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        sudoku.updateBuilderTries(50, 10, 500);
        sudoku.updateGivens("binaries", null, 10)

        let triesLeft = 100;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let regionsBefore = KillerRegions.getKillerRegionsForArea(area, sudoku.width, 1, 5, 0.3);
            if (regionsBefore !== null) {
                let killerRegions: number[][] = [];
                for (let i = 0; i < regionsBefore.length; i++) {
                    if (regionsBefore[i].length > 1) {
                        killerRegions.push(regionsBefore[i]);
                    }
                }
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    false,
                    false,
                    Killer.solve,
                    Killer.solveDigitsRepeat,
                    killerRegions,
                    {
                        display: Killer.display,
                        isDefault: false,
                        isForced: false,
                        hasHint: true,
                    }
                );
            }
            Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            triesLeft--;
        }

        Builder.build(sudoku);
        return sudoku;
    },
};
