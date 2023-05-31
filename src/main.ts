function main(): void {

    let clue = new Clue(
        Rule.region.normal.solve,
        true,
        true,
        [],
        false,
        null,
        null
    );


    console.log(ArrayUtils.deepcopy([5, 5, 5, 5, [0, 0, 0, 0], "haha"]));
    // console.log(clue.rule.solveHint([]))
    // console.log(clue.rule.solve([1, 2], [1, 2]));


    let sudoku = new Sudoku(9, 9);
    console.log(sudoku.fullBinary);
    sudoku.updateFullBinary(ArrayUtils.getSubrectangle(0, 8, 8, sudoku.width), 511);
    console.log(sudoku.fullBinary);

    // Renderer.render(sudoku, sudoku.solution);
}
