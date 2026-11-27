import { XLoopLengths } from "../constraints/line/xLoopLengths.js";
import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Solver } from "../engine/solver.js";
import { SudokuError } from "../errors.js";
import { Log } from "../log.js";
import { Sudoku } from "../model/sudoku.js";
import { Display } from "../rendering/display.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";

// Helpers for the x loop lengths puzzles: all the possible hints for a size.
export const XLoopLengthsPuzzles = {
    functions: {
        addNextCycle(sizeLeft: number, nextSize: number, hint: number[], hints: string[]): void {
            if (sizeLeft === 0) {
                hints.push(hint.join(" "));
                return;
            }
            for (let i = nextSize; i < sizeLeft + 1; i++) {
                hint.push(i);
                XLoopLengthsPuzzles.functions.addNextCycle(sizeLeft - i, i, hint, hints);
                hint.pop();
            }
        },

        addSingle(size: number, hints: string[], sudokus: Sudoku[], fullBinary: number): void {
            for (let i = 0; i < hints.length; i++) {
                let hint: string = hints[i];
                let sudoku = new Sudoku(1, size + 1);
                let line = ArrayUtils.createArray1dIncremented(size, 1, 1);
                sudoku.addClue(line, {
                    solve: XLoopLengths.solve,
                    display: XLoopLengths.display,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                    defaultHintValues: [hint],
                });
                sudoku.addCustomDisplay(Display.border.displayArea, line);

                sudoku.updateBoardPreset("fullBinary", line, fullBinary);

                sudoku.solution = Builder.solution.getEmptyState(sudoku);
                Solver.solve(sudoku.solution, {solver: "bruteforce", normal: "singles"});
                sudokus.push(sudoku);
            }
        },

        addDouble(size: number, hints: string[], sudokus: Sudoku[], fullBinary: number, firstToTry: number[], printAll: boolean): void {
            for (let i = 0; i < hints.length; i++) {
                Log.debug("XLoopLengthsPuzzles.functions.addDouble", "next hint", hints[i]);
                for (let j = i; j < hints.length; j++) {
                    let firstHint: string = hints[i];
                    let secondHint: string = hints[j];
                    let sudoku = new Sudoku(1, size + 2);
                    let firstLine = ArrayUtils.createArray1dIncremented(size, 1, 1);
                    let secondLine = ArrayUtils.createArray1dIncremented(size, size, -1);

                    sudoku.addClues([firstLine, secondLine], {
                        solve: XLoopLengths.solve,
                        display: XLoopLengths.display,
                        isDefault: true,
                        isForced: true,
                        hasHint: true,
                    }, {defaultHintValues: [[firstHint], [secondHint]]});
                    sudoku.addClue(firstLine, {
                        solve: Normal.solve,
                        display: Display.none,
                        isDefault: true,
                        isForced: true,
                    })

                    sudoku.addCustomDisplay(Display.border.displayArea, firstLine);

                    sudoku.updateBoardPreset("fullBinary", firstLine, fullBinary);
                    sudoku.updateLevels({solver: "bruteforce"});

                    let copy = sudoku.deepcopy();
                    for (let k = 0; k < firstToTry.length; k++) {
                        sudoku = copy.deepcopy();
                        sudoku.updateBoardPreset("solution", [1], firstToTry[k]);
                        sudoku.solution = Builder.solution.getEmptyState(sudoku);
                        Solver.solve(sudoku.solution, {solver: "bruteforce", normal: "singles"});
                        let solutionCount = Solver.countSolutionsUnsolved(sudoku.solution, {solver: "bruteforce", normal: "singles"});
                        if (solutionCount === 0) {
                            continue;
                        }
                        if ( !printAll) {
                            let boardIsNotSolved = true;
                            let boardHasValuableBinary = false;
                            let fullBitCount = BinaryUtils.countBits32(fullBinary);
                            let allOnes = true;
                            for (let i = 0; i < size; i++) {
                                let binary = <number>sudoku.solution.board[i + 1];
                                let bitCount = BinaryUtils.countBits32(binary);
                                if (binary !== fullBinary) {
                                    boardIsNotSolved = false;
                                }
                                if (fullBitCount > 1 && fullBitCount - bitCount > 2) {
                                    boardHasValuableBinary = true;
                                }
                                if (bitCount > 1) {
                                    allOnes = false;
                                }
                            }
                            if ((boardIsNotSolved || !boardHasValuableBinary) && size > 2 || allOnes) {
                                continue;
                            }
                        }
                        sudokus.push(sudoku);
                    }
                }
            }
            for (let i = 0; i < hints.length; i++) {
            }
        },
    },

    getHintCombinations(size: number, getSingle: boolean, getDouble: boolean, tryInitial: boolean, printAll: boolean): Sudoku[] {
        if (size < 2) {
            throw new SudokuError("InvalidArgument", "XLoopLengthsPuzzles.getHintCombinations", "Can't call getHintCombinations in xLoopLengths function with size smaller than 2.");
        }
        let hints: string[] = [];
        XLoopLengthsPuzzles.functions.addNextCycle(size, 1, [], hints);

        let sudokus: Sudoku[] = [];
        let fullBinary = (1 << size) - 1;
        if (getSingle) {
            XLoopLengthsPuzzles.functions.addSingle(size, hints, sudokus, fullBinary);
        }
        if (getDouble) {
            let firstToTry = [fullBinary];
            if (tryInitial) {
                firstToTry = [BinaryUtils.getFirstBit(fullBinary), BinaryUtils.getFirstBit(fullBinary) << 1, BinaryUtils.getLastBit(fullBinary)];
            }
            XLoopLengthsPuzzles.functions.addDouble(size, hints, sudokus, fullBinary, firstToTry, printAll);
        }

        return sudokus;
    },
};
