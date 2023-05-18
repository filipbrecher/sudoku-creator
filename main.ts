function main(): void {

    Builder.size = 6;

    let sudoku = Builder.build();

    Renderer.render(sudoku, sudoku.solution);
}