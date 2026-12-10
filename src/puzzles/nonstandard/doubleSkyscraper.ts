import { Skyscraper } from "../../constraints/line/skyscraper.js";
import { Sum } from "../../constraints/pair/sum.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { SudokuError } from "../../errors.js";
import { Sudoku } from "../../model/sudoku.js";
import { Directions } from "../../regions/directions.js";
import { HintPositions } from "../../regions/hintPositions.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";

// Double skyscraper: two skyscraper sudokus side by side, and between them an empty grid whose hints are the sums
// of the matching skyscraper hints of the two.
export function doubleSkyscraper(size: number, maxHints: number = 1): Sudoku {
    if (size < 1 || size > 15) {
        throw new SudokuError("InvalidArgument", "doubleSkyscraper", "Size must be between 1 and 15.");
    }
    let sudoku = new Sudoku(size + 2, (size + 2) * 3);
    sudoku.name = "dvojité mrakodrapy";
    let fullBinary = (1 << size) - 1;

    let gridlines: number[][][] = [];
    let hintPoss: number[][] = [];
    let areas: number[][] = [];
    for (let i = 0; i < 3; i++) {
        let from: [number, number] = [1, 1 + (size + 2) * i];
        areas.push(Shapes.getRectangle(from, sudoku.width, size, size));
        gridlines.push(Shapes.getGridlinesForArea(areas[i], sudoku.width, Directions.ALL_DIRS_4));
        hintPoss.push(HintPositions.getHintPosForDirectionalRegions(gridlines[i]));
        if (i !== 1) {
            sudoku.addCustomDisplay(Display.border.displayArea, areas[i]);
            sudoku.updateBoardPreset("fullBinary", areas[i], fullBinary);
            sudoku.updateBoardPreset("fullBinary", hintPoss[i], fullBinary);
            sudoku.addClues(gridlines[i], {
                solve: Normal.solve,
                levels: {normal: "triples"},
                isDefault: true,
                isForced: true,
            });
            sudoku.addClues(gridlines[i], {
                solve: Skyscraper.solve,
                display: Skyscraper.display,
                isDefault: true,
                isForced: true,
                hasHint: true,
            }, {hintPos: hintPoss[i]});
        } else {
            sudoku.addCustomDisplay(Normal.display, areas[i]);
            let sumFullBinary = (1 << (2 * fullBinary)) - 1 & ~0b11;
            sudoku.updateBoardPreset("fullBinary", hintPoss[i], sumFullBinary);
        }
    }
    let sumPairs: [number, number][] = [];
    for (let i = 0; i < hintPoss[0].length; i++) {
        sumPairs.push([hintPoss[0][i], hintPoss[2][i]]);
    }
    sudoku.addClues(sumPairs, {
        solve: Sum.solveDigitsRepeat,
        display: Display.pair.displayWithHintPos,
        isDefault: true,
        isForced: true,
        hasHint: true,
    }, {hintPos: hintPoss[1]});
    sudoku.updateBoardPreset("task", hintPoss[1], 1);
    // sudoku.updateBoardPreset("task", hintPoss[0], 0);
    // sudoku.updateBoardPreset("task", hintPoss[2], 0);
    sudoku.updateBoardPreset("task", areas[0], 0);
    sudoku.updateBoardPreset("task", areas[2], 0);

    sudoku.updateLevels({solver: "baby"});
    sudoku.updateGivens("binaries", 1, maxHints);
    sudoku.updateBuilderTries(1000, 1, 1000);
    Builder.build(sudoku);

    return sudoku;
}
