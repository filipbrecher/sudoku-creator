import { Renban } from "../../constraints/region/renban.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const RenbanVariants = {
    renban: {
        placement: "inside",
        names: {en: "renban", cz: "renban"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, ruleFlags} = ctx;
            let copy: Sudoku;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            let count: number;
            let triesLeft;
            min = Math.min(3, area.length);
            max = Math.ceil(area.length**(0.4));
            min = Math.min(min, max);
            count = area.length < 30 ? 1 : Math.floor(area.length**0.25);

            sudoku.updateBuilderTries(5, 2, 10);
            triesLeft = Math.floor((1.6)**(area.length**0.5) * 4);
            sudoku.hasSolution = false;
            copy = sudoku.deepcopy();
            while ( !sudoku.hasSolution && triesLeft > 0) {
                sudoku = copy.deepcopy();
                let renbanRegions = RegionUtils.getRenbanRegionsForArea(area, sudoku.width, min, max, count, false);
                if (renbanRegions !== null) {
                    regions = renbanRegions;
                    sudoku.addClues(regions, {
                        solve: Renban.solve,
                        ruleFlags,
                        display: Renban.displayGreyBackground,
                        isDefault: true,
                        isForced: true,
                    });
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                }
                triesLeft--;
            }
            if ( !sudoku.hasSolution) {
                console.log("  renban region creation was unsuccessful");
                return copy;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
