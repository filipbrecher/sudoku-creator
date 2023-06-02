class Main {
    public static createSamurai99999(): void {
        let sudoku = new Sudoku(21, 21);

        let subsudokus = {
            first: ArrayUtils.getSubrectangle(0, 9, 9, sudoku.width),
            second: ArrayUtils.getSubrectangle([12, 0], 9, 9, sudoku.width),
            third: ArrayUtils.getSubrectangle([6, 6], 9, 9, sudoku.width),
            fourth: ArrayUtils.getSubrectangle([0, 12], 9, 9, sudoku.width),
            fifth: ArrayUtils.getSubrectangle([12, 12], 9, 9, sudoku.width),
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
    }

    public static createSamurai99699(): void {
        let sudoku = new Sudoku(21, 21);

        let subrectangles = {
            first: ArrayUtils.getSubrectangle(0, 9, 9, sudoku.width),
            second: ArrayUtils.getSubrectangle([11, 0], 9, 9, sudoku.width),
            third: ArrayUtils.getSubrectangle([7, 7], 6, 6, sudoku.width),
            fourth: ArrayUtils.getSubrectangle([0, 11], 9, 9, sudoku.width),
            fifth: ArrayUtils.getSubrectangle([11, 11], 9, 9, sudoku.width),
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

        Builder.build(sudoku);

        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
    }

    public static create99region33(): void {
        let sudoku = new Sudoku(9, 10);

        let cellIds = ArrayUtils.getSubrectangle(0, 9, 9, sudoku.width);
        sudoku.updateBoardPreset("fullBinary", cellIds, 511);
        let subregions = RegionUtils.getRegionSudokuRegionsForCellIds(cellIds, sudoku.width, 3, 3);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            true,
            true,
            subregions
        );

        Builder.build(sudoku);

        Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
    }

    public static testing(): void {

    }

    public static main() {
        // this.createSamurai99999();
        // this.createSamurai99699();
        this.create99region33()
        // this.testing();
    }
}
