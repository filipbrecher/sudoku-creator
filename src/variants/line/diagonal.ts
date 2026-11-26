import { Normal } from "../../constraints/region/normal.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const DiagonalVariants = {
    diagonal: {
        placement: "inside",
        names: {en: "diagonal", cz: "diagonální"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, height, width, noGivens, ruleFlags} = ctx;
            let regions: number[][] = [];
            if (height === width) {
                regions = RegionUtils.getDiagonalsByDirections(area[0], sudoku.width, height, width);
            } else {
                regions = RegionUtils.getDiagonalsByDirections(area[0], sudoku.width, height, width, RegionUtils.ALL_DIRS_DIAGONAL);
            }
            sudoku.addClues(regions, {
                solve: Normal.solve,
                ruleFlags,
                display: Display.line.diagonal.display,
                isDefault: true,
                isForced: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
