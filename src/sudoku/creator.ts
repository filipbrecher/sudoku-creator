import { Builder } from "../engine/builder.js";
import { Solver } from "../engine/solver.js";
import { State } from "../model/state.js";
import { Sudoku } from "../model/sudoku.js";
import { BasicRuleType, ClueDisplay, ClueSolve, FourConnectDataType, FourConnectSudokuType, InsideRuleType, NormalRegionType, OutsideRuleType } from "../model/types.js";
import { RegionUtils } from "../regions/regionUtils.js";
import { Display } from "../rendering/display.js";
import { Renderer } from "../rendering/renderer.js";
import { Style } from "../rendering/style.js";
import { Rule } from "../rules/rule.js";
import { Solve } from "../rules/solve.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { GraphicUtils } from "../utils/graphicUtils.js";
import { SudokuUtils } from "../utils/sudokuUtils.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

export class Creator {
    private _sudokus: Sudoku[] = [];
    public set nextSudoku(sudoku: Sudoku) {
        this._sudokus.push(sudoku);
    }

    private _dimensions: ({height: number | null, width: number | null} | null)[] = [];
    public setLastDimensions(count: number, height: number | null, width: number | null): void {
        if (this._dimensions.length + count > this._sudokus.length) {
            throw `CreatorError: Can't set last dimensions for ${count} last sudokus because some of them are already set.`;
        }
        while (this._dimensions.length < this._sudokus.length - count) {
            this._dimensions.push(null);
        }
        for (let i = 0; i < count; i++) {
            this._dimensions.push({height, width});
        }
    }

    private _relativeSizes: ({height: number, width: number} | null)[] = [];
    public setLastRelativeSizes(count: number, relativeSize: {height: number, width: number}): void {
        if (this._relativeSizes.length + count > this._sudokus.length) {
            throw `CreatorError: Can't set last dimensions for ${count} last sudokus because some of them are already set.`;
        }
        while (this._relativeSizes.length < this._sudokus.length - count) {
            this._relativeSizes.push(null);
        }
        for (let i = 0; i < count; i++) {
            this._relativeSizes.push(relativeSize);
        }
    }


    constructor() {
    }

    // PRINTING

    private static printState(
        state: State, height: number | null, width: number | null, relativeSize: {height: number, width: number} | null,
        printName: boolean, nameSize: number | null
    ): void {
        Renderer.renderStandardized(state, height, width, relativeSize, printName, nameSize);
    }

    public printOnce(printSolution: boolean, printTask: boolean, printName: boolean = true, nameSize: number | null = null): void {
        for (let j = 0; j < this._sudokus.length; j++) {
            let sudoku = this._sudokus[j];
            if ( !sudoku.hasTask) {
                continue;
            }
            let height = null;
            let width = null;
            if (j < this._dimensions.length && this._dimensions[j] !== null) {
                height = this._dimensions[j]!.height;
                width = this._dimensions[j]!.width;
            }
            let relativeSize = (j < this._relativeSizes.length) ? this._relativeSizes[j] : null;
            if (printSolution) {
                Creator.printState(sudoku.solutionWithTaskClues, height, width, relativeSize, printName, nameSize);
            }
            if (printTask) {
                Creator.printState(sudoku.task, height, width, relativeSize, printName, nameSize);
            }
        }
    }

    public printInBatches(copyCount: number, printSolution: boolean, printName: boolean = true, nameSize: number | null = null): void {
        if (printSolution) {
            this.printOnce(true, false, printName, nameSize);
        }
        for (let i = 0; i < copyCount; i++) {
            if (printSolution || i !== 0) {
                Renderer.addPageBreak();
            }
            this.printOnce(false, true, printName, nameSize);
        }
    }

    public printDimensionsTest(printName: boolean = false, nameSize: number | null = null): void {
        let relativeSizes: ({height: number, width: number} | null)[] = [
            null, {height: 1, width: 2}, {height: 2, width: 1},
        ];
        for (let i = 0; i < this._sudokus.length; i++) {
            let sudoku = this._sudokus[i];
            for (let j = 0; j < relativeSizes.length; j++) {
                let relativeSize = relativeSizes[j];
                Renderer.render(sudoku.task, 21*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 20*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 19*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 15*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 14*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 50, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 700, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 300, 299, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 299, 300, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 300, 200, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 300, 100, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 700, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 271, 300, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 269, 300, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 200, 300, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 100, 300, relativeSize, printName, nameSize);
            }
        }
    }

