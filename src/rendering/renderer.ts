import { State } from "../model/state.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { CustomBinaryDisplay } from "./customBinaryDisplay.js";
import { Display } from "./display.js";
import { Frame } from "./frame.js";
import { Scene } from "./scene.js";
import { Style } from "./style.js";
import { Svg } from "./svg.js";

// Draws a State of a sudoku (a Frame of Squares: the numbers, the custom displays and the clues) into a Scene, and
// puts its SVG onto the page.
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
                frame.owner = {kind: "cell", id: y * frame.sudokuWidth + x};
                binaryDisplay.display(square, isNotSameInTask, doNotRender);
            }
        }
    }

    private static renderCustom(frame: Frame): void {
        let customDisplays = frame.state.sudoku.customDisplays;
        for (let i = 0; i < customDisplays.length; i++) {
            frame.owner = {kind: "display", index: i};
            customDisplays[i].display(frame);
        }
    }

    private static renderClues(frame: Frame): void {
        let cluesArePresent = frame.state.cluesArePresent;
        for (let i = 0; i < cluesArePresent.length; i++) {
            if (cluesArePresent[i]) {
                let clue = frame.state.sudoku.clues[i];
                let hint = frame.state.hints[i];
                frame.owner = {kind: "clue", index: i};
                clue.display(frame, hint);
            }
        }
    }

    // The scene of a state with the given cell size in px (cellWidth: the same as cellHeight if null).
    public static draw(state: State, cellHeight: number, cellWidth: number | null = null): Scene {
        let renderMargin = state.sudoku.renderMargin ?? [0, 0, 0, 0];
        let frame = new Frame(state, cellHeight, cellWidth ?? cellHeight, renderMargin);
        Renderer.renderBinaries(frame);
        Renderer.renderCustom(frame);
        Renderer.renderClues(frame);
        return frame.toScene();
    }

    // Draws a state onto the page (into the element "body") as an SVG, as large as fits into maxHeight x maxWidth
    // (px; one of them may be null: the same as the other; both null: the default cell size), with the name above it.
    // relativeSize stretches the cells (e.g. {height: 1, width: 2}: twice as wide as high).
    public static render
    (state: State, maxHeight: number | null = null, maxWidth: number | null = null, relativeSize: {height: number, width: number} | null = null,
     renderName: boolean | null = null, nameSize: number | null = null
    ): void {
        renderName ??= false;
        nameSize ??= Style.DEFAULT_NAME_FONT_SIZE;
        let sudokuName = state.sudoku.name;

        let sudokuHeight = state.sudoku.height;
        let sudokuWidth = state.sudoku.width;
        let renderScope = state.sudoku.renderScope;
        if (renderScope !== null) {
            sudokuHeight = renderScope.to.y - renderScope.from.y + 1;
            sudokuWidth = renderScope.to.x - renderScope.from.x + 1;
        }
        if (maxHeight === null && maxWidth === null) {
            maxHeight = sudokuHeight * Style.DEFAULT_CELL_SIZE;
            maxWidth = sudokuWidth * Style.DEFAULT_CELL_SIZE;
        }
        maxHeight ??= maxWidth!;
        maxWidth ??= maxHeight;
        relativeSize ??= {height: 1, width: 1};

        let renderMargin = state.sudoku.renderMargin ?? [0, 0, 0, 0];
        let cellsHigh = (sudokuHeight + renderMargin[0] + renderMargin[2]) * relativeSize.height;
        let cellsWide = (sudokuWidth + renderMargin[1] + renderMargin[3]) * relativeSize.width;
        let sizeMultiplier = Math.min(maxHeight / cellsHigh, maxWidth / cellsWide);
        let cellHeight = sizeMultiplier * relativeSize.height;
        let cellWidth = sizeMultiplier * relativeSize.width;
        let width = cellsWide * sizeMultiplier;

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
        let svgContainer = document.createElement("div");
        svgContainer.classList.add("sudoku-svg-container");
        svgContainer.innerHTML = Svg.toSvg(Renderer.draw(state, cellHeight, cellWidth));
        sudokuContainer.appendChild(svgContainer);
        document.getElementById("body")?.appendChild(sudokuContainer);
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
