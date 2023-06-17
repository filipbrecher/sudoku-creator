class Renderer {
    // public static cellSize = 50;

    constructor() {
    }

    private static renderBinaries(frame: Frame): void {
        for (let y = 0; y < frame.squares.length; y++) {
            for (let x = 0; x < frame.squares[y].length; x++) {
                Display.default.renderer.binary(frame.squares[y][x]);
            }
        }
    }

    private static renderCustom(frame: Frame): void {
        let customDisplays = frame.state.sudoku.customDisplays;
        for (let i = 0; i < customDisplays.length; i++) {
            customDisplays[i].display(frame);
        }
        // TODO make a custom one for rendering area - strong border around and normal border in-between cells
    }

    private static renderClues(frame: Frame): void {
        let clues = frame.state.clues;
        for (let i = 0; i < clues.length; i++) {
            clues[i].display(frame);
        }
    }

    public static render(state: State, height: number | null = null, width: number | null = null): void {
        let sudokuHeight = state.sudoku.height;
        let sudokuWidth = state.sudoku.width;

        if (width === null && height === null) {
            height = sudokuHeight * Style.DEFAULT_CELL_SIZE;
            width = sudokuWidth * Style.DEFAULT_CELL_SIZE;
        } else if (width === null || height === null) {
            if (width === null) {
                width = height! * sudokuWidth / sudokuHeight;
            } else {
                height = width * sudokuHeight / sudokuWidth;
            }
        }
        let cellHeight = height! / sudokuHeight;
        let cellWidth = width / sudokuWidth;

        let frame = new Frame(state, cellHeight, cellWidth);

        Renderer.renderBinaries(frame);
        Renderer.renderCustom(frame);
        Renderer.renderClues(frame);
    }
}
