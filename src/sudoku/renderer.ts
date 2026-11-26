import { State } from "../model/state.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { CustomBinaryDisplay } from "./rendering/customBinaryDisplay.js";
import { Display } from "./rendering/display.js";
import { Frame } from "./rendering/frame.js";
import { Style } from "./rendering/style.js";

export class Renderer {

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

    public static render
    (state: State, maxHeight: number | null = null, maxWidth: number | null = null, relativeSize: {height: number, width: number} | null = null,
     renderName: boolean | null = null, nameSize: number | null = null
    ): void {
        if (renderName === null) {
            renderName = false;
        }
        let sudokuName = state.sudoku.name
        if (nameSize === null) {
            nameSize = Style.DEFAULT_NAME_FONT_SIZE;
        }

        let sudokuHeight = state.sudoku.height;
        let sudokuWidth = state.sudoku.width;
        let renderScope = state.sudoku.renderScope;
        if (renderScope !== null) {
            sudokuHeight = renderScope.to.y - renderScope.from.y + 1;
            sudokuWidth = renderScope.to.x - renderScope.from.x + 1;
        }

        // TODO make the sudoku not expand if possible, because it is larger than maxHeight and maxWidth
        if (maxHeight !== null) {
            maxHeight -= 6;
        }
        if (maxWidth !== null) {
            maxWidth -= 6;
        }
        if (maxHeight === null && maxWidth === null) {
            maxHeight = sudokuHeight * Style.DEFAULT_CELL_SIZE;
            maxWidth = sudokuWidth * Style.DEFAULT_CELL_SIZE;
        } else if (maxHeight === null) {
            maxHeight = <number>maxWidth;
        } else if (maxWidth === null) {
            maxWidth = <number>maxHeight;
        }
        if (relativeSize === null) {
            relativeSize = {height: 1, width: 1};
        }

        let renderMargin = state.sudoku.renderMargin === null ? [0, 0, 0, 0] : ArrayUtils.deepcopyArray1d(state.sudoku.renderMargin);

        let realHeight = sudokuHeight + renderMargin[0] + renderMargin[2];
        let realWidth = sudokuWidth + renderMargin[1] + renderMargin[3];
        realHeight *= relativeSize.height;
        realWidth *= relativeSize.width;
        let sizeVertical = maxHeight / realHeight;
        let sizeHorizontal = maxWidth! / realWidth;
        let sizeMultiplier = Math.min(sizeVertical, sizeHorizontal);
        let height = realHeight * sizeMultiplier;
        let width = realWidth * sizeMultiplier;

        let cellHeight = sudokuHeight / (sudokuHeight + renderMargin[0] + renderMargin[2]);
        let cellWidth = sudokuWidth / (sudokuWidth + renderMargin[1] + renderMargin[3]);
        cellHeight *= height / sudokuHeight;
        cellWidth *= width / sudokuWidth;

        let body = document.getElementById("body");
        let sudokuContainer = document.createElement("div");
        sudokuContainer.classList.add("sudoku-container");

        if (renderName && sudokuName !== null && sudokuName !== "") {
            let nameContainer = document.createElement("div");
            nameContainer.classList.add("sudoku-with-name-container");
            let name = document.createElement("div");
            name.classList.add("sudoku-name-wrapper");
            name.textContent = sudokuName;
            name.style.setProperty("max-width", `${width}px`);
            name.style.setProperty("font-size", `${nameSize}px`);
            nameContainer.appendChild(name);
            sudokuContainer.appendChild(nameContainer);
        }
        let tableContainer = document.createElement("div");
        tableContainer.classList.add("sudoku-table-container");

        let table = document.createElement("table");
        for (let i = 0; i < renderMargin.length; i++) {
            renderMargin[i] *= (i % 2 === 0) ? cellHeight : cellWidth;
        }
        table.style.setProperty("margin", `${renderMargin[0]}px ${renderMargin[1]}px ${renderMargin[2]}px ${renderMargin[3]}px`);

        tableContainer.appendChild(table);
        sudokuContainer.appendChild(tableContainer);

        body?.appendChild(sudokuContainer);

        let frame = new Frame(state, table, cellHeight, cellWidth);

        Renderer.renderBinaries(frame);
        Renderer.renderCustom(frame);
        Renderer.renderClues(frame);
    }

    public static renderStandardized(
        state: State, height: number | null = null, width: number | null = null, relativeSize: {height: number, width: number} | null = null,
        printName: boolean | null = null, nameSize: number | null = null
    ): void {
        if (nameSize === null) {
            nameSize = Style.DEFAULT_NAME_FONT_SIZE;
        }
        if (height !== null || width !== null) {
            Renderer.render(state, height, width, relativeSize, printName, nameSize);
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
            height = printName ? 200 : 210;
        } else if (sudokuHeight < 12 && sudokuWidth < 12) {
            height = printName ? 280 : 300;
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
        Renderer.render(state, height, width, relativeSize, printName, nameSize);
    }

    public static addPageBreak(): void {
        let body = document.getElementById("body");
        let pagebreak = document.createElement("div");
        pagebreak.classList.add("pagebreak");
        body?.appendChild(pagebreak);
    }
}
