class SudokuUtils {
    public static addNonRegionSudoku(
        sudoku: Sudoku,
        fullBinary: number,
        from: number | [y: number, x: number],
        height: number,
        width: number,
    ): void {
        let area = RegionUtils.getRectangle(from, sudoku.width, height, width);
        sudoku.updateBoardPreset("fullBinary", area, fullBinary);
        sudoku.addCustomDisplay(Display.default.displayArea, area);
        let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.none,
            true,
            true,
            gridlines
        )
    }

    public static addRegionSudoku(
        sudoku: Sudoku,
        fullBinary: number,
        from: number | [y: number, x: number],
        height: number,
        width: number,
        subHeight: number,
        subWidth: number
    ): void {
        SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width);

        let area = RegionUtils.getRectangle(from, sudoku.width, height, width);
        let regions = RegionUtils.getRegionsForRectangle(area, subHeight, subWidth);
        sudoku.addSameCluesDiffRegions(
            Rule.region.normal.solve,
            Rule.flags.NORMAL_TRIPLE,
            Display.region.normal.display,
            true,
            true,
            regions
        )

    }

}