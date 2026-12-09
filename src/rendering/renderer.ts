import { State } from "../model/state.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { CustomBinaryDisplay } from "./customBinaryDisplay.js";
import { Display } from "./display.js";
import { Frame } from "./frame.js";
import { Scene } from "./scene.js";

// Draws a State of a sudoku (a Frame of Squares: the numbers, the custom displays and the clues) into a Scene.
export class Renderer {

    constructor() {
    }

    private static renderBinaries(frame: Frame): void {
        let sudoku = frame.state.sudoku;
        // the cells no number display covers show their numbers in the default way
        let covered = new Set<number>();
        for (const display of sudoku.customBinaryDisplays) {
            display.region.forEach(id => covered.add(id));
        }
        let rest = ArrayUtils.createArray1dIncremented(sudoku.board.fullBinaries.length, 0, 1).filter(id => !covered.has(id));
        let binaryDisplays = rest.length === 0 ? sudoku.customBinaryDisplays
            : [new CustomBinaryDisplay(Display.binary.default.display, rest, null), ...sudoku.customBinaryDisplays];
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
}
