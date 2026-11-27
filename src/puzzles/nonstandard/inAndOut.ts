import { Outside } from "../../constraints/line/outside.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";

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
    let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
    sudoku.addClues(gridlines, {
        solve: Normal.solve,
        levels: {normal: "triples"},
        display: Display.none,
        isDefault: true,
        isForced: true,
    });

    for (let i = 0; i < regions.length; i++) {
        let region = regions[i];
        let outsideRegs = RegionUtils.getGridlinesForArea(region, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
        sudoku.addClues(outsideRegs, {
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
