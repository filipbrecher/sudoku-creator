import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";

// Shifted ("posunuté"): a sudoku whose regions are shifted against each other in a staircase.
export function shifted(size: 4 | 6 | 8 | 9): Sudoku {
    let subHeight: number = 0;
    let subWidth: number = 0;
    switch (size) {
        case 4: subHeight = 2; subWidth = 2; break;
        case 6: subHeight = 2; subWidth = 3; break;
        case 8: subHeight = 2; subWidth = 4; break;
        case 9: subHeight = 3; subWidth = 3; break;
    }
    let sudoku = new Sudoku(size + subHeight - 1, size + subWidth - 1);
    sudoku.name = "posunuté";

    let corners: [number, number][] = [];
    for (let i = 0; i < subWidth; i++) {
        for (let j = 0; j < subHeight; j++) {
            let y = i * subHeight + j;
            let x = j * subWidth + subWidth - 1 - i;
            corners.push([y, x]);
        }
    }
    let area: number[] = [];
    for (let i = 0; i < corners.length; i++) {
        let region = Shapes.getRectangle(corners[i], sudoku.width, subHeight, subWidth);
        sudoku.addClue(region, {
            solve: Normal.solve,
            display: Normal.display,
            isDefault: true,
            isForced: true,
        });
        area = area.concat(region);
    }
    let gridlines = Shapes.getGridlinesForArea(area, sudoku.width);
    sudoku.addClues(gridlines, {
        solve: Normal.solve,
        isDefault: true,
        isForced: true,
    })
    sudoku.updateBoardPreset("fullBinary", area, (1 << size) - 1);
    sudoku.addCustomDisplay(Display.border.displayArea, area);
    sudoku.updateLevels({normal: "triples"});

    Builder.build(sudoku);
    return sudoku;
}
