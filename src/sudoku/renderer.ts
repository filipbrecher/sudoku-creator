class Renderer {

    public static MAX_PX_HEIGHT: number = 950;
    public static MAX_PX_WIDTH: number = 650;

    constructor() {
    }

    private static renderBinaries(frame: Frame): void {
        let sudoku = frame.state.sudoku;
        let binaryDisplays = sudoku.customBinaryDisplays;
        if (binaryDisplays.length === 0) {
            let defaultDisplay = new CustomBinaryDisplay(Display.binary.default.display, ArrayUtils.createArray1dIncremented(sudoku.board.fullBinaries.length, 0, 1), null);
            binaryDisplays = [defaultDisplay];
        }
        for (let i = 0; i < binaryDisplays.length; i++) {
            let binaryDisplay = binaryDisplays[i];
            let region = binaryDisplay.getXYRegion(frame.sudokuWidth);
            for (let j = 0; j < region.length; j++) {
                let [y, x] = region[j];
                let square = frame.squares[y][x];
                let isNotSameInTask = false;
                let doNotRender = false;
                if (sudoku.hasTask) {
                    let id = y * frame.sudokuWidth + x;
                    if (sudoku.task.board[id] !== frame.state.board[id]) {
                        isNotSameInTask = true;
                    }
                    if (square.fullBinary !== null && BinaryUtils.countBits32(square.fullBinary) === 1 && sudoku.board.defaults.task[id] !== 1) {
                        isNotSameInTask = true;
                        if (sudoku.task === frame.state) {
                            doNotRender = true;
                        }
                    }
                }
                binaryDisplay.display(square, isNotSameInTask, doNotRender);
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
        let cluesArePresent = frame.state.cluesArePresent;
        for (let i = 0; i < cluesArePresent.length; i++) {
            if (cluesArePresent[i]) {
                let clue = frame.state.sudoku.clues[i];
                let hint = frame.state.hints[i];
                clue.display(frame, hint);
            }
        }
    }

    public static render(state: State, height: number | null = null, width: number | null = null, renderName: boolean | null = null, nameSize: number | null = null): void {
        if (renderName === null) {
            renderName = false;
        }
        // TODO change to simon's proposal with relativeHeight, relativeWidth and maxHeight, maxWidth ?

        let sudokuHeight = state.sudoku.height;
        let sudokuWidth = state.sudoku.width;
        let renderScope = state.sudoku.renderScope;
        if (renderScope !== null) {
            sudokuHeight = renderScope.to.y - renderScope.from.y + 1;
            sudokuWidth = renderScope.to.x - renderScope.from.x + 1;
        }
        let heightRatio = sudokuHeight / sudokuWidth;
        let widthRatio = sudokuWidth / sudokuHeight;

        let renderMargin = ArrayUtils.deepcopy(state.sudoku.renderMargin);
        let horizontalMargin = 0;
        let verticalMargin = 0;
        if (renderMargin === null) {
            renderMargin = [0, 0, 0, 0];
        } else {
            verticalMargin = renderMargin[0] + renderMargin[2];
            horizontalMargin = renderMargin[1] + renderMargin[3];
            if (verticalMargin / horizontalMargin > heightRatio) { // increase horizontalMargin
                let desiredSize = verticalMargin * widthRatio;
                let toAdd = desiredSize - horizontalMargin;
                horizontalMargin = desiredSize;
                renderMargin[1] += toAdd / 2;
                renderMargin[3] += toAdd / 2;
            } else { // increase verticalMargin
                let desiredSize = horizontalMargin * heightRatio;
                let toAdd = desiredSize - verticalMargin;
                verticalMargin = desiredSize;
                renderMargin[2] += toAdd;
            }
        }
        let sizeMultiplier = sudokuHeight / (sudokuHeight + verticalMargin);

        if (width === null && height === null) {
            height = sudokuHeight * Style.DEFAULT_CELL_SIZE;
            width = sudokuWidth * Style.DEFAULT_CELL_SIZE;
        } else if (width === null || height === null) {
            if (width === null && height !== null) {
                width = height! * widthRatio;
            } else if (width !== null && height === null) {
                height = width * heightRatio;
            } else {
                throw "Unreachable error in Renderer.render";
            }
        }
        height *= sizeMultiplier;
        width *= sizeMultiplier;
        let cellHeight = height / sudokuHeight;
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
        for (let i = 0; i < renderMargin.length; i++) {
            renderMargin[i] *= ((i % 2 === 0) ? cellHeight : cellWidth) * sizeMultiplier;
        }
        table.style.setProperty("margin", `${renderMargin[0]}px ${renderMargin[1]}px ${renderMargin[2]}px ${renderMargin[3]}px`)

        let frame = new Frame(state, table, cellHeight, cellWidth);

        Renderer.renderBinaries(frame);
        Renderer.renderCustom(frame);
        Renderer.renderClues(frame);
    }

    public static renderStandardized(state: State, height: number | null = null, width: number | null = null, printName: boolean | null = null, nameSize: number | null = null): void {
        if (nameSize === null) {
            nameSize = Style.DEFAULT_NAME_FONT_SIZE;
        }
        if (height !== null || width !== null) {
            Renderer.render(state, height, width, printName, nameSize);
            return;
        }
        let sudokuHeight = state.sudoku.height;
        let sudokuWidth = state.sudoku.width;
        let renderScope = state.sudoku.renderScope;
        if (renderScope !== null) {
            sudokuHeight = renderScope.to.y - renderScope.from.y + 1;
            sudokuWidth = renderScope.to.x - renderScope.from.x + 1;
        }
        if (sudokuHeight < 6 && sudokuWidth < 6) {
            height = 150;
        } else if (sudokuHeight < 9 && sudokuWidth < 9) {
            height = 200;
        } else if (sudokuHeight < 12 && sudokuWidth < 12) {
            height = 300;
        } else if (
            sudokuHeight * Style.DEFAULT_CELL_SIZE > Renderer.MAX_PX_HEIGHT ||
            sudokuWidth * Style.DEFAULT_CELL_SIZE > Renderer.MAX_PX_WIDTH
        ) {
            if (sudokuHeight / sudokuWidth > 1.414) {
                height = Renderer.MAX_PX_HEIGHT;
            } else {
                width = Renderer.MAX_PX_WIDTH;
            }
        }
        Renderer.render(state, height, width, printName, nameSize);
    }

    public static addPageBreak(): void {
        let body = document.getElementById("body");
        let pagebreak = document.createElement("div");
        pagebreak.classList.add("pagebreak");
        body?.appendChild(pagebreak);
    }
}
