import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";
import { Variants } from "../../variants/index.js";
import { RegionCreator } from "../../vendor/region-creator/regionCreator.js";

// Suguru: random regions, each holding 1 to its size, and no same numbers touching (antiking).
export function suguru(height: number, width: number, minSize: number, maxSize: number, tries: number, doBlob: boolean = false): Sudoku {
    let sudoku = new Sudoku(height, width);
    sudoku.name = "suguru";

    let area = Shapes.getRectangle(0, sudoku.width, height, width);
    sudoku.addCustomDisplay(Display.border.displayArea, area);
    sudoku = Variants.add(sudoku, "antiking", {area, height, width, normalRegions: [], digitsRepeat: true, noGivens: false});

    let regionCreator = new RegionCreator(area, sudoku.width);
    regionCreator.setRegionConditions(0.8, 1, true, maxSize, minSize, maxSize);
    regionCreator.maxOneTime = 1;
    regionCreator.maxTime = 10;
    regionCreator.maxTries = 10;
    if (height * width > 1000) {
        regionCreator.maxOneTime = 5;
        regionCreator.maxTime = 50;
    }
    if (doBlob) {
        regionCreator.mode = "blob";
    }

    sudoku.updateBuilderTries(40, 1, 40);
    let triesLeft = tries;
    let copy = sudoku.deepcopy();
    while (triesLeft > 0) {
        triesLeft--;
        sudoku = copy.deepcopy();
        regionCreator.createNewRegionSizes();
        regionCreator.createNewBoard();
        if ( !regionCreator.hasBoard) {
            continue;
        }
        let regions = regionCreator.regions;

        sudoku.addClues(regions, {
            solve: Normal.solve,
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });
        for (let i = 0; i < regions.length; i++) {
            sudoku.updateBoardPreset("fullBinary", regions[i], (1 << regions[i].length) - 1);
        }

        Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);

        if (sudoku.hasSolution) {
            break;
        }
    }

    sudoku.updateBuilderTries(1000, 1, 1000);
    Builder.build(sudoku, Builder.flags.BUILD_ONLY_TASK);
    return sudoku;
}
