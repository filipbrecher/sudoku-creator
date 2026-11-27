import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Solver } from "../engine/solver.js";
import { SudokuError } from "../errors.js";
import { Log } from "../log.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Variants } from "../variants/index.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

// Sudokus without variants: sudokus with set givens, and irregular grids by solution count. The test sudokus are
// puzzle files in data/puzzles/normal/.
export const NormalPuzzles = {
    withSetGivens(size: number, fullBinary: number, subHeight: number, subWidth: number, isDiagonal: boolean, taskRequire: boolean, taskDefaults: (number | null)[]): Sudoku {
        if (taskDefaults.length !== size**2) {
            throw new SudokuError("InvalidArgument", "NormalPuzzles.withSetGivens", "taskDefaults length must be size**2 to generate normal.withSetGivens");
        }
        let sudoku = new Sudoku(size, size);
        if (isDiagonal) {
            sudoku.name = "diagonální";
        }

        SudokuUtils.addRegionSudoku(sudoku, fullBinary, 0, size, size, subHeight, subWidth);
        let area = Shapes.getRectangle(0, sudoku.width, size, size);
        if (isDiagonal) {
            Variants.add(sudoku, "diagonal", {area, height: size, width: size, normalRegions: [], digitsRepeat: false, noGivens: false});
        }

        sudoku.updateBoardPreset("task", area, taskDefaults);
        sudoku.updateLevels({normal: "triples"});
        if (taskRequire) {
            sudoku.updateRequire([{normal: "doubles"}]);
        }
        sudoku.updateBuilderTries(10000, 1, 10000);
        Builder.build(sudoku);
        return sudoku;
    },

    irregularBySolutionCount(size: number, solutionCount: number = 1): Sudoku {
        if (size < 2 || size > 30) {
            throw new SudokuError("InvalidArgument", "NormalPuzzles.irregularBySolutionCount", "Size must be between 2 and 30 including");
        } else if (solutionCount < 0) {
            throw new SudokuError("InvalidArgument", "NormalPuzzles.irregularBySolutionCount", "Solution count can't be negative");
        }
        let sudoku = new Sudoku(size, size);
        const fullBinary = (1 << size) - 1;
        const area = Shapes.getRectangle(0, size, size, size);

        sudoku.updateBoardPreset("fullBinary", area, fullBinary);
        sudoku.addCustomDisplay(Display.border.displayArea, area);

        SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, 0, size, size);

        let regionCreator = new RegionCreator(size**2, size);
        regionCreator.forcedRegionSizes = ArrayUtils.createArray1d(size, size);
        regionCreator.setRegionConditions();
        regionCreator.createNewRegionSizes();

        let tries = 0;
        let regsFound = false;
        const copy = sudoku.deepcopy();
        let defaultValues = [];
        for (let i = 0; i < size; i++) {
            defaultValues.push(1 << i);
        }
        while ( !regsFound) {
            tries++;
            if (tries > size**2 * 1000) {
                return sudoku;
            }
            if (tries % 100 === 0) {
                Log.debug("NormalPuzzles.irregularBySolutionCount", `size: ${size}, tries: ${tries}`);
            }
            regionCreator.createNewBoard();
            if ( !regionCreator.hasBoard) {
                continue;
            }
            const regions = regionCreator.regions;
            let copy2 = copy.deepcopy();
            copy2.addClues(regions, {
                solve: Normal.solve,
                display: Normal.display,
                isDefault: true,
                isForced: true,
            });
            copy2.updateBoardPreset("solution", regions[0], defaultValues);

            let state = Builder.solution.getEmptyState(copy2);
            if (Solver.countSolutionsBruteforce(state, solutionCount > 1, false) === solutionCount) {
                regsFound = true;
                sudoku.addCustomDisplays(Normal.display, regions);
                sudoku.task = Builder.solution.getEmptyState(sudoku); // an empty grid: every cell can hold any number
                sudoku.hasTask = true;
            }
        }

        return sudoku;
    },

};
