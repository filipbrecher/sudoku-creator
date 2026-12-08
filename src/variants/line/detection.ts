import { Detection } from "../../constraints/line/detection.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Directions } from "../../regions/directions.js";
import { RayRegions } from "../../regions/rays.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const DetectionVariants = {
    detection: {
        placement: "inside",
        names: {en: "detection", cz: "detekce"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, levels} = ctx;
            let regions: number[][] = [];
            regions = RayRegions.getRaysForArea(area, sudoku.width, Directions.ALL_DIRS_DIAGONAL);
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                true,
                Detection.solve,
                Detection.solveDigitsRepeat,
                regions,
                {
                    levels,
                    display: Detection.display,
                    isDefault: false,
                    isForced: true,
                    hasHint: true,
                }
            );
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
