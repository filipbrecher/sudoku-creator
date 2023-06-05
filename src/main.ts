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

        let subsudokus = {
            first: RegionUtils.getSubrectangle(0, 9, 9, sudoku.width),
            second: RegionUtils.getSubrectangle([12, 0], 9, 9, sudoku.width),
            third: RegionUtils.getSubrectangle([6, 6], 9, 9, sudoku.width),
            fourth: RegionUtils.getSubrectangle([0, 12], 9, 9, sudoku.width),
            fifth: RegionUtils.getSubrectangle([12, 12], 9, 9, sudoku.width),
        };
        let allSubsudokus = subsudokus.first.concat(subsudokus.second, subsudokus.third, subsudokus.fourth, subsudokus.fifth);
        sudoku.updateBoardPreset("fullBinary", allSubsudokus, 511);

        let subregions = {
            first: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.first, sudoku.width, 3, 3),
            second: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.second, sudoku.width, 3, 3),
            third: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.third, sudoku.width, 3, 3),
            fourth: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.fourth, sudoku.width, 3, 3),
            fifth: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.fifth, sudoku.width, 3, 3),
        };
        let allSubregions = subregions.first.concat(subregions.second, subregions.third, subregions.fourth, subregions.fifth);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            allSubregions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSamurai99699(): void {
        let sudoku = new Sudoku(20, 20);

        let subrectangles = {
            first: RegionUtils.getSubrectangle(0, 9, 9, sudoku.width),
            second: RegionUtils.getSubrectangle([11, 0], 9, 9, sudoku.width),
            third: RegionUtils.getSubrectangle([7, 7], 6, 6, sudoku.width),
            fourth: RegionUtils.getSubrectangle([0, 11], 9, 9, sudoku.width),
            fifth: RegionUtils.getSubrectangle([11, 11], 9, 9, sudoku.width),
        };
        let allSubrectangles = subrectangles.first.concat(subrectangles.second, subrectangles.fourth, subrectangles.fifth);
        sudoku.updateBoardPreset("fullBinary", allSubrectangles, 511);
        sudoku.updateBoardPreset("fullBinary", subrectangles.third, 63);

        let subregions = {
            first: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.first, sudoku.width, 3, 3),
            second: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.second, sudoku.width, 3, 3),
            third: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.third, sudoku.width, 2, 3),
            fourth: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.fourth, sudoku.width, 3, 3),
            fifth: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.fifth, sudoku.width, 3, 3),
        };
        let allSubregions = subregions.first.concat(subregions.second, subregions.third, subregions.fourth, subregions.fifth);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            allSubregions
        );

        sudoku.updateGivens("binaries", null, 85);

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSamurai66666region23(): void {
        let sudoku = new Sudoku(14, 14);

        let subrectangles = {
            first: RegionUtils.getSubrectangle(0, 6, 6, sudoku.width),
            second: RegionUtils.getSubrectangle([8, 0], 6, 6, sudoku.width),
            third: RegionUtils.getSubrectangle([4, 4], 6, 6, sudoku.width),
            fourth: RegionUtils.getSubrectangle([0, 8], 6, 6, sudoku.width),
            fifth: RegionUtils.getSubrectangle([8, 8], 6, 6, sudoku.width),
        };
        let allSubrectangles = subrectangles.first.concat(subrectangles.second, subrectangles.third, subrectangles.fourth, subrectangles.fifth);
        sudoku.updateBoardPreset("fullBinary", allSubrectangles, 63);

        let subregions = {
            first: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.first, sudoku.width, 2, 3),
            second: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.second, sudoku.width, 2, 3),
            third: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.third, sudoku.width, 3, 2),
            fourth: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.fourth, sudoku.width, 2, 3),
            fifth: RegionUtils.getRegionSudokuRegionsForCellIds(subrectangles.fifth, sudoku.width, 2, 3),
        };
        let allSubregions = subregions.first.concat(subregions.second, subregions.third, subregions.fourth, subregions.fifth);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            allSubregions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static create99region33(): void {
        let sudoku = new Sudoku(9, 9);

        let cellIds = RegionUtils.getSubrectangle(0, 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", cellIds, 511);
        let subregions = RegionUtils.getRegionSudokuRegionsForCellIds(cellIds, sudoku.width, 3, 3);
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

    public static createNonconsecutive99region33(): void {
        let sudoku = new Sudoku(9, 9);

        let cellIds = RegionUtils.getSubrectangle(0, 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", cellIds, 511);
        let subregions = RegionUtils.getRegionSudokuRegionsForCellIds(cellIds, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            subregions
        );
        let nonconsecRegions = [];
        // for (let y = 0; y < 8; y++) { // columns
        //     for (let x = 0; x < 9; x++) {
        //         nonconsecRegions.push([y * sudoku.width + x, (y + 1) * sudoku.width + x]);
        //     }
        // }
        for (let y = 0; y < 9; y++) { // rows
            for (let x = 0; x < 8; x++) {
                nonconsecRegions.push([y * sudoku.width + x, y * sudoku.width + x + 1]);
            }
        }
        sudoku.addSameCluesDiffRegions(
            Rule.region.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            true,
            true,
            nonconsecRegions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createNonconsecutive66region23(): void {
        let sudoku = new Sudoku(6, 6);

        let cellIds = RegionUtils.getSubrectangle(0, 6, 6, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", cellIds, 63);
        let subregions = RegionUtils.getRegionSudokuRegionsForCellIds(cellIds, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            subregions
        );
        let nonconsecRegions = [];
        for (let y = 0; y < 5; y++) {
            for (let x = 0; x < 6; x++) {
                nonconsecRegions.push([y * sudoku.width + x, (y + 1) * sudoku.width + x]);
            }
        }
        for (let y = 0; y < 6; y++) {
            for (let x = 0; x < 5; x++) {
                nonconsecRegions.push([y * sudoku.width + x, y * sudoku.width + x + 1]);
            }
        }
        sudoku.addSameCluesDiffRegions(
            Rule.region.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            true,
            true,
            nonconsecRegions
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createNonconsecutiveSkyscraper66region23(): void {
        let sudoku = new Sudoku(6, 6);

        let cellIds = RegionUtils.getSubrectangle(0, 6, 6, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", cellIds, 63);
        let subregions = RegionUtils.getRegionSudokuRegionsForCellIds(cellIds, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            subregions
        );
        let nonconsecRegions = [];
        for (let y = 0; y < 5; y++) {
            for (let x = 0; x < 6; x++) {
                nonconsecRegions.push([y * sudoku.width + x, (y + 1) * sudoku.width + x]);
            }
        }
        for (let y = 0; y < 6; y++) {
            for (let x = 0; x < 5; x++) {
                nonconsecRegions.push([y * sudoku.width + x, y * sudoku.width + x + 1]);
            }
        }
        sudoku.addSameCluesDiffRegions(
            Rule.region.nonconsecutive.solve,
            Rule.flags.BASIC_STRATEGY,
            true,
            true,
            nonconsecRegions
        );

        let skyscraperregs = RegionUtils.getGridlinesForCellIds(cellIds, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            false,
            false,
            skyscraperregs,
            true,
            null,
            null
        );

        Builder.build(sudoku);

        this.printImportant(sudoku);
    }

    public static createSkyscraper99region33(): void {

        let sudoku = new Sudoku(10, 10);

        let subreg = RegionUtils.getSubrectangle([1, 1], 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", subreg, 511);
        let regions = RegionUtils.getRegionSudokuRegionsForCellIds(subreg, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            regions
        );

        let skyscraperregs = RegionUtils.getGridlinesForCellIds(subreg, sudoku.width);
        sudoku.addSameCluesDiffRegions(
            Rule.clue.skyscraper.solve,
            Rule.flags.BASIC_STRATEGY,
            false,
            false,
            skyscraperregs,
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
        let regionCellIds = RegionUtils.getSubrectangle([1, 1], 6, 6, sudoku.width);
        let regions = RegionUtils.getRegionSudokuRegionsForCellIds(regionCellIds, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForCellIds(regionCellIds, sudoku.width);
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
            Rule.region.nonconsecutive.solve,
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
        let regionCellIds = RegionUtils.getSubrectangle([1, 1], 6, 6, sudoku.width);
        let regions = RegionUtils.getRegionSudokuRegionsForCellIds(regionCellIds, sudoku.width, 2, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            true,
            true,
            regions
        );

        let skyscraperRegs = RegionUtils.getGridlinesForCellIds(regionCellIds, sudoku.width);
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
        sudoku.updateBoardPreset("task", [0, 1, 2, 3, 4, 5, 6, 7, 14, 21, 28, 35, 42], 0);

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
            for (let i = 0; i < 25; i++) {
                binary = 1 << Math.floor(Math.random() * 25);
                binary |= 1 << Math.floor(Math.random() * 25);
                if (Math.random() < 0.5) {
                    binary |= 1 << Math.floor(Math.random() * 25);
                }
                arr.push(binary);
            }
            // arr[0] = 3;
            // arr[1] = 5;
            // arr[2] = 6;
            // arr[3] = 24;
            // arr[4] = 40;
            // arr[5] = 48;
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
        // this.createSamurai99999();
        // this.createSamurai99699();
        // this.createSamurai66666region23();
        // this.create99region33();
        // this.createNonconsecutive99region33();
        // this.createNonconsecutive66region23();
        // this.createNonconsecutiveSkyscraper66region23()
        // this.createSkyscraper99region33();
        // this.createSkyscraperNonconsecutiveHints66region23();
        this.createSkyscraperRecursion66region23();

        // this.testing();
    }
}
