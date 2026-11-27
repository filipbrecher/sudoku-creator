import { Palindrome } from "../constraints/line/palindrome.js";
import { Builder } from "../engine/builder.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { PalindromeRegions } from "../regions/palindrome.js";
import { Shapes } from "../regions/shapes.js";

// Palindrome sudokus with long random palindrome lines.
export const PalindromePuzzles = {
    longestTry66region23(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "palindrom";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
        let area = Shapes.getRectangle(0, sudoku.width, 6, 6);

        sudoku.updateBuilderTries(1, null, null);
        sudoku.hasSolution = false;
        let triesLeft = 1000000;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let length = 36;
            let palindromeLine = PalindromeRegions.getPalindromeLineForArea(area, sudoku.width, normalRegions, length);
            if (palindromeLine.length === length) {
                sudoku.addClue(palindromeLine, {
                    solve: Palindrome.solve,
                    display: Palindrome.displayNumbered,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            triesLeft--;
        }

        sudoku.updateBuilderTries(100, 1, 100);
        Builder.build(sudoku);
        return sudoku;
    },

    longLong66region23(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "palindrom";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
        let area = Shapes.getRectangle(0, sudoku.width, 6, 6);

        sudoku.updateBuilderTries(1, null, null);
        sudoku.hasSolution = false;
        let triesLeft = 1000000;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let length = 35;
            let palindromeLine = PalindromeRegions.getPalindromeLineForArea(area, sudoku.width, normalRegions, length);
            if (palindromeLine.length === length) {
                sudoku.addClue(palindromeLine, {
                    solve: Palindrome.solve,
                    display: Palindrome.displayNumbered,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            triesLeft--;
        }

        sudoku.updateBuilderTries(100, 1, 100);
        Builder.build(sudoku);
        return sudoku;
    },

    long66region23(): Sudoku {
        let sudoku = new Sudoku(6, 6);
        sudoku.name = "palindrom";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
        let area = Shapes.getRectangle(0, sudoku.width, 6, 6);

        sudoku.updateBuilderTries(1, null, null);
        sudoku.hasSolution = false;
        let triesLeft = 100000;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let length = 31;
            let palindromeLine = PalindromeRegions.getPalindromeLineForArea(area, sudoku.width, normalRegions, length);
            if (palindromeLine.length === length) {
                sudoku.addClue(palindromeLine, {
                    solve: Palindrome.solve,
                    display: Palindrome.displayNumbered,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            triesLeft--;
        }

        Builder.build(sudoku);
        return sudoku;
    },

    long99region33(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        sudoku.name = "palindrom";

        let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);

        sudoku.updateBuilderTries(5, null, null);
        sudoku.hasSolution = false;
        let triesLeft = 5000;
        let copy = sudoku.deepcopy();
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            let length = 46;
            let palindromeLine = PalindromeRegions.getPalindromeLineForArea(area, sudoku.width, normalRegions, length);
            if (palindromeLine.length === length) {
                sudoku.addClue(palindromeLine, {
                    solve: Palindrome.solve,
                    display: Palindrome.displayNumbered,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            triesLeft--;
        }

        sudoku.updateBuilderTries(100, 1, 100);
        Builder.build(sudoku);
        return sudoku;
    },
};
