class Main {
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
            true,
            true,
            allSubregions
        );

        Builder.build(sudoku);

        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.task.board, sudoku.width));
    }

    public static createSamurai99699(): void {
        let sudoku = new Sudoku(21, 21);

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
            true,
            true,
            allSubregions
        );

        sudoku.updateGivens("binaries", null, 85);

        Builder.build(sudoku);

        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.task.board, sudoku.width));
    }

    public static create99region33(): void {
        let sudoku = new Sudoku(9, 9);

        let cellIds = RegionUtils.getSubrectangle(0, 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", cellIds, 511);
        let subregions = RegionUtils.getRegionSudokuRegionsForCellIds(cellIds, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            true,
            true,
            subregions
        );
        // sudoku.updateBoardPreset("task", [0, 1, 2, 9, 10, 11, 18, 19], [1, 1, 1, 1, 1, 1, 1, 1]);
        sudoku.updateGivens("binaries", null, 23);

        Builder.build(sudoku);

        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.task.board, sudoku.width));
    }

    public static createNonconsecutive99region33() {
        let sudoku = new Sudoku(9, 9);

        let cellIds = RegionUtils.getSubrectangle(0, 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", cellIds, 511);
        let subregions = RegionUtils.getRegionSudokuRegionsForCellIds(cellIds, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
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
            true,
            true,
            nonconsecRegions
        );

        Builder.build(sudoku);

        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.task.board, sudoku.width));
        console.log("solution");
        console.log(sudoku.solution.board);
        console.log("task");
        console.log(sudoku.task.board);
    }

    public static createNonconsecutive66region32() {
        let sudoku = new Sudoku(6, 6);

        let cellIds = RegionUtils.getSubrectangle(0, 6, 6, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", cellIds, 63);
        let subregions = RegionUtils.getRegionSudokuRegionsForCellIds(cellIds, sudoku.width, 3, 2);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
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
            true,
            true,
            nonconsecRegions
        );

        Builder.build(sudoku);

        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.task.board, sudoku.width));
        console.log("solution");
        console.log(sudoku.solution.board);
        console.log("task");
        console.log(sudoku.task.board);
    }

    public static testing(): void {
        let binaries = [3, 5, 6, 15, 511, 511, 511, 511, 511];
        binaries = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        // BinaryUtils.diagonallyReflectBits32Array1d(binaries);
        console.log(binaries);
        let deep;

        let then = new Date().getTime();
        for (let i = 0; i < 10; i++) {
            deep = ArrayUtils.deepcopy(binaries);
            ArrayUtils.shuffle(deep);
            console.log(deep);
        }
        let now = new Date().getTime();

        console.log(deep);
        console.log("time", (now - then) / 1000, "s");
    }

    public static main() {
        // this.createSamurai99999();
        this.createSamurai99699();
        // this.create99region33();
        // this.createNonconsecutive99region33();
        // this.createNonconsecutive66region32();
        // this.testing();
    }
}
