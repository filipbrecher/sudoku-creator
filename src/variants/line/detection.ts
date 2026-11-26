import { Detection } from "../../constraints/line/detection.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const DetectionVariants = {
    detection: {
        placement: "inside",
        names: {en: "detection", cz: "detekce"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
            let regions: number[][] = [];
            regions = RegionUtils.getRaysForArea(area, sudoku.width, RegionUtils.ALL_DIRS_DIAGONAL);
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                Detection.solve,
                Detection.solveDigitsRepeat,
                regions,
                {
                    ruleFlags,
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
