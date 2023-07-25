class Renderer {

    public static MAX_PX_HEIGHT: number = 950;
    public static MAX_PX_WIDTH: number = 650;

    constructor() {
    }

    private static renderBinaries(frame: Frame): void {
        let sudoku = frame.state.sudoku;
        let binaryDisplay = sudoku.binaryDisplay;
        for (let y = 0; y < frame.squares.length; y++) {
            for (let x = 0; x < frame.squares[y].length; x++) {
                let square = frame.squares[y][x];
                let isNotSameInTask = false;
                let notRenderOne = false;
                if (sudoku.hasTask) {
                    let id = y * frame.sudokuWidth + x;
                    if (sudoku.task.board[id] !== frame.state.board[id]) {
                        isNotSameInTask = true;
                    }
                    if (square.fullBinary === 1 && sudoku.board.defaults.task[id] !== 1) {
                        isNotSameInTask = true;
                        if (sudoku.task === frame.state) {
                            notRenderOne = true;
                        }
                    }
                }
                binaryDisplay(square, isNotSameInTask, notRenderOne);
            }
        }
    }

    private static renderCustom(frame: Frame): void {
        let customDisplays = frame.state.sudoku.customDisplays;
        for (let i = 0; i < customDisplays.length; i++) {
            customDisplays[i].display(frame);
        }
    }

    private static renderClues(frame: Frame): void {
        let clues = frame.state.clues;
        for (let i = 0; i < clues.length; i++) {
            clues[i].display(frame);
        }
    }

    public static render(state: State, height: number | null = null, width: number | null = null, renderName: boolean = false, nameSize: number | null = null): void {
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

        let body = document.getElementById("body");
        let table = document.createElement("table");
        let sudokuName = state.sudoku.name
        if (renderName && sudokuName !== null && sudokuName !== "") {
            let container = document.createElement("div");
            container.classList.add("sudoku");
            container.classList.add("sudoku-with-name-container");
            let name = document.createElement("div");
            name.classList.add("sudoku-name-wrapper");
            name.textContent = sudokuName;
            name.style.setProperty("max-width", GraphicUtils.getPxSize(width));

            if (nameSize === null) {
                nameSize = Style.DEFAULT_NAME_FONT_SIZE;
            }
            name.style.setProperty("font-size", GraphicUtils.getPxSize(nameSize));

            container.appendChild(name);
            container.appendChild(table);

            body?.appendChild(container);
        } else {
            table.classList.add("sudoku");
            body?.appendChild(table);
        }

        let frame = new Frame(state, table, cellHeight, cellWidth);

        Renderer.renderBinaries(frame);
        Renderer.renderCustom(frame);
        Renderer.renderClues(frame);
    }

    public static addPageBreak(): void {
        let body = document.getElementById("body");
        let pagebreak = document.createElement("div");
        pagebreak.classList.add("pagebreak");
        body?.appendChild(pagebreak);
    }
}
