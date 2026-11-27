import { Renban } from "../../constraints/region/renban.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions, retry } from "../variant.js";

export const RenbanVariants = {
    renban: {
        placement: "inside",
        names: {en: "renban", cz: "renban"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, levels} = ctx;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            let count: number;
            min = Math.min(3, area.length);
            max = Math.ceil(area.length**(0.4));
            min = Math.min(min, max);
            count = area.length < 30 ? 1 : Math.floor(area.length**0.25);

            sudoku.updateBuilderTries(5, 2, 10);
            let succeeded: boolean;
            [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 4), "solution", "renban region creation", sudoku => {
                let renbanRegions = RegionUtils.getRenbanRegionsForArea(area, sudoku.width, min, max, count, false);
                if (renbanRegions !== null) {
                    regions = renbanRegions;
                    sudoku.addClues(regions, {
                        solve: Renban.solve,
                        levels,
                        display: Renban.displayGreyBackground,
                        isDefault: true,
                        isForced: true,
                    });
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                }
            });
            if ( !succeeded) {
                return sudoku;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
