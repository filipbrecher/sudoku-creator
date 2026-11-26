import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const ExtraRegionVariants = {
    extraRegion: {
        placement: "inside",
        names: {en: "extra regions", cz: "extra regiony"},
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, height, width, normalRegions, noGivens, ruleFlags} = ctx;
            let copy: Sudoku;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            let fillInPercent: number;
            let triesLeft;
            min = Math.min(height, width);
            max = Math.max(height, width);
            let minFill = 0.1;
            let maxFill = 1.05;
            fillInPercent = Math.random() * (maxFill - minFill) + minFill;

            sudoku.updateBuilderTries(5, 2, 10);
            sudoku.hasSolution = false;
            copy = sudoku.deepcopy();
            triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
            while ( !sudoku.hasSolution && triesLeft > 0) {
                if (Math.random() < 0.02) {
                    fillInPercent = Math.random() * (maxFill - minFill) + minFill;
                }
                sudoku = copy.deepcopy();
                triesLeft--;

                regions = RegionUtils.getExtraRegionsForArea(area, sudoku.width, normalRegions, min, max, fillInPercent, false);

                sudoku.addClues(regions, {
                    solve: Normal.solve,
                    ruleFlags,
                    display: Display.region.extraRegion.display,
                    isDefault: true,
                    isForced: true,
                })
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            if ( !sudoku.hasSolution) {
                console.log("  extraRegion region creation was unsuccessful");
                return copy;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
