import { State } from "../model/state.js";
import { Sudoku } from "../model/sudoku.js";
import { Renderer } from "./renderer.js";
import { SudokuError } from "../errors.js";

// Collects sudokus (nextSudoku) and prints them onto pages, once or in batches.
export class Printer {
    private _sudokus: Sudoku[] = [];
    public set nextSudoku(sudoku: Sudoku) {
        this._sudokus.push(sudoku);
    }

    private _dimensions: ({height: number | null, width: number | null} | null)[] = [];
    public setLastDimensions(count: number, height: number | null, width: number | null): void {
        if (this._dimensions.length + count > this._sudokus.length) {
            throw new SudokuError("InvalidArgument", "Printer.setLastDimensions", `Can't set last dimensions for ${count} last sudokus because some of them are already set.`);
        }
        while (this._dimensions.length < this._sudokus.length - count) {
            this._dimensions.push(null);
        }
        for (let i = 0; i < count; i++) {
            this._dimensions.push({height, width});
        }
    }

    private _relativeSizes: ({height: number, width: number} | null)[] = [];
    public setLastRelativeSizes(count: number, relativeSize: {height: number, width: number}): void {
        if (this._relativeSizes.length + count > this._sudokus.length) {
            throw new SudokuError("InvalidArgument", "Printer.setLastRelativeSizes", `Can't set last dimensions for ${count} last sudokus because some of them are already set.`);
        }
        while (this._relativeSizes.length < this._sudokus.length - count) {
            this._relativeSizes.push(null);
        }
        for (let i = 0; i < count; i++) {
            this._relativeSizes.push(relativeSize);
        }
    }


    constructor() {
    }

    // PRINTING

    private static printState(
        state: State, height: number | null, width: number | null, relativeSize: {height: number, width: number} | null,
        printName: boolean, nameSize: number | null
    ): void {
        Renderer.renderStandardized(state, height, width, relativeSize, printName, nameSize);
    }

    public printOnce(printSolution: boolean, printTask: boolean, printName: boolean = true, nameSize: number | null = null): void {
        for (let j = 0; j < this._sudokus.length; j++) {
            let sudoku = this._sudokus[j];
            if ( !sudoku.hasTask) {
                continue;
            }
            let height = null;
            let width = null;
            if (j < this._dimensions.length && this._dimensions[j] !== null) {
                height = this._dimensions[j]!.height;
                width = this._dimensions[j]!.width;
            }
            let relativeSize = (j < this._relativeSizes.length) ? this._relativeSizes[j] : null;
            if (printSolution) {
                Printer.printState(sudoku.solutionWithTaskClues, height, width, relativeSize, printName, nameSize);
            }
            if (printTask) {
                Printer.printState(sudoku.task, height, width, relativeSize, printName, nameSize);
            }
        }
    }

    public printInBatches(copyCount: number, printSolution: boolean, printName: boolean = true, nameSize: number | null = null): void {
        if (printSolution) {
            this.printOnce(true, false, printName, nameSize);
        }
        for (let i = 0; i < copyCount; i++) {
            if (printSolution || i !== 0) {
                Renderer.addPageBreak();
            }
            this.printOnce(false, true, printName, nameSize);
        }
    }

    public printDimensionsTest(printName: boolean = false, nameSize: number | null = null): void {
        let relativeSizes: ({height: number, width: number} | null)[] = [
            null, {height: 1, width: 2}, {height: 2, width: 1},
        ];
        for (let i = 0; i < this._sudokus.length; i++) {
            let sudoku = this._sudokus[i];
            for (let j = 0; j < relativeSizes.length; j++) {
                let relativeSize = relativeSizes[j];
                Renderer.render(sudoku.task, 21*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 20*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 19*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 15*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 14*9, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 50, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 700, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 300, 299, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 299, 300, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 300, 200, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 300, 100, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 700, null, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 271, 300, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 269, 300, relativeSize, printName, nameSize);
                Renderer.render(sudoku.task, 200, 300, relativeSize, printName, nameSize);
                Renderer.render(sudoku.solutionWithTaskClues, 100, 300, relativeSize, printName, nameSize);
            }
        }
    }

    public logInConsole(): void {
        for (let i = 0; i < this._sudokus.length; i++) {
            let sudoku = this._sudokus[i];
            console.log("");
            console.log("NEXT SUDOKU");

            console.log("--solution");
            console.log(sudoku.solution.board);
            console.log("--task");
            console.log(sudoku.task.board);

            console.log("--clues hints")
            let cluesArePresent = sudoku.task.cluesArePresent;
            for (let i = 0; i < cluesArePresent.length; i++) {
                let clue = sudoku.clues[i];
                let hint = sudoku.task.hints[i];
                if (cluesArePresent[i] && clue.hasHint) {
                    if (hint === null) {
                        throw new SudokuError("Internal", "Printer.logInConsole", "Clue has hint but hint in task.hints is null.");
                    }
                    console.log("  ---value:", hint.getHintValues(sudoku.task.board, clue.hintPos));
                    console.log("     region", clue.region);
                    console.log("");
                }
            }
        }
    }


    // RESET

    public resetSudokus(): void {
        this._sudokus = [];
        this._dimensions = [];
        this._relativeSizes = [];
    }
}
