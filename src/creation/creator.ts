import { Palindrome } from "../constraints/line/palindrome.js";
import { Skyscraper } from "../constraints/line/skyscraper.js";
import { XLoopLengths } from "../constraints/line/xLoopLengths.js";
import { XSkyscraperVisible } from "../constraints/line/xSkyscraperVisible.js";
import { Consecutive } from "../constraints/pair/consecutive.js";
import { Nonconsecutive } from "../constraints/pair/nonconsecutive.js";
import { Killer } from "../constraints/region/killer.js";
import { Normal } from "../constraints/region/normal.js";
import { Renban } from "../constraints/region/renban.js";
import { Builder } from "../engine/builder.js";
import { Solver } from "../engine/solver.js";
import { Sudoku } from "../model/sudoku.js";
import { SudokuUtils } from "../model/sudokuUtils.js";
import { RegionUtils } from "../regions/regionUtils.js";
import { Display } from "../rendering/display.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Variants } from "../variants/index.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

export class Creator {
    // GET

    public static get = {

        skyscraper: {
            nonconsecutiveHints66region23(): Sudoku {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "mrakodrapy s nesouslednými nápovědami";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height - 1, 1, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solve,
                    display: Skyscraper.display,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: skyscraperHintPoss});

                let nonconsecRegs = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 14], [14, 21], [21, 28], [28, 35], [35, 42]];
                sudoku.addClues(nonconsecRegs, {
                    solve: Nonconsecutive.solve,
                    isDefault: true,
                    isForced: true,
                });

                sudoku.updateBoardPreset("solution", [0], 14);
                Builder.build(sudoku);
                return sudoku;
            },

            recursionTopLeft66region23(): Sudoku {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "rekurzivní mrakodrapy nahoře vlevo";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solve,
                    display: Skyscraper.display,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: skyscraperHintPoss});
                skyscraperRegs = [[1, 2, 3, 4, 5, 6], [7, 14, 21, 28, 35, 42]];
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solveDigitsRepeat,
                    display: Skyscraper.displayForRecursion,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                    hintPos: 0,
                });

                sudoku.updateBoardPreset("solution", [0], 14);
                // sudoku.updateBoardPreset("task", [0, 1, 2, 3, 4, 5, 6, 7, 14, 21, 28, 35, 42], 0);
                Builder.build(sudoku);
                return sudoku;
            },

            recursion99region33(): Sudoku {
                let sudoku = new Sudoku(11, 11);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 511);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, [1, 1], 9, 9, 3, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solve,
                    display: Skyscraper.display,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: skyscraperHintPoss});
                skyscraperRegs = [
                    [11, 22, 33, 44, 55, 66, 77, 88, 99], [1, 2, 3, 4, 5, 6, 7, 8, 9],
                    [9, 8, 7, 6, 5, 4, 3, 2, 1], [21, 32, 43, 54, 65, 76, 87, 98, 109],
                    [109, 98, 87, 76, 65, 54, 43, 32, 21], [119, 118, 117, 116, 115, 114, 113, 112, 111],
                    [111, 112, 113, 114, 115, 116, 117, 118, 119], [99, 88, 77, 66, 55, 44, 33, 22, 11]
                ];
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solveDigitsRepeat,
                    display: Skyscraper.displayForRecursion,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: [0, 0, 10, 10, 120, 120, 110, 110]});
                sudoku.updateBoardPreset("solution", skyscraperHintPoss, 127);
                sudoku.updateBoardPreset("solution", [0, 10, 110, 120], 126);
                Builder.build(sudoku);
                return sudoku;
            },

            recursion66region23(): Sudoku {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solve,
                    display: Skyscraper.display,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: skyscraperHintPoss});
                skyscraperRegs = [[8, 16, 24, 32, 40, 48], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [15, 23, 31, 39, 47, 55],
                    [55, 47, 39, 31, 23, 15], [62, 61, 60, 59, 58, 57], [57, 58, 59, 60, 61, 62], [48, 40, 32, 24, 16, 8]];
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solveDigitsRepeat,
                    display: Skyscraper.displayForRecursion,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: [0, 0, 7, 7, 63, 63, 56, 56]});
                // sudoku.updateBoardPreset("solution", [0, 7, 56, 63], 14);
                // sudoku.updateGivens("binaries", null, 4);
                // sudoku.updateBoardPreset("task", [0, 1, 2, 3, 4, 5, 6, 7, 14, 21, 28, 35, 42], 0);
                Builder.build(sudoku);
                return sudoku;
            },

            recursion44region22(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 15);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);

                SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solve,
                    display: Skyscraper.display,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: skyscraperHintPoss});
                skyscraperRegs = [[6, 12, 18, 24], [1, 2, 3, 4], [4, 3, 2, 1], [11, 17, 23, 29],
                    [29, 23, 17, 11], [34, 33, 32, 31], [31, 32, 33, 34], [24, 18, 12, 6]];
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solveDigitsRepeat,
                    display: Skyscraper.displayForRecursion,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: [0, 0, 5, 5, 35, 35, 30, 30]});
                // sudoku.updateBoardPreset("solution", [0, 7, 56, 63], 14);
                sudoku.updateGivens("binaries", null, 2);
                Builder.build(sudoku);
                return sudoku;
            },

            renbanRegionsInHintsRecursion66region23(): Sudoku {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "renban rekurzivní mrakodrapy";

                let allArea = RegionUtils.getRectangle(0, sudoku.width, 8, 8);
                sudoku.updateBoardPreset("fullBinary", allArea, 63);

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                sudoku = Variants.add(sudoku, "skyscraper", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: true});

                let skyscraperRegs = [[8, 16, 24, 32, 40, 48], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [15, 23, 31, 39, 47, 55],
                    [55, 47, 39, 31, 23, 15], [62, 61, 60, 59, 58, 57], [57, 58, 59, 60, 61, 62], [48, 40, 32, 24, 16, 8]];
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solveDigitsRepeat,
                    display: Skyscraper.displayForRecursion,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: [0, 0, 7, 7, 63, 63, 56, 56]});

                sudoku.updateBuilderTries(5, 1, 10);
                let triesLeft = 1000;
                sudoku.hasTask = false;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let renbanRegions = RegionUtils.getRenbanRegionsForArea(allArea, sudoku.width, 4, 6, 3, false);
                    if (renbanRegions !== null) {
                        sudoku.addClues(renbanRegions, {
                            solve: Renban.solve,
                            display: Renban.displayGreyBackground,
                            isDefault: true,
                            isForced: true,
                        });
                        Builder.build(sudoku);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasTask) {
                    console.log("  renban region creation was unsuccessful");
                }
                return sudoku;
            },
        },

        xSkyscraperVisible: {
            noClues77IrregularRegionDiagonalBruteforce(): Sudoku {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 7, 7);

                SudokuUtils.addNonRegionSudoku(sudoku, 127, [1, 1], 7, 7);

                let diagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7);
                sudoku.addClues(diagonals, {
                    solve: Normal.solve,
                    levels: {normal: "triples"},
                    display: Display.line.diagonal.display,
                    isDefault: true,
                    isForced: true,
                });

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let allDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7, RegionUtils.ALL_DIRS_DIAGONAL);
                xSkyscraperRegs = xSkyscraperRegs.concat(allDiagonals);
                sudoku.addClues(xSkyscraperRegs, {
                    solve: XSkyscraperVisible.solve,
                    display: XSkyscraperVisible.display,
                    isDefault: false,
                    isForced: true,
                    hasHint: true,
                });

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(5, 1, 50);
                sudoku.updateLevels({solver: "bruteforce"});

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 7, 7, 7);
                regCreator.createNewRegionSizes();
                SudokuUtils.buildSudokuSolutionWithIrregularRegions(sudoku, regCreator, 1000, {
                    solve: Normal.solve,
                    levels: {normal: "triples"},
                    display: Normal.display,
                    isDefault: true,
                    isForced: true,
                });

                sudoku.updateBuilderTries(100, 2, 200);
                Builder.build(sudoku);
                return sudoku;
            },

            topLeft66region23(): Sudoku {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.UP | RegionUtils.LEFT});

                Builder.build(sudoku);
                return sudoku;
            },

            noClues66IrregularRegion(): Sudoku {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 63, [1, 1], 6, 6);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_4});

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(2000, 1, 2000);

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 6, 6, 6);
                regCreator.createNewRegionSizes();
                SudokuUtils.buildSudokuSolutionWithIrregularRegions(sudoku, regCreator, 200, {
                    solve: Normal.solve,
                    levels: {normal: "triples"},
                    display: Normal.display,
                    isDefault: true,
                    isForced: true,
                });

                Builder.build(sudoku);
                return sudoku;
            },

            noClues66region23Diagonal(): Sudoku {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                sudoku = Variants.add(sudoku, "diagonal", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, noGivens: true});
                sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 6, width: 6, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_8});

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(3000, 1, 3000);
                Builder.build(sudoku);
                return sudoku;
            },

            noClues55(): Sudoku {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 31, [1, 1], 5, 5);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 5, 5);
                sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 5, width: 5, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_4});

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(1000, 1, 1000);
                Builder.build(sudoku);
                return sudoku;
            },

            noClues55Diagonal(): Sudoku {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 31, [1, 1], 5, 5);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 5, 5);
                sudoku = Variants.add(sudoku, "diagonal", {area, height: 5, width: 5, normalRegions, digitsRepeat: false, noGivens: true});
                sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 5, width: 5, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_8});

                sudoku.updateBoardPreset("task", area, 0);
                Builder.build(sudoku);
                return sudoku;
            },

            noClues44region22(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4)
                sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 4, width: 4, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_4});

                sudoku.updateBoardPreset("task", area, 0);
                Builder.build(sudoku);
                return sudoku;
            },

            noClues44(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 15, [1, 1], 4, 4);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);
                sudoku = Variants.add(sudoku, "xSkyscraperVisible", {area, height: 4, width: 4, normalRegions, digitsRepeat: false, hasHintPos: false, directions: RegionUtils.ALL_DIRS_4});

                sudoku.updateBoardPreset("task", area, 0);
                Builder.build(sudoku);
                return sudoku;
            },

            quadrupleSkyscraperRecursionQuadruple66region23(): Sudoku {
                let sudoku = new Sudoku(10, 10);
                sudoku.name = "X viditelné mrakodrapy platící i na rekurzivní mrakodrapy";

                let sudokuArea = RegionUtils.getRectangle([2, 2], sudoku.width, 6, 6);
                let hintArea = RegionUtils.getRectangle([1, 1], sudoku.width, 8, 8);
                sudoku.updateBoardPreset("fullBinary", hintArea, 63);

                sudoku.updateGivens("binaries", null, 5);
                // sudoku.updateBoardPreset("task", hintArea, 0);

                SudokuUtils.addRegionSudoku(sudoku, 63, [2, 2], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(sudokuArea, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solve,
                    display: Skyscraper.display,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: skyscraperHintPoss});
                skyscraperRegs = [
                    RegionUtils.getStraightLineByDirection([1, 2], sudoku.width, 6, RegionUtils.RIGHT),
                    RegionUtils.getStraightLineByDirection([1, 7], sudoku.width, 6, RegionUtils.LEFT),
                    RegionUtils.getStraightLineByDirection([2, 8], sudoku.width, 6, RegionUtils.DOWN),
                    RegionUtils.getStraightLineByDirection([7, 8], sudoku.width, 6, RegionUtils.UP),
                    RegionUtils.getStraightLineByDirection([8, 2], sudoku.width, 6, RegionUtils.RIGHT),
                    RegionUtils.getStraightLineByDirection([8, 7], sudoku.width, 6, RegionUtils.LEFT),
                    RegionUtils.getStraightLineByDirection([2, 1], sudoku.width, 6, RegionUtils.DOWN),
                    RegionUtils.getStraightLineByDirection([7, 1], sudoku.width, 6, RegionUtils.UP),
                ];
                skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(skyscraperRegs, {
                    solve: Skyscraper.solveDigitsRepeat,
                    display: Skyscraper.displayForRecursion,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                }, {hintPos: skyscraperHintPoss});

                let xRegs = RegionUtils.getGridlinesForArea(hintArea, sudoku.width, RegionUtils.ALL_DIRS_4);
                let xDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 8, 8, RegionUtils.ALL_DIRS_DIAGONAL);
                xRegs = xRegs.concat(xDiagonals);
                sudoku.addClues(xRegs, {
                    solve: XSkyscraperVisible.solveDigitsRepeat,
                    display: XSkyscraperVisible.display,
                    isDefault: false,
                    isForced: true,
                    hasHint: true,
                });

                Builder.build(sudoku);
                return sudoku;
            },
        },

        xLoopLengths: {
            functions: {
                addNextCycle(sizeLeft: number, nextSize: number, hint: number[], hints: string[]): void {
                    if (sizeLeft === 0) {
                        hints.push(hint.join(" "));
                        return;
                    }
                    for (let i = nextSize; i < sizeLeft + 1; i++) {
                        hint.push(i);
                        Creator.get.xLoopLengths.functions.addNextCycle(sizeLeft - i, i, hint, hints);
                        hint.pop();
                    }
                },

                addSingle(size: number, hints: string[], sudokus: Sudoku[], fullBinary: number): void {
                    for (let i = 0; i < hints.length; i++) {
                        let hint: string = hints[i];
                        let sudoku = new Sudoku(1, size + 1);
                        let line = ArrayUtils.createArray1dIncremented(size, 1, 1);
                        sudoku.addClue(line, {
                            solve: XLoopLengths.solve,
                            display: XLoopLengths.display,
                            isDefault: true,
                            isForced: true,
                            hasHint: true,
                            defaultHintValues: [hint],
                        });
                        sudoku.addCustomDisplay(Display.border.displayArea, line);

                        sudoku.updateBoardPreset("fullBinary", line, fullBinary);

                        sudoku.solution = Builder.solution.getEmptyState(sudoku);
                        Solver.solve(sudoku.solution, {solver: "bruteforce", normal: "singles"});
                        sudokus.push(sudoku);
                    }
                },

                addDouble(size: number, hints: string[], sudokus: Sudoku[], fullBinary: number, firstToTry: number[], printAll: boolean): void {
                    for (let i = 0; i < hints.length; i++) {
                        console.log("next hint", hints[i]);
                        for (let j = i; j < hints.length; j++) {
                            let firstHint: string = hints[i];
                            let secondHint: string = hints[j];
                            let sudoku = new Sudoku(1, size + 2);
                            let firstLine = ArrayUtils.createArray1dIncremented(size, 1, 1);
                            let secondLine = ArrayUtils.createArray1dIncremented(size, size, -1);

                            sudoku.addClues([firstLine, secondLine], {
                                solve: XLoopLengths.solve,
                                display: XLoopLengths.display,
                                isDefault: true,
                                isForced: true,
                                hasHint: true,
                            }, {defaultHintValues: [[firstHint], [secondHint]]});
                            sudoku.addClue(firstLine, {
                                solve: Normal.solve,
                                display: Display.none,
                                isDefault: true,
                                isForced: true,
                            })

                            sudoku.addCustomDisplay(Display.border.displayArea, firstLine);

                            sudoku.updateBoardPreset("fullBinary", firstLine, fullBinary);
                            sudoku.updateLevels({solver: "bruteforce"});

                            let copy = sudoku.deepcopy();
                            for (let k = 0; k < firstToTry.length; k++) {
                                sudoku = copy.deepcopy();
                                sudoku.updateBoardPreset("solution", [1], firstToTry[k]);
                                sudoku.solution = Builder.solution.getEmptyState(sudoku);
                                Solver.solve(sudoku.solution, {solver: "bruteforce", normal: "singles"});
                                let solutionCount = Solver.countSolutionsUnsolved(sudoku.solution, {solver: "bruteforce", normal: "singles"});
                                if (solutionCount === 0) {
                                    continue;
                                }
                                if ( !printAll) {
                                    let boardIsNotSolved = true;
                                    let boardHasValuableBinary = false;
                                    let fullBitCount = BinaryUtils.countBits32(fullBinary);
                                    let allOnes = true;
                                    for (let i = 0; i < size; i++) {
                                        let binary = <number>sudoku.solution.board[i + 1];
                                        let bitCount = BinaryUtils.countBits32(binary);
                                        if (binary !== fullBinary) {
                                            boardIsNotSolved = false;
                                        }
                                        if (fullBitCount > 1 && fullBitCount - bitCount > 2) {
                                            boardHasValuableBinary = true;
                                        }
                                        if (bitCount > 1) {
                                            allOnes = false;
                                        }
                                    }
                                    if ((boardIsNotSolved || !boardHasValuableBinary) && size > 2 || allOnes) {
                                        continue;
                                    }
                                }
                                sudokus.push(sudoku);
                            }
                        }
                    }
                    for (let i = 0; i < hints.length; i++) {
                    }
                },
            },

            getHintCombinations(size: number, getSingle: boolean, getDouble: boolean, tryInitial: boolean, printAll: boolean): Sudoku[] {
                if (size < 2) {
                    throw "Can't call getHintCombinations in xLoopLengths function with size smaller than 2.";
                }
                let _this = Creator.get.xLoopLengths.functions;
                let hints: string[] = [];
                _this.addNextCycle(size, 1, [], hints);

                let sudokus: Sudoku[] = [];
                let fullBinary = (1 << size) - 1;
                if (getSingle) {
                    _this.addSingle(size, hints, sudokus, fullBinary);
                }
                if (getDouble) {
                    let firstToTry = [fullBinary];
                    if (tryInitial) {
                        firstToTry = [BinaryUtils.getFirstBit(fullBinary), BinaryUtils.getFirstBit(fullBinary) << 1, BinaryUtils.getLastBit(fullBinary)];
                    }
                    _this.addDouble(size, hints, sudokus, fullBinary, firstToTry, printAll);
                }

                return sudokus;
            },
        },

        nonconsecutive: {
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let orthogonalRegs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.RIGHT);
                sudoku.addClues(orthogonalRegs, {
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let sudokuRegions = RegionUtils.getRegionsForRectangle(area, 2, 3);
                let orthogonalRegs = RegionUtils.getNeighborPairsForRegions(sudokuRegions, sudoku.width);
                sudoku.addClues(orthogonalRegs, {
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let diagonalPairs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT | RegionUtils.DOWN_LEFT);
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let diagonalPairs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT | RegionUtils.DOWN_LEFT);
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let diagonalPairs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT);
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let diagonalPairs = RegionUtils.getNeighborPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT);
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let pairs = RegionUtils.getPairsForVariantForArea(area, sudoku.width, RegionUtils.PAIR_VARIANTS.camel);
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let pairs = RegionUtils.getPairsForVariantForArea(area, sudoku.width, RegionUtils.PAIR_VARIANTS.camel);
                sudoku.addClues(pairs, {
                    solve: Nonconsecutive.solveDigitsRepeat,
                    isDefault: true,
                    isForced: true,
                });

                sudoku.updateBuilderTries(10000, 1, 10000);
                Builder.build(sudoku);
                return sudoku;
            },
        },

        consecutive: {
            line66region23(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "sousledné na čáře";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                sudoku.updateBuilderTries(10, 10, 100);
                let snakes: number[][] = [];
                let copy = sudoku.deepcopy();
                let triesLeft = 10000;
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    triesLeft--;
                    sudoku = copy.deepcopy();
                    snakes = RegionUtils.getLinesForArea(area, sudoku.width, RegionUtils.TURNABILITY._0 | RegionUtils.TURNABILITY._45, 15, 25, 1);
                    if (snakes[0].length < 15) {
                        continue;
                    }
                    let pairs = [];
                    for (let i = 0; i < snakes.length; i++) {
                        for (let j = 0; j < snakes[i].length - 1; j++) {
                            pairs.push([snakes[i][j], snakes[i][j + 1]]);
                        }
                    }
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku,
                        normalRegions,
                        false,
                        true,
                        Consecutive.solve,
                        Consecutive.solveDigitsRepeat,
                        pairs,
                        {
                            isDefault: true,
                            isForced: true,
                            hasHint: true,
                            defaultHintValues: [1],
                        }
                    );
                    for (let i = 0; i < snakes.length; i++) {
                        sudoku.addCustomDisplay(Display.line.sequence.display, snakes[i]);
                        sudoku.updateBoardPreset("task", snakes[i], 0);
                    }
                    sudoku.updateGivens("binaries", null, 3);
                    Builder.build(sudoku);
                }

                return sudoku;
            },

            line99region33(): Sudoku {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "sousledné na čáře";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                sudoku.updateBuilderTries(5, 1, 5);
                let snakes: number[][] = [];
                let copy = sudoku.deepcopy();
                let triesLeft = 10000;
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    triesLeft--;
                    sudoku = copy.deepcopy();
                    snakes = RegionUtils.getLinesForArea(area, sudoku.width, RegionUtils.TURNABILITY._0 | RegionUtils.TURNABILITY._45, 15, 20, 2);
                    if ((snakes[0].length < 15 || snakes[1].length < 15) ) {
                        continue;
                    }
                    let pairs = [];
                    for (let i = 0; i < snakes.length; i++) {
                        for (let j = 0; j < snakes[i].length - 1; j++) {
                            pairs.push([snakes[i][j], snakes[i][j + 1]]);
                        }
                    }
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku,
                        normalRegions,
                        false,
                        true,
                        Consecutive.solve,
                        Consecutive.solveDigitsRepeat,
                        pairs,
                        {
                            isDefault: true,
                            isForced: true,
                            hasHint: true,
                            defaultHintValues: [1],
                        }
                    );
                    for (let i = 0; i < snakes.length; i++) {
                        sudoku.addCustomDisplay(Display.line.sequence.display, snakes[i]);
                        sudoku.updateBoardPreset("task", snakes[i], 0);
                    }
                    Builder.build(sudoku);
                }

                return sudoku;
            },
        },

        palindrome: {
            longestTry66region23(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "palindrom";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                sudoku.updateBuilderTries(1, null, null);
                sudoku.hasSolution = false;
                let triesLeft = 1000000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let length = 36;
                    let palindromeLine = RegionUtils.getPalindromeLineForArea(area, sudoku.width, normalRegions, length);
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
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                sudoku.updateBuilderTries(1, null, null);
                sudoku.hasSolution = false;
                let triesLeft = 1000000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let length = 35;
                    let palindromeLine = RegionUtils.getPalindromeLineForArea(area, sudoku.width, normalRegions, length);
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
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                sudoku.updateBuilderTries(1, null, null);
                sudoku.hasSolution = false;
                let triesLeft = 100000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let length = 31;
                    let palindromeLine = RegionUtils.getPalindromeLineForArea(area, sudoku.width, normalRegions, length);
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
                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                sudoku.updateBuilderTries(5, null, null);
                sudoku.hasSolution = false;
                let triesLeft = 5000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let length = 46;
                    let palindromeLine = RegionUtils.getPalindromeLineForArea(area, sudoku.width, normalRegions, length);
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
        },

        killer: {
            noClues99IrregularRegion(): Sudoku {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addNormalRegions(sudoku, 0, 511, 9, 9, "irregular");

                sudoku.updateBoardPreset("task", area, 0);

                let triesLeft = 1000;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 2, 5);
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(50, 1, 50);

                let triesLeft = 100;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 2, 5);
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
                    let killerRegions = RegionUtils.getKillerRegionsForArea(killerArea, sudoku.width, 2, 5);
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

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                sudoku.updateBuilderTries(50, 10, 500);
                sudoku.updateGivens("binaries", null, 10)

                let triesLeft = 100;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let regionsBefore = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 1, 5, 0.3);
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
        },

        renban: {
            custom66region23(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "renban";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let renbanRegions = [[0, 1, 6], [29, 34, 35], [4, 5, 11], [24, 30, 31]];
                sudoku.addClues(renbanRegions, {
                    solve: Renban.solve,
                    display: Renban.displayGreyBackground,
                    isDefault: true,
                    isForced: true,
                });
                let renbanCells = renbanRegions[0].concat(renbanRegions[1], renbanRegions[2], renbanRegions[3]);

                sudoku.updateBoardPreset("task", renbanCells, 0);
                sudoku.updateGivens("binaries", null, 4);
                sudoku.updateBuilderTries(100, 10, 1000);
                Builder.build(sudoku);
                return sudoku;
            },
        },
    }
}