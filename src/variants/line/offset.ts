import { Offset } from "../../constraints/line/offset.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, checkRegions, emptyClueRegions, retry } from "../variant.js";

export const OffsetVariants = {
    offset: {
        placement: "inside",
        names: {en: "offset", cz: "odsazení"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, levels} = ctx;
            let regions: number[][] = [];
            let fillInPercent: number;
            sudoku.updateBuilderTries(30, 1, 30);
            fillInPercent = 1 / area.length**0.5;
            if (area.length > 40) {
                sudoku.updateBuilderTries(50, 1, 50);
                fillInPercent = 1 / area.length**0.7;
            }
            let succeeded: boolean;
            [sudoku, succeeded] = retry(sudoku, Math.floor((1.8)**(area.length**0.5) * 10), "solution", "offset region creation", sudoku => {
                regions = RegionUtils.getOffsetRegionsForArea(area, sudoku.width, fillInPercent);
                checkRegions("offset", Offset, sudoku, regions);
                sudoku.addClues(regions, {
                    solve: Offset.solve,
                    levels,
                    display: Offset.display,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            });
            if ( !succeeded) {
                return sudoku;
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
