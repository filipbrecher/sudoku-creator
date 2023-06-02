function main(): void {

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

    // sudoku.updateBoardPreset("solution",
    //     [0, 2, 8, 10, 11, 12, 13, 18, 22, 25, 26, 27, 31, 32, 34, 38, 40, 42, 46, 48, 49, 53, 54, 55, 58, 62, 67, 68, 69, 70, 72, 78, 80],
    //     BinaryUtils.numbersToBinaries32([1, 9, 7, 3, 4, 6, 9, 6, 1, 9, 8, 2, 6, 1, 3, 3, 4, 1, 4, 2, 7, 6, 3, 5, 2, 1, 3, 6, 9, 5, 4, 7, 3]));


    let subregions = {
        first: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.first, sudoku.width, 3, 3),
        second: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.second, sudoku.width, 3, 3),
        third: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.third, sudoku.width, 3, 3),
        fourth: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.fourth, sudoku.width, 3, 3),
        fifth: RegionUtils.getRegionSudokuRegionsForCellIds(subsudokus.fifth, sudoku.width, 3, 3),
    };
    let allSubregions = subregions.first.concat(subregions.second, subregions.third, subregions.fourth, subregions.fifth);
    sudoku.addSameCluesDiffRegions(
        allSubregions.length,
        Rule.region.normal.solve,
        true,
        true,
        allSubregions
    );

    // for (let i = 0; i < sudoku.height; i++) {
    //     console.log(subregions.third.slice(i * sudoku.width, (i + 1) * sudoku.width));
    // }
    // console.log(subregions.third);
    // return;

    Builder.build(sudoku);
    for (let i = 0; i < sudoku.height; i++) {
        console.log(sudoku.solution.board.slice(i * sudoku.width, (i + 1) * sudoku.width));
    }
    Renderer.render(sudoku, ArrayUtils.createArray2dFrom1d(sudoku.solution.board, sudoku.width));
}
