import { Normal } from "../../constraints/region/normal.js";
import { Sudoku } from "../../model/sudoku.js";
import { Directions } from "../../regions/directions.js";
import { Shapes } from "../../regions/shapes.js";
import { Display } from "../../rendering/display.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const DiagonalVariants = {
    diagonal: {
        placement: "inside",
        names: {en: "diagonal", cz: "diagonální"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, height, width, noGivens, levels} = ctx;
            let regions: number[][] = [];
            if (height === width) {
                regions = Shapes.getDiagonalsByDirections(area[0], sudoku.width, height, width);
            } else {
                regions = Shapes.getDiagonalsByDirections(area[0], sudoku.width, height, width, Directions.ALL_DIRS_DIAGONAL);
            }
            sudoku.addClues(regions, {
                solve: Normal.solve,
                levels,
                display: Display.line.diagonal.display,
                isDefault: true,
                isForced: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
