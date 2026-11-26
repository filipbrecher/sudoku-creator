import { Offset } from "../../constraints/line/offset.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const OffsetVariants = {
    offset: {
        placement: "inside",
        names: {en: "offset", cz: "odsazení"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, ruleFlags} = ctx;
            let copy: Sudoku;
            let regions: number[][] = [];
            let fillInPercent: number;
            let triesLeft;
            sudoku.updateBuilderTries(30, 1, 30);
            triesLeft = Math.floor((1.8)**(area.length**0.5) * 10);
            fillInPercent = 1 / area.length**0.5;
            if (area.length > 40) {
                sudoku.updateBuilderTries(50, 1, 50);
                fillInPercent = 1 / area.length**0.7;
            }
            sudoku.hasSolution = false;
            copy = sudoku.deepcopy();
            while ( !sudoku.hasSolution && triesLeft > 0) {
                sudoku = copy.deepcopy();
                regions = RegionUtils.getOffsetRegionsForArea(area, sudoku.width, fillInPercent);
                sudoku.addClues(regions, {
                    solve: Offset.solve,
                    ruleFlags,
                    display: Offset.display,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                triesLeft--;
            }
            if ( !sudoku.hasSolution) {
                console.log("  offset region creation was unsuccessful");
                return copy;
            }
            if (noGivens) {
                noGivens = false;
                for (let i = 0; i < regions.length; i++) {
                    sudoku.updateBoardPreset("task", [regions[i][0]], 0);
                }
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