    public logInConsole(): void {
        for (let i = 0; i < this._sudokus.length; i++) {
            let sudoku = this._sudokus[i];
            console.log("");
            console.log("NEXT SUDOKU");

            console.log("--solution");
            console.log(sudoku.solution.board);
            console.log("--task");
            console.log(sudoku.task.board);

            console.log("--clues hints")
            let cluesArePresent = sudoku.task.cluesArePresent;
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = sudoku.clues[i];
                let hint = sudoku.task.hints[i];
                if (cluesArePresent[i] && clue.hasHint) {
                    if (hint === null) {
                        throw "CreatorLogInConsoleError: Clue has hint but hint in task.hints is null.";
                    }
                    console.log("  ---value:", hint.getHintValues(sudoku.task.board, clue.hintPos));
                    console.log("     region", clue.region);
                    console.log("");
                }
            }
        }
    }


    // RESET

    public resetSudokus(): void {
        this._sudokus = [];
        this._dimensions = [];
        this._relativeSizes = [];
    }

    // GET

    public static get = {
        testing: {
            _44region22(): Sudoku {
                let sudoku = new Sudoku(6, 6);

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, area, 4, 4, normalRegions, "sum", false, true);
                // sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 4, 4, normalRegions, "firstSeenEvenFirstOdd", false, false, null, true);

                sudoku.addCustomDisplay(Display.custom.testing.displayLine, [7]);
                sudoku.updateBoardPreset("task", [7], 0);
                sudoku.updateFlags("solver", Solver.flags.CHILD_STRATEGY);

                Builder.build(sudoku);
                return sudoku;
            },

            _66Irreg(): Sudoku {
                let sudoku = new Sudoku(6, 6);

                SudokuUtils.addNonRegionSudoku(sudoku, 63, 0, 6, 6);

                let regions: number[][] = [[], [], [], [], [], []];
                let board = [
                    0, 1, 2, 2, 2, 2,
                    0, 1, 1, 1, 1, 2,
                    0, 0, 0, 1, 3, 2,
                    0, 4, 4, 3, 3, 5,
                    4, 4, 3, 3, 5, 5,
                    4, 4, 3, 5, 5, 5,
                ];
                for (let i = 0; i < sudoku.height * sudoku.width; i++) {
                    regions[board[i]].push(i);
                }
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.region.normal.display,
                    true,
                    true,
                    regions,
                    false
                )

                sudoku.addClue(
                    Solve.region.clone.solve,
                    null,
                    Display.none,
                    true,
                    true,
                    [8, 21, 21, 28],
                    false
                )

                sudoku.updateGivens("binaries", null, 3);
                sudoku.updateBoardPreset("task", [8, 21, 28, 14], 0);
                sudoku.updateBoardPreset("task", [12, 30], 1);

                sudoku.updateBuilderTries(1000, 20, 20000);
                Builder.build(sudoku);
                return sudoku;
            },

            idBackground(size: number, width: number | null = null, subHeight: number | null = null, subWidth: number | null = null): Sudoku {
                if (width === null) {
                    width = size;
                }
                if (size < 1 || width < 1) {
                    throw "Can not generate sudoku of size/width smaller than 1 for testing.idBackground";
                }
                size = Math.floor(size);
                let sudoku = new Sudoku(size, width);

                let area = RegionUtils.getRectangle(0, sudoku.width, size, width);

                sudoku.addBinaryDisplay(Display.binary.testing.displayIdText, area);
                sudoku.addCustomDisplay(Display.border.displayArea, area);
                if (subHeight !== null && subWidth !== null) {
                    let regions = RegionUtils.getRegionsForRectangle(area, subHeight, subWidth);
                    sudoku.addCustomDisplays(Display.region.normal.display, regions);
                }

                sudoku.hasTask = true;
                return sudoku;
            },

            onlyOutline(size: number, width: number | null = null, subHeight: number | null = null, subWidth: number | null = null): Sudoku {
                if (width === null) {
                    width = size;
                }
                if (size < 1 || width < 1) {
                    throw "Can not generate sudoku of size/width smaller than 1 for testing.idBackground";
                }
                size = Math.floor(size);
                let sudoku = new Sudoku(size, width);

                let area = RegionUtils.getRectangle(0, sudoku.width, size, width);

                sudoku.addCustomDisplay(Display.border.displayArea, area);
                if (subHeight !== null && subWidth !== null) {
                    let regions = RegionUtils.getRegionsForRectangle(area, subHeight, subWidth);
                    sudoku.addCustomDisplays(Display.region.normal.display, regions);
                }

                sudoku.hasTask = true;
                return sudoku;
            },
        },

        basic(
            size: number,
            binarySize: number[] | number,
            rules: BasicRuleType[] | BasicRuleType | null,
            regionType: NormalRegionType,
            subHeight: number | null = null,
            subWidth: number | null = null,
            noGivens: boolean | null = null,
            outsideCluesAreForced: boolean | null = null,
            doDiagonalOutsideClues: boolean | null = null,
            solutionTries: number | null = null,
            givens: {min: number | null, max: number | null} | number | null = null, // maxGivens by default, you need to use {..} to give min givens
            rFlags: number | null = null, // rule
            sFlags: number | null = null, // solver
            bFlags: number | null = null, // builder
        ): Sudoku {
            if (noGivens === null) {
                noGivens = false;
            }
            if (outsideCluesAreForced === null) {
                outsideCluesAreForced = true;
            }
            if (doDiagonalOutsideClues === null) {
                doDiagonalOutsideClues = false;
            }
            if (solutionTries === null) {
                solutionTries = 200;
            }
            let additionalSize = 0;
            if (rules !== null) {
                if ( !Array.isArray(rules)) {
                    rules = [rules];
                }
                for (let i = 0; i < rules.length; i++) {
                    let rule: any = rules[i];
                    if (Rule.OUTSIDE_RULES.indexOf(rule) !== -1) {
                        additionalSize = 2;
                        break;
                    }
                }
            }
            let sudoku = new Sudoku(size + additionalSize, size + additionalSize);
            sudoku.name = "";
            let from = (additionalSize / 2) * (sudoku.width + 1);
            let area = RegionUtils.getRectangle(from, sudoku.width, size, size);
            let fullBinary: number;
            let digitsRepeat: boolean;
            if (typeof  binarySize === "number") {
                if (binarySize > 31) {
                    throw "Can't create basic sudoku of binarySize bigger than 31.";
                } else if (binarySize < 1) {
                    throw "Can't create basic sudoku of binarySize smaller than 1.";
                }
                fullBinary = (1 << binarySize) - 1;
                digitsRepeat = binarySize < size;
                if (size !== binarySize) {
                    sudoku.name += `(1-${binarySize}) `;
                }
            } else {
                fullBinary = 0;
                if (binarySize.length < 1) {
                    throw "Can't create basic sudoku with no binarySize.";
                }
                for (let i = 0; i < binarySize.length; i++) {
                    if (binarySize[i] > 31) {
                        throw "Can't create basic sudoku of binarySize bigger than 31.";
                    } else if (binarySize[i] < 1) {
                        throw "Can't create basic sudoku of binarySize smaller than 1.";
                    }
                    fullBinary |= 1 << (binarySize[i] - 1);
                }
                sudoku.name += `(${GraphicUtils.getNumberListSortedShort(binarySize)})`;
                digitsRepeat = binarySize.length < size;
            }
            let normalRegions = SudokuUtils.addNormalRegions(sudoku, from, fullBinary, size, size, regionType, subHeight, subWidth, size);

            let noRuleCanHaveNoGivens = true; // no rules are in Rule.CAN_HAVE_NO_GIVENS;
            if (rules !== null) {
                for (let i = 0; i < rules.length; i++) {
                    let nextRule: BasicRuleType = rules[i];
                    let thisNoGivens = noGivens ? Rule.CAN_HAVE_NO_GIVENS.indexOf(nextRule) !== -1 : false;
                    if (thisNoGivens) {
                        noRuleCanHaveNoGivens = false;
                    }
                    if (Rule.INSIDE_RULES.indexOf(<InsideRuleType>nextRule) !== -1) {
                        sudoku = SudokuUtils.addBasicInsideRule(sudoku, area, size, size, normalRegions, <InsideRuleType>nextRule, digitsRepeat, thisNoGivens);
                    } else if (Rule.OUTSIDE_RULES.indexOf(<OutsideRuleType>nextRule) !== -1) {
                        let dirs = doDiagonalOutsideClues ? RegionUtils.ALL_DIRS_8 : RegionUtils.ALL_DIRS_4;
                        if (nextRule === "childSudoku") {
                            dirs &= RegionUtils.RIGHT | RegionUtils.DOWN_RIGHT;
                        } else if (nextRule === "neighbors" || nextRule === "neighbors5" || nextRule === "neighbors4") {
                            dirs &= RegionUtils.RIGHT | RegionUtils.DOWN | RegionUtils.DOWN_RIGHT;
                        }
                        sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, size, size, normalRegions, <OutsideRuleType>nextRule, digitsRepeat, false, dirs, thisNoGivens, outsideCluesAreForced);
                        if (noGivens && nextRule !== "starProduct") {
                            sudoku.updateBoardPreset("task", area, 0);
                        }
                    } else {
                        throw "UnknownRuleType: It is neither INSIDE or OUTSIDE rule: " + nextRule;
                    }
                    if ( !sudoku.hasSolution && SudokuUtils.REQUIRE_HAS_SOLUTION_RULES.indexOf(nextRule) !== -1) {
                        return sudoku;
                    }
                    if ( !sudoku.hasTask && SudokuUtils.REQUIRE_HAS_TASK_RULES.indexOf(nextRule) !== -1) {
                        return sudoku;
                    }
                    if (i !== 0) {
                        sudoku.name += ", ";
                    }
                    sudoku.name += Rule.translateRule(rules[i], "cz");
                }
            }
            if (noGivens && noRuleCanHaveNoGivens) {
                sudoku.updateBoardPreset("task", area, 0);
            }

            if (sudoku.name === "") {
                sudoku.name = null;
            }

            if (bFlags !== null) {
                sudoku.updateFlags("builder", bFlags);
            }
            if (sFlags !== null) {
                sudoku.updateFlags("solver", sFlags);
            }
            if (rFlags !== null) {
                sudoku.updateFlags("rule", rFlags);
            }
            sudoku.updateBuilderTries(solutionTries, 2, 2 * solutionTries);
            const minGivens = (givens === null || typeof givens === "number") ? givens : givens.min;
            const maxGivens = (givens === null || typeof givens === "number") ? givens : givens.max;
            sudoku.updateGivens("binaries", minGivens, maxGivens);
            Builder.build(sudoku);
            if (rules !== null) {
                sudoku.setRenderMargin(SudokuUtils.getRenderMarginsForRules(sudoku, rules));
            }
            return sudoku;
        },

        normal: {
            _99region33removePrioritiesTest(): Sudoku {
                let sudoku = Creator.get.basic(9, 9, null, "region", 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let removePriorities = ArrayUtils.createArray1dIncremented(area.length, 0, 1);
                sudoku.updateRemovePriority(area, removePriorities);
                Builder.build(sudoku);
                return sudoku;
            },

            _99region33BruteforceTest(): Sudoku {
                let sudoku = new Sudoku(9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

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

                sudoku.updateFlags("solver", Solver.flags.BRUTEFORCE);
                Builder.build(sudoku);
                return sudoku;
            },

            withSetGivens(size: number, fullBinary: number, subHeight: number, subWidth: number, isDiagonal: boolean, taskRequire: boolean, taskDefaults: (number | null)[]): Sudoku {
                if (taskDefaults.length !== size**2) {
                    throw "taskDefaults length must be size**2 to generate normal.withSetGivens";
                }
                let sudoku = new Sudoku(size, size);
                if (isDiagonal) {
                    sudoku.name = "diagonální";
                }

                SudokuUtils.addRegionSudoku(sudoku, fullBinary, 0, size, size, subHeight, subWidth);
                let area = RegionUtils.getRectangle(0, sudoku.width, size, size);
                if (isDiagonal) {
                    SudokuUtils.addBasicInsideRule(sudoku, area, size, size, [], "diagonal", false, false);
                }

                sudoku.updateBoardPreset("task", area, taskDefaults);
                sudoku.updateFlags("rule", Rule.flags.NORMAL_TRIPLE);
                if (taskRequire) {
                    sudoku.updateFlags("builder", Builder.flags.TASK_REQUIRE);
                }
                sudoku.updateBuilderTries(10000, 1, 10000);
                Builder.build(sudoku);
                return sudoku;
            },

            irregularBySolutionCount(size: number, solutionCount: number = 1): Sudoku {
                if (size < 2 || size > 30) {
                    throw "irregularBySolutionCount: Size must be between 2 and 30 including";
                } else if (solutionCount < 0) {
                    throw "irregularBySolutionCount: Solution count can't be negative";
                }
                let sudoku = new Sudoku(size, size);
                const fullBinary = (1 << size) - 1;
                const area = RegionUtils.getRectangle(0, size, size, size);

                sudoku.updateBoardPreset("fullBinary", area, fullBinary);
                sudoku.addCustomDisplay(Display.border.displayArea, area);

                SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, 0, size, size);

                let regCreator = new RegionCreator(size**2, size);
                regCreator.forcedRegionSizes = ArrayUtils.createArray1d(size, size);
                regCreator.setRegionConditions();
                regCreator.createNewRegionSizes();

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
                        console.log("size: ", size, "i: ", tries);
                    }
                    regCreator.createNewBoard();
                    if ( !regCreator.hasBoard) {
                        continue;
                    }
                    const regions = regCreator.regions;
                    let copy2 = copy.deepcopy();
                    copy2.addSameCluesDiffRegions(
                        Solve.region.normal.solve,
                        null,
                        Display.region.normal.display,
                        true,
                        true,
                        regions
                    );
                    copy2.updateBoardPreset("solution", regions[0], defaultValues);

                    let state = Builder.solution.getEmptyState(copy2);
                    if (Solver.countSolutionsBruteforce(state, solutionCount > 1, false) === solutionCount) {
                        regsFound = true;
                        sudoku.addCustomDisplays(Display.region.normal.display, regions);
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
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.region.extraRegion.display,
                    true,
                    true,
                    extraRegions
                );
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
                    [0, 9, RegionUtils.RIGHT], [9, 9, RegionUtils.RIGHT], [18, 9, RegionUtils.RIGHT],
                    [54, 9, RegionUtils.RIGHT], [63, 9, RegionUtils.RIGHT], [72, 9, RegionUtils.RIGHT],
                    [0, 9, RegionUtils.DOWN], [1, 9, RegionUtils.DOWN], [2, 9, RegionUtils.DOWN],
                    [6, 9, RegionUtils.DOWN], [7, 9, RegionUtils.DOWN], [8, 9, RegionUtils.DOWN],
                    [9, 8, RegionUtils.DOWN_RIGHT], [0, 9, RegionUtils.DOWN_RIGHT], [1, 8, RegionUtils.DOWN_RIGHT],
                    [63, 8, RegionUtils.UP_RIGHT], [72, 9, RegionUtils.UP_RIGHT], [73, 8, RegionUtils.UP_RIGHT],
                ]

                const area = RegionUtils.getRectangle(0, sudoku.width, sudoku.height, sudoku.width);
                sudoku.updateBoardPreset("fullBinary", area, fullBinary);
                sudoku.addCustomDisplay(Display.border.displayArea, area);

                const gridlines = lines.map(([from, length, dir]) => RegionUtils.getStraightLineByDirection(from, sudoku.width, length, dir))
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.line.diagonal.display,
                    true,
                    true,
                    gridlines
                )

                const regions = RegionUtils.getRegionsForRectangle(area, 3, 3);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.region.normal.display,
                    true,
                    true,
                    regions
                )

                sudoku.updateGivens("binaries", 35, null)
                sudoku.updateFlags("rule", Rule.flags.NAKED_SINGLE | Rule.flags.HIDDEN_SINGLE)

                sudoku.updateBuilderTries(10000, 100, 100000);
                Builder.build(sudoku);

                return sudoku;
            },
        },

        samurai: {
            custom(sudokuRows: number = 2, sudokuColumns: number = 2): Sudoku {
                let fullBinary = 511;
                let sudoku = new Sudoku(12 * sudokuRows - 3, 12 * sudokuColumns - 3);

                for (let i = 0; i < sudokuRows; i++) {
                    for (let j = 0; j < sudokuColumns; j++) {
                        let y = i * 12;
                        let x = j * 12;
                        SudokuUtils.addRegionSudoku(sudoku, fullBinary, [y, x], 9, 9, 3, 3);
                    }
                }
                for (let i = 0; i < sudokuRows - 1; i++) {
                    for (let j = 0; j < sudokuColumns - 1; j++) {
                        let y = i * 12 + 6;
                        let x = j * 12 + 6;
                        SudokuUtils.addRegionSudoku(sudoku, fullBinary, [y, x], 9, 9, 3, 3);
                    }
                }

                Builder.build(sudoku);
                return sudoku;
            },

            _99699(): Sudoku {
                let sudoku = new Sudoku(20, 20);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 11], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [11, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [11, 11], 9, 9, 3, 3);

                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

                sudoku.updateGivens("binaries", null, 85);

                Builder.build(sudoku);
                return sudoku;
            },

            stretched9999(): Sudoku {
                let sudoku = new Sudoku(19, 19);
                sudoku.name = "šedá políčka jsou další sudoku 9x9 s regiony 3x3";

                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 10], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [10, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [10, 10], 9, 9, 3, 3);

                let stretchedArea = RegionUtils.getRectangleStretched([1, 1], sudoku.width, 9, 9, 2, 2);
                sudoku.updateBoardPreset("fullBinary", stretchedArea, 511);
                let stretchedRegions = RegionUtils.getRegionSudokuRegionsForRectangle(stretchedArea, sudoku.width, 3, 3);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    stretchedRegions
                )

                Builder.build(sudoku);
                return sudoku;
            },

            skyscraperMiddleRecursion9999region33(): Sudoku {
                let sudoku = new Sudoku(19, 19);
                sudoku.name = "rekurzivní mrakodrapy uprostřed";

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 10], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [10, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [10, 10], 9, 9, 3, 3);

                let areas = {
                    first: RegionUtils.getRectangle(0, sudoku.width, 9, 9),
                    second: RegionUtils.getRectangle([0, 10], sudoku.width, 9, 9),
                    third: RegionUtils.getRectangle([10, 0], sudoku.width, 9, 9),
                    fourth: RegionUtils.getRectangle([10, 10], sudoku.width, 9, 9),
                }

                let skyscraperRegs = {
                    first: RegionUtils.getGridlinesForArea(areas.first, sudoku.width, RegionUtils.LEFT | RegionUtils.UP),
                    second: RegionUtils.getGridlinesForArea(areas.second, sudoku.width, RegionUtils.UP | RegionUtils.RIGHT),
                    third: RegionUtils.getGridlinesForArea(areas.third, sudoku.width, RegionUtils.DOWN | RegionUtils.LEFT),
                    fourth: RegionUtils.getGridlinesForArea(areas.fourth, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN),
                }
                let allSkyscraperRegs = skyscraperRegs.first.concat(skyscraperRegs.second, skyscraperRegs.third, skyscraperRegs.fourth);
                let hintPoss = RegionUtils.getHintPosForDirectionalRegions(allSkyscraperRegs);
                sudoku.addClues(
                    allSkyscraperRegs.length,
                    Solve.line.skyscraper.solve,
                    null,
                    Display.line.skyscraper.display,
                    true,
                    true,
                    allSkyscraperRegs,
                    true,
                    hintPoss,
                    null
                );

                let secondSkyRegs = [
                    [161, 142, 123, 104, 85, 66, 47, 28, 9],
                    [181, 182, 183, 184, 185, 186, 187, 188, 189],
                    [179, 178, 177, 176, 175, 174, 173, 172, 171],
                    [199, 218, 237, 256, 275, 294, 313, 332, 351]
                ];
                sudoku.addSameCluesDiffRegions(
                    Solve.line.skyscraper.solveDigitsRepeat,
                    null,
                    Display.line.skyscraper.displayForRecursion,
                    true,
                    true,
                    secondSkyRegs,
                    true,
                    180,
                    null
                );

                sudoku.updateBoardPreset("fullBinary", [
                    161, 142, 123, 104, 85, 66, 47, 28, 9,
                    181, 182, 183, 184, 185, 186, 187, 188, 189,
                    179, 178, 177, 176, 175, 174, 173, 172, 171,
                    199, 218, 237, 256, 275, 294, 313, 332, 351
                ], 63);
                sudoku.updateBoardPreset("fullBinary", [180], 30);
                // sudoku.updateGivens("binaries", 85, null);

                Builder.build(sudoku);
                return sudoku;
            },

            _66666region23_32(): Sudoku {
                let sudoku = new Sudoku(14, 14);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 8], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [4, 4], 6, 6, 3, 2);
                SudokuUtils.addRegionSudoku(sudoku, 63, [8, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [8, 8], 6, 6, 2, 3);

                Builder.build(sudoku);
                return sudoku;
            },

            _6666Circle(): Sudoku {
                let sudoku = new Sudoku(14, 14);

                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 4], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [8, 4], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [4, 0], 6, 6, 3, 2);
                SudokuUtils.addRegionSudoku(sudoku, 63, [4, 8], 6, 6, 3, 2);

                Builder.build(sudoku);
                return sudoku;
            },

            _66444Circle(): Sudoku {
                let sudoku = new Sudoku(24, 21);

                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 9], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [4, 6], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [6, 15], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [10, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [11, 14], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [16, 6], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [16, 13], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 15, [4, 13], 4, 4, 2, 2);
                SudokuUtils.addRegionSudoku(sudoku, 15, [8, 4], 4, 4, 2, 2);
                SudokuUtils.addRegionSudoku(sudoku, 15, [15, 3], 4, 4, 2, 2);
                SudokuUtils.addRegionSudoku(sudoku, 15, [20, 10], 4, 4, 2, 2);

                Builder.build(sudoku);
                return sudoku;
            },

            stretched6666(): Sudoku {
                let sudoku = new Sudoku(13, 13);
                sudoku.name = "šedá políčka jsou další sudoku 6x6 se stejnými regiony 2x3";

                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 7], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

                let stretchedArea = RegionUtils.getRectangleStretched([1, 1], sudoku.width, 6, 6, 2, 2);
                sudoku.updateBoardPreset("fullBinary", stretchedArea, 63);
                let stretchedRegions = RegionUtils.getRegionSudokuRegionsForRectangle(stretchedArea, sudoku.width, 2, 3);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    stretchedRegions
                )
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [14, 16, 18, 40, 42, 44]);
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [72, 74, 76, 98, 100, 102]);
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [118, 120, 122, 144, 146, 148]);

                Builder.build(sudoku);
                return sudoku;
            },

            surplusDeficit(): Sudoku {
                let sudoku = new Sudoku(23, 23);
                sudoku.name = "Surplus Deficit Samurai";

                SudokuUtils.addRegionSudoku(sudoku, 2047, [13, 13], 9, 9, 3, 3, null);
                SudokuUtils.addRegionSudoku(sudoku, 1023, [13, 1], 9, 9, 3, 3, null);
                SudokuUtils.addRegionSudoku(sudoku, 511, [7, 7], 9, 9, 3, 3, null);
                SudokuUtils.addRegionSudoku(sudoku, 255, [0, 13], 9, 9, 3, 3, null);
                SudokuUtils.addRegionSudoku(sudoku, 127, [0, 0], 9, 9, 3, 3, null);

                sudoku.updateBuilderTries(10000, 10, 10);
                // sudoku.updateGivens("binaries", 300, null);
                Builder.build(sudoku);
                return sudoku;
            }
        },

        mashup: {
            ultimate16_9_6_4(): Sudoku {
                let sudoku = new Sudoku(40, 40);

                SudokuUtils.addRegionSudoku(sudoku, 65535, [12, 12], 16, 16, 4, 4);

                let ninePos: [number ,number][] = [[6, 6], [5, 26], [26, 5], [25, 25]];
                for (let i = 0; i < ninePos.length; i++) {
                    SudokuUtils.addRegionSudoku(sudoku, 511, ninePos[i], 9, 9, 3, 3);
                }

                let sixPos: [number ,number][] = [
                    [13, 3], [3, 13], [2, 22], [12, 32], [22, 2], [32, 12], [31, 21], [21, 31]
                ];
                let dim: [number, number][] = [
                    [2, 3], [3, 2], [3, 2], [2, 3], [2, 3], [3, 2], [3, 2], [2, 3]
                ]
                for (let i = 0; i < sixPos.length; i++) {
                    SudokuUtils.addRegionSudoku(sudoku, 63, sixPos[i], 6, 6, dim[i][0], dim[i][1]);
                }

                let fourPos: [number ,number][] = [
                    [11, 1], [17, 7], [1, 11], [7, 17], [6, 20], [0, 26], [16, 30], [10, 36],
                    [26, 0], [20, 6], [36, 10], [30, 16], [29, 19], [35, 25], [19, 29], [25, 35]
                ];
                for (let i = 0; i < fourPos.length; i++) {
                    SudokuUtils.addRegionSudoku(sudoku, 15, fourPos[i], 4, 4, 2, 2);
                }

                sudoku.updateFlags("rule", Rule.flags.NO_FLAG);
                sudoku.updateBuilderTries(50000, null, null);
                Builder.build(sudoku);
                return sudoku;
            },

            clones6_s(): Sudoku {
                let sudoku = new Sudoku(16, 16);
                sudoku.name = "klonový kruh";
                let pos: [number, number][] = [
                    [9, 1], [9, 9], [5, 5], [6, 0], [1, 9], [12, 6], [1, 1], [6, 12], [0, 6]
                ];
                let binary = [63, 63, 63, 15, 63, 15, 63, 15, 15];
                let size = [6, 6, 6, 4, 6, 4, 6, 4, 4];

                let area: number[] = [];
                let normalRegions = [];
                for (let i = 0; i < pos.length; i++) {
                    let subWidth = size[i] === 4 ? 2 : 3;
                    let nextNormal = SudokuUtils.addRegionSudoku(sudoku, binary[i], pos[i], size[i], size[i], 2, subWidth);
                    for (let j = 0; j < nextNormal.length; j++) {
                        normalRegions.push(nextNormal[j]);
                        for (let k = 0; k < nextNormal[j].length; k++) {
                            if (area.indexOf(nextNormal[j][k]) === -1) {
                                area.push(nextNormal[j][k]);
                            }
                        }
                    }
                }
                ArrayUtils.sortNumbers(area);

                sudoku.updateBuilderTries(5, 2, 10);
                sudoku.hasSolution = false;
                let copy = sudoku.deepcopy();
                let triesLeft = 1000;
                let regions: number[][] = [];
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    triesLeft--;

                    let clonePairs = RegionUtils.getClonePairsForArea(area, sudoku.width, normalRegions, 3, 3, 2, 4, 7);
                    regions = [];
                    for (let i = 0; i < clonePairs.length; i++) {
                        regions.push(clonePairs[i][0].concat(clonePairs[i][1]));
                    }

                    sudoku.addSameCluesDiffRegions(
                        Solve.region.clone.solve,
                        null,
                        Display.region.clone.display,
                        true,
                        true,
                        regions
                    );
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                }

                for (let i = 0; i < regions.length; i++) {
                    sudoku.updateBoardPreset("task", regions[i], 0);
                }
                sudoku.updateBuilderTries(1000, 1, 1000);
                Builder.build(sudoku);
                return sudoku;
            },

            killer6_s(): Sudoku {
                let sudoku = new Sudoku(16, 16);
                sudoku.name = "killerRepeat kruh";
                let pos: [number, number][] = [
                    [9, 1], [9, 9], [5, 5], [6, 0], [1, 9], [12, 6], [1, 1], [6, 12], [0, 6]
                ];
                let binary = [63, 63, 63, 15, 63, 15, 63, 15, 15];
                let size = [6, 6, 6, 4, 6, 4, 6, 4, 4];

                let area: number[] = [];
                let normalRegions = [];
                for (let i = 0; i < pos.length; i++) {
                    let subWidth = size[i] === 4 ? 2 : 3;
                    let nextNormal = SudokuUtils.addRegionSudoku(sudoku, binary[i], pos[i], size[i], size[i], 2, subWidth);
                    for (let j = 0; j < nextNormal.length; j++) {
                        normalRegions.push(nextNormal[j]);
                        for (let k = 0; k < nextNormal[j].length; k++) {
                            if (area.indexOf(nextNormal[j][k]) === -1) {
                                area.push(nextNormal[j][k]);
                            }
                        }
                    }
                }
                ArrayUtils.sortNumbers(area);

                sudoku.hasTask = false;
                sudoku.updateBuilderTries(5, 1, 5);
                let copy = sudoku.deepcopy();
                let regions: number[][] = [];
                let killerRegions: number[][] | null = null;
                let triesLeft = 100;
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    sudoku.updateBoardPreset("task", area, 0);
                    killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 3, 5, 0.4);
                    if (killerRegions !== null) {
                        regions = killerRegions;
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, normalRegions, false, true,
                            Solve.region.killer.solve,
                            Solve.region.killer.solveDigitsRepeat,
                            null,
                            Display.region.killer.display,
                            false,
                            true,
                            regions,
                            true
                        );
                        Builder.build(sudoku);
                    }
                    triesLeft--;
                }

                return sudoku;
            },

            differentBinary6_4(): Sudoku {
                let sudoku = new Sudoku(16, 16);
                sudoku.name = "zleva nahoře po směru 1-4 1-2 1-5 1-3 1-7 1-5 1-8 1-6";

                let pos: [number, number][] = [
                    [9, 1], [9, 9], [5, 5], [6, 0], [1, 9], [12, 6], [1, 1], [6, 6], [6, 12], [0, 6]
                ];
                let binary = [255, 127, 63, 63, 31, 31, 15, 15, 7, 3];
                let size = [6, 6, 6, 4, 6, 4, 6, 4, 4, 4];

                for (let i = 0; i < pos.length; i++) {
                    if (i === 7) {
                        continue;
                    }
                    let subWidth = size[i] === 4 ? 2 : 3;
                    SudokuUtils.addRegionSudoku(sudoku, binary[i], pos[i], size[i], size[i], 2, subWidth);
                }

                Builder.build(sudoku);
                return sudoku;
            },

            sizes99to11(): Sudoku {
                let sudoku = new Sudoku(50, 40);

                let ninePos: [number, number][] = [
                    [9, 11], [11, 31], [27, 15], [18, 0], [41, 16]
                ];
                for (let i = 0; i < ninePos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 511, ninePos[i], 9, 9, 3, 3);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let eightPos: [number, number][] = [
                    [3, 16], [21, 10], [19, 24], [34, 32]
                ];
                let eightOtherDir: boolean[] = [
                    false, true, false, true
                ];
                for (let i = 0; i < eightPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 255, eightPos[i], 8, 8, eightOtherDir[i] ? 4 : 2, eightOtherDir[i] ? 2 : 4);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let sevenPos: [number, number][] = [
                    [1, 0], [26, 26], [34, 8], [43, 0]
                ];
                for (let i = 0; i < sevenPos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 127, sevenPos[i], 7, 7);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let sixPos: [number, number][] = [
                    [9, 22], [16, 7], [0, 29], [30, 10], [39, 4], [43, 27]
                ];
                let sixOtherDir: boolean[] = [
                    true, false, false, true, false, false
                ];
                for (let i = 0; i < sixPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 63, sixPos[i], 6, 6, sixOtherDir[i] ? 3 : 2, sixOtherDir[i] ? 2 : 3);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let fivePos: [number, number][] = [
                    [12, 5], [3, 26], [0, 5], [7, 32], [12, 27], [22, 31], [32, 23], [28, 6], [45, 32], [39, 28], [23, 34]
                ];
                for (let i = 0; i < fivePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 31, fivePos[i], 5, 5);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let fourPos: [number, number][] = [
                    [2, 13], [4, 10], [9, 6], [14, 21], [16, 18], [19, 17], [6, 23], [0, 24], [10, 0], [7, 1], [19, 35],
                    [24, 21], [29, 1], [38, 13], [41, 13], [36, 1], [43, 9], [32, 30], [29, 36]
                ];
                for (let i = 0; i < fourPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 15, fourPos[i], 4, 4, 2, 2);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let threePos: [number, number][] = [
                    [7, 9], [1, 19], [2, 9], [13, 3], [5, 33], [17, 23], [31, 4], [36, 25], [39, 22], [32, 0],
                    [41, 0], [46, 7], [44, 25], [44, 35], [41, 37], [27, 36]
                ];
                for (let i = 0; i < threePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 7, threePos[i], 3, 3);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let twoPos: [number, number][] = [
                    [0, 23], [0, 22], [0, 21], [0, 2], [17, 1], [26, 2], [23, 5], [27, 2], [28, 2],
                    [33, 4], [34, 5], [35, 6], [35, 7], [38, 24], [34, 0], [35, 0], [43, 12],
                    [47, 6], [46, 24], [43, 37], [33, 35], [32, 36]
                ];
                for (let i = 0; i < twoPos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 3, twoPos[i], 2, 2);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let onePos: [number, number][] = [
                    [31, 31]
                ];
                for (let i = 0; i < onePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 1, onePos[i], 1, 1);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                sudoku.updateFlags("rule", Rule.flags.NO_FLAG);
                sudoku.updateBuilderTries(2000, null, null);
                Builder.build(sudoku);
                return sudoku;
            },

            sizes99to11n2(): Sudoku {
                let sudoku = new Sudoku(50, 40);

                let ninePos: [number, number][] = [
                    [11, 7], [4, 31], [21, 11], [40, 18]
                ];
                for (let i = 0; i < ninePos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 511, ninePos[i], 9, 9, 3, 3);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let eightPos: [number, number][] = [
                    [0, 5], [9, 19], [25, 29], [33, 6]
                ];
                let eightOtherDir: boolean[] = [
                    false, true, false, false
                ];
                for (let i = 0; i < eightPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 255, eightPos[i], 8, 8, eightOtherDir[i] ? 4 : 2, eightOtherDir[i] ? 2 : 4);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let sevenPos: [number, number][] = [
                    [6, 11], [11, 32], [16, 17], [28, 21], [43, 30], [38, 11]
                ];
                for (let i = 0; i < sevenPos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 127, sevenPos[i], 7, 7);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let sixPos: [number, number][] = [
                    [5, 2], [4, 26], [16, 25], [26, 3], [37, 34], [31, 16], [39, 3]
                ];
                let sixOtherDir: boolean[] = [
                    true, false, true, false, true, false, true
                ];
                for (let i = 0; i < sixPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 63, sixPos[i], 6, 6, sixOtherDir[i] ? 3 : 2, sixOtherDir[i] ? 2 : 3);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let fivePos: [number, number][] = [
                    [5, 19], [0, 14], [0, 29], [19, 5], [21, 22], [19, 35], [31, 26], [42, 35], [36, 17], [45, 13]
                ];
                for (let i = 0; i < fivePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 31, fivePos[i], 5, 5);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let fourPos: [number, number][] = [
                    [12, 15], [12, 2], [3, 0], [2, 23], [0, 21], [11, 24], [15, 30], [17, 3], [23, 8], [20, 32],
                    [32, 35], [25, 19], [35, 27], [38, 28], [38, 31], [46, 28], [38, 26], [30, 1], [33, 0], [40, 1],
                    [46, 2], [45, 5], [46, 8]
                ];
                for (let i = 0; i < fourPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 15, fourPos[i], 4, 4, 2, 2);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let threePos: [number, number][] = [
                    [4, 18], [1, 12], [10, 5], [15, 1], [1, 1], [0, 3], [0, 33], [23, 26], [23, 28], [21, 30], [35, 37],
                    [47, 26], [29, 14], [36, 21], [31, 12], [43, 0], [44, 10], [46, 12], [35, 3], [35, 4]
                ];
                for (let i = 0; i < threePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 7, threePos[i], 3, 3);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let twoPos: [number, number][] = [
                    [5, 17], [8, 1], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0], [14, 0], [13, 18], [3, 20], [2, 35],
                    [3, 36], [13, 27], [19, 6], [20, 2], [21, 1], [22, 0], [23, 0], [24, 1], [25, 2], [25, 3], [24, 4],
                    [23, 4], [18, 18], [17, 36], [18, 37], [37, 23], [37, 24], [37, 25], [43, 17], [45, 1]
                ];
                for (let i = 0; i < twoPos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 3, twoPos[i], 2, 2);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                let onePos: [number, number][] = [
                    [15, 11], [10, 22], [20, 27], [48, 22]
                ];
                for (let i = 0; i < onePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 1, onePos[i], 1, 1);
                    sudoku.addCustomDisplay(Display.custom.mashup.displaySudokuSize, regs[0]);
                }

                sudoku.updateFlags("rule", Rule.flags.NO_FLAG);
                sudoku.updateBuilderTries(2000, null, null);
                Builder.build(sudoku);
                return sudoku;
            },

            clump19x19(): Sudoku {
                let sudoku = new Sudoku(19, 19);
                sudoku.name = "↖antiknight ↗nesousledné ↘diagonální ↙renban ・ spojené nerovnostmi a klony";

                let areas = {
                    first: RegionUtils.getRectangle([0, 0], sudoku.width, 9, 9),
                    second: RegionUtils.getRectangle([3, 10], sudoku.width, 6, 6),
                    third: RegionUtils.getRectangle([10, 10], sudoku.width, 9, 9),
                    fourth: RegionUtils.getRectangle([10, 3], sudoku.width, 6, 6),
                }

                let normalRegions = {
                    first: SudokuUtils.addRegionSudoku(sudoku, 511, [0, 0], 9, 9, 3, 3, Rule.flags.NORMAL_TRIPLE, 0),
                    second: SudokuUtils.addRegionSudoku(sudoku, 63, [3, 10], 6, 6, 2, 3, Rule.flags.NORMAL_TRIPLE, 1),
                    third: SudokuUtils.addRegionSudoku(sudoku, 511, [10, 10], 9, 9, 3, 3, Rule.flags.NORMAL_TRIPLE, 0),
                    fourth: SudokuUtils.addRegionSudoku(sudoku, 63, [10, 3], 6, 6, 2, 3, Rule.flags.NORMAL_TRIPLE, 1),
                }

                sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas.fourth, 6, 6, normalRegions.fourth, "renban", false, true);

                sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas.first, 9, 9, normalRegions.first, "antiknight", false, false);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas.second, 6, 6, normalRegions.second, "nonconsecutive", false, false);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas.third, 9, 9, normalRegions.third, "diagonal", false, true);

                let pairs = [
                    [65, 67], [103, 105], [122, 124], [160, 162],
                    [198, 200], [236, 238], [255, 257], [293, 295],
                    [155, 193], [157, 195], [158, 196], [160, 198],
                    [162, 200], [164, 202], [165, 203], [167, 205]
                ];
                for (let i = 0; i < pairs.length; i++) {
                    sudoku.updateBoardPreset("task", pairs[i], 0);
                }
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.greaterThanOrEqual.solve,
                    null,
                    Display.orthogonal.greaterThanOrEqual.displayInOneCellGap,
                    true,
                    true,
                    pairs,
                    true,
                    null,
                    [-1, 1]
                );

                let clone = [21, 22, 68, 69, 70, 89, 117, 135, 136, 269, 270, 288, 289, 147, 148, 240, 241, 242, 261, 216, 234, 235, 300, 301, 319, 320];
                sudoku.updateBoardPreset("task", clone, 0);
                sudoku.addClue(
                    Solve.region.clone.solve,
                    null,
                    Display.region.clone.display,
                    true,
                    true,
                    clone
                )

                let left = 234;
                let toPlace = 45;
                let i = -1;
                let starCells: number[] = [];
                while (toPlace > 0) {
                    i++;
                    if (sudoku.board.fullBinaries[i] === null) {
                        continue;
                    }
                    if (Math.random() < toPlace / left) {
                        toPlace--;
                        starCells.push(i);
                    }
                    left--;
                }
                sudoku.updateBoardPreset("task", starCells, 0);
                sudoku.addCustomDisplay(Display.custom.mashup.clump.displayTopRightStars, starCells);

                sudoku.updateBoardPreset("task", areas.second, 0);
                sudoku.updateBuilderTries(1000, 1, 1);
                Builder.build(sudoku);
                return sudoku;
            },

            clump25x19(): Sudoku {
                let sudoku = new Sudoku(25, 19);
                sudoku.name = "↖↗antiking  🡑délky X cyklů  🡘normální  ↙↘palindromy  🡓dětské sudoku  ・ spojené klony + mezi rozdíly + odshora 1.první skrytý mrakodrap, 2.první liché/sudé, 3.vnější dvojsoučty, 4.číslo na pozici X, 5. viditelné mrakodrapy";

                let areas = [
                    RegionUtils.getRectangle(0, sudoku.width, 6, 6),
                    RegionUtils.getRectangle(13, sudoku.width, 6, 6),
                    RegionUtils.getRectangle(26, sudoku.width, 5, 5),
                    RegionUtils.getRectangle(152, sudoku.width, 9, 9),
                    RegionUtils.getRectangle(162, sudoku.width, 9, 9),
                    RegionUtils.getRectangle(361, sudoku.width, 6, 6),
                    RegionUtils.getRectangle(374, sudoku.width, 6, 6),
                    RegionUtils.getRectangle(368, sudoku.width, 5, 5),
                ];

                let normalRegions = [
                    SudokuUtils.addNormalRegions(sudoku, 0, 63, 6, 6, "region", 2, 3, null, Rule.flags.NO_FLAG),
                    SudokuUtils.addNormalRegions(sudoku, 13, 63, 6, 6, "region", 2, 3, null, Rule.flags.NO_FLAG),
                    SudokuUtils.addNormalRegions(sudoku, 26, 31, 5, 5, "none", null, null, null, Rule.flags.NO_FLAG),
                    SudokuUtils.addNormalRegions(sudoku, 152, 511, 9, 9, "region", 3, 3, null, Rule.flags.NO_FLAG),
                    SudokuUtils.addNormalRegions(sudoku, 162, 511, 9, 9, "region", 3, 3, null, Rule.flags.NO_FLAG),
                    SudokuUtils.addNormalRegions(sudoku, 361, 63, 6, 6, "region", 2, 3, null, Rule.flags.NO_FLAG),
                    SudokuUtils.addNormalRegions(sudoku, 374, 63, 6, 6, "region", 2, 3, null, Rule.flags.NO_FLAG),
                    SudokuUtils.addNormalRegions(sudoku, 368, 31, 5, 5, "none", null, null, null, Rule.flags.NO_FLAG),
                ];

                // INDIVIDUAL
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas[5], 6, 6, normalRegions[5], "palindrome", false, true);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas[6], 6, 6, normalRegions[6], "palindrome", false, true);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas[0], 6, 6, normalRegions[0], "antiking", false, false);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas[1], 6, 6, normalRegions[1], "antiking", false, false);
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, areas[2], 5, 5, normalRegions[2], "xLoopLengths", false, false, RegionUtils.UP, false, true);
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, areas[7], 5, 5, normalRegions[7], "childSudoku", false, false, RegionUtils.DOWN, false, true);

                // INNER
                let lines: number[][] = [
                    [25, 44, 63, 82, 101], [25, 44, 63, 82, 101],
                    [31, 50, 69, 88, 107], [31, 50, 69, 88, 107],
                    [114, 115, 116, 117, 118, 119, 127, 128, 129, 130, 131, 132],
                    [133, 134, 135, 136, 137, 138, 146, 147, 148, 149, 150, 151],
                    [121, 122, 124, 125],
                    [140, 141, 143, 144],
                    [161, 180, 199, 218, 237, 256, 275, 294, 313], [161, 180, 199, 218, 237, 256, 275, 294, 313],
                    [323, 324, 325, 326, 327, 328, 336, 337, 338, 339, 340, 341],
                    [342, 343, 344, 345, 346, 347, 355, 356, 357, 358, 359, 360],
                    [330, 331, 333, 334],
                    [349, 350, 352, 353],
                    [367, 386, 405, 424, 443], [367, 386, 405, 424, 443],
                    [373, 392, 411, 430, 449], [373, 392, 411, 430, 449],
                ];
                let hintLines: [number, number, ClueSolve, ClueDisplay, number][] = [ // [length, dir, solve, display, fullBinary]
                    [6, RegionUtils.LEFT, Solve.line.skyscraperFirstHidden.solve, Display.line.skyscraperFirstHidden.display, (1 << 4) - 1],
                    [5, RegionUtils.RIGHT, Solve.line.skyscraperFirstHidden.solve, Display.line.skyscraperFirstHidden.display, (1 << 4) - 1],
                    [5, RegionUtils.LEFT, Solve.line.skyscraperFirstHidden.solve, Display.line.skyscraperFirstHidden.display, (1 << 4) - 1],
                    [6, RegionUtils.RIGHT, Solve.line.skyscraperFirstHidden.solve, Display.line.skyscraperFirstHidden.display, (1 << 4) - 1],
                    [6, RegionUtils.UP, Solve.line.firstSeenEvenOrFirstOdd.solve, Display.line.firstSeenVariant.display, (1 << 6) - 1],
                    [9, RegionUtils.DOWN, Solve.line.firstSeenEvenOrFirstOdd.solve, Display.line.firstSeenVariant.display, (1 << 6) - 1],
                    [5, RegionUtils.UP, Solve.line.firstSeenEvenOrFirstOdd.solve, Display.line.firstSeenVariant.display, (1 << 5) - 1],
                    [9, RegionUtils.DOWN, Solve.line.firstSeenEvenOrFirstOdd.solve, Display.line.firstSeenVariant.display, (1 << 5) - 1],
                    [2, RegionUtils.LEFT, Solve.line.outsideSum.solve, Display.line.outsideSum.display, (1 << 17) - 1 - 0b11111],
                    [2, RegionUtils.RIGHT, Solve.line.outsideSum.solve, Display.line.outsideSum.display, (1 << 17) - 1 - 0b11111],
                    [9, RegionUtils.UP, Solve.line.xPositionValue.solve, Display.line.xPositionValue.display, (1 << 6) - 1],
                    [6, RegionUtils.DOWN, Solve.line.xPositionValue.solve, Display.line.xPositionValue.display, (1 << 6) - 1],
                    [9, RegionUtils.UP, Solve.line.xPositionValue.solve, Display.line.xPositionValue.display, (1 << 5) - 1],
                    [5, RegionUtils.DOWN, Solve.line.xPositionValue.solve, Display.line.xPositionValue.display, (1 << 5) - 1],
                    [6, RegionUtils.LEFT, Solve.line.skyscraperVisible.solve, Display.line.skyscraperVisible.display, (1 << 5) - 1],
                    [5, RegionUtils.RIGHT, Solve.line.skyscraperVisible.solve, Display.line.skyscraperVisible.display, (1 << 5) - 1],
                    [5, RegionUtils.LEFT, Solve.line.skyscraperVisible.solve, Display.line.skyscraperVisible.display, (1 << 5) - 1],
                    [6, RegionUtils.RIGHT, Solve.line.skyscraperVisible.solve, Display.line.skyscraperVisible.display, (1 << 5) - 1],
                ];
                for (let i = 0; i < lines.length; i++) {
                    let line = lines[i];
                    let hintLine = hintLines[i];
                    sudoku.updateBoardPreset("fullBinary", line, hintLine[4]);
                    for (let j = 0; j < line.length; j++) {
                        let region = RegionUtils.getStraightLineByDirection(line[j], sudoku.width, hintLine[0] + 1, hintLine[1]);
                        region.shift();
                        sudoku.addClue(
                            hintLine[2],
                            null,
                            hintLine[3],
                            true,
                            true,
                            region,
                            true,
                            line[j]
                        )
                    }
                }
                sudoku.addCustomDisplays(Display.region.normal.displayGreyBackground, lines);

                // INNER DIFFERENCE
                let pairs: [number, number][] = [
                    [114, 133], [115, 134], [116, 135], [117, 136], [118, 137], [119, 138], [121, 140], [122, 141],
                    [124, 143], [125, 144], [127, 146], [128, 147], [129, 148], [130, 149], [131, 150], [132, 151],
                    [323, 342], [324, 343], [325, 344], [326, 345], [327, 346], [328, 347], [330, 349], [331, 350],
                    [333, 352], [334, 353], [336, 355], [337, 356], [338, 357], [339, 358], [340, 359], [341, 360],
                ];
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.difference.solveDigitsRepeat,
                    null,
                    Display.orthogonal.difference.display,
                    false,
                    true,
                    pairs,
                    true,
                    null
                );

                // CLONE
                let clone = [53, 66, 67, 59, 60, 78, 79, 229, 230, 247, 248, 421, 426, 427, 395, 396, 414, 415, 226, 227, 244, 245];
                sudoku.updateBoardPreset("task", clone, 0);
                sudoku.addClue(
                    Solve.region.clone.solve,
                    null,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    clone
                );

                sudoku.updateBoardPreset("task", [26, 30, 46, 48, 84, 86, 102, 106], 1);
                sudoku.updateBuilderTries(10000, 4, 40000);
                sudoku.updateFlags("solver", Solver.flags.CHILD_STRATEGY);
                Builder.build(sudoku);

                if ( !sudoku.hasTask) {
                    return sudoku;
                }
                // STARS
                let left = 0;
                for (let i = 0; i < sudoku.task.board.length; i++) {
                    let binary = sudoku.task.board[i];
                    if (binary !== null && BinaryUtils.countBits32(binary)!==1) {
                        left++;
                    }
                }
                let toPlace = 70;
                let i = -1;
                let starCells: number[] = [];
                while (toPlace > 0) {
                    i++;
                    let binary = sudoku.task.board[i];
                    if (binary === null || BinaryUtils.countBits32(binary) === 1) {
                        continue;
                    }
                    if (Math.random() < toPlace / left) {
                        toPlace--;
                        starCells.push(i);
                    }
                    left--;
                }
                sudoku.updateBoardPreset("task", starCells, 0);
                sudoku.addCustomDisplay(Display.custom.mashup.clump.displayTopRightStars, starCells);

                sudoku.renderMargin = SudokuUtils.getRenderMargins(sudoku);
                return sudoku;
            },

            fiveConnectedSimon(): Sudoku {
                let sudoku = new Sudoku(33, 27);
                sudoku.name = "Š = vnější trojsoučty, I = sendvič, M = číslo na pozici X, O = mrakodrapy, N = první liché nebo sudé, 3x3 = druhé liché, spojené rozdíly";

                let keys: string[] = ["outsideSumOfThree", "sandwich", "xPositionValue", "skyscraper", "firstSeenEvenOrFirstOdd", "secondSeenOdd"];
                let areas = {
                    outsideSumOfThree: RegionUtils.getRectangle([0, 3], sudoku.width, 9, 9),
                    sandwich: RegionUtils.getRectangle([6, 15], sudoku.width, 9, 9),
                    xPositionValue: RegionUtils.getRectangle([18, 18], sudoku.width, 9, 9),
                    skyscraper: RegionUtils.getRectangle([24, 6], sudoku.width, 9, 9),
                    firstSeenEvenOrFirstOdd: RegionUtils.getRectangle([12, 0], sudoku.width, 9, 9),
                    secondSeenOdd: RegionUtils.getRectangle([18, 12], sudoku.width, 3, 3),
                }

                let normalRegions = {
                    outsideSumOfThree: SudokuUtils.addRegionSudoku(sudoku, 511, [0, 3], 9, 9, 3, 3, Rule.flags.NORMAL_DOUBLE, 0),
                    sandwich: SudokuUtils.addRegionSudoku(sudoku, 511, [6, 15], 9, 9, 3, 3, Rule.flags.NORMAL_DOUBLE, 0),
                    xPositionValue: SudokuUtils.addRegionSudoku(sudoku, 511, [18, 18], 9, 9, 3, 3, Rule.flags.NORMAL_DOUBLE, 0),
                    skyscraper: SudokuUtils.addRegionSudoku(sudoku, 511, [24, 6], 9, 9, 3, 3, Rule.flags.NORMAL_DOUBLE, 0),
                    firstSeenEvenOrFirstOdd: SudokuUtils.addRegionSudoku(sudoku, 511, [12, 0], 9, 9, 3, 3, Rule.flags.NORMAL_DOUBLE, 0),
                    secondSeenOdd: SudokuUtils.addNonRegionSudoku(sudoku, 7, [18, 12], 3, 3, Rule.flags.NO_FLAG, 1),
                }

                let pairsSmall = [
                    [174, 176], [201, 203], [228, 230],
                ];
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.difference.solveDigitsRepeat,
                    null,
                    Display.orthogonal.difference.displayInOneCellGap,
                    true,
                    true,
                    pairsSmall,
                    true,
                    null,
                    [0, 1, 2, 3, 4, 5, 6, 7, 8]
                )
                sudoku.updateBoardPreset("task", [174, 176, 201, 203, 228, 230], 0);
                let pairs = [
                    [246, 300], [247, 301], [248, 302], [249, 303], [250, 304],
                    [251, 305], [423, 477], [424, 478], [425, 479], [426, 480], [427, 481], [428, 482], [495, 497],
                    [522, 524], [549, 551], [501, 503], [528, 530], [555, 557], [573, 627], [574, 628], [575, 629],
                    [579, 633], [580, 634], [581, 635], [663, 665], [690, 692], [717, 719],
                ];
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.difference.solveDigitsRepeat,
                    null,
                    Display.orthogonal.difference.displayInOneCellGap,
                    false,
                    true,
                    pairs,
                    true
                )

                let hints = {
                    outsideSumOfThree: [174, 201, 228, 246, 247, 248, 249, 250, 251],
                    sandwich: [176, 203, 230, 423, 424, 425, 426, 427, 428],
                    xPositionValue: [477, 478, 479, 480, 481, 482, 503, 530, 557, 665, 692, 719],
                    skyscraper: [627, 628, 629, 633, 634, 635, 663, 690, 717],
                    firstSeenEvenOrFirstOdd: [300, 301, 302, 303, 304, 305, 495, 522, 549, 573, 574, 575],
                    secondSeenOdd: [497, 524, 551, 501, 528, 555, 579, 580, 581],
                }
                sudoku.updateBoardPreset("fullBinary", hints.sandwich, (1 << 30) - 1);
                sudoku.updateBoardPreset("fullBinary", hints.outsideSumOfThree, (1 << 24) - 1);
                sudoku.updateBoardPreset("fullBinary", hints.xPositionValue, (1 << 9) - 1);
                sudoku.updateBoardPreset("fullBinary", hints.skyscraper, (1 << 9) - 1);
                sudoku.updateBoardPreset("fullBinary", hints.firstSeenEvenOrFirstOdd, (1 << 9) - 1);
                sudoku.updateBoardPreset("fullBinary", hints.secondSeenOdd, (1 << 3) - 1);

                let lineParams = {
                    outsideSumOfThree: [
                        [173, 3, RegionUtils.LEFT], [200, 3, RegionUtils.LEFT], [227, 3, RegionUtils.LEFT],
                        [219, 3, RegionUtils.UP], [220, 3, RegionUtils.UP], [221, 3, RegionUtils.UP],
                        [222, 3, RegionUtils.UP], [223, 3, RegionUtils.UP], [224, 3, RegionUtils.UP],
                    ],
                    sandwich: [
                        [177, 9, RegionUtils.RIGHT], [204, 9, RegionUtils.RIGHT], [231, 9, RegionUtils.RIGHT],
                        [396, 9, RegionUtils.UP], [397, 9, RegionUtils.UP], [398, 9, RegionUtils.UP],
                        [399, 9, RegionUtils.UP], [400, 9, RegionUtils.UP], [401, 9, RegionUtils.UP],
                    ],
                    xPositionValue: [
                        [504, 9, RegionUtils.DOWN], [505, 9, RegionUtils.DOWN], [506, 9, RegionUtils.DOWN],
                        [507, 9, RegionUtils.DOWN], [508, 9, RegionUtils.DOWN], [509, 9, RegionUtils.DOWN],
                        [504, 9, RegionUtils.RIGHT], [531, 9, RegionUtils.RIGHT], [558, 9, RegionUtils.RIGHT],
                        [666, 9, RegionUtils.RIGHT], [693, 9, RegionUtils.RIGHT], [720, 9, RegionUtils.RIGHT],
                    ],
                    skyscraper: [
                        [654, 9, RegionUtils.DOWN], [655, 9, RegionUtils.DOWN], [656, 9, RegionUtils.DOWN],
                        [660, 9, RegionUtils.DOWN], [661, 9, RegionUtils.DOWN], [662, 9, RegionUtils.DOWN],
                        [662, 9, RegionUtils.LEFT], [689, 9, RegionUtils.LEFT], [716, 9, RegionUtils.LEFT],
                    ],
                    firstSeenEvenOrFirstOdd: [
                        [327, 9, RegionUtils.DOWN], [328, 9, RegionUtils.DOWN], [329, 9, RegionUtils.DOWN],
                        [330, 9, RegionUtils.DOWN], [331, 9, RegionUtils.DOWN], [332, 9, RegionUtils.DOWN],
                        [494, 9, RegionUtils.LEFT], [521, 9, RegionUtils.LEFT], [548, 9, RegionUtils.LEFT],
                        [546, 9, RegionUtils.UP], [547, 9, RegionUtils.UP], [548, 9, RegionUtils.UP],
                    ],
                    secondSeenOdd: [
                        [498, 3, RegionUtils.RIGHT], [525, 3, RegionUtils.RIGHT], [552, 3, RegionUtils.RIGHT],
                        [500, 3, RegionUtils.LEFT], [527, 3, RegionUtils.LEFT], [554, 3, RegionUtils.LEFT],
                        [552, 3, RegionUtils.UP], [553, 3, RegionUtils.UP], [554, 3, RegionUtils.UP],
                    ],
                }

                let lines: {
                    [key: string]: number[][];
                } = {
                    outsideSumOfThree: [],
                    sandwich: [],
                    xPositionValue: [],
                    skyscraper: [],
                    firstSeenEvenOrFirstOdd: [],
                    secondSeenOdd: [],
                }

                for (const keyStr of keys) {
                    const key =  <"outsideSumOfThree" | "sandwich" | "xPositionValue" | "skyscraper" | "firstSeenEvenOrFirstOdd" | "secondSeenOdd">keyStr;
                    for (let i = 0; i < hints[key].length; i++) {
                        const parameters = lineParams[key][i];
                        lines[key].push(RegionUtils.getStraightLineByDirection(parameters[0], sudoku.width, parameters[1], parameters[2]));
                    }
                    const solveKey = key === "outsideSumOfThree" ? "outsideSum" : key;
                    sudoku.addClues(
                        hints[key].length,
                        Solve.line[solveKey].solve,
                        null,
                        Display.none,
                        true,
                        true,
                        lines[key],
                        true,
                        hints[key],
                        null,
                        2
                    );
                    // sudoku.updateBoardPreset("task", areas[key], 0);
                }

                sudoku.updateBoardPreset("task", areas.secondSeenOdd, 0);

                let forcedGivens: number[] = [
                    6, 8, 34, 86, 87, 88, 89, 90, 113, 140, 141, 142, 143, 144, 171, 194, 195, 196, 197, 198, // Š
                    207, 208, 209, 235, 262, 289, 316, 343, 369, 370, 371, // I
                    532, 538, 559, 560, 564, 565, 586, 588, 590, 592, 613, 616, 619, 640, 646, 667, 673, 694, 700, // M
                    683, 684, 685, 686, 687, 710, 714, 737, 741, 764, 768, 791, 795, 818, 822, 845, 846, 847, 848, 849, // O
                    352, 358, 379, 380, 385, 406, 408, 412, 433, 436, 439, 460, 464, 466, 487, 492, 493, 514, 520 // N
                ];
                sudoku.updateBoardPreset("task", forcedGivens, 1);
                sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, forcedGivens);

                sudoku.updateBuilderTries(10, 1, 10);
                Builder.doPrintEach = true;
                Builder.build(sudoku);
                Builder.doPrintEach = false;
                return sudoku;
            },

            threeSideBySide6x6(rule1: InsideRuleType | "none", rule2: InsideRuleType | "none", rule3: InsideRuleType | "none", pairSolve: ClueSolve, pairDisplay: ClueDisplay, ruleName: string): Sudoku {
                let sudoku = new Sudoku(6, 20);
                sudoku.name = `${rule1} - ${rule2} - ${rule3} joined with ${ruleName}`;

                let areas = {
                    one: RegionUtils.getRectangle(0, sudoku.width, 6, 6),
                    two: RegionUtils.getRectangle(7, sudoku.width, 6, 6),
                    three: RegionUtils.getRectangle(14, sudoku.width, 6, 6),
                }
                let normalRegs = {
                    one: SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3, Rule.flags.NO_FLAG),
                    two: SudokuUtils.addRegionSudoku(sudoku, 63, 7, 6, 6, 2, 3, Rule.flags.NO_FLAG),
                    three: SudokuUtils.addRegionSudoku(sudoku, 63, 14, 6, 6, 2, 3, Rule.flags.NO_FLAG),
                }

                if (rule1 !== "none") {
                    sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas.one, 6, 6, normalRegs.one, rule1, false, false);
                }
                if (rule2 !== "none") {
                    sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas.two, 6, 6, normalRegs.two, rule2, false, false);
                }
                if (rule3 !== "none") {
                    sudoku = SudokuUtils.addBasicInsideRule(sudoku, areas.three, 6, 6, normalRegs.three, rule3, false, false);
                }

                let pairs: [number, number][] = [
                    [5, 7], [25, 27], [45, 47], [65, 67], [85, 87], [105, 107], [12, 14], [32, 34], [52, 54], [72, 74], [92, 94], [112, 114]
                ];
                sudoku.addSameCluesDiffRegions(
                    pairSolve,
                    null,
                    pairDisplay,
                    false,
                    true,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                return sudoku;
            },
        },

        fourConnected: {
            functions : {
                getData(): FourConnectDataType {
                    let regions: {type: string, weight: number}[] = [
                        {type: "none", weight: 2}, {type: "wide", weight: 15}, {type: "tall", weight: 10},
                        {type: "irregular", weight: 3}, {type: "scattered", weight: 2},
                    ];
                    let ruleCounts: {count: number, weight: number}[] = [ // rule counts in each sudoku separately
                        {count: 0, weight: 3}, {count: 1, weight: 14}, {count: 2, weight: 1},
                    ];
                    let rules: [BasicRuleType, number][] = [
                        ["skyscraper", 3], ["skyscraperVisible", 3], ["skyscraperFirstHidden", 1], ["xSkyscraperVisible", 3],
                        ["outsideSum", 3], ["outsideSumOfTwo", 3], ["outsideSumOfThree", 3], ["xSum", 3],
                        ["evenOddSum", 3], ["evenPlusOddSum", 3], ["firstPairOfSameParitySum", 3],
                        ["sandwich", 3], ["littleKiller", 3], ["starProduct", 3], ["rossini", 3],
                        ["xPositionValue", 3], ["xLoopLengths", 1], ["nextToSmallest", 3], ["nextToBiggest", 3], ["outside", 3],
                        ["firstSeenEven", 1], ["secondSeenEven", 1], ["firstSeenOdd", 1], ["secondSeenOdd", 1],
                        ["firstSeenEvenOrFirstOdd", 1], ["secondSeenEvenOrSecondOdd", 1],
                        ["firstSeenEvenFirstOdd", 1], ["firstSeenEvenSecondOdd", 1], ["secondSeenEvenFirstOdd", 1], ["secondSeenEvenSecondOdd", 1],
                        ["secondSeenSameParity", 1], ["firstSeenOtherParity", 1], ["secondSeenOtherParity", 1],
                        ["childSudoku", 3], ["neighbors", 1], ["neighbors2", 1], ["neighbors3", 1], ["neighbors4", 1], ["neighbors5", 1],
                        ["evenOrOdd", 2], ["evenAndOdd", 2], ["even", 2], ["odd", 2], ["lowerEstimate", 3], ["upperEstimate", 3],
                        ["antiking", 3], ["antiknight", 3],
                        ["disparity", 2], ["nonconsecutive", 3], ["consecutive", 3], ["greaterThanConsecutive", 3], ["greaterThanOrEqual", 3],
                        ["kropki", 3], ["antikropki", 1], ["fadedKropki", 1], ["twoThreeKropki", 1], ["doubleKropki", 1], ["kropkiSquared", 1],
                        ["romanIntersection", 3], ["XV", 3], ["XVIXV", 2],
                        ["sum", 3], ["difference", 3], ["sumOrDifference", 3], ["sumThenDifference", 3], ["plusMinusLine", 3],
                        ["product", 3], ["quotient", 3], ["square", 1], ["prime", 1], ["squarePrime", 1], ["makodoku", 1],
                        ["quadruple", 3], ["quadro", 1], ["fullOrHalf", 3], ["groupSum", 2], ["quadSum", 3], ["clockface", 3], ["productInASquare", 3],
                        ["diagonal", 3], ["palindrome", 3], ["arithmeticSequence", 3], ["geometricSequence", 3], ["consecutiveLine", 3],
                        ["thermometer", 3], ["thermometerUnoriented", 3], ["upAndDown", 3],
                        ["skyscraperArrow", 3], ["sumArrow", 3], ["meanArrow", 3], ["countTheEvenOnes", 3], ["countTheOddOnes", 3], ["countDifferentOnes", 3],
                        ["japaneseArrowDiagonal", 3], ["japaneseArrowAllDirs", 1], ["detection", 3], ["pointToSmallest", 3], ["pointToBiggest", 3],
                        ["countNeighbors", 3], ["mines", 3], ["fortress", 3],
                        ["differencePyramid", 3], ["sumOrDifferencePyramid", 3], ["sumThenDifferencePyramid", 3], ["offset", 3],
                        ["extraRegion", 4], ["clone", 4], ["killer", 4], ["killerRepeat", 1], ["renban", 3],
                    ];
                    let glues: [string, string, number][] = [
                        ["stretched", "roztáhlým sudoku", 4], ["stretchedDiagonal", "diagonálně roztáhlým sudoku", 4],
                        ["skyscraper", "mrakodrapy", 1], ["skyscraperVisible", "viditelnými mrakodrapy", 2],
                        ["outsideSumOfTwo", "vnějšími dvojsoučty", 3], ["outsideSumOfThree", "vnějšími trojsoučty", 3],
                        ["xSum", "X sumami", 3], ["evenOddSum", "vnějšími sudými/lichými součty", 1],
                        ["littleKiller", "zabijáčkem", 3], ["xPositionValue", "hodnotami na pozici X", 3],
                        ["outside", "outside", 3], ["firstSeenEven", "prvním sudým", 1], ["firstSeenOdd", "prvním lichým", 1],
                        ["firstSeenEvenOrFirstOdd", "prvním lichým nebo sudým", 1], ["secondSeenEvenOrSecondOdd", "druhým lichým nebo sudým", 1],
                        ["secondSeenSameParity", "druhým stejné parity", 1], ["firstSeenOtherParity", "prvním opačné parity", 1],
                        ["secondSeenOtherParity", "druhým opačné parity", 1],
                        ["disparity", "disparitou", 4], ["nonconsecutive", "nesousledně", 4],
                        ["consecutive", "sousledně", 4], ["greaterThanConsecutive", "souslednými zobáčky", 4],
                        ["greaterThanOrEqual", "ne(rovnostmi)", 4], ["kropki", "kropkami", 4],
                        ["antikropki", "antikropkami", 2], ["fadedKropki", "vybledlými kropkami", 2],
                        ["twoThreeKropki", "2+3* kropkami", 1], ["doubleKropki", "dvojnásobnými kropkami", 1],
                        ["kropkiSquared", "kropkami na druhou", 1], ["romanIntersection", "římskými průniky", 3],
                        ["XV", "XV", 3], ["XVIXV", "X+VI+XV", 2], ["sum", "součty", 4], ["difference", "rozdíly", 4],
                        ["sumOrDifference", "součty nebo rozdíly", 2], ["sumThenDifference", "součty potom rozdíly", 2],
                        ["product", "součiny", 4], ["quotient", "podíly", 4], ["square", "druhými mocninami", 1],
                        ["prime", "prvočísly", 1], ["squarePrime", "druhými mocninami a prvočísly", 1], ["makodoku", "makodoku", 1],
                    ];

                    let data: FourConnectDataType = {
                        regionTypes: [],
                        regionTypeWeights: [],
                        ruleCounts: [],
                        ruleCountWeights: [],
                        similarRuleTolerance: 0.3, // 1 means we don't care if rules repeat, 0 means that there must be no same rules, 0.3 by default
                        rules: [],
                        ruleWeights: [],
                        noRulesName: "normální",
                        incompatibleRules: [
                            [
                                "skyscraper", "skyscraperVisible", "skyscraperFirstHidden", "xSkyscraperVisible",
                                "outsideSum", "outsideSumOfTwo", "outsideSumOfThree", "xSum", "evenOddSum", "evenPlusOddSum", "firstPairOfSameParitySum",
                                "sandwich", "littleKiller", "starProduct", "rossini", "xPositionValue", "xLoopLengths",
                                "nextToSmallest", "nextToBiggest", "outside",
                                "firstSeenEven", "secondSeenEven", "firstSeenOdd", "secondSeenOdd", "firstSeenEvenOrFirstOdd", "secondSeenEvenOrSecondOdd",
                                "firstSeenEvenFirstOdd", "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenSecondOdd",
                                "secondSeenSameParity", "firstSeenOtherParity", "secondSeenOtherParity", "childSudoku",
                                "neighbors", "neighbors2", "neighbors3", "neighbors4", "neighbors5",
                            ], // outside
                            [
                                "nonconsecutive", "consecutive", "greaterThanConsecutive", "greaterThanOrEqual",
                                "kropki", "antikropki", "fadedKropki", "twoThreeKropki", "doubleKropki", "kropkiSquared", "romanIntersection",
                                "XV", "XVIXV", "sum", "difference", "sumOrDifference", "sumThenDifference",
                                "product", "quotient", "square", "prime", "squarePrime", "makodoku",
                                "quadruple", "quadro", "fullOrHalf", "groupSum", "quadSum", "clockface", "productInASquare",
                                "japaneseArrowDiagonal", "japaneseArrowAllDirs", "detection", "pointToSmallest", "pointToBiggest"
                            ], // similar rendering - orthogonal and quad + outskirt

                            ["diagonal", "antiking", "antiknight", "disparity"], // sudoku has hardly any solutions when together
                            ["skyscraper", "skyscraperVisible", "skyscraperFirstHidden", "xSkyscraperVisible", "skyscraperArrow"], // similar rules
                            ["evenOrOdd", "evenAndOdd", "even", "odd"], // similar rules
                            ["consecutive", "consecutiveLine"], // similar rules
                            ["greaterThanOrEqual", "thermometer", "thermometerUnoriented", "upAndDown"], // similar rules
                            ["killer", "killerRepeat", "sumArrow", "littleKiller"], // similar rules

                            ["extraRegion", "clone", "killer", "killerRepeat", "japaneseArrowDiagonal", "japaneseArrowAllDirs", "detection"], // arrows collide with killer hints and with outskirt region
                            ["plusMinusLine", "starProduct"], // horizontal line is not much visible behind the star
                            ["quadruple", "evenAndOdd"], // can hide the edges, so you wouldn't see if it is a circle or a square
                            ["quadruple", "killer", "killerRepeat"], // quadruple collide with killer hints
                            ["quadruple", "palindrome"], // numbers can collide

                            [
                                "arithmeticSequence", "geometricSequence", "skyscraperArrow", "sumArrow", "countTheEvenOnes", "countTheOddOnes", "countDifferentOnes",
                                "consecutiveLine", "countNeighbors", "japaneseArrowDiagonal", "japaneseArrowAllDirs", "detection", "pointToSmallest", "pointToBiggest",
                            ], // have similar line width
                            ["palindrome", "thermometer", "thermometerUnoriented", "upAndDown", "countNeighbors", "plusMinusLine"], // have similar line width

                            [
                                "evenOrOdd", "evenAndOdd", "even", "odd", "mines", "fortress",
                                "differencePyramid", "sumOrDifferencePyramid", "sumThenDifferencePyramid", "offset",
                                "renban"
                            ], // have grey background
                        ],
                        glues: [],
                        glueTranslations: [],
                        glueWeights: [],
                        glue: "",
                        checkForConnectionGlues: ["greaterThanOrEqual", "romanIntersection",
                            "sum", "difference", "sumOrDifference", "sumThenDifference", "product", "quotient"], // basically isForced === false && hintPos === null
                        removePriorities: {sudokuBinary: 1, insideRule: 2, outsideRule: 2, glueBinary: 1},
                        sizeIncrease: [],
                        areas: [],
                        glueOrthogonals: [],
                        normalRegions: [[], [], [], []],
                    }

                    for (let i = 0; i < regions.length; i++) {
                        data.regionTypes.push(regions[i].type);
                        data.regionTypeWeights.push(regions[i].weight);
                    }
                    for (let i = 0; i < ruleCounts.length; i++) {
                        data.ruleCounts.push(ruleCounts[i].count);
                        data.ruleCountWeights.push(ruleCounts[i].weight);
                    }
                    for (let i = 0; i < rules.length; i++) {
                        data.rules.push(rules[i][0]);
                        data.ruleWeights.push(rules[i][1]);
                    }
                    for (let i = 0; i < glues.length; i++) {
                        data.glues.push(glues[i][0]);
                        data.glueTranslations.push(glues[i][1]);
                        data.glueWeights.push(glues[i][2]);
                    }
                    return data!;
                },

                getSudokus(data: FourConnectDataType): FourConnectSudokuType[] {
                    let sudokus: FourConnectSudokuType[] = []; // first is top-left, then top-right, bottom-right, bottom-left,
                    for (let i = 0; i < 4; i++) {
                        sudokus.push({
                            regionType: ArrayUtils.getRandomElementWithWeights(data.regionTypes, data.regionTypeWeights),
                            rules: [],
                            y: 0,
                            x: 0,
                        });
                    }
                    Creator.get.fourConnected.functions.setRulesAndSizeIncrease(sudokus, data);

                    sudokus[0].y = data.sizeIncrease[0];
                    sudokus[0].x = data.sizeIncrease[3];
                    sudokus[1].y = data.sizeIncrease[0];
                    sudokus[1].x = data.sizeIncrease[3] + 7;
                    sudokus[2].y = data.sizeIncrease[0] + 7;
                    sudokus[2].x = data.sizeIncrease[3] + 7;
                    sudokus[3].y = data.sizeIncrease[0] + 7;
                    sudokus[3].x = data.sizeIncrease[3];

                    return sudokus;
                },

                setRulesAndSizeIncrease(sudokus: FourConnectSudokuType[], data: FourConnectDataType): void {
                    let tooSame = true;
                    let rulesToAdd: BasicRuleType[][] = [[], [], [], []];
                    while (tooSame) {
                        data.sizeIncrease = [0, 0, 0, 0];
                        for (let i = 0; i < sudokus.length; i++) {
                            let ruleCount = ArrayUtils.getRandomElementWithWeights(data.ruleCounts, data.ruleCountWeights);
                            let areRulesCompatible: boolean[] = ArrayUtils.createArray1d(data.rules.length, true);
                            rulesToAdd[i] = [];
                            while (ruleCount > 0) {
                                let possibleRules: string[] = [];
                                let possibleWeights: number[] = [];
                                for (let j = 0; j < data.rules.length; j++) {
                                    if (areRulesCompatible[j]) {
                                        possibleRules.push(data.rules[j]);
                                        possibleWeights.push(data.ruleWeights[j]);
                                    }
                                }
                                if (possibleRules.length === 0) {
                                    break;
                                }
                                let nextRule = ArrayUtils.getRandomElementWithWeights(possibleRules, possibleWeights);
                                areRulesCompatible[data.rules.indexOf(nextRule)] = false;
                                for (let j = 0; j < data.rules.length; j++) {
                                    if (areRulesCompatible[j]) {
                                        for (let k = 0; k < data.incompatibleRules.length; k++) {
                                            if (data.incompatibleRules[k].indexOf(nextRule) !== -1 && data.incompatibleRules[k].indexOf(data.rules[j]) !== -1) {
                                                areRulesCompatible[j] = false;
                                                break;
                                            }
                                        }
                                    }
                                }

                                rulesToAdd[i].push(nextRule);
                                if (Rule.OUTSIDE_RULES.indexOf(nextRule) !== -1) {
                                    data.sizeIncrease[i] = 1;
                                    data.sizeIncrease[(i + 3) % 4] = 1;
                                }
                                ruleCount--;
                            }
                        }

                        let used = [];
                        let repeatedCount = 0;
                        for (let i = 0; i < sudokus.length; i++) {
                            for (let j = 0; j < rulesToAdd[i].length; j++) {
                                if (used.indexOf(rulesToAdd[i][j]) === -1) {
                                    used.push(rulesToAdd[i][j]);
                                } else {
                                    repeatedCount++;
                                }
                            }
                        }
                        if (Math.random() < data.similarRuleTolerance**repeatedCount) {
                            tooSame = false;
                        }
                    }
                    for (let i = 0; i < sudokus.length; i++) {
                        sudokus[i].rules = rulesToAdd[i];
                    }
                },

                setSudokuName(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): void {
                    let sudokuName = "";
                    let arrows = ["↖ ", "↗ ", "↘ ", "↙ "];
                    for (let i = 0; i < sudokus.length; i++) {
                        sudokuName += arrows[i];
                        let rules = sudokus[i].rules;
                        if (rules.length === 0) {
                            sudokuName += data.noRulesName;
                        }
                        for (let j = 0; j < rules.length; j++) {
                            if (j !== 0) {
                                sudokuName += " + ";
                            }
                            sudokuName += Rule.translateRule(rules[j], "cz");
                        }
                        sudokuName += " ・ ";
                    }
                    sudokuName += `spojené ${data.glueTranslations[data.glues.indexOf(data.glue)]}`;
                    sudoku.name = sudokuName;
                    console.log("4 - sudoku.name:", sudoku.name, "dimensions:", sudoku.height, sudoku.width);
                },

                getGlueOrthogonals(sudoku: Sudoku, sizeIncrease: number[]): [number, number][] {
                    let glueOrthogonalsXY: [number, number][][] = [
                        [[0, 5], [0, 7]], [[1, 5], [1, 7]], [[2, 5], [2, 7]], [[3, 5], [3, 7]], [[4, 5], [4, 7]], [[5, 5], [5, 7]], // top
                        [[5, 7], [7, 7]], [[5, 8], [7, 8]], [[5, 9], [7, 9]],[[5, 10], [7, 10]], [[5, 11], [7, 11]], [[5, 12], [7, 12]], // right
                        [[7, 5], [7, 7]], [[8, 5], [8, 7]], [[9, 5], [9, 7]], [[10, 5], [10, 7]], [[11, 5], [11, 7]], [[12, 5], [12, 7]], // down
                        [[5, 0], [7, 0]], [[5, 1], [7, 1]], [[5, 2], [7, 2]],[[5, 3], [7, 3]], [[5, 4], [7, 4]], [[5, 5], [7, 5]], // left
                    ];
                    let glueOrthogonals: [number, number][] = [];
                    for (let i = 0; i < glueOrthogonalsXY.length; i++) {
                        let next: [number, number] = [0, 0];
                        next[0] = (glueOrthogonalsXY[i][0][0] + sizeIncrease[0]) * sudoku.width + (glueOrthogonalsXY[i][0][1] + sizeIncrease[3]);
                        next[1] = (glueOrthogonalsXY[i][1][0] + sizeIncrease[0]) * sudoku.width + (glueOrthogonalsXY[i][1][1] + sizeIncrease[3]);
                        glueOrthogonals.push(next);
                    }
                    return glueOrthogonals;
                },

                tryBuildEachSudoku(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): [Sudoku, boolean] {
                    for (let i = 0; i < sudokus.length; i++) {
                        let oneSudoku = sudokus[i];
                        let area = data.areas[i];

                        let subHeight = oneSudoku.regionType === "wide" ? 2 : 3;
                        let subWidth = oneSudoku.regionType === "wide" ? 3 : 2;
                        let regionType: NormalRegionType;
                        if (oneSudoku.regionType === "wide" || oneSudoku.regionType === "tall") {
                            regionType = "region";
                        } else {
                            regionType = oneSudoku.regionType;
                        }
                        let normalRegions = SudokuUtils.addNormalRegions(sudoku, [oneSudoku.y, oneSudoku.x], 63, 6, 6,
                            regionType, subHeight, subWidth, null, null, data.removePriorities.sudokuBinary);
                        data.normalRegions[i] = normalRegions;
                        if ((regionType === "irregular" || regionType === "scattered") && !sudoku.hasSolution) {
                            return [sudoku, false];
                        }

                        for (let j = 0; j < oneSudoku.rules.length; j++) {
                            let nextRule: any = oneSudoku.rules[j];
                            let noGivens = Rule.CAN_HAVE_NO_GIVENS.indexOf(nextRule) !== -1;
                            if (Rule.OUTSIDE_RULES.indexOf(nextRule) !== -1) {
                                let outsideDirs = [RegionUtils.UP, RegionUtils.RIGHT, RegionUtils.DOWN, RegionUtils.LEFT];
                                let dirs = outsideDirs[i] | outsideDirs[(i + 3) % 4];
                                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, normalRegions, nextRule,
                                    false, false, dirs, noGivens, false, null, data.removePriorities.outsideRule);
                            } else {
                                if (Rule.INSIDE_RULES.indexOf(nextRule) === -1) {
                                    throw "Invalid rule type:" + nextRule;
                                }
                                sudoku = SudokuUtils.addBasicInsideRule(sudoku, area, 6, 6, normalRegions, nextRule,
                                    false, noGivens, null, data.removePriorities.insideRule);
                            }
                            if ( !sudoku.hasSolution && SudokuUtils.REQUIRE_HAS_SOLUTION_RULES.indexOf(nextRule) !== -1) {
                                return [sudoku, false];
                            }
                            if ( !sudoku.hasTask && SudokuUtils.REQUIRE_HAS_TASK_RULES.indexOf(nextRule) !== -1) {
                                return [sudoku, false];
                            }
                        }
                    }
                    return [sudoku, true];
                },

                checkForGlueConnection(sudoku: Sudoku, data: FourConnectDataType): boolean {
                    if (data.checkForConnectionGlues.indexOf(data.glue) === -1) {
                        return true;
                    }
                    let isInDirection = [false, false, false, false];
                    let cluesArePresent = sudoku.task.cluesArePresent;
                    for (let i = 0; i < cluesArePresent.length; i++) {
                        let clue = sudoku.clues[i];
                        if (cluesArePresent[i] && clue.region.length === 2) {
                            let index = ArrayUtils.indexOfDoubleArrayNotSorted(data.glueOrthogonals, clue.region);
                            if (index !== -1) {
                                isInDirection[Math.floor(index / 6)] = true;
                            }
                        }
                    }
                    for (let i = 0; i < isInDirection.length; i++) {
                        if ( !isInDirection[i]) {
                            return false;
                        }
                    }
                    return true;
                },

                tryBuildGlue(sudoku: Sudoku, sudokus: FourConnectSudokuType[], data: FourConnectDataType): Sudoku {
                    let glueOrthogonals = data.glueOrthogonals
                    let isConnected = false;
                    let triesLeft = 20;
                    let solve: ClueSolve;
                    let copy = sudoku.deepcopy();
                    let area: number[];
                    while ( !isConnected && triesLeft > 0) {
                        sudoku = copy.deepcopy();
                        switch (data.glue) {
                            case "stretched":
                                area = RegionUtils.getRectangleStretched([sudokus[0].y + 1, sudokus[0].x + 1], sudoku.width, 6, 6, 2, 2);
                                sudoku.updateBoardPreset("fullBinary", area, 63);
                                sudoku.updateRemovePriority(area, data.removePriorities.glueBinary);
                                let onlyRegions = RegionUtils.getRegionsForRectangle(area, 2, 3);
                                let stretchedRegions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
                                sudoku.addSameCluesDiffRegions(
                                    Solve.region.normal.solve,
                                    null,
                                    null,
                                    true,
                                    true,
                                    stretchedRegions
                                )
                                sudoku.addCustomDisplays(Display.custom.variations.stretched.displayOctagonSquareOutline, [onlyRegions[0], onlyRegions[3], onlyRegions[4]]);
                                sudoku.addCustomDisplays(Display.custom.variations.stretched.displaySquareOutline, [onlyRegions[1], onlyRegions[2], onlyRegions[5]]);
                                break;
                            case "stretchedDiagonal":
                                let rowStarts = RegionUtils.getStraightLineByDirection([sudokus[0].y + 6, sudokus[0].x + 1], sudoku.width, 6, RegionUtils.DOWN_RIGHT);
                                let columnStarts = RegionUtils.getStraightLineByDirection([sudokus[0].y + 6, sudokus[0].x + 1], sudoku.width, 6, RegionUtils.UP_RIGHT);
                                let rows: number[][] = [];
                                for (let i = 0; i < rowStarts.length; i++) {
                                    let start = rowStarts[i];
                                    rows.push(RegionUtils.getStraightLineByDirection(start, sudoku.width, 6, RegionUtils.UP_RIGHT));
                                }
                                let columns: number[][] = [];
                                for (let i = 0; i < columnStarts.length; i++) {
                                    let start = columnStarts[i];
                                    columns.push(RegionUtils.getStraightLineByDirection(start, sudoku.width, 6, RegionUtils.DOWN_RIGHT));
                                }
                                area = [];
                                for (let i = 0; i < rows.length; i++) {
                                    for (let j = 0; j < rows.length; j++) {
                                        area.push(rows[i][j]);
                                    }
                                }
                                let diagonalRegs = RegionUtils.getRegionsForRectangle(area, 2, 3);
                                sudoku.addSameCluesDiffRegions(
                                    Solve.region.normal.solve,
                                    null,
                                    null,
                                    true,
                                    true,
                                    rows.concat(columns, diagonalRegs),
                                )
                                sudoku.updateBoardPreset("fullBinary", area, 63);
                                sudoku.addCustomDisplays(Display.custom.variations.stretched.displayOctagonSquareOutline, [diagonalRegs[0], diagonalRegs[3], diagonalRegs[4]]);
                                sudoku.addCustomDisplays(Display.custom.variations.stretched.displaySquareOutline, [diagonalRegs[1], diagonalRegs[2], diagonalRegs[5]]);
                                break;
                            case "skyscraper":
                            case "skyscraperVisible":
                            case "outsideSumOfTwo":
                            case "outsideSumOfThree":
                            case "xSum":
                            case "evenOddSum":
                            case "xPositionValue":
                            case "outside":
                            case "firstSeenEven":
                            case "firstSeenOdd":
                            case "firstSeenEvenOrFirstOdd":
                            case "secondSeenEvenOrSecondOdd":
                            case "secondSeenSameParity":
                            case "firstSeenOtherParity":
                            case "secondSeenOtherParity":
                                let regions = [
                                    RegionUtils.getGridlinesForArea(data.areas[0], sudoku.width, RegionUtils.UP | RegionUtils.LEFT),
                                    RegionUtils.getGridlinesForArea(data.areas[1], sudoku.width, RegionUtils.UP | RegionUtils.RIGHT),
                                    RegionUtils.getGridlinesForArea(data.areas[2], sudoku.width, RegionUtils.DOWN | RegionUtils.RIGHT),
                                    RegionUtils.getGridlinesForArea(data.areas[3], sudoku.width, RegionUtils.DOWN | RegionUtils.LEFT)
                                ];

                                let hints = [
                                    RegionUtils.getHintPosForDirectionalRegions(regions[0]),
                                    RegionUtils.getHintPosForDirectionalRegions(regions[1]),
                                    RegionUtils.getHintPosForDirectionalRegions(regions[2]),
                                    RegionUtils.getHintPosForDirectionalRegions(regions[3]),
                                ];

                                let allRegs = regions[0].concat(regions[1], regions[2], regions[3]);
                                let allHints = hints[0].concat(hints[1], hints[2], hints[3]);
                                switch (data.glue) {
                                    case "skyscraper":
                                        sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                        for (let i = 0; i < 4; i++) {
                                            if (sudokus[i].rules.indexOf("nonconsecutive") !== -1) {
                                                sudoku.updateBoardPreset("fullBinary", hints[i], 0b1111);
                                            }
                                        }
                                        solve = Solve.line.skyscraper.solve;
                                        break;
                                    case "skyscraperVisible":
                                        sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                        solve = Solve.line.skyscraperVisible.solve;
                                        break;
                                    case "xSum":
                                        sudoku.updateBoardPreset("fullBinary", allHints, (1 << 21) - 1);
                                        solve = Solve.line.xSum.solve;
                                        break;
                                    case "evenOddSum":
                                        sudoku.updateBoardPreset("fullBinary", allHints, (1 << 12) - 1);
                                        solve = Solve.line.evenOddSum.solve;
                                        break;
                                    case "xPositionValue":
                                        sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                        solve = Solve.line.xPositionValue.solve;
                                        break;
                                    case "firstSeenEven":
                                    case "firstSeenOdd":
                                    case "firstSeenEvenOrFirstOdd":
                                    case "secondSeenEvenOrSecondOdd":
                                    case "secondSeenSameParity":
                                    case "firstSeenOtherParity":
                                    case "secondSeenOtherParity":
                                        if (data.glue === "firstSeenEven") {
                                            sudoku.updateBoardPreset("fullBinary", allHints, 0b101010);
                                        } else if (data.glue === "firstSeenOdd") {
                                            sudoku.updateBoardPreset("fullBinary", allHints, 0b10101);
                                        } else {
                                            sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                        }
                                        solve = Solve.line[data.glue].solve;
                                        break;
                                    case "outsideSumOfTwo":
                                    case "outsideSumOfThree":
                                        sudoku.updateBoardPreset("fullBinary", allHints, (1 << 15) - 1 - 0b11);
                                        let regionLength = data.glue === "outsideSumOfTwo" ? 2 : 3;
                                        let outsideSumRegs: number[][] = [];
                                        for (let i = 0; i < allRegs.length; i++) {
                                            outsideSumRegs.push(allRegs[i].slice(0, regionLength));
                                        }
                                        allRegs = outsideSumRegs;
                                        solve = Solve.line.outsideSum.solve;
                                        break;
                                    case "outside":
                                        sudoku.updateBoardPreset("fullBinary", allHints, 0b111111);
                                        let outsideRegs: number[][] = [];
                                        for (let i = 0; i < allRegs.length; i++) {
                                            outsideRegs.push(allRegs[i].slice(0, 3));
                                        }
                                        allRegs = outsideRegs;
                                        solve = Solve.line.outside.solve;
                                        break;
                                    default: throw "Impossible to reach";
                                }
                                sudoku.addClues(
                                    allRegs.length,
                                    solve,
                                    null,
                                    null,
                                    true,
                                    true,
                                    allRegs,
                                    true,
                                    allHints
                                )
                                sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, allHints);
                                break;
                            case "littleKiller":
                                let lilKillerRegions = [
                                    RegionUtils.getLittleKillerLinesForRectangle([sudokus[0].y, sudokus[0].x], sudoku.width, 6, 6, RegionUtils.RIGHT | RegionUtils.DOWN, 2, 4),
                                    RegionUtils.getLittleKillerLinesForRectangle([sudokus[1].y, sudokus[1].x], sudoku.width, 6, 6, RegionUtils.DOWN | RegionUtils.LEFT, 2, 4, false),
                                    RegionUtils.getLittleKillerLinesForRectangle([sudokus[2].y, sudokus[2].x], sudoku.width, 6, 6, RegionUtils.LEFT | RegionUtils.UP, 2, 4),
                                    RegionUtils.getLittleKillerLinesForRectangle([sudokus[3].y, sudokus[3].x], sudoku.width, 6, 6, RegionUtils.UP | RegionUtils.RIGHT, 2, 4, false),
                                ];

                                let oneBin = [(1 << 12) - 1 - 0b1, (1 << 18) - 1 - 0b11, (1 << 24) - 1 - 0b111];
                                let binary = oneBin.concat(oneBin);
                                for (let i = 0; i < 4; i++) {
                                    let lilKillerRegs = lilKillerRegions[i];
                                    let lilKillerHints: number[] = [];
                                    for (let j = 0; j < lilKillerRegs.length; j++) {
                                        lilKillerHints.push(lilKillerRegs[j].shift()!)
                                    }
                                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                                        sudoku, data.normalRegions[i], false, true,
                                        Solve.region.killer.solve,
                                        Solve.region.killer.solveDigitsRepeat,
                                        null,
                                        Display.line.littleKiller.display,
                                        true,
                                        true,
                                        lilKillerRegs,
                                        true,
                                        lilKillerHints
                                    );
                                    sudoku.updateBoardPreset("fullBinary", lilKillerHints, binary);
                                    sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, lilKillerHints);
                                }
                                break;
                            case "disparity":
                            case "nonconsecutive":
                                solve = data.glue === "disparity" ? Solve.pair.disparity.solve : Solve.pair.nonconsecutive.solveDigitsRepeat;
                                sudoku.addSameCluesDiffRegions(
                                    solve,
                                    null,
                                    null,
                                    true,
                                    true,
                                    glueOrthogonals
                                );
                                break;
                            case "consecutive":
                                sudoku.addSameCluesDiffRegions(
                                    Solve.pair.consecutive.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.consecutive.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "greaterThanConsecutive":
                                sudoku.addSameCluesDiffRegions(
                                    Solve.pair.greaterThanConsecutive.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.greaterThanConsecutive.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "greaterThanOrEqual":
                                sudoku.addSameCluesDiffRegions(
                                    Solve.pair.greaterThanOrEqual.solve,
                                    null,
                                    Display.orthogonal.greaterThanOrEqual.displayInOneCellGap,
                                    false,
                                    false,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "kropki":
                            case "antikropki":
                            case "fadedKropki":
                            case "twoThreeKropki":
                            case "doubleKropki":
                            case "kropkiSquared":
                            case "XV":
                            case "XVIXV":
                                sudoku.addSameCluesDiffRegions(
                                    Solve.pair[data.glue].solveDigitsRepeat,
                                    null,
                                    Display.orthogonal[data.glue].displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "romanIntersection":
                            case "sum":
                            case "difference":
                            case "sumOrDifference":
                            case "sumThenDifference":
                            case "product":
                            case "quotient":
                                sudoku.addSameCluesDiffRegions(
                                    Solve.pair[data.glue].solveDigitsRepeat,
                                    null,
                                    Display.orthogonal[data.glue].displayInOneCellGap,
                                    false,
                                    false,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "square":
                            case "prime":
                            case "squarePrime":
                                sudoku.addSameCluesDiffRegions(
                                    Solve.pair[data.glue].solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.squarePrime.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            case "makodoku":
                                sudoku.addSameCluesDiffRegions(
                                    Solve.pair.makodoku.solveDigitsRepeat,
                                    null,
                                    Display.orthogonal.makodoku.displayInOneCellGap,
                                    false,
                                    true,
                                    glueOrthogonals,
                                    true
                                );
                                break;
                            default:
                                throw "Invalid glue type: " + data.glue;
                        }

                        let glueArea: number[] = [];
                        for (let i = 0; i < glueOrthogonals.length; i++) {
                            glueArea.push((glueOrthogonals[i][0] + glueOrthogonals[i][0]) / 2);
                        }
                        sudoku.updateRemovePriority(glueArea, data.removePriorities.glueBinary);

                        console.log("4 - TRY BUILD");
                        Builder.build(sudoku);
                        if (sudoku.hasTask) {
                            isConnected = Creator.get.fourConnected.functions.checkForGlueConnection(sudoku, data);
                            triesLeft--;
                        } else {
                            triesLeft = 0;
                        }
                    }
                    if ( !isConnected) {
                        sudoku.hasTask = false;
                    }
                    return sudoku;
                },
            },

            random6666(): Sudoku | null {
                let _this = Creator.get.fourConnected.functions;

                let data = _this.getData();

                data.glue = ArrayUtils.getRandomElementWithWeights(data.glues, data.glueWeights);

                let sudokus = _this.getSudokus(data);

                let sudoku = new Sudoku(13 + data.sizeIncrease[0] + data.sizeIncrease[2], 13 + data.sizeIncrease[1] + data.sizeIncrease[3]);
                _this.setSudokuName(sudoku, sudokus, data);

                data.areas = [
                    RegionUtils.getRectangle([sudokus[0].y, sudokus[0].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[1].y, sudokus[1].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[2].y, sudokus[2].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[3].y, sudokus[3].x], sudoku.width, 6, 6)
                ];

                data.glueOrthogonals = _this.getGlueOrthogonals(sudoku, data.sizeIncrease);

                let successful: boolean;
                console.log("4 - FOR EACH");
                [sudoku, successful] = _this.tryBuildEachSudoku(sudoku, sudokus, data);
                if ( !successful) { return null; }

                sudoku.updateFlags("solver", Solver.flags.CHILD_STRATEGY);
                sudoku.updateFlags("rule", Rule.flags.NO_FLAG);
                sudoku.updateBuilderTries(500, 10, 5000);

                console.log("4 - GLUE");
                sudoku = _this.tryBuildGlue(sudoku, sudokus, data);

                if (sudoku.hasTask) {
                    let rules: BasicRuleType[] = [];
                    for (let i = 0; i < sudokus.length; i++) {
                        rules = rules.concat(sudokus[i].rules);
                    }
                    sudoku.renderMargin = SudokuUtils.getRenderMarginsForRules(sudoku, rules);
                    return sudoku;
                }
                return null;
            },
        },

        variations: {
            duodoku(size: number, hasRegions: boolean, subHeight: number | null = null, subWidth: number | null = null): Sudoku {
                if (hasRegions && (subHeight === null || subWidth === null)) {
                    throw "Can't make a duodoku that has regions without a given subHeight or subWidth.";
                }
                let sudoku = new Sudoku(size + 1, size + 1);
                sudoku.name = "duodoku";
                let fullBinary = (1 << size) - 1;

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, size, size);
                sudoku.updateBoardPreset("fullBinary", area, fullBinary)
                sudoku.addCustomDisplay(Display.border.displayAreaDotted, area);
                let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_TRIPLE,
                    Display.none,
                    true,
                    true,
                    gridlines
                )
                if (hasRegions) {
                    let regions = RegionUtils.getRegionsForRectangle(area, subHeight!, subWidth!);
                    sudoku.addSameCluesDiffRegions(
                        Solve.region.normal.solve,
                        Rule.flags.NORMAL_TRIPLE,
                        Display.region.normal.displayDashedBorder,
                        true,
                        true,
                        regions
                    )
                }

                SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, 0, size, size);
                if (hasRegions) {
                    SudokuUtils.addNormalRegions(sudoku, 0, fullBinary, size, size, "region", subHeight, subWidth);
                }

                sudoku.updateBuilderTries(10, 1, 1);
                Builder.build(sudoku);
                return sudoku;
            },

            multidimensional(size: number, dimensions: 3 | 4, diagonal: boolean = false, doDoubles: boolean = false): Sudoku {
                if (size < 2) {
                    throw "Can't create a multidimensional sudoku of size smaller than 2.";
                }
                let ruleFlags = doDoubles ? Rule.flags.NORMAL_DOUBLE : Rule.flags.NO_FLAG;

                let height = dimensions === 3 ? size : size * (size + 1) - 1;
                let width = size * (size + 1) - 1;
                let sudoku = new Sudoku(height, width);
                sudoku.name = `${size}`;
                for (let i = 1; i < dimensions; i++) {
                    sudoku.name += `x${size}`;
                }
                sudoku.name += " sudoku";
                if (diagonal) {
                    sudoku.name += " diagonální";
                }
                let fullBinary = (1 << size) - 1;

                let incrementsByDir = [1, sudoku.width, size + 1, sudoku.width * (size + 1)];
                let indexes = ArrayUtils.createArray1d(dimensions, 0);
                indexes[0] = -1;
                let end = false;
                let edgeCount = dimensions; // count of indexes which values are 0 or size-1
                while (true) {
                    // iterates through indexes
                    for (let i = 0; i < dimensions; i++) {
                        indexes[i] += 1;
                        if (indexes[i] === 1 && indexes[i] < size - 1) {
                            edgeCount--;
                        } else if (indexes[i] === size - 1 && indexes[i] > 1) {
                            edgeCount++;
                        }
                        if (indexes[i]!==size) {
                            break;
                        } else if (i === dimensions - 1) {
                            end = true;
                            break;
                        }
                        indexes[i] = 0;
                    }
                    if (end) {
                        break;
                    }

                    let cellId = 0;
                    for (let dir = 0; dir < dimensions; dir++) {
                        cellId += indexes[dir] * incrementsByDir[dir];
                    }
                    sudoku.updateBoardPreset("fullBinary", [cellId], fullBinary);

                    for (let dir = 0; dir < dimensions; dir++) {
                        if (indexes[dir]!==0) {
                            continue;
                        }

                        let line = ArrayUtils.createArray1dIncremented(size, cellId, incrementsByDir[dir]);
                        sudoku.addClue(
                            Solve.region.normal.solve,
                            ruleFlags,
                            Display.none,
                            true,
                            true,
                            line,
                            false
                        );
                    }

                    if ( !diagonal || edgeCount!==dimensions || indexes[dimensions - 1]!==0) {
                        continue;
                    }
                    // do diagonal and this is one of the half of the vertices
                    let increment = 0;
                    for (let i = 0; i < dimensions; i++) {
                        increment += (indexes[i] === 0 ? 1 : -1) * incrementsByDir[i];
                    }
                    let line = ArrayUtils.createArray1dIncremented(size, cellId, increment);
                    sudoku.addClue(
                        Solve.region.normal.solve,
                        ruleFlags,
                        Display.region.normal.displayGreyBackground,
                        true,
                        true,
                        line,
                        false
                    );
                }

                let max = size ** (dimensions - 2);
                for (let i = 0; i < max; i++) {
                    let rowId = Math.floor(i / size);
                    let colId = i % size;
                    let region = RegionUtils.getRectangle([rowId * (size + 1), colId * (size + 1)], sudoku.width, size, size);
                    sudoku.addCustomDisplay(Display.border.displayArea, region);
                }

                sudoku.updateBuilderTries(1000 * size, 1, 100);
                Builder.build(sudoku);
                return sudoku;
            },

            shifted(size: 4 | 6 | 8 | 9): Sudoku {
                let subHeight: number = 0;
                let subWidth: number = 0;
                switch (size) {
                    case 4: subHeight = 2; subWidth = 2; break;
                    case 6: subHeight = 2; subWidth = 3; break;
                    case 8: subHeight = 2; subWidth = 4; break;
                    case 9: subHeight = 3; subWidth = 3; break;
                }
                let sudoku = new Sudoku(size + subHeight - 1, size + subWidth - 1);
                sudoku.name = "posunuté";

                let corners: [number, number][] = [];
                for (let i = 0; i < subWidth; i++) {
                    for (let j = 0; j < subHeight; j++) {
                        let y = i * subHeight + j;
                        let x = j * subWidth + subWidth - 1 - i;
                        corners.push([y, x]);
                    }
                }
                let area: number[] = [];
                for (let i = 0; i < corners.length; i++) {
                    let region = RegionUtils.getRectangle(corners[i], sudoku.width, subHeight, subWidth);
                    sudoku.addClue(
                        Solve.region.normal.solve,
                        null,
                        Display.region.normal.display,
                        true,
                        true,
                        region
                    );
                    area = area.concat(region);
                }
                let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    null,
                    true,
                    true,
                    gridlines
                )
                sudoku.updateBoardPreset("fullBinary", area, (1 << size) - 1);
                sudoku.addCustomDisplay(Display.border.displayArea, area);
                sudoku.updateFlags("rule", Rule.flags.NORMAL_TRIPLE);

                Builder.build(sudoku);
                return sudoku;
            },

            inAndOut(): Sudoku {
                let sudoku = new Sudoku(12, 12);

                let area: number[] = [];
                let regions: number[][] = [];
                for (let i = 0; i < 3; i++) {
                    for (let j = 0; j < 3; j++) {
                        let region: number[] = [];
                        let yStart = 1 + i * 4;
                        let xStart = 1 + j * 4;
                        for (let y = yStart; y < yStart + 3; y++) {
                            for (let x = xStart; x < xStart + 3; x++) {
                                let id = y * sudoku.width + x;
                                region.push(id);
                                area.push(id);
                            }
                        }
                        regions.push(region);
                    }
                }

                sudoku.updateBoardPreset("fullBinary", area, 511);
                sudoku.addCustomDisplay(Display.border.displayArea, area);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                    regions
                );
                let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_TRIPLE,
                    Display.none,
                    true,
                    true,
                    gridlines
                );

                for (let i = 0; i < regions.length; i++) {
                    let region = regions[i];
                    let outsideRegs = RegionUtils.getGridlinesForArea(region, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
                    sudoku.addSameCluesDiffRegions(
                        Solve.line.outside.solve,
                        null,
                        Display.custom.variations.inAndOut.displayHintsWithArrow,
                        false,
                        false,
                        outsideRegs,
                        true
                    );
                }

                sudoku.updateBoardPreset("task", area, 0);
                Builder.build(sudoku);
                return sudoku;
            },

            parquet(size: 4 | 6 | 9, hintsInBig: boolean = false): Sudoku {
                let sudoku: Sudoku;
                let area: number[];
                let rows: number[][];
                let columns: number[][];
                let regions: number[][];
                let topLeftCorners: number[]; let normal: number[]; let big: number[];
                let topLeftDiagonal: number[]; let bottomLeftDiagonal: number[];
                switch (size) {
                    case 4:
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

                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            rows.concat(columns, regions)
                        );

                        topLeftCorners = RegionUtils.getRectangleStretched(0, sudoku.width, 2, 2, 3, 3);
                        let regs3x3: number[][] = [];
                        for (let i = 0; i < topLeftCorners.length; i++) {
                            regs3x3.push(RegionUtils.getRectangle(topLeftCorners[i], sudoku.width, 3, 3));
                        }
                        sudoku.addCustomDisplays(Display.region.normal.display, regs3x3);

                        normal = [2, 3, 12, 17, 18, 23, 32, 33];
                        sudoku.addCustomDisplay(Display.border.displayNormalBorders, normal);

                        topLeftDiagonal = [10, 25];
                        bottomLeftDiagonal = [7, 28];
                        sudoku.addCustomDisplay(Display.custom.variations.parquet.displayTopLeftDiagonal, topLeftDiagonal);
                        sudoku.addCustomDisplay(Display.custom.variations.parquet.displayBottomLeftDiagonal, bottomLeftDiagonal);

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
                        sudoku.updateFlags("rule", Rule.flags.NORMAL_DOUBLE);
                        sudoku.updateFlags("solver", Solver.flags.BRUTEFORCE);
                        break;
                    case 6:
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

                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            rows.concat(columns, regions)
                        );

                        topLeftCorners = RegionUtils.getRectangleStretched(0, sudoku.width, 3, 2, 3, 4);
                        let regs3x4: number[][] = [];
                        for (let i = 0; i < topLeftCorners.length; i++) {
                            regs3x4.push(RegionUtils.getRectangle(topLeftCorners[i], sudoku.width, 3, 4));
                        }
                        sudoku.addCustomDisplays(Display.region.normal.display, regs3x4);

                        normal = [3, 4, 16, 17, 22, 23, 24, 25, 30, 31, 43, 44, 51, 52, 64, 65, 70, 71];
                        let rightBorder = [0, 8, 6, 14, 32, 40, 38, 46, 48, 56, 54, 62];
                        sudoku.addCustomDisplay(Display.border.displayNormalBorders, normal);
                        sudoku.addCustomDisplay(Display.custom.variations.parquet.displayRightBorderNormal, rightBorder);


                        topLeftDiagonal = [13, 34, 61];
                        bottomLeftDiagonal = [10, 37, 58];
                        sudoku.addCustomDisplay(Display.custom.variations.parquet.displayTopLeftDiagonal, topLeftDiagonal);
                        sudoku.addCustomDisplay(Display.custom.variations.parquet.displayBottomLeftDiagonal, bottomLeftDiagonal);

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
                        sudoku.updateFlags("rule", Rule.flags.NORMAL_TRIPLE);
                        sudoku.updateFlags("solver", Solver.flags.BRUTEFORCE);
                        break;
                    case 9:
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

                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            rows.concat(columns, regions, bigGridlines)
                        );

                        topLeftCorners = RegionUtils.getRectangleStretched(0, sudoku.width, 3, 3, 4, 4);
                        let regs4x4: number[][] = [];
                        for (let i = 0; i < topLeftCorners.length; i++) {
                            regs4x4.push(RegionUtils.getRectangle(topLeftCorners[i], sudoku.width, 4, 4));
                        }
                        sudoku.addCustomDisplays(Display.region.normal.display, regs4x4);

                        normal = [
                            2, 3, 4, 5, 10, 11, 15, 16, 23, 24, 31, 32, 36, 37, 42, 43, 44, 45,
                            48, 49, 54, 55, 56, 57, 60, 67, 68, 75, 76, 83, 86, 87, 88, 89, 94, 95,
                            98, 99, 100, 101, 106, 107, 111, 112, 119, 120, 127, 128, 132, 133, 138, 139, 140, 141
                        ];
                        sudoku.addCustomDisplay(Display.border.displayNormalBorders, normal);

                        topLeftDiagonal = [18, 29, 62, 73, 70, 81, 114, 125];
                        bottomLeftDiagonal = [13, 26, 21, 34, 65, 78, 109, 122, 117, 130];
                        sudoku.addCustomDisplay(Display.custom.variations.parquet.displayTopLeftDiagonal, topLeftDiagonal);
                        sudoku.addCustomDisplay(Display.custom.variations.parquet.displayBottomLeftDiagonal, bottomLeftDiagonal);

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
                        sudoku.updateFlags("rule", Rule.flags.NORMAL_TRIPLE);
                        break;
                    default:
                        throw "Invalid parquet size: " + size;
                }
                sudoku.name = "parkety";
                Builder.build(sudoku);
                return sudoku;
            },

            parquetOther66(hintsInBig: boolean = false): Sudoku {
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

                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.none,
                    true,
                    true,
                    rows.concat(columns, regions)
                );

                let topLeftCorners = RegionUtils.getRectangleStretched(0, sudoku.width, 3, 2, 4, 6);
                let regs4x6: number[][] = [];
                for (let i = 0; i < topLeftCorners.length; i++) {
                    regs4x6.push(RegionUtils.getRectangle(topLeftCorners[i], sudoku.width, 4, 6));
                }
                sudoku.addCustomDisplays(Display.region.normal.display, regs4x6);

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
                sudoku.addCustomDisplays(Display.custom.variations.parquet.displayLightningStrike, normalS);

                let topLeftDiagonal = [13, 28, 67, 82, 109, 124];
                let bottomLeftDiagonal = [22, 31, 64, 73, 118, 127];
                sudoku.addCustomDisplay(Display.custom.variations.parquet.displayTopLeftDiagonal, topLeftDiagonal);
                sudoku.addCustomDisplay(Display.custom.variations.parquet.displayBottomLeftDiagonal, bottomLeftDiagonal);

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
                sudoku.updateFlags("rule", Rule.flags.NORMAL_TRIPLE);
                sudoku.updateFlags("solver", Solver.flags.BRUTEFORCE);
                Builder.build(sudoku);
                return sudoku;
            },

            halvedSquares(size: 4 | 6 | 8, hintsInHalved: boolean = false): Sudoku {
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
                let visibleArea: number[]; let visibleRegs: number[][]; let diagonals: number[];
                switch (size) {
                    case 4:
                        area = RegionUtils.getRectangle(0, sudoku.width, 6, 4);

                        rows = [
                            [0, 1, 2, 3, 16, 18],
                            [4, 5, 6, 7, 17, 19],
                            [8, 9, 10, 11, 20, 22],
                            [12, 13, 14, 15, 21, 23],
                        ];
                        cols = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.DOWN);
                        regions = [
                            [0, 1, 4, 5, 16, 17],
                            [2, 3, 6, 7, 18, 19],
                            [8, 9, 12, 13, 20, 21],
                            [10, 11, 14, 15, 22, 23]
                        ];
                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            rows.concat(cols, regions)
                        );

                        pairs = [[0, 16], [2, 18], [5, 17], [7, 19], [8, 20], [10, 22], [13, 21], [15, 23]]; // first is smaller
                        sudoku.addSameCluesDiffRegions(
                            Solve.pair.greaterThanOrEqual.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            pairs,
                            true,
                            null,
                            [-1]
                        );

                        visibleArea = RegionUtils.getRectangle(0, sudoku.width, 4, 4);
                        visibleRegs = RegionUtils.getRegionsForRectangle(visibleArea, 2, 2);
                        sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
                        sudoku.addCustomDisplays(Display.region.normal.display, visibleRegs);
                        diagonals = [0, 2, 5, 7, 8, 10, 13, 15];
                        sudoku.addCustomDisplay(Display.custom.variations.halvedSquares.displayDiagonals, diagonals);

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
                        area = RegionUtils.getRectangle(0, sudoku.width, 9, 6);

                        rows = [
                            [0, 1, 2, 3, 4, 5, 36, 38, 40],
                            [6, 7, 8, 9, 10, 11, 37, 39, 41],
                            [12, 13, 14, 15, 16, 17, 42, 44, 46],
                            [18, 19, 20, 21, 22, 23, 43, 45, 47],
                            [24, 25, 26, 27, 28, 29, 48, 50, 52],
                            [30, 31, 32, 33, 34, 35, 49, 51, 53],
                        ];
                        cols = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.DOWN);
                        regions = [
                            [0, 1, 2, 6, 7, 8, 36, 37, 38],
                            [3, 4, 5, 9, 10, 11, 39, 40, 41],
                            [12, 13, 14, 18, 19, 20, 42, 43, 44],
                            [15, 16, 17, 21, 22, 23, 45, 46, 47],
                            [24, 25, 26, 30, 31, 32, 48, 49, 50],
                            [27, 28, 29, 33, 34, 35, 51, 52, 53],
                        ];
                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            rows.concat(cols, regions)
                        );

                        pairs = [
                            [0, 36], [2, 38], [4, 40], [7, 37], [9, 39], [11, 41], [12, 42], [14, 44], [16, 46],
                            [19, 43], [21, 45], [23, 47], [24, 48], [26, 50], [28, 52], [31, 49], [33, 51], [35, 53],
                        ]; // first is smaller
                        sudoku.addSameCluesDiffRegions(
                            Solve.pair.greaterThanOrEqual.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            pairs,
                            true,
                            null,
                            [-1]
                        );

                        visibleArea = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                        visibleRegs = RegionUtils.getRegionsForRectangle(visibleArea, 2, 3);
                        sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
                        sudoku.addCustomDisplays(Display.region.normal.display, visibleRegs);
                        diagonals = [0, 2, 4, 7, 9, 11, 12, 14, 16, 19, 21, 23, 24, 26, 28, 31, 33, 35];
                        sudoku.addCustomDisplay(Display.custom.variations.halvedSquares.displayDiagonals, diagonals);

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
                    case 8:
                        area = RegionUtils.getRectangle(0, sudoku.width, 12, 8);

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
                        cols = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.DOWN);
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
                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            rows.concat(cols, regions)
                        );

                        pairs = [
                            [0, 64], [2, 66], [4, 68], [6, 70], [9, 65], [11, 67], [13, 69], [15, 71],
                            [16, 72], [18, 74], [20, 76], [22, 78], [25, 73], [27, 75], [29, 77], [31, 79],
                            [32, 80], [34, 82], [36, 84], [38, 86], [41, 81], [43, 83], [45, 85], [47, 87],
                            [48, 88], [50, 90], [52, 92], [54, 94], [57, 89], [59, 91], [61, 93], [63, 95],
                        ]; // first is smaller
                        sudoku.addSameCluesDiffRegions(
                            Solve.pair.greaterThanOrEqual.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            pairs,
                            true,
                            null,
                            [-1]
                        );

                        visibleArea = RegionUtils.getRectangle(0, sudoku.width, 8, 8);
                        visibleRegs = RegionUtils.getRegionsForRectangle(visibleArea, 2, 4);
                        sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
                        sudoku.addCustomDisplays(Display.region.normal.display, visibleRegs);
                        diagonals = [0, 2, 4, 6, 9, 11, 13, 15, 16, 18, 20, 22, 25, 27, 29, 31,
                            32, 34, 36, 38, 41, 43, 45, 47, 48, 50, 52, 54, 57, 59, 61, 63];
                        sudoku.addCustomDisplay(Display.custom.variations.halvedSquares.displayDiagonals, diagonals);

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
                            throw "8x8 size is not possible without any hints in halved cells.";
                        }
                        break;
                    default:
                        throw "Invalid halvedSquares size: " + size;
                }
                sudoku.updateBoardPreset("fullBinary", area, (1 << height) - 1);
                Builder.build(sudoku);
                return sudoku;
            },

            splitSquares(size: 4 | 6): Sudoku {
                let height = size * 1.5;
                let width = size;
                let sudoku = new Sudoku(height, width);
                sudoku.name = "rozštěpené čtverce";
                sudoku.setRenderScope({from: {y: 0, x: 0}, to: {y: size - 1, x: size - 1}});
                let area = RegionUtils.getRectangle(0, sudoku.width, height, width);
                let rows: number[][]; let cols: number[][]; let regions: number[][];
                let visibleArea: number[]; let visibleRegs: number[][];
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
                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            rows.concat(cols, regions)
                        );

                        visibleArea = RegionUtils.getRectangle(0, sudoku.width, 4, 4);
                        visibleRegs = RegionUtils.getRegionsForRectangle(visibleArea, 2, 2);
                        sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
                        sudoku.addCustomDisplays(Display.region.normal.display, visibleRegs);
                        horizontalLines = [0, 2, 8, 10];
                        verticalLines = [5, 7, 13, 15];
                        sudoku.addCustomDisplay(Display.custom.variations.splitSquares.displayHorizontalLine, horizontalLines);
                        sudoku.addCustomDisplay(Display.custom.variations.splitSquares.displayVerticalLine, verticalLines);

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
                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            null,
                            Display.none,
                            true,
                            true,
                            rows.concat(cols, regions)
                        );

                        visibleArea = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                        visibleRegs = RegionUtils.getRegionsForRectangle(visibleArea, 2, 3);
                        sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
                        sudoku.addCustomDisplays(Display.region.normal.display, visibleRegs);
                        horizontalLines = [0, 2, 4, 12, 14, 16, 24, 26, 28];
                        verticalLines = [7, 9, 11, 19, 21, 23, 31, 33, 35];
                        sudoku.addCustomDisplay(Display.custom.variations.splitSquares.displayHorizontalLine, horizontalLines);
                        sudoku.addCustomDisplay(Display.custom.variations.splitSquares.displayVerticalLine, verticalLines);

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
                        throw "Invalid splitSquares size: " + size;
                }
                sudoku.updateBoardPreset("fullBinary", area, (1 << height) - 1);
                Builder.build(sudoku);
                return sudoku;
            },

            splitSquaresEverywhere(size: 4 | 6): Sudoku {
                let height = size * 2;
                let width = size;
                let subHeight = 2;
                let subWidth = size === 4 ? 2 : 3;

                let sudoku = new Sudoku(height, width);
                sudoku.name = "rozštěpené čtverce";
                sudoku.setRenderScope({from: {y: 0, x: 0}, to: {y: size - 1, x: size - 1}});

                // add clues
                let area = RegionUtils.getRectangle(0, size, height, width);
                let visibleArea = RegionUtils.getRectangle(0, sudoku.width, size, size);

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

                let regions = RegionUtils.getRegionsForRectangle(visibleArea, subHeight, subWidth);
                for (let i = 0; i < regions.length; i++) {
                    let region = regions[i];
                    let regLength = region.length;
                    for (let j = 0; j < regLength; j++) {
                        region.push(region[j] + size**2);
                    }
                }

                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.none,
                    true,
                    true,
                    rows.concat(cols, regions)
                );

                // add custom displays and binary displays
                let visibleRegs = RegionUtils.getRegionsForRectangle(visibleArea, subHeight, subWidth);
                sudoku.addCustomDisplay(Display.border.displayArea, visibleArea);
                sudoku.addCustomDisplays(Display.region.normal.display, visibleRegs);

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
                sudoku.addCustomDisplay(Display.custom.variations.splitSquares.displayHorizontalLine, horizontalLines);
                sudoku.addCustomDisplay(Display.custom.variations.splitSquares.displayVerticalLine, verticalLines);

                sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, horizontalLines, [Style.TOP, 0]);
                sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, verticalLines, [Style.LEFT, 0]);
                sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, bottomAbove, [Style.BOTTOM, size]);
                sudoku.addBinaryDisplay(Display.binary.splitSquares.displayByDirAndAbovePos, rightAbove, [Style.RIGHT, size]);
                sudoku.updateBoardPreset("fullBinary", area, (1 << height) - 1);
                Builder.build(sudoku);
                return sudoku;
            },

            lowerUpperEstimate(size: number, regionType: NormalRegionType, subHeight: number, subWidth: number, isUpper: boolean, displayLimit: boolean = true): Sudoku {
                let sudoku = new Sudoku(size * (size + 2), size);
                sudoku.renderScope = {from: {y: 0, x: 0}, to: {y: size - 1, x: size - 1}};
                sudoku.name = isUpper ? "horní odhad" : "spodní odhad";
                let fullBinary = (1 << size) - 1;

                SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, 0, size, size);
                SudokuUtils.addNormalRegions(sudoku, 0, fullBinary, size, size, regionType, subHeight, subWidth);

                let firstArea = RegionUtils.getRectangle(0, sudoku.width, size, size);
                sudoku.updateBoardPreset("fullBinary", firstArea, fullBinary);
                sudoku.updateBoardPreset("task", firstArea, 0);
                sudoku.addBinaryDisplay(Display.binary.default.display, firstArea);
                let lastAreaStartId = size**2 * (size + 1);
                let lastArea = RegionUtils.getRectangle(lastAreaStartId, sudoku.width, size, size);
                sudoku.updateBoardPreset("fullBinary", lastArea, fullBinary);
                sudoku.updateBoardPreset("task", lastArea, 1);
                sudoku.addClue(
                    Solve.region.clone.solve,
                    null,
                    null,
                    true,
                    false,
                    firstArea.concat(lastArea),
                    false,
                    null,
                    null,
                    0
                );

                let solve: ClueSolve = isUpper ? Solve.single.upperEstimateVariation.solve : Solve.single.lowerEstimateVariation.solve;
                for (let i = 0; i < size; i++) {
                    let startId = size**2 * (i + 1);
                    let area = RegionUtils.getRectangle(startId, sudoku.width, size, size);
                    sudoku.updateBoardPreset("fullBinary", area, 0b11);
                    sudoku.updateBoardPreset("solution", area, 1);
                    for (let j = 0; j < size**2; j++) {
                        let region = [startId + j, lastAreaStartId + j, j];
                        let hintValue = i + 1;
                        let removePriority = isUpper ? i + 2 : size - i + 1;
                        sudoku.addClue(
                            solve,
                            null,
                            Display.single.lowerUpperEstimateVariation.display,
                            true,
                            false,
                            region,
                            true,
                            null,
                            [hintValue],
                            removePriority
                        );
                    }
                }

                if (displayLimit) {
                    for (let i = 0; i < size**2; i++) {
                        let startId = lastAreaStartId - size**2 + i;
                        let region = ArrayUtils.createArray1dIncremented(size + 1, startId, -1 * size**2);
                        sudoku.addCustomDisplay(Display.custom.variations.lowerUpperEstimate.displayLimitHints, region, [isUpper]);
                    }
                }

                sudoku.updateBuilderTries(100, 1, 10);
                Builder.build(sudoku);
                return sudoku;
            },

            disjointGroups(size: 4 | 6 | 8 | 9): Sudoku {
                let sudoku = new Sudoku(size, size);
                sudoku.name = "duhové";
                let fullBinary = (1 << size) - 1;

                let subHeight = 2;
                let subWidth = 2;
                if (size === 9) {
                    subHeight = 3;
                }
                if (size === 6 || size === 9) {
                    subWidth = 3;
                } else if (size === 8) {
                    subWidth = 4;
                }
                SudokuUtils.addRegionSudoku(sudoku, fullBinary, 0, size, size, subHeight, subWidth);

                let disjointRegions = [];
                for (let i = 0; i < subHeight; i++) {
                    for (let j = 0; j < subWidth; j++) {
                        disjointRegions.push(RegionUtils.getRectangleStretched([i, j], sudoku.width, subWidth!, subHeight!, subHeight, subWidth));
                    }
                }
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    null,
                    true,
                    true,
                    disjointRegions
                )

                Builder.build(sudoku);
                return sudoku;
            },

            nonconsecutiveSpiral(size: number): Sudoku {
                let sudoku = new Sudoku(size, size);
                sudoku.name = "nesousledná spirála";

                SudokuUtils.addNonRegionSudoku(sudoku, (1 << size) - 1, 0, size, size);

                let area = RegionUtils.getRectangle(0, sudoku.width, size, size);
                let displayGrey: boolean[] = [];
                let subHeight: number | null = null;
                let subWidth: number | null = null;
                switch (size) {
                    case 6: displayGrey = [false, true, true, false, false, true]; subHeight = 2; subWidth = 3; break;
                    case 8: displayGrey = [false, true, true, false, false, true, true, false]; subHeight = 2; subWidth = 4; break;
                    case 9: displayGrey = [false, true, false, true, false, true, false, true, false]; subHeight = 3; subWidth = 3; break;
                    case 10: displayGrey = [false, true, true, false, false, true, true, false, false, true]; subHeight = 2; subWidth = 5; break;
                    case 12: displayGrey = [false, true, false, true, false, true, false, true, false, true, false, true]; subHeight = 3; subWidth = 4; break;
                    case 16:
                        displayGrey = [false, true, false, true, true, false, true, false, false, true, false, true, true, false, true, false];
                        subHeight = 4; subWidth = 4; break;
                }
                if (subHeight !== null && subWidth !== null) {
                    let regions = RegionUtils.getRegionsForRectangle(area, subHeight, subWidth);
                    let displays: (ClueDisplay | null)[] = [];
                    for (let i = 0; i < displayGrey.length; i++) {
                        displays.push(displayGrey[i] ? Display.region.normal.displayGreyBackground : null);
                    }
                    sudoku.addClues(
                        regions.length,
                        Solve.region.normal.solve,
                        Rule.flags.NORMAL_TRIPLE,
                        displays,
                        true,
                        true,
                        regions
                    );
                }

                let spiral = RegionUtils.getSpiralForRectangle(0, sudoku.width, size, size);
                for (let i = 0; i < spiral.length - 1; i++) {
                    sudoku.addClue(
                        Solve.pair.nonconsecutive.solve,
                        null,
                        null,
                        true,
                        true,
                        [spiral[i], spiral[i + 1]]
                    );
                }
                sudoku.addCustomDisplay(Display.border.displaySpiral, spiral);

                Builder.build(sudoku);
                return sudoku;
            },

            doubleSkyscraper(size: number, maxHints: number = 1): Sudoku {
                if (size < 1 || size > 15) {
                    throw "Size must be between 1 and 15.";
                }
                let sudoku = new Sudoku(size + 2, (size + 2) * 3);
                sudoku.name = "dvojité mrakodrapy";
                let fullBinary = (1 << size) - 1;

                let gridlines: number[][][] = [];
                let hintPoss: number[][] = [];
                let areas: number[][] = [];
                for (let i = 0; i < 3; i++) {
                    let from: [number, number] = [1, 1 + (size + 2) * i];
                    areas.push(RegionUtils.getRectangle(from, sudoku.width, size, size));
                    gridlines.push(RegionUtils.getGridlinesForArea(areas[i], sudoku.width, RegionUtils.ALL_DIRS_4));
                    hintPoss.push(RegionUtils.getHintPosForDirectionalRegions(gridlines[i]));
                    if (i !== 1) {
                        sudoku.addCustomDisplay(Display.border.displayArea, areas[i]);
                        sudoku.updateBoardPreset("fullBinary", areas[i], fullBinary);
                        sudoku.updateBoardPreset("fullBinary", hintPoss[i], fullBinary);
                        sudoku.addSameCluesDiffRegions(
                            Solve.region.normal.solve,
                            Rule.flags.NORMAL_TRIPLE,
                            null,
                            true,
                            true,
                            gridlines[i]
                        );
                        sudoku.addClues(
                            gridlines[i].length,
                            Solve.line.skyscraper.solve,
                            null,
                            Display.line.skyscraper.display,
                            true,
                            true,
                            gridlines[i],
                            true,
                            hintPoss[i]
                        );
                    } else {
                        sudoku.addCustomDisplay(Display.region.normal.display, areas[i]);
                        let sumFullBinary = (1 << (2 * fullBinary)) - 1 & ~0b11;
                        sudoku.updateBoardPreset("fullBinary", hintPoss[i], sumFullBinary);
                    }
                }
                let sumPairs: [number, number][] = [];
                for (let i = 0; i < hintPoss[0].length; i++) {
                    sumPairs.push([hintPoss[0][i], hintPoss[2][i]]);
                }
                sudoku.addClues(
                    gridlines[1].length,
                    Solve.pair.sum.solveDigitsRepeat,
                    null,
                    Display.pair.displayWithHintPos,
                    true,
                    true,
                    sumPairs,
                    true,
                    hintPoss[1]
                );
                sudoku.updateBoardPreset("task", hintPoss[1], 1);
                // sudoku.updateBoardPreset("task", hintPoss[0], 0);
                // sudoku.updateBoardPreset("task", hintPoss[2], 0);
                sudoku.updateBoardPreset("task", areas[0], 0);
                sudoku.updateBoardPreset("task", areas[2], 0);

                sudoku.updateFlags("solver", Solver.flags.BABY_STRATEGY);
                sudoku.updateGivens("binaries", 1, maxHints);
                sudoku.updateBuilderTries(1000, 1, 1000);
                Builder.build(sudoku);

                return sudoku;
            },

            suguru(height: number, width: number, minSize: number, maxSize: number, tries: number, doBlob: boolean = false): Sudoku {
                let sudoku = new Sudoku(height, width);
                sudoku.name = "suguru";

                let area = RegionUtils.getRectangle(0, sudoku.width, height, width);
                sudoku.addCustomDisplay(Display.border.displayArea, area);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, area, height, width, [], "antiking", true, false);

                let regionCreator = new RegionCreator(area, sudoku.width);
                regionCreator.setRegionConditions(0.8, 1, true, maxSize, minSize, maxSize);
                regionCreator.maxOneTime = 1;
                regionCreator.maxTime = 10;
                regionCreator.maxTries = 10;
                if (height * width > 1000) {
                    regionCreator.maxOneTime = 5;
                    regionCreator.maxTime = 50;
                }
                if (doBlob) {
                    regionCreator.mode = "blob";
                }

                sudoku.updateBuilderTries(40, 1, 40);
                let triesLeft = tries;
                let copy = sudoku.deepcopy();
                while (triesLeft > 0) {
                    triesLeft--;
                    sudoku = copy.deepcopy();
                    regionCreator.createNewRegionSizes();
                    regionCreator.createNewBoard();
                    if ( !regionCreator.hasBoard) {
                        continue;
                    }
                    let regions = regionCreator.regions;

                    sudoku.addSameCluesDiffRegions(
                        Solve.region.normal.solve,
                        null,
                        Display.region.normal.display,
                        true,
                        true,
                        regions
                    );
                    for (let i = 0; i < regions.length; i++) {
                        sudoku.updateBoardPreset("fullBinary", regions[i], (1 << regions[i].length) - 1);
                    }

                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);

                    if (sudoku.hasSolution) {
                        break;
                    }
                }

                sudoku.updateBuilderTries(1000, 1, 1000);
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_TASK);
                return sudoku;
            },

            mokunarabe(height: number, width: number, type: "sanmoku" | "yonmoku" | "gomoku", doOrthogonal: boolean = true, doDiagonal: boolean = true, fullBinary: number = 0b11): Sudoku {
                if ( !doOrthogonal && !doDiagonal) {
                    throw "Mokunarabe variation must be either orthogonal or diagonal, or both.";
                }
                let sudoku = new Sudoku(height, width);
                if ( !doOrthogonal) {
                    sudoku.name = `diagonální ${type}`;
                } else if ( !doDiagonal) {
                    sudoku.name = `ortogonální ${type}`;
                } else {
                    sudoku.name = `osmisměrné ${type}`;
                }
                let bitCount = BinaryUtils.countBits32(fullBinary);
                if (bitCount !== 2) {
                    sudoku.name += ` - ${bitCount} ${bitCount < 5 ? "symboly" : "symbolů"}`;
                }

                let area = RegionUtils.getRectangle(0, sudoku.width, height, width);
                sudoku.updateBoardPreset("fullBinary", area, fullBinary);

                if (doOrthogonal) {
                    let orthogonals = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                    sudoku.addSameCluesDiffRegions(
                        Solve.line[type].solve,
                        null,
                        null,
                        true,
                        true,
                        orthogonals
                    );
                }
                if (doDiagonal) {
                    let diagonals = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_DIAGONAL);
                    sudoku.addSameCluesDiffRegions(
                        Solve.line[type].solve,
                        null,
                        null,
                        true,
                        true,
                        diagonals
                    );
                }

                sudoku.addBinaryDisplay(Display.binary.mokunarabe.display, area);
                sudoku.addCustomDisplay(Display.border.displayArea, area);

                Builder.build(sudoku);
                return sudoku;
            },

            japaneseArrows(height: number, width: number, tries: number, maxBinaries: number = 1, minNumber: number = 2): Sudoku {
                if (height > 32 || width > 32) {
                    throw "Can't generate japanese arrows of size bigger than 32 in any direction.";
                }
                let sudoku = new Sudoku(height, width);
                sudoku.name = "japonské šipky";

                let area = RegionUtils.getRectangle(0, sudoku.width, height, width);
                sudoku.updateGivens("binaries", null, maxBinaries);
                sudoku.updateBuilderTries(10, 2, 20);

                let chance = 5 / area.length;
                Builder.doPrint = false;
                let triesLeft = tries;
                let copy = sudoku.deepcopy();
                copy.hasTask = false;
                while ( !sudoku.hasTask && triesLeft > 0) {
                    triesLeft--;
                    sudoku = copy.deepcopy();
                    let regions = RegionUtils.getJapaneseArrowLines(area, sudoku.width);
                    for (let i = 0; i < regions.length; i++) {
                        let hintPos = regions[i].shift();
                        sudoku.addClue(
                            Solve.line.countDifferentOnes.solveDigitsRepeat,
                            null,
                            Display.line.japaneseArrow.displayBigArrow,
                            true,
                            true,
                            regions[i],
                            true,
                            hintPos
                        );
                        let fullBinary = (1 << regions[i].length) - 1;
                        if (Math.random() < chance) {
                            let solutionBinary = 1 << (regions[i].length - 1);
                            if (regions[i].length > 1) {
                                let randomBit = Math.floor(Math.random() * (regions[i].length - 1)) + 1;
                                solutionBinary = 1 << randomBit;
                            }
                            sudoku.updateBoardPreset("solution", [hintPos!], solutionBinary);
                        }
                        sudoku.updateBoardPreset("fullBinary", [hintPos!], fullBinary);
                    }
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                    if ( !sudoku.hasSolution) {
                        continue;
                    }
                    let hasOnlySmallNumbers = true;
                    let tooSmall = (1 << (minNumber - 1)) - 1;
                    for (let i = 0; i < sudoku.solution.board.length; i++) {
                        if (sudoku.solution.fullBinaries[i] !== null && (sudoku.solution.board[i]! & ~tooSmall) !== 0) {
                            hasOnlySmallNumbers = false;
                        }
                    }
                    if ( !hasOnlySmallNumbers) {
                        Builder.build(sudoku, Builder.flags.BUILD_ONLY_TASK);
                    }
                }
                console.log(triesLeft, " jap. arrow tries left");
                Builder.doPrint = true;
                if ( !sudoku.hasTask) {
                    console.log("    japanese arrow sudoku creation was unsuccessful");
                }
                sudoku.addCustomDisplay(Display.border.displayArea, area);
                return sudoku;
            },
        },

        figural: {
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
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                    regions,
                    false
                )
                sudoku.addCustomDisplay(Display.custom.figural.beer.displayRightBorder, [21]);

                let odd = [39, 48, 57, 66, 75];
                for (let i = 0; i < odd.length; i++) {
                    sudoku.addClue(
                        Solve.single.odd.solve,
                        null,
                        Display.single.odd.display,
                        true,
                        true,
                        [odd[i]],
                        true,
                        null,
                        [1]
                    );
                }
                let even = [43, 52, 61, 70, 79];
                for (let i = 0; i < even.length; i++) {
                    sudoku.addClue(
                        Solve.single.even.solve,
                        null,
                        Display.single.even.display,
                        true,
                        true,
                        [even[i]],
                        true,
                        null,
                        [2]
                    );
                }

                let moreRegs = [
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
                for (let i = 0; i < moreRegs.length; i++) {
                    for (let j = 0; j < moreRegs[i].length; j++) {
                        area.push(moreRegs[i][j]);
                    }
                    sudoku.updateRemovePriority(moreRegs[i], 0);
                }
                let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_TRIPLE,
                    Display.none,
                    true,
                    true,
                    gridlines,
                    false
                )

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
                let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT | RegionUtils.DOWN_LEFT);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.none,
                    true,
                    true,
                    gridlines
                );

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
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    null,
                    Display.region.normal.display,
                    true,
                    true,
                    regions
                );

                let forcedBinaries = [31, 43, 62, 88, 91, 124, 127];
                sudoku.updateBoardPreset("task", forcedBinaries, 1);

                sudoku.addCustomDisplay(Display.border.displayArea, area);
                sudoku.addCustomDisplays(Display.region.normal.display, regions);
                sudoku.addCustomDisplays(Display.line.diagonal.display, gridlines);

                sudoku.updateBoardPreset("fullBinary", area, 1023);
                sudoku.updateFlags("rule", Rule.flags.NO_FLAG);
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
                let pairs = RegionUtils.getPairsForVariantForArea(area, sudoku.width, RegionUtils.PAIR_VARIANTS.knight);

                sudoku.updateBoardPreset("fullBinary", area, (1 << 6) - 1);
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_DOUBLE,
                    Display.region.normal.display,
                    true,
                    true,
                    regions,
                    false
                );
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.anti.solve,
                    null,
                    Display.none,
                    true,
                    true,
                    pairs,
                    false
                );
                sudoku.addCustomDisplay(Display.border.displayArea, area);
                sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, areaOut);

                sudoku.updateBuilderTries(100, 30, 3000);
                sudoku.updateFlags("builder", Builder.flags.TASK_REQUIRE);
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
                const pairs1 = RegionUtils.getPairsForVariantForArea(area, sudoku.width, RegionUtils.PAIR_VARIANTS.ferz);
                const pairs2 = RegionUtils.getPairsForVariantForArea(area, sudoku.width, RegionUtils.PAIR_VARIANTS.elephant);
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
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_DOUBLE,
                    Display.region.normal.display,
                    true,
                    true,
                    regions,
                    false
                );
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.anti.solve,
                    null,
                    Display.none,
                    true,
                    true,
                    pairs,
                    false
                );
                sudoku.addCustomDisplay(Display.border.displayArea, area);
                sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, areaOut);
                sudoku.addBinaryDisplay(
                    Display.binary.default.displayMapped,
                    ArrayUtils.createArray1dIncremented(sudoku.height * sudoku.width, 0, 1),
                    ["𒌶", "𒉏", "𒆩", "𒋦", "𒀝"]
                );

                sudoku.updateBoardPreset("task", [109], 0);
                sudoku.updateBuilderTries(100, 30, 3000);
                sudoku.updateFlags("builder", Builder.flags.TASK_REQUIRE);
                Builder.build(sudoku);
                return sudoku;
            },
        },

        skyscraper: {
            nonconsecutiveHints66region23(): Sudoku {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "mrakodrapy s nesouslednými nápovědami";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height - 1, 1, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Solve.line.skyscraper.solve,
                    null,
                    Display.line.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );

                let nonconsecRegs = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 14], [14, 21], [21, 28], [28, 35], [35, 42]];
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    nonconsecRegs
                );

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
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Solve.line.skyscraper.solve,
                    null,
                    Display.line.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [[1, 2, 3, 4, 5, 6], [7, 14, 21, 28, 35, 42]];
                sudoku.addSameCluesDiffRegions(
                    Solve.line.skyscraper.solveDigitsRepeat,
                    null,
                    Display.line.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    0,
                    null
                );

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
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Solve.line.skyscraper.solve,
                    null,
                    Display.line.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [
                    [11, 22, 33, 44, 55, 66, 77, 88, 99], [1, 2, 3, 4, 5, 6, 7, 8, 9],
                    [9, 8, 7, 6, 5, 4, 3, 2, 1], [21, 32, 43, 54, 65, 76, 87, 98, 109],
                    [109, 98, 87, 76, 65, 54, 43, 32, 21], [119, 118, 117, 116, 115, 114, 113, 112, 111],
                    [111, 112, 113, 114, 115, 116, 117, 118, 119], [99, 88, 77, 66, 55, 44, 33, 22, 11]
                ];
                sudoku.addClues(
                    8,
                    Solve.line.skyscraper.solveDigitsRepeat,
                    null,
                    Display.line.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    [0, 0, 10, 10, 120, 120, 110, 110],
                    null
                );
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
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Solve.line.skyscraper.solve,
                    null,
                    Display.line.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [[8, 16, 24, 32, 40, 48], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [15, 23, 31, 39, 47, 55],
                    [55, 47, 39, 31, 23, 15], [62, 61, 60, 59, 58, 57], [57, 58, 59, 60, 61, 62], [48, 40, 32, 24, 16, 8]];
                sudoku.addClues(
                    8,
                    Solve.line.skyscraper.solveDigitsRepeat,
                    null,
                    Display.line.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    [0, 0, 7, 7, 63, 63, 56, 56],
                    null
                );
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
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Solve.line.skyscraper.solve,
                    null,
                    Display.line.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [[6, 12, 18, 24], [1, 2, 3, 4], [4, 3, 2, 1], [11, 17, 23, 29],
                    [29, 23, 17, 11], [34, 33, 32, 31], [31, 32, 33, 34], [24, 18, 12, 6]];
                sudoku.addClues(
                    8,
                    Solve.line.skyscraper.solveDigitsRepeat,
                    null,
                    Display.line.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    [0, 0, 5, 5, 35, 35, 30, 30],
                    null
                );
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
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, normalRegions, "skyscraper", false, true);

                let skyscraperRegs = [[8, 16, 24, 32, 40, 48], [1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, 1], [15, 23, 31, 39, 47, 55],
                    [55, 47, 39, 31, 23, 15], [62, 61, 60, 59, 58, 57], [57, 58, 59, 60, 61, 62], [48, 40, 32, 24, 16, 8]];
                sudoku.addClues(
                    8,
                    Solve.line.skyscraper.solveDigitsRepeat,
                    null,
                    Display.line.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    [0, 0, 7, 7, 63, 63, 56, 56],
                    null
                );

                sudoku.updateBuilderTries(5, 1, 10);
                let triesLeft = 1000;
                sudoku.hasTask = false;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let renbanRegions = RegionUtils.getRenbanRegionsForArea(allArea, sudoku.width, 4, 6, 3, false);
                    if (renbanRegions !== null) {
                        sudoku.addSameCluesDiffRegions(
                            Solve.region.renban.solve,
                            null,
                            Display.region.renban.displayGreyBackground,
                            true,
                            true,
                            renbanRegions
                        );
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
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_TRIPLE,
                    Display.line.diagonal.display,
                    true,
                    true,
                    diagonals
                );

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let allDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7, RegionUtils.ALL_DIRS_DIAGONAL);
                xSkyscraperRegs = xSkyscraperRegs.concat(allDiagonals);
                sudoku.addSameCluesDiffRegions(
                    Solve.line.xSkyscraperVisible.solve,
                    null,
                    Display.line.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(5, 1, 50);
                sudoku.updateFlags("solver", Solver.flags.BRUTEFORCE);

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 7, 7, 7);
                regCreator.createNewRegionSizes();
                SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 1000,
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                );

                sudoku.updateBuilderTries(100, 2, 200);
                Builder.build(sudoku);
                return sudoku;
            },

            topLeft66region23(): Sudoku {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, normalRegions, "xSkyscraperVisible", false, false, RegionUtils.UP | RegionUtils.LEFT);

                Builder.build(sudoku);
                return sudoku;
            },

            noClues66IrregularRegion(): Sudoku {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 63, [1, 1], 6, 6);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, normalRegions, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_4);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(2000, 1, 2000);

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 6, 6, 6);
                regCreator.createNewRegionSizes();
                SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 200,
                    Solve.region.normal.solve,
                    Rule.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                );

                Builder.build(sudoku);
                return sudoku;
            },

            noClues66region23Diagonal(): Sudoku {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, area, 6, 6, normalRegions, "diagonal", false, true);
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 6, 6, normalRegions, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_8);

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
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 5, 5, normalRegions, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_4);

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
                sudoku = SudokuUtils.addBasicInsideRule(sudoku, area, 5, 5, normalRegions, "diagonal", false, true);
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 5, 5, normalRegions, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_8);

                sudoku.updateBoardPreset("task", area, 0);
                Builder.build(sudoku);
                return sudoku;
            },

            noClues44region22(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4)
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 4, 4, normalRegions, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_4);

                sudoku.updateBoardPreset("task", area, 0);
                Builder.build(sudoku);
                return sudoku;
            },

            noClues44(): Sudoku {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "X viditelné mrakodrapy";

                let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 15, [1, 1], 4, 4);

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);
                sudoku = SudokuUtils.addBasicOutsideRule(sudoku, area, 4, 4, normalRegions, "xSkyscraperVisible", false, false, RegionUtils.ALL_DIRS_4);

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
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Solve.line.skyscraper.solve,
                    null,
                    Display.line.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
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
                sudoku.addClues(
                    skyscraperRegs.length,
                    Solve.line.skyscraper.solveDigitsRepeat,
                    null,
                    Display.line.skyscraper.displayForRecursion,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );

                let xRegs = RegionUtils.getGridlinesForArea(hintArea, sudoku.width, RegionUtils.ALL_DIRS_4);
                let xDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 8, 8, RegionUtils.ALL_DIRS_DIAGONAL);
                xRegs = xRegs.concat(xDiagonals);
                sudoku.addClues(
                    xRegs.length,
                    Solve.line.xSkyscraperVisible.solveDigitsRepeat,
                    null,
                    Display.line.xSkyscraperVisible.display,
                    false,
                    true,
                    xRegs,
                    true,
                    null,
                    null
                );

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
                        sudoku.addClue(
                            Solve.line.xLoopLengths.solve,
                            null,
                            Display.line.xLoopLengths.display,
                            true,
                            true,
                            line,
                            true,
                            null,
                            [hint]
                        );
                        sudoku.addCustomDisplay(Display.border.displayArea, line);

                        sudoku.updateBoardPreset("fullBinary", line, fullBinary);

                        sudoku.solution = Builder.solution.getEmptyState(sudoku);
                        Solver.solve(sudoku.solution, Solver.flags.BRUTEFORCE, Rule.flags.NO_FLAG);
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

                            sudoku.addClues(
                                2,
                                Solve.line.xLoopLengths.solve,
                                null,
                                Display.line.xLoopLengths.display,
                                true,
                                true,
                                [firstLine, secondLine],
                                true,
                                null,
                                [[firstHint], [secondHint]]
                            );
                            sudoku.addClue(
                                Solve.region.normal.solve,
                                null,
                                Display.none,
                                true,
                                true,
                                firstLine
                            )

                            sudoku.addCustomDisplay(Display.border.displayArea, firstLine);

                            sudoku.updateBoardPreset("fullBinary", firstLine, fullBinary);
                            sudoku.updateFlags("solver", Solver.flags.BRUTEFORCE);

                            let copy = sudoku.deepcopy();
                            for (let k = 0; k < firstToTry.length; k++) {
                                sudoku = copy.deepcopy();
                                sudoku.updateBoardPreset("solution", [1], firstToTry[k]);
                                sudoku.solution = Builder.solution.getEmptyState(sudoku);
                                Solver.solve(sudoku.solution, Solver.flags.BRUTEFORCE, Rule.flags.NO_FLAG);
                                let solutionCount = Solver.countSolutionsUnsolved(sudoku.solution, Solver.flags.BRUTEFORCE, Rule.flags.NO_FLAG);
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
                    sudoku, normalRegions, false, true,
                    Solve.pair.nonconsecutive.solve,
                    Solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    Display.orthogonal.displayLineNormal,
                    true,
                    true,
                    lines
                )

                let linesArea: number[] = [];
                for (let i = 0; i < lines.length; i++) {
                    for (let j = 0; j < lines[i].length; j++) {
                        linesArea.push(lines[i][j]);
                    }
                }
                sudoku.updateBoardPreset("task", linesArea, 0);

                sudoku.updateFlags("rule", Rule.flags.NORMAL_DOUBLE);
                sudoku.updateFlags("builder", Builder.flags.TASK_REQUIRE);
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
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    orthogonalRegs
                );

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
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    orthogonalRegs
                );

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
                    sudoku, regions, false, true,
                    Solve.pair.nonconsecutive.solve,
                    Solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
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
                    sudoku, regions, false, true,
                    Solve.pair.nonconsecutive.solve,
                    Solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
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
                    sudoku, regions, false, true,
                    Solve.pair.nonconsecutive.solve,
                    Solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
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
                    sudoku, regions, false, true,
                    Solve.pair.nonconsecutive.solve,
                    Solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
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
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    pairs
                );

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
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    pairs
                );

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
                        sudoku, normalRegions, false, true,
                        Solve.pair.consecutive.solve,
                        Solve.pair.consecutive.solveDigitsRepeat,
                        null,
                        null,
                        true,
                        true,
                        pairs,
                        true,
                        null,
                        [1]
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
                        sudoku, normalRegions, false, true,
                        Solve.pair.consecutive.solve,
                        Solve.pair.consecutive.solveDigitsRepeat,
                        null,
                        null,
                        true,
                        true,
                        pairs,
                        true,
                        null,
                        [1]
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
                        sudoku.addClue(
                            Solve.line.palindrome.solve,
                            null,
                            Display.line.palindrome.displayNumbered,
                            true,
                            true,
                            palindromeLine
                        );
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
                        sudoku.addClue(
                            Solve.line.palindrome.solve,
                            null,
                            Display.line.palindrome.displayNumbered,
                            true,
                            true,
                            palindromeLine
                        );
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
                        sudoku.addClue(
                            Solve.line.palindrome.solve,
                            null,
                            Display.line.palindrome.displayNumbered,
                            true,
                            true,
                            palindromeLine
                        );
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
                        sudoku.addClue(
                            Solve.line.palindrome.solve,
                            null,
                            Display.line.palindrome.displayNumbered,
                            true,
                            true,
                            palindromeLine
                        );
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
                            sudoku, normalRegions, false, false,
                            Solve.region.killer.solve,
                            Solve.region.killer.solveDigitsRepeat,
                            null,
                            Display.region.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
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
                            sudoku, normalRegions, false, false,
                            Solve.region.killer.solve,
                            Solve.region.killer.solveDigitsRepeat,
                            null,
                            Display.region.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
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
                            sudoku, normalRegions, false, false,
                            Solve.region.killer.solve,
                            Solve.region.killer.solveDigitsRepeat,
                            null,
                            Display.region.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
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
                            sudoku, normalRegions, false, false,
                            Solve.region.killer.solve,
                            Solve.region.killer.solveDigitsRepeat,
                            null,
                            Display.region.killer.display,
                            false,
                            false,
                            killerRegions,
                            true,
                            null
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
                sudoku.addSameCluesDiffRegions(
                    Solve.region.renban.solve,
                    null,
                    Display.region.renban.displayGreyBackground,
                    true,
                    true,
                    renbanRegions
                );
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