import { EstimateVariation } from "../../constraints/cell/estimateVariation.js";
import { Clone } from "../../constraints/region/clone.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { ClueSolve, NormalRegionType } from "../../model/types.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";

export function lowerUpperEstimate(size: number, regionType: NormalRegionType, subHeight: number, subWidth: number, isUpper: boolean, displayLimit: boolean = true): Sudoku {
    let sudoku = new Sudoku(size * (size + 2), size);
    sudoku.renderScope = {from: {y: 0, x: 0}, to: {y: size - 1, x: size - 1}};
    sudoku.name = isUpper ? "horní odhad" : "spodní odhad";
    let fullBinary = (1 << size) - 1;

    SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, 0, size, size);
    SudokuUtils.addNormalRegions(sudoku, 0, fullBinary, size, size, regionType, subHeight, subWidth);

    let firstArea = RegionUtils.getRectangle(0, sudoku.width, size, size);
    sudoku.updateBoardPreset("fullBinary", firstArea, fullBinary);
    sudoku.updateBoardPreset("task", firstArea, 0);
    sudoku.addBinaryDisplay(Display.binary.default.display, firstArea);
    let lastAreaStartId = size**2 * (size + 1);
    let lastArea = RegionUtils.getRectangle(lastAreaStartId, sudoku.width, size, size);
    sudoku.updateBoardPreset("fullBinary", lastArea, fullBinary);
    sudoku.updateBoardPreset("task", lastArea, 1);
    sudoku.addClue(firstArea.concat(lastArea), {
        solve: Clone.solve,
        isDefault: true,
        isForced: false,
        removePriority: 0,
    });

    let solve: ClueSolve = isUpper ? EstimateVariation.upperEstimateVariation.solve : EstimateVariation.lowerEstimateVariation.solve;
    for (let i = 0; i < size; i++) {
        let startId = size**2 * (i + 1);
        let area = RegionUtils.getRectangle(startId, sudoku.width, size, size);
        sudoku.updateBoardPreset("fullBinary", area, 0b11);
        sudoku.updateBoardPreset("solution", area, 1);
        for (let j = 0; j < size**2; j++) {
            let region = [startId + j, lastAreaStartId + j, j];
            let hintValue = i + 1;
            let removePriority = isUpper ? i + 2 : size - i + 1;
            sudoku.addClue(region, {
                solve,
                display: EstimateVariation.display,
                isDefault: true,
                isForced: false,
                hasHint: true,
                defaultHintValues: [hintValue],
                removePriority,
            });
        }
    }

    if (displayLimit) {
        for (let i = 0; i < size**2; i++) {
            let startId = lastAreaStartId - size**2 + i;
            let region = ArrayUtils.createArray1dIncremented(size + 1, startId, -1 * size**2);
            sudoku.addCustomDisplay(Display.custom.nonstandard.lowerUpperEstimate.displayLimitHints, region, [isUpper]);
        }
    }

    sudoku.updateBuilderTries(100, 1, 10);
    Builder.build(sudoku);
    return sudoku;
}
