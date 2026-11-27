import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { ExtraRegions } from "../../regions/extraRegion.js";
import { Display } from "../../rendering/display.js";
import { InsideVariant, VariantContext, emptyClueRegions, retry } from "../variant.js";

export const ExtraRegionVariants = {
    extraRegion: {
        placement: "inside",
        names: {en: "extra regions", cz: "extra regiony"},
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, height, width, normalRegions, noGivens, levels} = ctx;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            let fillInPercent: number;
            min = Math.min(height, width);
            max = Math.max(height, width);
            let minFill = 0.1;
            let maxFill = 1.05;
            fillInPercent = Math.random() * (maxFill - minFill) + minFill;

            sudoku.updateBuilderTries(5, 2, 10);
            let succeeded: boolean;
            [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 10), "solution", "extraRegion region creation", sudoku => {
                if (Math.random() < 0.02) {
                    fillInPercent = Math.random() * (maxFill - minFill) + minFill;
                }

                regions = ExtraRegions.getExtraRegionsForArea(area, sudoku.width, normalRegions, min, max, fillInPercent, false);

                sudoku.addClues(regions, {
                    solve: Normal.solve,
                    levels,
                    display: Display.region.extraRegion.display,
                    isDefault: true,
                    isForced: true,
                })
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            });
            if ( !succeeded) {
                return sudoku;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
