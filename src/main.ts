class Main {

    public static printImportant(sudoku: Sudoku): void {
        Renderer.render(sudoku.solution);
        Renderer.render(sudoku.solution, 50);
        Renderer.render(sudoku.solution, 700);
        Renderer.render(sudoku.solution, 300, 299);
        Renderer.render(sudoku.solution, 299, 300);
        Renderer.render(sudoku.solution, 300, 200);
        Renderer.render(sudoku.solution, 300, 100);
        Renderer.render(sudoku.task, 271, 300);
        Renderer.render(sudoku.task, 269, 300);
        Renderer.render(sudoku.task, 200, 300);
        Renderer.render(sudoku.task, 100, 300);
        // Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
        // Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.task.board, sudoku.width));

        console.log("--SOLUTION");
        console.log(sudoku.solution.board);
        console.log("--TASK");
        console.log(sudoku.task.board);

        console.log("--CLUES HINTS")
        for (let i = 0; i < sudoku.task.clues.length; i++) {
            let clue = sudoku.task.clues[i];
            if (clue.hasHint) {
                console.log("  ---value:", clue.getHintValues(sudoku.task.board));
                console.log("     region", clue.region);
                console.log("");
            }
        }
    }

    // create

    public static createSudokuInception99(): void {
        let sudoku = new Sudoku(19, 19);

        let areas = {
            first: RegionUtils.getRectangle(0, 9, 9, sudoku.width),
            second: RegionUtils.getRectangle([0, 10], 9, 9, sudoku.width),
            third: RegionUtils.getRectangle([10, 0], 9, 9, sudoku.width),
            fourth: RegionUtils.getRectangle([10, 10], 9, 9, sudoku.width),
            spreadOut: [
                20, 22, 24, 26, 28, 30, 32, 34, 36,
                58, 60, 62, 64, 66, 68, 70, 72, 74,
                96, 98, 100, 102, 104, 106, 108, 110, 112,
                134, 136, 138, 140, 142, 144, 146, 148, 150,
                172, 174, 176, 178, 180, 182, 184, 186, 188,
                210, 212, 214, 216, 218, 220, 222, 224, 226,
                248, 250, 252, 254, 256, 258, 260, 262, 264,
                286, 288, 290, 292, 294, 296, 298, 300, 302,
                324, 326, 328, 330, 332, 334, 336, 338, 340,
            ],
        }
        let allAreas = areas.first.concat(areas.second, areas.third, areas.fourth, areas.spreadOut);
        sudoku.updateBoardPreset("fullBinary", allAreas, 511);

        let regions = {
            first: RegionUtils.getRegionSudokuRegionsForRectangle(areas.first, sudoku.width, 3, 3),
            second: RegionUtils.getRegionSudokuRegionsForRectangle(areas.second, sudoku.width, 3, 3),
            third: RegionUtils.getRegionSudokuRegionsForRectangle(areas.third, sudoku.width, 3, 3),
            fourth: RegionUtils.getRegionSudokuRegionsForRectangle(areas.fourth, sudoku.width, 3, 3),
            spreadOut: RegionUtils.getRegionSudokuRegionsForRectangle(areas.spreadOut, sudoku.width, 3, 3),
        }
        let allRegions = regions.first.concat(regions.second, regions.third, regions.fourth, regions.spreadOut);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            allRegions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSamurai99999(): void {
        let sudoku = new Sudoku(21, 21);

        let areas = {
            first: RegionUtils.getRectangle(0, 9, 9, sudoku.width),
            second: RegionUtils.getRectangle([0, 12], 9, 9, sudoku.width),
            third: RegionUtils.getRectangle([6, 6], 9, 9, sudoku.width),
            fourth: RegionUtils.getRectangle([12, 0], 9, 9, sudoku.width),
            fifth: RegionUtils.getRectangle([12, 12], 9, 9, sudoku.width),
        };
        let allAreas = areas.first.concat(areas.second, areas.third, areas.fourth, areas.fifth);
        sudoku.updateBoardPreset("fullBinary", allAreas, 511);

        let regions = {
            first: RegionUtils.getRegionSudokuRegionsForRectangle(areas.first, sudoku.width, 3, 3),
            second: RegionUtils.getRegionSudokuRegionsForRectangle(areas.second, sudoku.width, 3, 3),
            third: RegionUtils.getRegionSudokuRegionsForRectangle(areas.third, sudoku.width, 3, 3),
            fourth: RegionUtils.getRegionSudokuRegionsForRectangle(areas.fourth, sudoku.width, 3, 3),
            fifth: RegionUtils.getRegionSudokuRegionsForRectangle(areas.fifth, sudoku.width, 3, 3),
        };
        let allRegions = regions.first.concat(regions.second, regions.third, regions.fourth, regions.fifth);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            allRegions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSamurai99699(): void {
        let sudoku = new Sudoku(20, 20);

        let areas = {
            first: RegionUtils.getRectangle(0, 9, 9, sudoku.width),
            second: RegionUtils.getRectangle([0, 11], 9, 9, sudoku.width),
            third: RegionUtils.getRectangle([7, 7], 6, 6, sudoku.width),
            fourth: RegionUtils.getRectangle([11, 0], 9, 9, sudoku.width),
            fifth: RegionUtils.getRectangle([11, 11], 9, 9, sudoku.width),
        };
        let allAreas = areas.first.concat(areas.second, areas.fourth, areas.fifth);
        sudoku.updateBoardPreset("fullBinary", allAreas, 511);
        sudoku.updateBoardPreset("fullBinary", areas.third, 63);

        let regions = {
            first: RegionUtils.getRegionSudokuRegionsForRectangle(areas.first, sudoku.width, 3, 3),
            second: RegionUtils.getRegionSudokuRegionsForRectangle(areas.second, sudoku.width, 3, 3),
            third: RegionUtils.getRegionSudokuRegionsForRectangle(areas.third, sudoku.width, 2, 3),
            fourth: RegionUtils.getRegionSudokuRegionsForRectangle(areas.fourth, sudoku.width, 3, 3),
            fifth: RegionUtils.getRegionSudokuRegionsForRectangle(areas.fifth, sudoku.width, 3, 3),
        };
        let allRegions = regions.first.concat(regions.second, regions.third, regions.fourth, regions.fifth);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            allRegions
        );

        sudoku.updateGivens("binaries", null, 85);

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSamurai66666region23(): void {
        let sudoku = new Sudoku(14, 14);

        let areas = {
            first: RegionUtils.getRectangle(0, 6, 6, sudoku.width),
            second: RegionUtils.getRectangle([0, 8], 6, 6, sudoku.width),
            third: RegionUtils.getRectangle([4, 4], 6, 6, sudoku.width),
            fourth: RegionUtils.getRectangle([8, 0], 6, 6, sudoku.width),
            fifth: RegionUtils.getRectangle([8, 8], 6, 6, sudoku.width),
        };
        let allAreas = areas.first.concat(areas.second, areas.third, areas.fourth, areas.fifth);
        sudoku.updateBoardPreset("fullBinary", allAreas, 63);

        let regions = {
            first: RegionUtils.getRegionSudokuRegionsForRectangle(areas.first, sudoku.width, 2, 3),
            second: RegionUtils.getRegionSudokuRegionsForRectangle(areas.second, sudoku.width, 2, 3),
            third: RegionUtils.getRegionSudokuRegionsForRectangle(areas.third, sudoku.width, 3, 2),
            fourth: RegionUtils.getRegionSudokuRegionsForRectangle(areas.fourth, sudoku.width, 2, 3),
            fifth: RegionUtils.getRegionSudokuRegionsForRectangle(areas.fifth, sudoku.width, 2, 3),
        };
        let allRegions = regions.first.concat(regions.second, regions.third, regions.fourth, regions.fifth);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            allRegions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static create99region33(): void {
        let sudoku = new Sudoku(9, 9);

        let area = RegionUtils.getRectangle(0, 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, 511);
        let subregions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            subregions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static create1616region44(): void {
        let sudoku = new Sudoku(16, 16);

        let area = RegionUtils.getRectangle(0, 16, 16, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, 65535);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 4, 4);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createNonconsecutiveRows99region33(): void {
        let sudoku = new Sudoku(9, 9);

        let area = RegionUtils.getRectangle(0, 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, 511);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );
        let nonconsecRegs = RegionUtils.getOrthogonalPairsForArea(area, sudoku.width, RegionUtils.RIGHT);
        sudoku.addSameCluesDiffRegions(
            Rule.orthogonal.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
            true,
            true,
            nonconsecRegs
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createNonconsecutive66region23(): void {
        let sudoku = new Sudoku(6, 6);

        let area = RegionUtils.getRectangle(0, 6, 6, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, 63);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );
        let nonconsecRegs = RegionUtils.getOrthogonalPairsForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.orthogonal.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
            true,
            true,
            nonconsecRegs
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createNonconsecutiveRegions66region23(): void {
        let sudoku = new Sudoku(6, 6);

        let area = RegionUtils.getRectangle(0, 6, 6, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, 63);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );
        let sudokuRegions = RegionUtils.getRegionsForRectangle(area, 2, 3);
        let nonconsecRegs = RegionUtils.getOrthogonalPairsForRegions(sudokuRegions, sudoku.width);
        console.log(nonconsecRegs);
        sudoku.addSameCluesDiffRegions(
            Rule.orthogonal.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
            true,
            true,
            nonconsecRegs
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createNonconsecutiveSkyscraper66region23(): void {
        let sudoku = new Sudoku(6, 6);

        let area = RegionUtils.getRectangle(0, 6, 6, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, 63);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );
        let nonconsecRegs = RegionUtils.getOrthogonalPairsForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.orthogonal.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
            true,
            true,
            nonconsecRegs
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            Display.clue.skyscraper,
            false,
            false,
            skyscraperRegs,
            true,
            null,
            null
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSkyscraper99region33(): void {

        let sudoku = new Sudoku(10, 10);

        let area = RegionUtils.getRectangle([1, 1], 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, 511);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            Display.clue.skyscraper,
            false,
            false,
            skyscraperRegs,
            true,
            null,
            null
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSkyscraper1616region44(): void {
        let sudoku = new Sudoku(16, 16);

        let area = RegionUtils.getRectangle(0, 16, 16, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", area, 65535);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 4, 4);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            Display.clue.skyscraper,
            false,
            false,
            skyscraperRegs,
            true,
            null,
            null
        );

        // sudoku.updateGivens("binaries", null, 80);

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSkyscraperNonconsecutiveHints66region23(): void {
        let sudoku = new Sudoku(7, 7);

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height - 1, 1, 1), 63);
        let area = RegionUtils.getRectangle([1, 1], 6, 6, sudoku.width);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
        console.log("REGS");
        console.log(skyscraperRegs);
        let skyscraperHintPoss = [7, 14, 21, 28, 35, 42, 1, 2, 3, 4, 5, 6];
        sudoku.addClues(
            skyscraperHintPoss.length,
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            Display.clue.skyscraper,
            true,
            true,
            skyscraperRegs,
            true,
            skyscraperHintPoss,
            null
        );

        let nonconsecRegs = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 14], [14, 21], [21, 28], [28, 35], [35, 42]];
        sudoku.addSameCluesDiffRegions(
            Rule.orthogonal.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
            true,
            true,
            nonconsecRegs
        );

        sudoku.updateBoardPreset("solution", [0], 14);

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSkyscraperRecursion66region23(): void {
        let sudoku = new Sudoku(7, 7);

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
        let area = RegionUtils.getRectangle([1, 1], 6, 6, sudoku.width);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
        let skyscraperHintPoss = [7, 14, 21, 28, 35, 42, 1, 2, 3, 4, 5, 6];
        sudoku.addClues(
            skyscraperHintPoss.length,
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
            true,
            true,
            skyscraperRegs,
            true,
            skyscraperHintPoss,
            null
        );
        skyscraperRegs = [[1, 2, 3, 4, 5, 6], [7, 14, 21, 28, 35, 42]];
        sudoku.addSameCluesDiffRegions(
            Rule.clue.skyscraper.solve,
            Rule.flags.SKYSCRAPER_WITHOUT_REGION,
            null,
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

        this.printImportant(sudoku);
    }

    public static createSkyscraperRecursionQuadruple99region33(): void {
        let sudoku = new Sudoku(11, 11);

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 511);
        let area = RegionUtils.getRectangle([1, 1], 9, 9, sudoku.width);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS);
        let skyscraperHintPoss = [
            111, 112, 113, 114, 115, 116, 117, 118, 119,
            11, 22, 33, 44, 55, 66, 77, 88, 99,
            1, 2, 3, 4, 5, 6, 7, 8, 9,
            21, 32, 43, 54, 65, 76, 87, 98, 109
        ];
        sudoku.addClues(
            skyscraperHintPoss.length,
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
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
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.SKYSCRAPER_WITHOUT_REGION,
            null,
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

        this.printImportant(sudoku);
    }

    public static createSkyscraperRecursionQuadruple66region23(): void {
        let sudoku = new Sudoku(8, 8);

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 63);
        let area = RegionUtils.getRectangle([1, 1], 6, 6, sudoku.width);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS);
        let skyscraperHintPoss = [57, 58, 59, 60, 61, 62, 8, 16, 24, 32, 40, 48, 1, 2, 3, 4, 5, 6, 15, 23, 31, 39, 47, 55];
        sudoku.addClues(
            skyscraperHintPoss.length,
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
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
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.SKYSCRAPER_WITHOUT_REGION,
            null,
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

        this.printImportant(sudoku);
    }

    public static createSkyscraperRecursionQuadruple44region22(): void {
        let sudoku = new Sudoku(6, 6);

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 15);
        let area = RegionUtils.getRectangle([1, 1], 4, 4, sudoku.width);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 2);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_DOUBLE,
            Display.region.normal,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.ALL_DIRS);
        let skyscraperHintPoss = [31, 32, 33, 34, 6, 12, 18, 24, 1, 2, 3, 4, 11, 17, 23, 29];
        sudoku.addClues(
            skyscraperHintPoss.length,
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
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
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.SKYSCRAPER_WITHOUT_REGION,
            null,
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

        this.printImportant(sudoku);
    }

    public static createSkyscraperMiddleRecursionQuadruple99region33(): void {
        let sudoku = new Sudoku(19, 19);

        let areas = {
            first: RegionUtils.getRectangle(0, 9, 9, sudoku.width),
            second: RegionUtils.getRectangle([0, 10], 9, 9, sudoku.width),
            third: RegionUtils.getRectangle([10, 0], 9, 9, sudoku.width),
            fourth: RegionUtils.getRectangle([10, 10], 9, 9, sudoku.width),
        }
        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height, 0, 1), 511);

        let regions = {
            first: RegionUtils.getRegionSudokuRegionsForRectangle(areas.first, sudoku.width, 3, 3),
            second: RegionUtils.getRegionSudokuRegionsForRectangle(areas.second, sudoku.width, 3, 3),
            third: RegionUtils.getRegionSudokuRegionsForRectangle(areas.third, sudoku.width, 3, 3),
            fourth: RegionUtils.getRegionSudokuRegionsForRectangle(areas.fourth, sudoku.width, 3, 3),
        }
        let allRegions = regions.first.concat(regions.second, regions.third, regions.fourth);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal,
            true,
            true,
            allRegions
        );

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
            [1, 1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            null,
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
            Rule.clue.skyscraper.solve,
            Rule.flags.SKYSCRAPER_WITHOUT_REGION,
            null,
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

        this.printImportant(sudoku);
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

        // this.createSudokuInception99();
        // this.createSamurai99999();
        // this.createSamurai99699();
        // this.createSamurai66666region23();
        // this.create99region33();
        // this.create1616region44();
        // this.createNonconsecutiveRows99region33();
        // this.createNonconsecutive66region23();
        // this.createNonconsecutiveRegions66region23();
        // this.createNonconsecutiveSkyscraper66region23()
        // this.createSkyscraper99region33();
        // this.createSkyscraper1616region44();
        // this.createSkyscraperNonconsecutiveHints66region23();
        // this.createSkyscraperRecursion66region23();
        // this.createSkyscraperRecursionQuadruple99region33();
        // this.createSkyscraperRecursionQuadruple66region23();
        this.createSkyscraperRecursionQuadruple44region22();
        // this.createSkyscraperMiddleRecursionQuadruple99region33();

        // this.testing();

        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}
