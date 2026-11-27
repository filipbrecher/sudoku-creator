import { Nonconsecutive } from "../constraints/pair/nonconsecutive.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { Directions } from "../regions/directions.js";
import { Pairs } from "../regions/pairs.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";

// Hand-made nonconsecutive sudokus (by rows, regions, diagonals, knight and camel moves).
export const NonconsecutivePuzzles = {
    byLines99region33(lines: number[][]): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "nesousledné na čáře";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            normalRegions,
            false,
            true,
            Nonconsecutive.solve,
            Nonconsecutive.solveDigitsRepeat,
            lines,
            {
                display: Display.orthogonal.displayLineNormal,
                isDefault: true,
                isForced: true,
            }
        )

        let linesArea: number[] = [];
        for (let i = 0; i < lines.length; i++) {
            for (let j = 0; j < lines[i].length; j++) {
                linesArea.push(lines[i][j]);
            }
        }
        sudoku.updateBoardPreset("task", linesArea, 0);

        sudoku.updateLevels({normal: "doubles"});
        sudoku.updateRequire([{normal: "doubles"}]);
        sudoku.updateBuilderTries(10000, 1, 10000);
        Builder.build(sudoku);
        return sudoku;
    },

    rows99region33(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "nesousledné řádky";

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);

        SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        let orthogonalRegions = Pairs.getNeighborPairsForArea(area, sudoku.width, Directions.RIGHT);
        sudoku.addClues(orthogonalRegions, {
            solve: Nonconsecutive.solve,
            isDefault: true,
            isForced: true,
        });

        Builder.build(sudoku);
        return sudoku;
    },

    regions66region23(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "nesousledné pouze uvnitř regionů";

        let area = Shapes.getRectangle(0, sudoku.width, 6, 6);

        SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

        let sudokuRegions = Shapes.getRegionsForRectangle(area, 2, 3);
        let orthogonalRegions = Pairs.getNeighborPairsForRegions(sudokuRegions, sudoku.width);
        sudoku.addClues(orthogonalRegions, {
            solve: Nonconsecutive.solve,
            isDefault: true,
            isForced: true,
        });

        Builder.build(sudoku);
        return sudoku;
    },

    diagonally99(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "diagonálně nesousledné";

        let regions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);
        let diagonalPairs = Pairs.getNeighborPairsForArea(area, sudoku.width, Directions.DOWN_RIGHT | Directions.DOWN_LEFT);
        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            regions,
            false,
            true,
            Nonconsecutive.solve,
            Nonconsecutive.solveDigitsRepeat,
            diagonalPairs,
            {
                isDefault: true,
                isForced: true,
            }
        );

        sudoku.updateBuilderTries(500, null, null);
        Builder.build(sudoku);
        return sudoku;
    },

    diagonally66(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "diagonálně nesousledné";

        let regions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

        let area = Shapes.getRectangle(0, sudoku.width, 6, 6);
        let diagonalPairs = Pairs.getNeighborPairsForArea(area, sudoku.width, Directions.DOWN_RIGHT | Directions.DOWN_LEFT);
        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            regions,
            false,
            true,
            Nonconsecutive.solve,
            Nonconsecutive.solveDigitsRepeat,
            diagonalPairs,
            {
                isDefault: true,
                isForced: true,
            }
        );

        Builder.build(sudoku);
        return sudoku;
    },

    diagonallyDownRight99region33(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "diagonálně nesousledné směrem ╲";

        let regions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);
        let diagonalPairs = Pairs.getNeighborPairsForArea(area, sudoku.width, Directions.DOWN_RIGHT);
        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            regions,
            false,
            true,
            Nonconsecutive.solve,
            Nonconsecutive.solveDigitsRepeat,
            diagonalPairs,
            {
                isDefault: true,
                isForced: true,
            }
        );

        Builder.build(sudoku);
        return sudoku;
    },

    diagonallyDownRight66region23(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "diagonálně nesousledné směrem ╲";

        let regions =SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

        let area = Shapes.getRectangle(0, sudoku.width, 6, 6);
        let diagonalPairs = Pairs.getNeighborPairsForArea(area, sudoku.width, Directions.DOWN_RIGHT);
        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
            sudoku,
            regions,
            false,
            true,
            Nonconsecutive.solve,
            Nonconsecutive.solveDigitsRepeat,
            diagonalPairs,
            {
                isDefault: true,
                isForced: true,
            }
        );

        Builder.build(sudoku);
        return sudoku;
    },

    knight66region23(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "nesousledný velbloud (3,1)";
        SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

        let area = Shapes.getRectangle(0, sudoku.width, 6, 6);
        let pairs = Pairs.getPairsForVariantForArea(area, sudoku.width, Pairs.PAIR_VARIANTS.camel);
        sudoku.addClues(pairs, {
            solve: Nonconsecutive.solveDigitsRepeat,
            isDefault: true,
            isForced: true,
        });

        sudoku.updateBuilderTries(1000, 1, 1000);
        Builder.build(sudoku);
        return sudoku;
    },

    camel99(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "nesousledný velbloud (3, 1)";
        SudokuUtils.addNonRegionSudoku(sudoku, 511, 0, 9, 9);

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);
        let pairs = Pairs.getPairsForVariantForArea(area, sudoku.width, Pairs.PAIR_VARIANTS.camel);
        sudoku.addClues(pairs, {
            solve: Nonconsecutive.solveDigitsRepeat,
            isDefault: true,
            isForced: true,
        });

        sudoku.updateBuilderTries(10000, 1, 10000);
        Builder.build(sudoku);
        return sudoku;
    },
};
