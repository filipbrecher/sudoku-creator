import { CountDifferentOnes } from "../../constraints/line/countDifferentOnes.js";
import { JapaneseArrow } from "../../constraints/line/japaneseArrow.js";
import { Builder } from "../../engine/builder.js";
import { SudokuError } from "../../errors.js";
import { Log } from "../../log.js";
import { Sudoku } from "../../model/sudoku.js";
import { JapaneseArrowRegions } from "../../regions/japaneseArrow.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";

// Japanese arrows: a grid of japanese arrow clues (not a sudoku).
export function japaneseArrows(height: number, width: number, tries: number, maxBinaries: number = 1, minNumber: number = 2): Sudoku {
    if (height > 32 || width > 32) {
        throw new SudokuError("Unsupported", "japaneseArrows", "Can't generate japanese arrows of size bigger than 32 in any direction.");
    }
    let sudoku = new Sudoku(height, width);
    sudoku.name = "japonské šipky";

    let area = Shapes.getRectangle(0, sudoku.width, height, width);
    sudoku.updateGivens("binaries", null, maxBinaries);
    sudoku.updateBuilderTries(10, 2, 20);

    let chance = 5 / area.length;
    let triesLeft = tries;
    let copy = sudoku.deepcopy();
    copy.hasTask = false;
    while ( !sudoku.hasTask && triesLeft > 0) {
        triesLeft--;
        sudoku = copy.deepcopy();
        let regions = JapaneseArrowRegions.getJapaneseArrowLines(area, sudoku.width);
        for (let i = 0; i < regions.length; i++) {
            let hintPos = regions[i].shift();
            sudoku.addClue(regions[i], {
                solve: CountDifferentOnes.solveDigitsRepeat,
                display: JapaneseArrow.displayBigArrow,
                isDefault: true,
                isForced: true,
                hasHint: true,
                hintPos,
            });
            let fullBinary = (1 << regions[i].length) - 1;
            if (Math.random() < chance) {
                let solutionBinary = 1 << (regions[i].length - 1);
                if (regions[i].length > 1) {
                    let randomBit = Math.floor(Math.random() * (regions[i].length - 1)) + 1;
                    solutionBinary = 1 << randomBit;
                }
                sudoku.updateBoardPreset("solution", [hintPos!], solutionBinary);
            }
            sudoku.updateBoardPreset("fullBinary", [hintPos!], fullBinary);
        }
        Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
        if ( !sudoku.hasSolution) {
            continue;
        }
        let hasOnlySmallNumbers = true;
        let tooSmall = (1 << (minNumber - 1)) - 1;
        for (let i = 0; i < sudoku.solution.board.length; i++) {
            if (sudoku.solution.fullBinaries[i] !== null && (sudoku.solution.board[i]! & ~tooSmall) !== 0) {
                hasOnlySmallNumbers = false;
            }
        }
        if ( !hasOnlySmallNumbers) {
            Builder.build(sudoku, Builder.flags.BUILD_ONLY_TASK);
        }
    }
    Log.debug("japaneseArrows", `${triesLeft} tries left`);
    if ( !sudoku.hasTask) {
        Log.warning("japaneseArrows", "japanese arrow sudoku creation was unsuccessful");
    }
    sudoku.addCustomDisplay(Display.border.displayArea, area);
    return sudoku;
}
