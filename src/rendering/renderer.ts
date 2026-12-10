import { State } from "../model/state.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { CustomBinaryDisplay } from "./customBinaryDisplay.js";
import { Display } from "./display.js";
import { Frame } from "./frame.js";
import { Scene } from "./scene.js";
import { UnknownHints } from "./unknownHint.js";
import type { HintFormat } from "../constraints/hintFormat.js";

// how to draw: hintFormats (each clue's hint format, by its index) draws the clues whose hint isn't known with a
// placeholder where their hint goes (see UnknownHints); without it, they are drawn without their hint (mostly not at all)
export type DrawOptions = {hintFormats?: (HintFormat | null)[]};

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

    private static renderClues(frame: Frame, options: DrawOptions): void {
        let cluesArePresent = frame.state.cluesArePresent;
        let unknown = options.hintFormats === undefined ? [] : Renderer.unknownHints(frame.state);
        for (let i = 0; i < cluesArePresent.length; i++) {
            if (cluesArePresent[i]) {
                let clue = frame.state.sudoku.clues[i];
                let hint = frame.state.hints[i];
                frame.owner = {kind: "clue", index: i};
                let format = options.hintFormats?.[i] ?? null;
                if (format !== null && unknown.indexOf(i) !== -1) {
                    UnknownHints.draw(frame, clue, format);
                } else {
                    clue.display(frame, hint);
                }
            }
        }
    }

    // the clues present whose hint isn't known (not a hint in a cell, which is drawn as that cell's number)
    public static unknownHints(state: State): number[] {
        let indices: number[] = [];
        state.cluesArePresent.forEach((present, i) => {
            let clue = state.sudoku.clues[i];
            if (present && clue.hasHint && !clue.hintIsSavedInBoard && clue.drawnHintValues(state.board, state.hints[i]) === null) {
                indices.push(i);
            }
        });
        return indices;
    }

    // The scene of a state with the given cell size in px (cellWidth: the same as cellHeight if null).
    public static draw(state: State, cellHeight: number, cellWidth: number | null = null, options: DrawOptions = {}): Scene {
        let renderMargin = state.sudoku.renderMargin ?? [0, 0, 0, 0];
        let frame = new Frame(state, cellHeight, cellWidth ?? cellHeight, renderMargin);
        Renderer.renderBinaries(frame);
        Renderer.renderCustom(frame);
        Renderer.renderClues(frame, options);
        return frame.toScene();
    }
}
