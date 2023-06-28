class Main {

    public static printImportant(sudoku: Sudoku, renderSolution: boolean = false, renderName: boolean = false, nameSize: number = Style.DEFAULT_NAME_FONT_SIZE): void {
        // Renderer.render(sudoku.solutionWithTaskClues);
        // Renderer.render(sudoku.solutionWithTaskClues, 21*9);
        // Renderer.render(sudoku.solutionWithTaskClues, 20*9);
        // Renderer.render(sudoku.solutionWithTaskClues, 19*9);
        // Renderer.render(sudoku.solutionWithTaskClues, 15*9);
        // Renderer.render(sudoku.solutionWithTaskClues, 14*9);
        // Renderer.render(sudoku.solutionWithTaskClues, 50);
        // Renderer.render(sudoku.solutionWithTaskClues, 700);
        // Renderer.render(sudoku.solutionWithTaskClues, 300, 299);
        // Renderer.render(sudoku.solutionWithTaskClues, 299, 300);
        // Renderer.render(sudoku.solutionWithTaskClues, 300, 200);
        // Renderer.render(sudoku.solutionWithTaskClues, 300, 100);
        // Renderer.render(sudoku.task, 271, 300);
        // Renderer.render(sudoku.task, 269, 300);
        // Renderer.render(sudoku.task, 200, 300);
        // Renderer.render(sudoku.task, 100, 300);

        renderName = true;
        renderSolution = true;
        console.log("");
        console.log("NEXT");
        if (sudoku.hasSolution && sudoku.hasTask) {
            if (sudoku.height < 6 && sudoku.width < 6) {
                if (renderSolution) {
                    Renderer.render(sudoku.solutionWithTaskClues, 150, null, renderName, nameSize);
                }
                Renderer.render(sudoku.task, 150, null, renderName, nameSize);
            } else if (sudoku.height < 8 && sudoku.width < 8) {
                if (renderSolution) {
                    Renderer.render(sudoku.solutionWithTaskClues, 200, null, renderName, nameSize);
                }
                Renderer.render(sudoku.task, 200, null, renderName, nameSize);
            } else if (sudoku.height < 11 && sudoku.width < 11) {
                if (renderSolution) {
                    Renderer.render(sudoku.solutionWithTaskClues, 300, null, renderName, nameSize);
                }
                Renderer.render(sudoku.task, 300, null, renderName, nameSize);
            } else if (sudoku.height > 25 || sudoku.width > 19) {
                if (renderSolution) {
                    Renderer.render(sudoku.solutionWithTaskClues, 950, null, renderName, nameSize);
                }
                Renderer.render(sudoku.task, 950, null, renderName, nameSize);
            } else {
                if (renderSolution) {
                    Renderer.render(sudoku.solutionWithTaskClues, null, null, renderName, nameSize);
                }
                Renderer.render(sudoku.task, null, null, renderName, nameSize);
            }
        }

        // // Console rendering
        // console.log("--SOLUTION");
        // console.log(sudoku.solution.board);
        // console.log("--TASK");
        // console.log(sudoku.task.board);
        //
        // console.log("--CLUES HINTS")
        // for (let i = 0; i < sudoku.task.clues.length; i++) {
        //     let clue = sudoku.task.clues[i];
        //     if (clue.hasHint) {
        //         console.log("  ---value:", clue.getHintValues(sudoku.task.board));
        //         console.log("     region", clue.region);
        //         console.log("");
        //     }
        // }
    }

    public static create = {
        normal: {
            _44region22(): void {
                let sudoku = new Sudoku(4, 4);

                SudokuUtils.addRegionSudoku(sudoku, 15, 0, 4, 4, 2, 2);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _66region23(): void {
                let sudoku = new Sudoku(6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _99region33(): void {
                let sudoku = new Sudoku(9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _99region33BruteforceTest(): void {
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

                sudoku.updateSolverFlags(Solver.flags.BRUTEFORCE);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _1616region44(): void {
                let sudoku = new Sudoku(16, 16);

                SudokuUtils.addRegionSudoku(sudoku, 65535, 0, 16, 16, 4, 4);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _1616region28(): void {
                let sudoku = new Sudoku(16, 16);

                SudokuUtils.addRegionSudoku(sudoku, 65535, 0, 16, 16, 2, 8);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _44IrregularRegion(): void {
                let sudoku = new Sudoku(4, 4);

                SudokuUtils.addNonRegionSudoku(sudoku, 15, 0, 4, 4);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 4, 4, 4);
                regCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 100,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _66IrregularRegion(): void {
                let sudoku = new Sudoku(6, 6);

                SudokuUtils.addNonRegionSudoku(sudoku, 63, 0, 6, 6);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 6, 6, 6);
                regCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 100,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _77IrregularRegion(): void {
                let sudoku = new Sudoku(7, 7);

                SudokuUtils.addNonRegionSudoku(sudoku, 127, 0, 7, 7);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 7, 7, 7);
                regCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 100,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _88IrregularRegion(): void {
                let sudoku = new Sudoku(8, 8);

                SudokuUtils.addNonRegionSudoku(sudoku, 255, 0, 8, 8);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 8, 8, 8);
                regCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 100,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _99IrregularRegion(): void {
                let sudoku = new Sudoku(9, 9);

                SudokuUtils.addNonRegionSudoku(sudoku, 511, 0, 9, 9);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 9, 9, 9);
                regCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 100,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _1010IrregularRegion(): void {
                let sudoku = new Sudoku(10, 10);

                SudokuUtils.addNonRegionSudoku(sudoku, 1023, 0, 10, 10);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 10, 10, 10);
                regCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 100,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _1111IrregularRegion(): void {
                let sudoku = new Sudoku(11, 11);

                SudokuUtils.addNonRegionSudoku(sudoku, 2047, 0, 11, 11);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 11, 11, 11);
                regCreator.createNewRegionSizes();

                sudoku.updateBuilderTries(4, 1, 50);

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 100,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _1616IrregularRegion(): void {
                let sudoku = new Sudoku(16, 16);

                SudokuUtils.addNonRegionSudoku(sudoku, 65535, 0, 16, 16);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 16, 16, 16);
                regCreator.createNewRegionSizes();
                regCreator.maxOneTime = 0.03;

                sudoku.updateBuilderTries(4, 1, 50);

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 1,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },
        },

        binaryVariation: {
            _66region23binary4(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-4";

                SudokuUtils.addRegionSudoku(sudoku, 15, 0, 6, 6, 2, 3);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5";

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _66region23binary7(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-7";

                SudokuUtils.addRegionSudoku(sudoku, 127, 0, 6, 6, 2, 3);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _66region23binary8(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-8";

                SudokuUtils.addRegionSudoku(sudoku, 255, 0, 6, 6, 2, 3);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            skyscraper66region23binary5(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "1-5 mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);
                SudokuUtils.addRegionSudoku(sudoku, 31, [1, 1], 6, 6, 2, 3);

                let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    false,
                    false,
                    gridlines,
                    true,
                    null,
                    null
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            killer66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(10, 1, 50);

                let sudokuTwo = sudoku.deepcopy();
                let triesLeft = 500;
                while ( !sudokuTwo.hasTask && triesLeft > 0) {
                    sudokuTwo = sudoku.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudokuTwo.width, 2, 3);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudokuTwo, [], false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudokuTwo);
                    triesLeft--;
                }
                console.log(triesLeft);

                Main.printImportant(sudokuTwo);
            },

            killer66region23binary7(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-7 killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 127, 0, 6, 6, 2, 3);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(20, 1, 50);

                let sudokuTwo = sudoku.deepcopy();
                let triesLeft = 100;
                while ( !sudokuTwo.hasTask && triesLeft > 0) {
                    sudokuTwo = sudoku.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudokuTwo.width, 2, 5);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudokuTwo, normalRegions, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudokuTwo);
                    triesLeft--;
                }

                Main.printImportant(sudokuTwo);
            },
        },

        samurai: {
            _66666region23_32(): void {
                let sudoku = new Sudoku(14, 14);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 8], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [4, 4], 6, 6, 3, 2);
                SudokuUtils.addRegionSudoku(sudoku, 63, [8, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [8, 8], 6, 6, 2, 3);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _99699(): void {
                let sudoku = new Sudoku(20, 20);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 11], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [11, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [11, 11], 9, 9, 3, 3);

                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

                sudoku.updateGivens("binaries", null, 85);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _99999(): void {
                let sudoku = new Sudoku(21, 21);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [0, 12], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [6, 6], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [12, 0], 9, 9, 3, 3);
                SudokuUtils.addRegionSudoku(sudoku, 511, [12, 12], 9, 9, 3, 3);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            stretched9999(): void {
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
                    Rule.solve.region.normal.solve,
                    Solver.flags.BASIC_STRATEGY,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    stretchedRegions
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            skyscraperMiddleRecursion9999region33(): void {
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
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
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
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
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

                Main.printImportant(sudoku);
            },

            stretched6666(): void {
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
                    Rule.solve.region.normal.solve,
                    Solver.flags.BASIC_STRATEGY,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    stretchedRegions
                )
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [14, 16, 18, 40, 42, 44]);
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [72, 74, 76, 98, 100, 102]);
                sudoku.addCustomDisplay(Display.custom.displayOutskirtRegion, [118, 120, 122, 144, 146, 148]);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },
        },

        fourConnected: {
            _6666fourConnectedThroughSkyscraper(): void {
                let sudoku = new Sudoku(13, 13);
                sudoku.name = "↖normální ↗nesousledné ↘normální ↙nesousledné - spojené mrakodrapy na šedých polích";

                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 7], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

                let area = {
                    first: RegionUtils.getRectangle([0, 0], sudoku.width, 6, 6),
                    second: RegionUtils.getRectangle([0, 7], sudoku.width, 6, 6),
                    third: RegionUtils.getRectangle([7, 0], sudoku.width, 6, 6),
                    fourth: RegionUtils.getRectangle([7, 7], sudoku.width, 6, 6),
                }

                let regions = {
                    first: RegionUtils.getGridlinesForArea(area.first, sudoku.width, RegionUtils.UP | RegionUtils.LEFT),
                    second: RegionUtils.getGridlinesForArea(area.second, sudoku.width, RegionUtils.UP | RegionUtils.RIGHT),
                    third: RegionUtils.getGridlinesForArea(area.third, sudoku.width, RegionUtils.DOWN | RegionUtils.LEFT),
                    fourth: RegionUtils.getGridlinesForArea(area.fourth, sudoku.width, RegionUtils.DOWN | RegionUtils.RIGHT),
                }

                let hints = {
                    first: RegionUtils.getHintPosForDirectionalRegions(regions.first),
                    second: RegionUtils.getHintPosForDirectionalRegions(regions.second),
                    third: RegionUtils.getHintPosForDirectionalRegions(regions.third),
                    fourth: RegionUtils.getHintPosForDirectionalRegions(regions.fourth),
                }

                let allRegs = regions.first.concat(regions.second, regions.third, regions.fourth);
                let allHints = hints.first.concat(hints.second, hints.third, hints.fourth);
                sudoku.updateBoardPreset("fullBinary", allHints, 15);
                sudoku.addClues(
                    allRegs.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    allRegs,
                    true,
                    allHints,
                    null
                )

                let nonconsecRegs = RegionUtils.getPairsForArea(area.second.concat(area.third), sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    nonconsecRegs
                );

                sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, allHints);

                sudoku.updateBuilderTries(1000, null, null);
                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _6666fourConnectedThroughGreaterThanOrEqual(): void {
                let sudoku = new Sudoku(13, 13);
                sudoku.name = "↖normální ↗killer ↘nepravidelné+killer ↙nepravidelné  - spojené rovnostmi a nerovnostmi";

                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 0], 6, 6, 2, 3);
                let secondRegions = SudokuUtils.addRegionSudoku(sudoku, 63, [0, 7], 6, 6, 2, 3);
                SudokuUtils.addNonRegionSudoku(sudoku, 63, [7, 0], 6, 6);
                let fourthRegions = SudokuUtils.addNonRegionSudoku(sudoku, 63, [7, 7], 6, 6);

                let area = {
                    second: RegionUtils.getRectangle([0, 7], sudoku.width, 6, 6),
                    third: RegionUtils.getRectangle([7, 0], sudoku.width, 6, 6),
                    fourth: RegionUtils.getRectangle([7, 7], sudoku.width, 6, 6),
                }

                let regionCreator = new RegionCreator(area.third.concat(area.fourth), sudoku.width);
                regionCreator.setRegionConditions(1, 0, true, 6, 6, 6);
                regionCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regionCreator, 1000,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true
                );

                sudoku.updateBuilderTries(20, null, null);
                let killerTriesLeft = 50;
                sudoku.hasSolution = false;
                let copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && killerTriesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area.second.concat(area.fourth), sudoku.width, 3, 5);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, secondRegions.concat(fourthRegions), false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudoku);
                    killerTriesLeft--;
                }

                let orthogonalRegs: number[][] = [
                    [5, 7], [18, 20], [31, 33], [44, 46], [57, 59], [70, 72],
                    [65, 91], [66, 92], [67, 93], [68, 94], [69, 95], [70, 96],
                    [72, 98], [73, 99], [74, 100], [75, 101], [76, 102], [77, 103],
                    [96, 98], [109, 111], [122, 124], [135, 137], [148, 150], [161, 163]
                ];
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.greaterThanOrEqual.solve,
                    null,
                    Display.orthogonal.greaterThanOrEqual.displayInOneCellGap,
                    false,
                    false,
                    orthogonalRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateGivens("cluesWithHints", 8, null);
                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _6666fourConnectedThroughKropki(): void {
                let sudoku = new Sudoku(13, 13);
                sudoku.name = "↖normální ↗quadro ↘větší/menší+quadro ↙větší/menší  - spojené kropkami";

                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [0, 7], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 0], 6, 6, 2, 3);
                SudokuUtils.addRegionSudoku(sudoku, 63, [7, 7], 6, 6, 2, 3);

                let area = {
                    second: RegionUtils.getRectangle([0, 7], sudoku.width, 6, 6),
                    third: RegionUtils.getRectangle([7, 0], sudoku.width, 6, 6),
                    fourth: RegionUtils.getRectangle([7, 7], sudoku.width, 6, 6),
                }

                let quads = RegionUtils.getQuadsForArea(area.second.concat(area.fourth), sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.quad.quadro.solve,
                    null,
                    null,
                    true,
                    true,
                    quads
                );

                let pairs = RegionUtils.getPairsForArea(area.third.concat(area.fourth), sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.greaterThanOrEqual.solve,
                    null,
                    Display.orthogonal.greaterThanOrEqual.display,
                    false,
                    false,
                    pairs,
                    true
                );

                let orthogonalRegs: number[][] = [
                    [5, 7], [18, 20], [31, 33], [44, 46], [57, 59], [70, 72],
                    [65, 91], [66, 92], [67, 93], [68, 94], [69, 95], [70, 96],
                    [72, 98], [73, 99], [74, 100], [75, 101], [76, 102], [77, 103],
                    [96, 98], [109, 111], [122, 124], [135, 137], [148, 150], [161, 163]
                ];
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropki.solve,
                    null,
                    Display.orthogonal.kropki.displayInOneCellGap,
                    false,
                    true,
                    orthogonalRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area.fourth, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            random6666(): Sudoku | null {
                let glues = ["stretched", "skyscraper", "nonconsecutive", "consecutive", "greaterThanOrEqual", "kropki", "kropkiSquared",
                    "XV", "sum", "difference", "product", "quotient", "makodoku6"];
                let glueWeights = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
                let glueableNames = ["roztáhlým sudoku", "mrakodrapy", "nesousledně", "sousledně", "rovnostmi a nerovnostmi", "kropkami", "kropkami na druhou",
                    "XV", "součty", "rozdíly", "součiny", "podíly", "makodoku6"];
                let regionType = ["none", "wide", "tall", "irregular"]; // wide is 2x3, tall is 3x2
                let regionTypeWeights = [2, 15, 10, 3];
                let ruleCounts = [0, 1, 2];
                let ruleCountChance = [6, 14, 1]; // how many without rules, with 1 rule and with 2 rules proportionately
                let rules = ["skyscraper", "xSkyscraperVisible", "killer", "nonconsecutive", "consecutive", "greaterThanOrEqual",
                    "kropki", "kropkiSquared", "XV", "sum", "difference", "product", "quotient", "makodoku6", "quadro"];
                let ruleWeights = [3, 3, 4, 2, 2, 4, 2, 1, 2, 2, 2, 2, 2, 1, 1];
                let rulesNames = ["mrakodrapy", "X viditelné mrakodrapy", "killer", "nesousledné", "sousledné", "větší/menší",
                    "kropki", "kropki na druhou", "XV", "součty", "rozdíly", "součiny", "podíly", "makodoku6", "quadro"];
                let noRulesName = "normální";
                let incompatibleRules = [
                    ["skyscraper", "xSkyscraperVisible"],
                    ["nonconsecutive", "consecutive", "greaterThanOrEqual", "kropki", "kropkiSquared", "XV", "sum", "difference", "product", "makodoku6", "quotient"],
                ];
                let increaseSizeRules = ["skyscraper", "xSkyscraperVisible"];

                let glue = ArrayUtils.getRandomElementWithWeights(glues, glueWeights);
                let sudokus: {
                    regionType: string, rules: string[], y: number, x: number,
                }[] = [
                    {
                        regionType: ArrayUtils.getRandomElementWithWeights(regionType, regionTypeWeights),
                        rules: [],
                        y: 0,
                        x: 0,
                    },
                    {
                        regionType: ArrayUtils.getRandomElementWithWeights(regionType, regionTypeWeights),
                        rules: [],
                        y: 0,
                        x: 0,
                    },
                    {
                    regionType: ArrayUtils.getRandomElementWithWeights(regionType, regionTypeWeights),
                        rules: [],
                        y: 0,
                        x: 0,
                    },
                    {
                        regionType: ArrayUtils.getRandomElementWithWeights(regionType, regionTypeWeights),
                        rules: [],
                        y: 0,
                        x: 0,
                    }
                ]; // first is top-left, then top-right, bottom-right, bottom-left,

                let sizeIncrease = [0, 0, 0, 0];
                for (let i = 0; i < sudokus.length; i++) {
                    let ruleCount = ArrayUtils.getRandomElementWithWeights(ruleCounts, ruleCountChance);
                    if (ruleCount > 0) {
                        sudokus[i].rules.push(ArrayUtils.getRandomElementWithWeights(rules, ruleWeights));
                        if (increaseSizeRules.indexOf(sudokus[i].rules[0]) !== -1) {
                            sizeIncrease[i] = 1;
                            sizeIncrease[(i + 3) % 4] = 1;
                        }
                    }
                    if (ruleCount === 2) {
                        let secondRule: string = "";
                        let isCompatible = false;
                        while ( !isCompatible) {
                            isCompatible = true;
                            secondRule = ArrayUtils.getRandomElementWithWeights(rules, ruleWeights);
                            for (let j = 0; j < incompatibleRules.length; j++) {
                                if (incompatibleRules[j].indexOf(sudokus[i].rules[0]) !== -1 && incompatibleRules[j].indexOf(secondRule) !== -1) {
                                    isCompatible = false;
                                } else if (sudokus[i].rules[0] === secondRule) {
                                    isCompatible = false;
                                }
                            }
                        }
                        sudokus[i].rules.push(secondRule);
                        if (increaseSizeRules.indexOf(secondRule) !== -1) {
                            sizeIncrease[i] = 1;
                            sizeIncrease[(i + 3) % 4] = 1;
                        }
                    }
                }

                sudokus[0].y = sizeIncrease[0];
                sudokus[0].x = sizeIncrease[3];
                sudokus[1].y = sizeIncrease[0];
                sudokus[1].x = sizeIncrease[3] + 7;
                sudokus[2].y = sizeIncrease[0] + 7;
                sudokus[2].x = sizeIncrease[3] + 7;
                sudokus[3].y = sizeIncrease[0] + 7;
                sudokus[3].x = sizeIncrease[3];

                let sudoku = new Sudoku(13 + sizeIncrease[0] + sizeIncrease[2], 13 + sizeIncrease[1] + sizeIncrease[3]);
                let sudokuName = "";
                let arrows = ["↖ ", "↗ ", "↘ ", "↙ "];
                for (let i = 0; i < sudokus.length; i++) {
                    sudokuName += arrows[i];
                    if (sudokus[i].rules.length === 0) {
                        sudokuName += noRulesName;
                    }
                    for (let j = 0; j < sudokus[i].rules.length; j++) {
                        if (j !== 0) {
                            sudokuName += " + ";
                        }
                        sudokuName += rulesNames[rules.indexOf(sudokus[i].rules[j])];
                    }
                    sudokuName += " ・ ";
                }
                sudokuName += `spojené ${glueableNames[glues.indexOf(glue)]}`;
                sudoku.name = sudokuName;
                console.log("4 - sudoku.name:", sudoku.name, "dimensions:", sudoku.height, sudoku.width);

                let areas = [
                    RegionUtils.getRectangle([sudokus[0].y, sudokus[0].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[1].y, sudokus[1].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[2].y, sudokus[2].x], sudoku.width, 6, 6),
                    RegionUtils.getRectangle([sudokus[3].y, sudokus[3].x], sudoku.width, 6, 6)
                ];

                let glueOrthogonalsXY: [number, number][][] = [
                    [[0, 5], [0, 7]], [[1, 5], [1, 7]], [[2, 5], [2, 7]], [[3, 5], [3, 7]], [[4, 5], [4, 7]], [[5, 5], [5, 7]],
                    [[7, 5], [7, 7]], [[8, 5], [8, 7]], [[9, 5], [9, 7]], [[10, 5], [10, 7]], [[11, 5], [11, 7]], [[12, 5], [12, 7]],
                    [[5, 0], [7, 0]], [[5, 1], [7, 1]], [[5, 2], [7, 2]],[[5, 3], [7, 3]], [[5, 4], [7, 4]], [[5, 5], [7, 5]],
                    [[5, 7], [7, 7]], [[5, 8], [7, 8]], [[5, 9], [7, 9]],[[5, 10], [7, 10]], [[5, 11], [7, 11]], [[5, 12], [7, 12]],
                ];
                let glueOrthogonals: number[][] = [];
                for (let i = 0; i < glueOrthogonalsXY.length; i++) {
                    let next = [];
                    for (let j = 0; j < 2; j++) {
                        next.push((glueOrthogonalsXY[i][j][0] + sizeIncrease[0]) * sudoku.width + (glueOrthogonalsXY[i][j][1] + sizeIncrease[3]));
                    }
                    glueOrthogonals.push(next);
                }

                console.log("4 - FOR EACH");
                // building each sudoku
                for (let i = 0; i < sudokus.length; i++) {
                    let oneSudoku = sudokus[i];
                    let area = areas[i];
                    let regions: number[][] = [];
                    if (oneSudoku.regionType === "none" || oneSudoku.regionType === "irregular") {
                        regions = SudokuUtils.addNonRegionSudoku(sudoku, 63, [oneSudoku.y, oneSudoku.x], 6, 6);
                    } else {
                        let subHeight = oneSudoku.regionType === "wide" ? 2 : 3;
                        let subWidth = oneSudoku.regionType === "wide" ? 3 : 2;
                        regions = SudokuUtils.addRegionSudoku(sudoku, 63, [oneSudoku.y, oneSudoku.x], 6, 6, subHeight, subWidth);
                    }
                    if (oneSudoku.regionType === "irregular") {
                        let regCreator = new RegionCreator(area, sudoku.width);
                        regCreator.setRegionConditions();
                        regCreator.forcedRegionSizes = [6, 6, 6, 6, 6, 6];
                        regCreator.createNewRegionSizes();
                        sudoku.updateBuilderTries(5, 0, 0);
                        sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                            sudoku, regCreator, 10,
                            Rule.solve.region.normal.solve,
                            null,
                            Display.region.normal.display,
                            true,
                            true
                        )
                        if ( !sudoku.hasSolution) {
                            console.log("  irregular region creation was unsuccessful");
                            return null;
                        }
                    }
                    for (let j = 0; j < oneSudoku.rules.length; j++) {
                        let nextRule = oneSudoku.rules[j];
                        let skyscraperDirs = [RegionUtils.DOWN, RegionUtils.LEFT, RegionUtils.UP, RegionUtils.RIGHT];
                        let regs: number[][];
                        switch (nextRule) { //  "kropki", "kropkiSquared", "quadro"
                            case "skyscraper":
                                regs = RegionUtils.getGridlinesForArea(area, sudoku.width, skyscraperDirs[i] | skyscraperDirs[(i + 3) % 4]);
                                sudoku.addClues(
                                    regs.length,
                                    Rule.solve.clue.skyscraper.solve,
                                    null,
                                    Display.clue.skyscraper.display,
                                    false,
                                    false,
                                    regs,
                                    true
                                );
                                break;
                            case "xSkyscraperVisible":
                                regs = RegionUtils.getGridlinesForArea(area, sudoku.width, skyscraperDirs[i] | skyscraperDirs[(i + 3) % 4]);
                                sudoku.addClues(
                                    regs.length,
                                    Rule.solve.clue.xSkyscraperVisible.solve,
                                    null,
                                    Display.clue.xSkyscraperVisible.display,
                                    false,
                                    true,
                                    regs,
                                    true
                                );
                                break;
                            case "killer":
                                sudoku.updateBuilderTries(5, 2, 10);
                                let killerTriesLeft = 15;
                                sudoku.hasSolution = false;
                                let copy = sudoku.deepcopy();
                                while ( !sudoku.hasSolution && killerTriesLeft > 0) {
                                    sudoku = copy.deepcopy();
                                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 3, 5);
                                    if (killerRegions !== null) {
                                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                                            sudoku, regions, false,
                                            Rule.solve.clue.killer.solve,
                                            Rule.solve.clue.killer.solveDigitsRepeat,
                                            null,
                                            Display.clue.killer.display,
                                            false,
                                            true,
                                            killerRegions,
                                            true
                                        );
                                        Builder.build(sudoku);
                                    }
                                    killerTriesLeft--;
                                }
                                if ( !sudoku.hasSolution) {
                                    console.log("  killer region creation was unsuccessful");
                                    return null;
                                }
                                sudoku.updateBoardPreset("task", area, 0);
                                break;
                            case "nonconsecutive":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.nonconsecutive.solve,
                                    null,
                                    null,
                                    true,
                                    true,
                                    regs
                                );
                                break;
                            case "consecutive":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.consecutive.solve,
                                    null,
                                    Display.orthogonal.consecutive.display,
                                    false,
                                    true,
                                    regs,
                                    true
                                );
                                break;
                            case "greaterThanOrEqual":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.greaterThanOrEqual.solve,
                                    null,
                                    Display.orthogonal.greaterThanOrEqual.display,
                                    false,
                                    false,
                                    regs,
                                    true
                                );
                                sudoku.updateBoardPreset("task", area, 0);
                                break;
                            case "kropki":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.kropki.solve,
                                    null,
                                    Display.orthogonal.kropki.display,
                                    false,
                                    true,
                                    regs,
                                    true
                                );
                                sudoku.updateBoardPreset("task", area, 0);
                                break;
                            case "kropkiSquared":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.kropkiSquared.solve,
                                    null,
                                    Display.orthogonal.kropkiSquared.display,
                                    false,
                                    true,
                                    regs,
                                    true
                                );
                                sudoku.updateBoardPreset("task", area, 0);
                                break;
                            case "XV":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.XV.solve,
                                    null,
                                    Display.orthogonal.XV.display,
                                    false,
                                    true,
                                    regs,
                                    true
                                );
                                break;
                            case "sum":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.sum.solve,
                                    null,
                                    Display.orthogonal.sum.display,
                                    false,
                                    false,
                                    regs,
                                    true
                                );
                                sudoku.updateBoardPreset("task", area, 0);
                                break;
                            case "difference":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.difference.solve,
                                    null,
                                    Display.orthogonal.difference.display,
                                    false,
                                    false,
                                    regs,
                                    true
                                );
                                break;
                            case "product":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.product.solve,
                                    null,
                                    Display.orthogonal.product.display,
                                    false,
                                    false,
                                    regs,
                                    true
                                );
                                sudoku.updateBoardPreset("task", area, 0);
                                break;
                            case "quotient":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.quotient.solve,
                                    null,
                                    Display.orthogonal.quotient.display,
                                    false,
                                    false,
                                    regs,
                                    true
                                );
                                sudoku.updateBoardPreset("task", area, 0);
                                break;
                            case "makodoku6":
                                regs = RegionUtils.getPairsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.orthogonal.makodoku6.solve,
                                    null,
                                    Display.orthogonal.makodoku.display,
                                    false,
                                    true,
                                    regs,
                                    true
                                );
                                sudoku.updateBoardPreset("task", area, 0);
                                break;
                            case "quadro":
                                regs = RegionUtils.getQuadsForArea(area, sudoku.width);
                                sudoku.addSameCluesDiffRegions(
                                    Rule.solve.quad.quadro.solve,
                                    null,
                                    null,
                                    true,
                                    true,
                                    regs
                                );
                                break;
                            default:
                                throw "Invalid rule type:" + nextRule;
                        }
                    }
                }


                console.log("4 - GLUE");
                // building the glue
                switch (glue) { // "skyscraper", "nonconsecutive", "consecutive", "greaterThanOrEqual", "kropki", "kropkiSquared"
                    case "stretched":
                        let stretchedArea = RegionUtils.getRectangleStretched([sudokus[0].y + 1, sudokus[0].x + 1], sudoku.width, 6, 6, 2, 2);
                        sudoku.updateBoardPreset("fullBinary", stretchedArea, 63);
                        let onlyRegions = RegionUtils.getRegionsForRectangle(stretchedArea, 2, 3);
                        let stretchedRegions = RegionUtils.getRegionSudokuRegionsForRectangle(stretchedArea, sudoku.width, 2, 3);
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.region.normal.solve,
                            Solver.flags.BASIC_STRATEGY,
                            Display.region.normal.displayGreyBackground,
                            true,
                            true,
                            stretchedRegions
                        )
                        sudoku.addCustomDisplay(Display.custom.displayOctagonSquareOutline, onlyRegions[0]);
                        sudoku.addCustomDisplay(Display.custom.displayOctagonSquareOutline, onlyRegions[3]);
                        sudoku.addCustomDisplay(Display.custom.displayOctagonSquareOutline, onlyRegions[4]);
                        break;
                    case "skyscraper":
                        let regions = [
                            RegionUtils.getGridlinesForArea(areas[0], sudoku.width, RegionUtils.UP | RegionUtils.LEFT),
                            RegionUtils.getGridlinesForArea(areas[1], sudoku.width, RegionUtils.UP | RegionUtils.RIGHT),
                            RegionUtils.getGridlinesForArea(areas[2], sudoku.width, RegionUtils.DOWN | RegionUtils.RIGHT),
                            RegionUtils.getGridlinesForArea(areas[3], sudoku.width, RegionUtils.DOWN | RegionUtils.LEFT)
                        ];

                        let hints = [
                            RegionUtils.getHintPosForDirectionalRegions(regions[0]),
                            RegionUtils.getHintPosForDirectionalRegions(regions[1]),
                            RegionUtils.getHintPosForDirectionalRegions(regions[2]),
                            RegionUtils.getHintPosForDirectionalRegions(regions[3]),
                        ];

                        let allRegs = regions[0].concat(regions[1], regions[2], regions[3]);
                        let allHints = hints[0].concat(hints[1], hints[2], hints[3]);
                        sudoku.updateBoardPreset("fullBinary", allHints, 63);
                        for (let i = 0; i < 4; i++) {
                            if (sudokus[i].rules.indexOf("nonconsecutive") !== -1) {
                                sudoku.updateBoardPreset("fullBinary", hints[i], 15);
                            }
                        }
                        sudoku.addClues(
                            allRegs.length,
                            Rule.solve.clue.skyscraper.solve,
                            null,
                            Display.clue.skyscraper.display,
                            true,
                            true,
                            allRegs,
                            true,
                            allHints,
                            null
                        )
                        sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, allHints);
                        break;
                    case "nonconsecutive":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.nonconsecutive.solveDigitsRepeat,
                            null,
                            null,
                            true,
                            true,
                            glueOrthogonals
                        );
                        break;
                    case "consecutive":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.consecutive.solveDigitsRepeat,
                            null,
                            Display.orthogonal.consecutive.displayInOneCellGap,
                            false,
                            true,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "greaterThanOrEqual":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.greaterThanOrEqual.solve,
                            null,
                            Display.orthogonal.greaterThanOrEqual.displayInOneCellGap,
                            false,
                            false,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "kropki":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.kropki.solveDigitsRepeat,
                            null,
                            Display.orthogonal.kropki.displayInOneCellGap,
                            false,
                            true,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "kropkiSquared":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.kropkiSquared.solveDigitsRepeat,
                            null,
                            Display.orthogonal.kropkiSquared.displayInOneCellGap,
                            false,
                            true,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "XV":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.XV.solveDigitsRepeat,
                            null,
                            Display.orthogonal.XV.displayInOneCellGap,
                            false,
                            true,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "sum":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.sum.solveDigitsRepeat,
                            null,
                            Display.orthogonal.sum.displayInOneCellGap,
                            false,
                            false,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "difference":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.difference.solveDigitsRepeat,
                            null,
                            Display.orthogonal.difference.displayInOneCellGap,
                            false,
                            false,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "product":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.product.solveDigitsRepeat,
                            null,
                            Display.orthogonal.product.displayInOneCellGap,
                            false,
                            false,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "quotient":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.quotient.solveDigitsRepeat,
                            null,
                            Display.orthogonal.quotient.displayInOneCellGap,
                            false,
                            false,
                            glueOrthogonals,
                            true
                        );
                        break;
                    case "makodoku6":
                        sudoku.addSameCluesDiffRegions(
                            Rule.solve.orthogonal.makodoku6.solveDigitsRepeat,
                            null,
                            Display.orthogonal.makodoku.displayInOneCellGap,
                            false,
                            true,
                            glueOrthogonals,
                            true
                        );
                        break;
                    default:
                        throw "Invalid glue type: " + glue;
                }

                sudoku.updateSolverFlags(Solver.flags.BASIC_STRATEGY);
                sudoku.updateBuilderTries(500, 10, 5000);

                console.log("4 - BUILD");
                Builder.build(sudoku);
                if (sudoku.hasTask) {
                    return sudoku;
                }
                return null;
            },
        },

        mashup: {
            ultimate16_9_6_4(): void {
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

                sudoku.updateSolverFlags(Solver.flags.BASIC_STRATEGY);
                sudoku.updateBuilderTries(50000, null, null);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            differentBinary6_4(): void {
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

                Main.printImportant(sudoku);
            },

            sizes99to11(): void {
                let sudoku = new Sudoku(50, 40);

                let ninePos: [number, number][] = [
                    [9, 11], [11, 31], [27, 15], [18, 0], [41, 16]
                ];
                for (let i = 0; i < ninePos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 511, ninePos[i], 9, 9, 3, 3);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let eightPos: [number, number][] = [
                    [3, 16], [21, 10], [19, 24], [34, 32]
                ];
                let eightOtherDir: boolean[] = [
                    false, true, false, true
                ];
                for (let i = 0; i < eightPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 255, eightPos[i], 8, 8, eightOtherDir[i] ? 4 : 2, eightOtherDir[i] ? 2 : 4);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let sevenPos: [number, number][] = [
                    [1, 0], [26, 26], [34, 8], [43, 0]
                ];
                for (let i = 0; i < sevenPos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 127, sevenPos[i], 7, 7);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let sixPos: [number, number][] = [
                    [9, 22], [16, 7], [0, 29], [30, 10], [39, 4], [43, 27]
                ];
                let sixOtherDir: boolean[] = [
                    true, false, false, true, false, false
                ];
                for (let i = 0; i < sixPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 63, sixPos[i], 6, 6, sixOtherDir[i] ? 3 : 2, sixOtherDir[i] ? 2 : 3);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let fivePos: [number, number][] = [
                    [12, 5], [3, 26], [0, 5], [7, 32], [12, 27], [22, 31], [32, 23], [28, 6], [45, 32], [39, 28], [23, 34]
                ];
                for (let i = 0; i < fivePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 31, fivePos[i], 5, 5);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let fourPos: [number, number][] = [
                    [2, 13], [4, 10], [9, 6], [14, 21], [16, 18], [19, 17], [6, 23], [0, 24], [10, 0], [7, 1], [19, 35],
                    [24, 21], [29, 1], [38, 13], [41, 13], [36, 1], [43, 9], [32, 30], [29, 36]
                ];
                for (let i = 0; i < fourPos.length; i++) {
                    let regs = SudokuUtils.addRegionSudoku(sudoku, 15, fourPos[i], 4, 4, 2, 2);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let threePos: [number, number][] = [
                    [7, 9], [1, 19], [2, 9], [13, 3], [5, 33], [17, 23], [31, 4], [36, 25], [39, 22], [32, 0],
                    [41, 0], [46, 7], [44, 25], [44, 35], [41, 37], [27, 36]
                ];
                for (let i = 0; i < threePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 7, threePos[i], 3, 3);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let twoPos: [number, number][] = [
                    [0, 23], [0, 22], [0, 21], [0, 2], [17, 1], [26, 2], [23, 5], [27, 2], [28, 2],
                    [33, 4], [34, 5], [35, 6], [35, 7], [38, 24], [34, 0], [35, 0], [43, 12],
                    [47, 6], [46, 24], [43, 37], [33, 35], [32, 36]
                ];
                for (let i = 0; i < twoPos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 3, twoPos[i], 2, 2);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                let onePos: [number, number][] = [
                    [31, 31]
                ];
                for (let i = 0; i < onePos.length; i++) {
                    let regs = SudokuUtils.addNonRegionSudoku(sudoku, 1, onePos[i], 1, 1);
                    sudoku.addCustomDisplay(Display.custom.displaySudokuSize, regs[0]);
                }

                sudoku.updateSolverFlags(Solver.flags.BASIC_STRATEGY);
                sudoku.updateBuilderTries(2000, null, null);

                Builder.build(sudoku);

                Main. printImportant(sudoku);
            },
        },

        skyscraper: {
            _99region33(): void {
                let sudoku = new Sudoku(10, 10);
                sudoku.name = "mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, [1, 1], 9, 9, 3, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    false,
                    false,
                    skyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateGivens("cluesWithHints", 1, null);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _1616region44(): void {
                let sudoku = new Sudoku(17, 17);
                sudoku.name = "mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 16, 16);

                SudokuUtils.addRegionSudoku(sudoku, 65535, [1, 1], 16, 16, 4, 4);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    false,
                    false,
                    skyscraperRegs,
                    true,
                    null,
                    null
                );

                // sudoku.updateGivens("binaries", null, 80);
                sudoku.updateGivens("cluesWithHints", 1, null);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            nonconsecutiveHints66region23(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "mrakodrapy s nesouslednými nápovědami";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height - 1, 1, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );

                let nonconsecRegs = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 14], [14, 21], [21, 28], [28, 35], [35, 42]];
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    nonconsecRegs
                );

                sudoku.updateBoardPreset("solution", [0], 14);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            recursionTopLeft66region23(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "rekurzivní mrakodrapy nahoře vlevo";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [[1, 2, 3, 4, 5, 6], [7, 14, 21, 28, 35, 42]];
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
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

                Main.printImportant(sudoku);
            },

            recursion99region33(): void {
                let sudoku = new Sudoku(11, 11);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 511);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, [1, 1], 9, 9, 3, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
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
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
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

                Main.printImportant(sudoku);
            },

            recursion66region23(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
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
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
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

                Main.printImportant(sudoku);
            },

            recursion44region22(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "rekurzivní mrakodrapy";

                sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 15);
                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);

                SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperHintPoss.length,
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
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
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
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

                Main.printImportant(sudoku);
            },

        },

        xSkyscraperVisible: {
            notForced77IrregularRegion(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 7, 7);

                SudokuUtils.addNonRegionSudoku(sudoku, 127, [1, 1], 7, 7);

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    false,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBuilderTries(10, 1, 50);
                sudoku.updateGivens("cluesWithHints", 1, null);

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 7, 7, 7);
                regCreator.createNewRegionSizes();
                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 1000,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            noClues77IrregularRegionDiagonalBruteforce(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 7, 7);

                SudokuUtils.addNonRegionSudoku(sudoku, 127, [1, 1], 7, 7);

                let diagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    diagonals
                );

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let allDiagonals = RegionUtils.getDiagonalsByDirections([1, 1], sudoku.width, 7, 7, RegionUtils.ALL_DIRS_DIAGONAL);
                xSkyscraperRegs = xSkyscraperRegs.concat(allDiagonals);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(5, 1, 50);
                sudoku.updateSolverFlags(Solver.flags.BRUTEFORCE);

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 7, 7, 7);
                regCreator.createNewRegionSizes();
                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 1000,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            topLeft66region23(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            notForced66region23(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    false,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            noClue66IrregularRegion(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addNonRegionSudoku(sudoku, 63, [1, 1], 6, 6);

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(20, 1, 10);

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 6, 6, 6);
                regCreator.createNewRegionSizes();
                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 200,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            noClues66region23Diagonal(): void {
                let sudoku = new Sudoku(8, 8);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let diagonalOne = ArrayUtils.createArray1dIncremented(6, 9, 9);
                let diagonalTwo = ArrayUtils.createArray1dIncremented(6, 49, -7);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    [diagonalOne, diagonalTwo]
                );

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let diagonalThree = ArrayUtils.deepcopy(diagonalOne).reverse();
                let diagonalFour = ArrayUtils.deepcopy(diagonalTwo).reverse();
                xSkyscraperRegs.push(diagonalOne);
                xSkyscraperRegs.push(diagonalTwo);
                xSkyscraperRegs.push(diagonalThree);
                xSkyscraperRegs.push(diagonalFour);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            noClues55(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 5, 5);

                SudokuUtils.addNonRegionSudoku(sudoku, 31, [1, 1], 5, 5);

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            noClues55Diagonal(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 5, 5);

                SudokuUtils.addNonRegionSudoku(sudoku, 31, [1, 1], 5, 5);

                let diagonalOne = ArrayUtils.createArray1dIncremented(5, 8, 8);
                let diagonalTwo = ArrayUtils.createArray1dIncremented(5, 36, -6);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.displayGreyBackground,
                    true,
                    true,
                    [diagonalOne, diagonalTwo]
                );

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                let diagonalThree = ArrayUtils.deepcopy(diagonalOne).reverse();
                let diagonalFour = ArrayUtils.deepcopy(diagonalTwo).reverse();
                xSkyscraperRegs.push(diagonalOne);
                xSkyscraperRegs.push(diagonalTwo);
                xSkyscraperRegs.push(diagonalThree);
                xSkyscraperRegs.push(diagonalFour);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            noClues44region22(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);

                SudokuUtils.addRegionSudoku(sudoku, 15, [1, 1], 4, 4, 2, 2);

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            noClues44(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "X viditelné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 4, 4);

                SudokuUtils.addNonRegionSudoku(sudoku, 15, [1, 1], 4, 4);

                let xSkyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.xSkyscraperVisible.solve,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xSkyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            quadrupleSkyscraperRecursionQuadruple66region23(): void {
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
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    true,
                    true,
                    skyscraperRegs,
                    true,
                    skyscraperHintPoss,
                    null
                );
                skyscraperRegs = [
                    RegionUtils.getLineByDirection([1, 2], sudoku.width, 6, RegionUtils.RIGHT),
                    RegionUtils.getLineByDirection([1, 7], sudoku.width, 6, RegionUtils.LEFT),
                    RegionUtils.getLineByDirection([2, 8], sudoku.width, 6, RegionUtils.DOWN),
                    RegionUtils.getLineByDirection([7, 8], sudoku.width, 6, RegionUtils.UP),
                    RegionUtils.getLineByDirection([8, 2], sudoku.width, 6, RegionUtils.RIGHT),
                    RegionUtils.getLineByDirection([8, 7], sudoku.width, 6, RegionUtils.LEFT),
                    RegionUtils.getLineByDirection([2, 1], sudoku.width, 6, RegionUtils.DOWN),
                    RegionUtils.getLineByDirection([7, 1], sudoku.width, 6, RegionUtils.UP),
                ];
                skyscraperHintPoss = RegionUtils.getHintPosForDirectionalRegions(skyscraperRegs);
                sudoku.addClues(
                    skyscraperRegs.length,
                    Rule.solve.clue.skyscraper.solveDigitsRepeat,
                    null,
                    Display.clue.skyscraper.displayForRecursion,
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
                    Rule.solve.clue.xSkyscraperVisible.solveDigitsRepeat,
                    null,
                    Display.clue.xSkyscraperVisible.display,
                    false,
                    true,
                    xRegs,
                    true,
                    null,
                    null
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },
        },

        killer: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(50, 1, 50);

                let sudokuTwo = sudoku.deepcopy();
                let triesLeft = 100;
                while ( !sudokuTwo.hasTask && triesLeft > 0) {
                    sudokuTwo = sudoku.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudokuTwo.width, 2, 5);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudokuTwo, normalRegions, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudokuTwo);
                    triesLeft--;
                }

                Main.printImportant(sudokuTwo);
            },

            _99IrregularRegion(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, 511, 0, 9, 9);

                let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, 2, 5);
                if (killerRegions !== null) {
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku, normalRegions, false,
                        Rule.solve.clue.killer.solve,
                        Rule.solve.clue.killer.solveDigitsRepeat,
                        null,
                        Display.clue.killer.display,
                        false,
                        true,
                        killerRegions,
                        true,
                        null
                    );
                }
                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(50, 2, null);

                let regCreator = new RegionCreator(sudoku.height * sudoku.width, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, 9, 9, 9);
                regCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 200,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true,
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                sudoku.updateBoardPreset("task", area, 0);
                sudoku.updateBuilderTries(50, 1, 50);

                let sudokuTwo = sudoku.deepcopy();
                let triesLeft = 100;
                while ( !sudokuTwo.hasTask && triesLeft > 0) {
                    sudokuTwo = sudoku.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudokuTwo.width, 2, 5);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudokuTwo, normalRegions, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudokuTwo);
                    triesLeft--;
                }

                Main.printImportant(sudokuTwo);
            },

            customDonut99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let killerArea = [12, 13, 14, 20, 21, 22, 23, 24, 28, 29, 33, 34, 37, 38, 42, 43, 46, 47, 51, 52, 56, 57, 58, 59, 60, 66, 67, 68, 30, 32, 48, 50];
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                sudoku.updateBoardPreset("task", killerArea.concat([31, 39, 40, 41, 49]), 0);
                sudoku.updateBuilderTries(50, 1, 50);

                let sudokuTwo = sudoku.deepcopy();
                let triesLeft = 100;
                while ( !sudokuTwo.hasTask && triesLeft > 0) {
                    sudokuTwo = sudoku.deepcopy();
                    let killerRegions = RegionUtils.getKillerRegionsForArea(killerArea, sudokuTwo.width, 2, 5);
                    if (killerRegions !== null) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudokuTwo, normalRegions, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            true,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudokuTwo);
                    triesLeft--;
                }

                Main.printImportant(sudokuTwo);
            },

            customHoles99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "killer";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let normalRegions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                sudoku.updateBuilderTries(50, 1, 50);

                let sudokuTwo = sudoku.deepcopy();
                let triesLeft = 100;
                while ( !sudokuTwo.hasTask && triesLeft > 0) {
                    sudokuTwo = sudoku.deepcopy();
                    let regionsBefore = RegionUtils.getKillerRegionsForArea(area, sudokuTwo.width, 1, 5);
                    if (regionsBefore !== null) {
                        let killerRegions: number[][] = [];
                        for (let i = 0; i < regionsBefore.length; i++) {
                            if (regionsBefore[i].length > 1) {
                                killerRegions.push(regionsBefore[i]);
                            }
                        }
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudokuTwo, normalRegions, false,
                            Rule.solve.clue.killer.solve,
                            Rule.solve.clue.killer.solveDigitsRepeat,
                            null,
                            Display.clue.killer.display,
                            false,
                            false,
                            killerRegions,
                            true,
                            null
                        );
                    }
                    Builder.build(sudokuTwo);
                    triesLeft--;
                }

                Main.printImportant(sudokuTwo);
            },
        },

        nonconsecutive: {
            rows99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "nesousledné řádky";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let orthogonalRegs = RegionUtils.getPairsForArea(area, sudoku.width, RegionUtils.RIGHT);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    orthogonalRegs
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "nesousledné";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let orthogonalRegs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    orthogonalRegs
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            regions66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "nesousledné pouze uvnitř regionů";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let sudokuRegions = RegionUtils.getRegionsForRectangle(area, 2, 3);
                let orthogonalRegs = RegionUtils.getPairsForRegions(sudokuRegions, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    orthogonalRegs
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            skyscraper66region23(): void {
                let sudoku = new Sudoku(7, 7);
                sudoku.name = "nesousledné mrakodrapy";

                let area = RegionUtils.getRectangle([1, 1], sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, [1, 1], 6, 6, 2, 3);

                let nonconsecRegs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    null,
                    null,
                    true,
                    true,
                    nonconsecRegs
                );

                let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.clue.skyscraper.solve,
                    null,
                    Display.clue.skyscraper.display,
                    false,
                    false,
                    skyscraperRegs,
                    true,
                    null,
                    null
                );

                sudoku.updateGivens("cluesWithHints", 1, null);

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            diagonally99(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "diagonálně nesousledné";

                let regions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let diagonalPairs = RegionUtils.getPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT | RegionUtils.DOWN_LEFT);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, regions, true,
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    Rule.solve.orthogonal.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
                );

                sudoku.updateBuilderTries(500, null, null);
                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            diagonally66(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "diagonálně nesousledné";

                let regions = SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let diagonalPairs = RegionUtils.getPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT | RegionUtils.DOWN_LEFT);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, regions, true,
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    Rule.solve.orthogonal.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            diagonallyDownRight99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "diagonálně nesousledné směrem ╲";

                let regions = SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let diagonalPairs = RegionUtils.getPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, regions, true,
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    Rule.solve.orthogonal.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            diagonallyDownRight66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "diagonálně nesousledné směrem ╲";

                let regions =SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let diagonalPairs = RegionUtils.getPairsForArea(area, sudoku.width, RegionUtils.DOWN_RIGHT);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, regions, true,
                    Rule.solve.orthogonal.nonconsecutive.solve,
                    Rule.solve.orthogonal.nonconsecutive.solveDigitsRepeat,
                    null,
                    null,
                    true,
                    true,
                    diagonalPairs,
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },
        },

        consecutive: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "sousledné";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let orthogonalRegs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.consecutive.solve,
                    null,
                    Display.orthogonal.consecutive.display,
                    false,
                    true,
                    orthogonalRegs,
                    true,
                    null,
                    null
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 sousledné";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);

                let orthogonalRegs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.consecutive.solveDigitsRepeat,
                    null,
                    Display.orthogonal.consecutive.display,
                    false,
                    true,
                    orthogonalRegs,
                    true,
                    null,
                    null
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);

            },
        },

        greaterThanOrEqual: {
            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 větší než";

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6)
                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);

                let orthogonalRegs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.greaterThanOrEqual.solve,
                    null,
                    Display.orthogonal.greaterThanOrEqual.display,
                    false,
                    false,
                    orthogonalRegs,
                    true,
                    null,
                    null
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "větší než";

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9)
                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);

                let orthogonalRegs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.greaterThanOrEqual.solve,
                    null,
                    Display.orthogonal.greaterThanOrEqual.display,
                    false,
                    false,
                    orthogonalRegs,
                    true,
                    null,
                    null
                )

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            }
        },

        kropki: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "kropki";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropki.solve,
                    null,
                    Display.orthogonal.kropki.display,
                    false,
                    true,
                    pairs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23binary7(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-7 kropki";

                SudokuUtils.addRegionSudoku(sudoku, 127, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropki.solve,
                    null,
                    Display.orthogonal.kropki.display,
                    false,
                    true,
                    pairs,
                    true,
                    null,
                    null
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66irregularRegionBinary8(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-8 kropki";

                SudokuUtils.addNonRegionSudoku(sudoku, 255, 0, 6, 6);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropki.solve,
                    null,
                    Display.orthogonal.kropki.display,
                    false,
                    true,
                    pairs,
                    true,
                    null,
                    null
                );

                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 0, true, 6, 6, 6);
                regCreator.createNewRegionSizes();

                sudoku = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, 100,
                    Rule.solve.region.normal.solve,
                    Solver.flags.NORMAL_TRIPLE,
                    Display.region.normal.display,
                    true,
                    true
                );

                Builder.build(sudoku);

                Main.printImportant(sudoku);
            },

            _99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "kropki";

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropki.solve,
                    null,
                    Display.orthogonal.kropki.display,
                    false,
                    true,
                    pairs,
                    true,
                    null,
                    null
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },

        kropkiSquared: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "kropki na druhou";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropkiSquared.solve,
                    null,
                    Display.orthogonal.kropkiSquared.display,
                    false,
                    true,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 kropki na druhou";

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropkiSquared.solveDigitsRepeat,
                    null,
                    Display.orthogonal.kropkiSquared.display,
                    false,
                    true,
                    pairs,
                    true
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "kropki na druhou";

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropkiSquared.solve,
                    null,
                    Display.orthogonal.kropkiSquared.display,
                    false,
                    true,
                    pairs,
                    true
                )

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _99region33binary8(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "1-8 kropki na druhou";

                SudokuUtils.addRegionSudoku(sudoku, 255, 0, 9, 9, 3, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.kropkiSquared.solveDigitsRepeat,
                    null,
                    Display.orthogonal.kropkiSquared.display,
                    false,
                    true,
                    pairs,
                    true
                );

                sudoku.updateBuilderTries(1000, null, null);
                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },

        XV: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "XV";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.XV.solve,
                    null,
                    Display.orthogonal.XV.display,
                    false,
                    true,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 XV";

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.XV.solveDigitsRepeat,
                    null,
                    Display.orthogonal.XV.display,
                    false,
                    true,
                    pairs,
                    true
                );

                sudoku.updateGivens("binaries", null, 2);
                sudoku.updateBuilderTries(5000, 5, 25000);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "XV";

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.XV.solve,
                    null,
                    Display.orthogonal.XV.display,
                    false,
                    true,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },

        sum: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "součty";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.sum.solve,
                    null,
                    Display.orthogonal.sum.display,
                    false,
                    false,
                    pairs,
                    true
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 součty";

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.sum.solveDigitsRepeat,
                    null,
                    Display.orthogonal.sum.display,
                    false,
                    false,
                    pairs,
                    true
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "součty";

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.sum.solve,
                    null,
                    Display.orthogonal.sum.display,
                    false,
                    false,
                    pairs,
                    true
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },

        difference: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "rozdíly";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.difference.solve,
                    null,
                    Display.orthogonal.difference.display,
                    false,
                    false,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 rozdíly";

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.difference.solveDigitsRepeat,
                    null,
                    Display.orthogonal.difference.display,
                    false,
                    false,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "rozdíly";

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9, 9, 3, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.difference.solve,
                    null,
                    Display.orthogonal.difference.display,
                    false,
                    false,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },

        product: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "součiny";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.product.solve,
                    null,
                    Display.orthogonal.product.display,
                    false,
                    false,
                    pairs,
                    true
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 součiny";

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.product.solveDigitsRepeat,
                    null,
                    Display.orthogonal.product.display,
                    false,
                    false,
                    pairs,
                    true
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },

        quotient: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "podíly";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.quotient.solve,
                    null,
                    Display.orthogonal.quotient.display,
                    false,
                    false,
                    pairs,
                    true
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 podíly";

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.quotient.solveDigitsRepeat,
                    null,
                    Display.orthogonal.quotient.display,
                    false,
                    false,
                    pairs,
                    true
                );

                sudoku.updateBoardPreset("task", area, 0);

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },

        makodoku: {
            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "makodoku6";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.makodoku6.solve,
                    null,
                    Display.orthogonal.makodoku.display,
                    false,
                    true,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23binary5(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "1-5 makodoku5";

                SudokuUtils.addRegionSudoku(sudoku, 31, 0, 6, 6, 2, 3);
                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);

                let pairs = RegionUtils.getPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.orthogonal.makodoku5.solveDigitsRepeat,
                    null,
                    Display.orthogonal.makodoku.display,
                    false,
                    true,
                    pairs,
                    true
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },

        quadro: {
            _99region33(): void {
                let sudoku = new Sudoku(9, 9);
                sudoku.name = "quadro";

                SudokuUtils.addRegionSudoku(sudoku, 511, 0, 9,9, 3, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 9, 9);
                let quads = RegionUtils.getQuadsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.quad.quadro.solve,
                    null,
                    null,
                    true,
                    true,
                    quads
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66region23(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "quadro";

                SudokuUtils.addRegionSudoku(sudoku, 63, 0, 6, 6, 2, 3);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let quads = RegionUtils.getQuadsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.quad.quadro.solve,
                    null,
                    null,
                    true,
                    true,
                    quads
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },

            _66(): void {
                let sudoku = new Sudoku(6, 6);
                sudoku.name = "quadro";

                SudokuUtils.addNonRegionSudoku(sudoku, 63, 0, 6, 6);

                let area = RegionUtils.getRectangle(0, sudoku.width, 6, 6);
                let quads = RegionUtils.getQuadsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Rule.solve.quad.quadro.solve,
                    null,
                    null,
                    true,
                    true,
                    quads
                );

                Builder.build(sudoku);
                Main.printImportant(sudoku);
            },
        },
    }

    public static testing(): void {
        let binaries = [3, 3, 6, 15, 256, 128, 64, 12, 32];
        // BinaryUtils.diagonallyReflectBits32Array1d(binaries);
        console.log(binaries);
        let deep;
        let arrs = [];
        let arr;
        let binary;
        for (let i = 0; i < 1000; i++) {
            arr = [];
            for (let j = 0; j < 25; j++) {
                binary = 1 << Math.floor(Math.random() * 25);
                binary |= 1 << Math.floor(Math.random() * 25);
                if (Math.random() < 0.5) {
                    binary |= 1 << Math.floor(Math.random() * 25);
                }
                arr.push(binary);
            }
            arr[0] = 3;
            arr[1] = 5;
            arr[2] = 6;
            arr[3] = 24;
            arr[4] = 40;
            arr[5] = 48;
            arrs.push(arr);
        }

        let then = new Date().getTime();
        for (let i = 0; i < 1000; i++) {
            deep = ArrayUtils.deepcopy(arrs[i]);
            Rule.region.normal.solveNakedTriple(deep);
        }
        let now = new Date().getTime();
        console.log("bef", arrs[999]);
        console.log("aft", deep);
        console.log("OLD time", (now - then) / 1000, "s");

        then = new Date().getTime();
        for (let i = 0; i < 1000; i++) {
            deep = ArrayUtils.deepcopy(arrs[i]);
        }
        now = new Date().getTime();
        console.log("bef", arrs[999]);
        console.log("aft", deep);
        console.log("BRUTEFORCE time", (now - then) / 1000, "s");

    }

    public static main() {
        let then = new Date().getTime();

        // this.create.normal._44region22();
        // this.create.normal._66region23();
        // this.create.normal._99region33();
        // this.create.normal._99region33BruteforceTest();
        // this.create.normal._1616region44();
        // this.create.normal._1616region28();
        // this.create.normal._44IrregularRegion();
        // this.create.normal._66IrregularRegion();
        // this.create.normal._77IrregularRegion();
        // this.create.normal._88IrregularRegion();
        // this.create.normal._99IrregularRegion();
        // this.create.normal._1010IrregularRegion();
        // this.create.normal._1111IrregularRegion();
        this.create.normal._1616IrregularRegion();

        // this.create.binaryVariation._66region23binary4();
        // this.create.binaryVariation._66region23binary5();
        // this.create.binaryVariation._66region23binary7();
        // this.create.binaryVariation._66region23binary8();
        // this.create.binaryVariation.skyscraper66region23binary5();
        // this.create.binaryVariation.killer66region23binary5();
        // this.create.binaryVariation.killer66region23binary7();

        // this.create.samurai._66666region23_32();
        // this.create.samurai._99699();
        // this.create.samurai._99999();
        // this.create.samurai.inception9999();
        // this.create.samurai.skyscraperMiddleRecursion9999region33();
        // this.create.samurai.inception6666();

        // this.create.fourConnected._6666fourConnectedThroughSkyscraper();
        // this.create.fourConnected._6666fourConnectedThroughGreaterThanOrEqual();
        // this.create.fourConnected._6666fourConnectedThroughKropki();

        let random: Sudoku[] = [];
        let i = 1;
        while (random.length < 20) {
            let sudoku = this.create.fourConnected.random6666()
            if (sudoku !== null) {
                sudoku.name = `${i}. ${sudoku.name}`;
                random.push(sudoku);
                i++;
            }
        }
        for (let i = 0; i < random.length; i++) {
            Renderer.render(random[i].solutionWithTaskClues, 415, 415, true, 13);
        }
        for (let j = 0; j < 2; j++) {
            for (let i = 0; i < random.length; i++) {
                Renderer.render(random[i].task, 415, 415, true, 13);
            }
        }

        // this.create.mashup.ultimate16_9_6_4();
        // this.create.mashup.differentBinary6_4();
        // this.create.mashup.sizes99to11();

        // this.create.skyscraper._99region33();
        // this.create.skyscraper._1616region44();
        // this.create.skyscraper.nonconsecutiveHints66region23();
        // this.create.skyscraper.recursionTopLeft66region23();
        // this.create.skyscraper.recursion99region33();
        // this.create.skyscraper.recursion66region23();
        // this.create.skyscraper.recursion44region22();

        // this.create.xSkyscraperVisible.notForced77IrregularRegion();
        // this.create.xSkyscraperVisible.quadrupleNoClues77IrregularRegionDiagonalBruteforce();
        // this.create.xSkyscraperVisible._66region23();
        // this.create.xSkyscraperVisible.notForced66region23();
        // this.create.xSkyscraperVisible.quadrupleNoClue66IrregularRegion();
        // this.create.xSkyscraperVisible.quadrupleNoClues66region23Diagonal();
        // this.create.xSkyscraperVisible.quadrupleNoClues55()
        // this.create.xSkyscraperVisible.quadrupleNoClues55Diagonal();
        // this.create.xSkyscraperVisible.quadrupleNoClues44region22();
        // this.create.xSkyscraperVisible.quadrupleNoClues44();
        // this.create.xSkyscraperVisible.quadrupleSkyscraperRecursionQuadruple66region23();

        // this.create.killer._66region23();
        // this.create.killer._99IrregularRegion();
        // this.create.killer._99region33();
        // this.create.killer.customDonut99region33();
        // this.create.killer.customHoles99region33();

        // this.create.nonconsecutive.rows99region33();
        // this.create.nonconsecutive._66region23();
        // this.create.nonconsecutive.regions66region23();
        // this.create.nonconsecutive.skyscraper66region23()
        // this.create.nonconsecutive.diagonally99();
        // this.create.nonconsecutive.diagonally66();
        // this.create.nonconsecutive.diagonallyDownRight99region33();
        // this.create.nonconsecutive.diagonallyDownRight66region23();

        // this.create.consecutive._66region23();
        // this.create.consecutive._66region23binary5();

        // this.create.greaterThanOrEqual._66region23binary5();
        // this.create.greaterThanOrEqual._99region33();

        // this.create.kropki._66region23();
        // this.create.kropki._66region23binary7();
        // this.create.kropki._66irregularRegionBinary8();
        // this.create.kropki._99region33();

        // this.create.kropkiSquared._66region23();
        // this.create.kropkiSquared._66region23binary5();
        // this.create.kropkiSquared._99region33();
        // this.create.kropkiSquared._99region33binary8();

        // this.create.XV._66region23();
        // this.create.XV._66region23binary5();
        // this.create.XV._99region33();

        // this.create.sum._66region23();
        // this.create.sum._66region23binary5();
        // this.create.sum._99region33();

        // this.create.difference._66region23();
        // this.create.difference._66region23binary5();
        // this.create.difference._99region33();

        // this.create.product._66region23();
        // this.create.product._66region23binary5();

        // this.create.quotient._66region23();
        // this.create.quotient._66region23binary5();

        // this.create.makodoku._66region23();
        // this.create.makodoku._66region23binary5();

        // this.create.quadro._99region33();
        // this.create.quadro._66region23();
        // this.create.quadro._66();



        // this.testing();

        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}
