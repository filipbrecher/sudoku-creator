import type { PuzzleFile } from "../storage/puzzleFile.js";
import { EditScope, MAX_NUMBER, NumberTool, Side, addCells, cellNumbers, edgeLoss, emptyTask, isCell, maxNumber, removeCells,
    resizeGrid, setCellNumbers } from "./puzzle.js";
import { $ } from "./panelParts.js";

// The changes Board mode makes with its tools: typing numbers (and two-digit numbers), clearing, revealing the
// solution's numbers in a task over a solution, adding and removing cells, growing and shrinking the grid, and the
// builder's settings of the cells.

export type Tool = "cells" | NumberTool | "builder";

const COMBINE_MS = 1000; // how long after a digit the next one can make a two-digit number

// what the editor lets Board mode's tools do
export interface BoardEditHost {
    readonly file: PuzzleFile;
    readonly tool: Tool;
    readonly selection: number[];
    select(cells: number[]): void;
    // changes the file (see ClueHost.edit); returns whether it changed
    edit(apply: (file: PuzzleFile) => string | null | void, scope: EditScope, key?: string | null): boolean;
    // changes the file without asking (the builder's settings don't touch a built solution)
    change(apply: (file: PuzzleFile) => void): void;
    setStatus(text: string, error?: boolean): void;
}

export class BoardEdits {
    private pending: {value: number, shift: boolean, time: number, tool: Tool, selection: string, key: string} | null = null;
    private keyCount = 0;

    constructor(private readonly host: BoardEditHost) {}

    // a digit typed before doesn't make a two-digit number with the next one (another tool, selection or puzzle)
    public forgetDigit(): void {
        this.pending = null;
    }

    // a number of the pad clicked (see enterNumber)
    public padNumber(value: number, shift: boolean): void {
        this.enterNumber(value, shift, `pad:${this.keyCount++}`);
    }

    // a digit typed: sets (or with Shift toggles) the number; where numbers go above 9, a second digit soon after
    // makes a two-digit number when it isn't above the highest one
    public typeDigit(digit: number, shift: boolean): void {
        const tool = this.host.tool;
        const max = tool === "numbers" ? MAX_NUMBER : maxNumber(this.host.file);
        const now = performance.now();
        const selection = this.host.selection.join(",");
        const pending = this.pending;
        let value: number;
        let key: string;
        if (max >= 10 && pending !== null && now - pending.time < COMBINE_MS && pending.shift === shift && pending.tool === tool
            && pending.selection === selection && pending.value * 10 + digit <= max) {
            value = pending.value * 10 + digit;
            key = pending.key;
        } else {
            if (digit === 0) {
                this.pending = null;
                return;
            }
            value = digit;
            key = `digit:${this.keyCount++}`;
        }
        this.enterNumber(value, shift, key);
        this.pending = max >= 10 && value * 10 <= max ? {value, shift, time: now, tool, selection, key} : null;
    }

    // sets the number in the selected cells, or clears them if it's already their only number (shift: adds or removes
    // it); key: see History.change
    public enterNumber(value: number, shift: boolean, key: string): void {
        const tool = this.host.tool;
        if (tool === "cells" || tool === "builder" || this.host.selection.length === 0) {
            return;
        }
        if (tool === "givens" && this.host.file.solution !== undefined) {
            this.reveal(value, key);
            return;
        }
        let skipped = 0;
        this.host.edit(file => {
            skipped = 0;
            const cells = this.host.selection.filter(cell => isCell(file, cell));
            const fits = cells.filter(cell => tool === "numbers" || file.definition.cells[cell]!.indexOf(value) !== -1);
            skipped = cells.length - fits.length;
            const already = fits.length > 0 && fits.every(cell => cellNumbers(file, tool, cell).join(",") === String(value));
            for (const cell of fits) {
                const numbers = cellNumbers(file, tool, cell);
                const at = numbers.indexOf(value);
                setCellNumbers(file, tool, cell, shift ? (at === -1 ? [...numbers, value] : numbers.filter(number => number !== value)) : already ? [] : [value]);
            }
        }, scopeOf(tool), key);
        this.host.setStatus(skipped > 0 ? `${value} isn't one of the numbers of ${skipped} of the cells, so they were left as they were.` : "");
    }

