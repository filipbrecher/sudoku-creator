import { Outside } from "../../constraints/line/outside.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { Directions } from "../../regions/directions.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";

// In and out: a 9x9 sudoku with its nine 3x3 regions drawn apart, and outside clues of each region in the gaps.
export function inAndOut(): Sudoku {
    let sudoku = new Sudoku(12, 12);

    let area: number[] = [];
    let regions: number[][] = [];
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            let region: number[] = [];
            let yStart = 1 + i * 4;
            let xStart = 1 + j * 4;
            for (let y = yStart; y < yStart + 3; y++) {
                for (let x = xStart; x < xStart + 3; x++) {
                    let id = y * sudoku.width + x;
                    region.push(id);
                    area.push(id);
                }
            }
            regions.push(region);
        }
    }

    sudoku.updateBoardPreset("fullBinary", area, 511);
    sudoku.addCustomDisplay(Display.border.displayArea, area);
    sudoku.addClues(regions, {
        solve: Normal.solve,
        levels: {normal: "triples"},
        display: Normal.display,
        isDefault: true,
        isForced: true,
    });
    let gridlines = Shapes.getGridlinesForArea(area, sudoku.width, Directions.RIGHT | Directions.DOWN);
    sudoku.addClues(gridlines, {
        solve: Normal.solve,
        levels: {normal: "triples"},
        display: Display.none,
        isDefault: true,
        isForced: true,
    });

    for (let i = 0; i < regions.length; i++) {
        let region = regions[i];
        let outsideRegions = Shapes.getGridlinesForArea(region, sudoku.width, Directions.RIGHT | Directions.DOWN);
        sudoku.addClues(outsideRegions, {
            solve: Outside.solve,
            display: Display.custom.nonstandard.inAndOut.displayHintsWithArrow,
            isDefault: false,
            isForced: false,
            hasHint: true,
        });
    }

    sudoku.updateBoardPreset("task", area, 0);
    Builder.build(sudoku);
    return sudoku;
}
