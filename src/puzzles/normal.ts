import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Solver } from "../engine/solver.js";
import { SudokuError } from "../errors.js";
import { Log } from "../log.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { Directions } from "../regions/directions.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Variants } from "../variants/index.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";
import { basic } from "./basic.js";

// Sudokus without variants: tests of remove priorities and bruteforce, sudokus with set givens, irregular sudokus
// by solution count and other tests.
export const NormalPuzzles = {
    _99region33removePrioritiesTest(): Sudoku {
        let sudoku = basic({size: 9, regionType: "region", subHeight: 3, subWidth: 3});

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);
        let removePriorities = ArrayUtils.createArray1dIncremented(area.length, 0, 1);
        sudoku.updateRemovePriority(area, removePriorities);
        Builder.build(sudoku);
        return sudoku;
    },

    _99region33BruteforceTest(): Sudoku {
        let sudoku = new Sudoku(9, 9);

        SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

        let area = Shapes.getRectangle(0, sudoku.width, 9, 9);

        sudoku.updateBoardPreset("solution", area, BinaryUtils.numbersToBinaries32([
            8, 1, 2, 7, 5, 3, 6, 4, 9,
            9, 4, 3, 6, 8, 2, 1, 7, 5,
            6, 7, 5, 4, 9, 1, 2, 8, 3,
            1, 5, 4, 2, 3, 7, 8, 9, 6,
            3, 6, 9, 8, 4, 5, 7, 2, 1,
            2, 8, 7, 1, 6, 9, 5, 3, 4,
            5, 2, 1, 9, 7, 4, 3, 6, 8,
            4, 3, 8, 5, 2, 6, 9, 1, 7,
            7, 9, 6, 3, 1, 8, 4, 5, 2,
        ]))

        sudoku.updateBoardPreset("task", area, [
            1, 0, 0, 0, 0, 0, 0, 0, 0,
            0, 0, 1, 1, 0, 0, 0, 0, 0,
            0, 1, 0, 0, 1, 0, 1, 0, 0,
            0, 1, 0, 0, 0, 1, 0, 0, 0,
            0, 0, 0, 0, 1, 1, 1, 0, 0,
            0, 0, 0, 1, 0, 0, 0, 1, 0,
            0, 0, 1, 0, 0, 0, 0, 1, 1,
            0, 0, 1, 1, 0, 0, 0, 1, 0,
            0, 1, 0, 0, 0, 0, 1, 0, 0,
        ])

        sudoku.updateLevels({solver: "bruteforce"});
        Builder.build(sudoku);
        return sudoku;
    },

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

    testing(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
        const extraRegions = [
            [3, 4, 11, 12, 19, 20, 27, 28, 36],
            [13, 14, 21, 22, 29, 30, 37, 38, 46],
            [34, 42, 43, 50, 51, 58, 59, 66, 67],
            [44, 52, 53, 60, 61, 68, 69, 76, 77]
        ];
        sudoku.addClues(extraRegions, {
            solve: Normal.solve,
            display: Display.region.extraRegion.display,
            isDefault: true,
            isForced: true,
        });
        sudoku.updateBoardPreset("solution", [0, 1, 2, 3, 4, 5, 6, 7, 8, 72, 73, 74, 75, 76, 77, 78, 79, 80],
            [1, 2, 4, 8, 16, 32, 64, 128, 256, 8, 4, 1, 256, 2, 64, 16, 32, 128]);

        sudoku.updateBuilderTries(10000, 1, 10000);
        Builder.build(sudoku);

        return sudoku;
    },

    nonstandardLines(): Sudoku {
        let sudoku = new Sudoku(9, 9);
        const fullBinary = 511
        const lines: [number, number, number][] = [ // from, length, direction
            [0, 9, Directions.RIGHT], [9, 9, Directions.RIGHT], [18, 9, Directions.RIGHT],
            [54, 9, Directions.RIGHT], [63, 9, Directions.RIGHT], [72, 9, Directions.RIGHT],
            [0, 9, Directions.DOWN], [1, 9, Directions.DOWN], [2, 9, Directions.DOWN],
            [6, 9, Directions.DOWN], [7, 9, Directions.DOWN], [8, 9, Directions.DOWN],
            [9, 8, Directions.DOWN_RIGHT], [0, 9, Directions.DOWN_RIGHT], [1, 8, Directions.DOWN_RIGHT],
            [63, 8, Directions.UP_RIGHT], [72, 9, Directions.UP_RIGHT], [73, 8, Directions.UP_RIGHT],
        ]

        const area = Shapes.getRectangle(0, sudoku.width, sudoku.height, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, fullBinary);
        sudoku.addCustomDisplay(Display.border.displayArea, area);

        const gridlines = lines.map(([from, length, dir]) => Shapes.getStraightLineByDirection(from, sudoku.width, length, dir))
        sudoku.addClues(gridlines, {
            solve: Normal.solve,
            display: Display.line.diagonal.display,
            isDefault: true,
            isForced: true,
        })

        const regions = Shapes.getRegionsForRectangle(area, 3, 3);
        sudoku.addClues(regions, {
            solve: Normal.solve,
            display: Normal.display,
            isDefault: true,
            isForced: true,
        })

        sudoku.updateGivens("binaries", 35, null)
        sudoku.updateLevels({normal: "nakedSingles"})

        sudoku.updateBuilderTries(10000, 100, 100000);
        Builder.build(sudoku);

        return sudoku;
    },
};
