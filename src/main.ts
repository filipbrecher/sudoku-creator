function main(): void {

    // let clue = new Clue(
    //     Rule.region.normal.solve,
    //     true,
    //     true,
    //     [],
    //     false,
    //     null,
    //     null
    // );

    let sudoku = new Sudoku(9, 9);
    console.log(sudoku.board.fullBinary);
    sudoku.updateBoardPreset("fullBinary", ArrayUtils.getSubrectangle(0, 7, 7, sudoku.width), 511);
    console.log(sudoku.board.fullBinary);

    Builder.build(sudoku);
    // Renderer.render(sudoku, sudoku.solution);
}