    public clearSelected(): void {
        if (this.host.tool === "cells") {
            this.removeSelectedCells();
            return;
        }
        if (this.host.tool === "givens" && this.host.file.solution !== undefined) {
            // (a task over a solution: the cells are hidden again)
            this.host.edit(file => this.host.selection.filter(cell => isCell(file, cell)).forEach(cell => void (file.task!.numbers[cell] = null)), null);
            return;
        }
        if (this.host.tool === "builder") {
            this.setTaskCells(null);
            return;
        }
        const tool = this.host.tool;
        this.host.edit(file => {
            for (const cell of this.host.selection) {
                if (isCell(file, cell)) {
                    setCellNumbers(file, tool, cell, []);
                }
            }
        }, scopeOf(tool));
    }

    // a task over a solution: typing the solution's number of the selected cells makes them givens (again: hides them);
    // other numbers are refused, since the task can only show the solution's numbers
    private reveal(value: number, key: string): void {
        const solution = this.host.file.solution!;
        const cells = this.host.selection.filter(cell => isCell(this.host.file, cell));
        const fits = cells.filter(cell => solution.numbers[cell] === value);
        if (fits.length > 0) {
            this.host.edit(file => {
                file.task ??= emptyTask(file);
                const task = file.task;
                const shown = fits.every(cell => task.numbers[cell] === value);
                fits.forEach(cell => task.numbers[cell] = shown ? null : value);
            }, null, key);
        }
        const others = cells.length - fits.length;
        this.host.setStatus(others === 0 ? "" : `The solution has another number in ${others === 1 ? "that cell" : `${others} of the cells`}: `
            + "with a solution, the task can only show the solution's numbers (Remove solution to type others).", fits.length === 0);
    }

    public removeSelectedCells(): void {
        const cells = this.host.selection.filter(id => isCell(this.host.file, id));
        if (cells.length === 0) {
            return;
        }
        let removedClues = 0;
        if ( !this.host.edit(file => void (removedClues = removeCells(file, cells)), "rules")) {
            return;
        }
        this.host.setStatus(`Removed ${cells.length} ${cells.length === 1 ? "cell" : "cells"}` + (removedClues > 0 ? `, and ${removedClues} clues that were only on them.` : "."));
    }

    // one row or column more or less on a side of the grid (taking one away asks first if anything is on it)
    public resize(side: Side, by: 1 | -1): void {
        if (by === -1) {
            const loss = edgeLoss(this.host.file, side);
            const lost = [
                loss.cells > 0 ? `${loss.cells} ${loss.cells === 1 ? "cell" : "cells"}` : "",
                loss.clues > 0 ? `${loss.clues} ${loss.clues === 1 ? "clue" : "clues"} (only on them, or with a hint cell there)` : "",
                loss.displays > 0 ? `${loss.displays} ${loss.displays === 1 ? "drawing" : "drawings"}` : "",
                loss.numberDisplays > 0 ? `${loss.numberDisplays} number ${loss.numberDisplays === 1 ? "display" : "displays"}` : "",
            ].filter(text => text !== "");
            const line = side === "top" || side === "bottom" ? "row" : "column";
            if (lost.length > 0 && !confirm(`Taking away the ${side} ${line} also takes away ${lost.join(", ")}; the other clues on it lose those cells. Go on?`)) {
                return;
            }
        }
        let problem: string | null = null;
        if ( !this.host.edit(file => void (problem = resizeGrid(file, side, by)), "rules")) {
            if (problem !== null) {
                this.host.setStatus(problem, true);
            }
            return;
        }
        this.host.select([]);
        const {height, width} = this.host.file.definition;
        this.host.setStatus(`The grid is ${height}×${width} now.`);
    }

    public addSelectedCells(): void {
        const cells = this.host.selection.filter(id => !isCell(this.host.file, id));
        if (cells.length > 0) {
            if ( !this.host.edit(file => addCells(file, cells), "rules")) {
                return;
            }
            this.host.setStatus(`Added ${cells.length} ${cells.length === 1 ? "cell" : "cells"}. They hold no number and belong to no clue yet: give them numbers with the Numbers tool.`);
        }
    }

    public setTaskCells(value: "given" | "hidden" | null): void {
        this.host.change(file => {
            for (const cell of this.host.selection) {
                if (isCell(file, cell)) {
                    file.definition.taskCells[cell] = value;
                }
            }
        });
    }

    public setPriority(): void {
        const priority = Math.round(Number($<HTMLInputElement>("priority").value));
        if ( !Number.isFinite(priority) || priority < -1) {
            this.host.setStatus("The remove priority is a whole number, -1 or more.", true);
            return;
        }
        this.host.change(file => {
            for (const cell of this.host.selection) {
                if (isCell(file, cell)) {
                    file.definition.removePriority[cell] = priority;
                }
            }
        });
    }
}

// what a built solution thinks of a change by a number tool
function scopeOf(tool: NumberTool): EditScope {
    return tool === "givens" ? "task" : "rules";
}
