class Main {

    public static printImportant(sudoku: Sudoku): void {
        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.task.board, sudoku.width));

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

    public static createSamurai99999(): void {
        let sudoku = new Sudoku(21, 21);

        let areas = {
            first: RegionUtils.getRectangle(0, 9, 9, sudoku.width),
            second: RegionUtils.getRectangle([12, 0], 9, 9, sudoku.width),
            third: RegionUtils.getRectangle([6, 6], 9, 9, sudoku.width),
            fourth: RegionUtils.getRectangle([0, 12], 9, 9, sudoku.width),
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
            second: RegionUtils.getRectangle([11, 0], 9, 9, sudoku.width),
            third: RegionUtils.getRectangle([7, 7], 6, 6, sudoku.width),
            fourth: RegionUtils.getRectangle([0, 11], 9, 9, sudoku.width),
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
            second: RegionUtils.getRectangle([8, 0], 6, 6, sudoku.width),
            third: RegionUtils.getRectangle([4, 4], 6, 6, sudoku.width),
            fourth: RegionUtils.getRectangle([0, 8], 6, 6, sudoku.width),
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
            true,
            true,
            subregions
        );
        // sudoku.updateBoardPreset("task", [0, 1, 2, 9, 10, 11, 18, 19], [1, 1, 1, 1, 1, 1, 1, 1]);
        sudoku.updateGivens("binaries", null, 23);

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
            true,
            true,
            regions
        );
        let nonconsecRegs = RegionUtils.getOrthogonalPairsForArea(area, sudoku.width, RegionUtils.RIGHT);
        sudoku.addSameCluesDiffRegions(
            Rule.orthogonal.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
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
            true,
            true,
            regions
        );
        let nonconsecRegs = RegionUtils.getOrthogonalPairsForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.orthogonal.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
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
            true,
            true,
            regions
        );
        let nonconsecRegs = RegionUtils.getOrthogonalPairsForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.orthogonal.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            true,
            true,
            nonconsecRegs
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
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
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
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

    public static createSkyscraperNonconsecutiveHints66region23(): void {
        let sudoku = new Sudoku(7, 7);

        sudoku.updateBoardPreset("fullBinary", ArrayUtils.createArray1dIncremented(sudoku.width * sudoku.height - 1, 1, 1), 63);
        let area = RegionUtils.getRectangle([1, 1], 6, 6, sudoku.width);
        let regions = RegionUtils.getRegionSudokuRegionsForRectangle(area, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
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
            [1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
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
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForArea(area, sudoku.width);
        let skyscraperHintPoss = [7, 14, 21, 28, 35, 42, 1, 2, 3, 4, 5, 6];
        sudoku.addClues(
            skyscraperHintPoss.length,
            [1, 1, 1, 1, 2, 1, 2, 1],
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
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

        // this.createSamurai99999();
        // this.createSamurai99699();
        // this.createSamurai66666region23();
        // this.create99region33();
        // this.createNonconsecutiveRows99region33();
        // this.createNonconsecutive66region23();
        // this.createNonconsecutiveRegions66region23();
        // this.createNonconsecutiveSkyscraper66region23()
        // this.createSkyscraper99region33();
        // this.createSkyscraperNonconsecutiveHints66region23();
        this.createSkyscraperRecursion66region23();

        // this.testing();

        let now = new Date().getTime();
        console.log("");
        console.log("TOTAL TIME", `${(now- then) / 1000} s`);
    }
}
