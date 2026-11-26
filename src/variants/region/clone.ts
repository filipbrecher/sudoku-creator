import { Clone } from "../../constraints/region/clone.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const CloneVariants = {
    clone: {
        placement: "inside",
        names: {en: "clones", cz: "klony"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, height, width, normalRegions, noGivens, ruleFlags} = ctx;
            let copy: Sudoku;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            let count: number;
            let fillInPercent: number;
            let triesLeft;
            let cloneMaxHeight = Math.floor(height**0.5 + 1);
            let cloneMaxWidth = Math.floor(width**0.5 + 1);
            min = Math.min(2, cloneMaxHeight * cloneMaxWidth);
            max = Math.ceil(cloneMaxHeight * cloneMaxWidth / 2);
            fillInPercent = 0.1;
            let minCloneCount = Math.floor(area.length * fillInPercent / ((min + max) / 2));
            fillInPercent = 0.25;
            let maxCloneCount = Math.floor(area.length * fillInPercent / ((min + max) / 2));
            count = Math.floor(Math.random() * (maxCloneCount - minCloneCount + 1)) + minCloneCount;
            if (count===0) {
                count = 1;
            }

            sudoku.updateBuilderTries(10, 2, 20);
            sudoku.hasSolution = false;
            copy = sudoku.deepcopy();
            triesLeft = Math.floor((1.6)**(area.length**0.5) * 10) + 10 * area.length;
            while ( !sudoku.hasSolution && triesLeft > 0) {
                sudoku = copy.deepcopy();
                triesLeft--;

                let clonePairs = RegionUtils.getClonePairsForArea(area, sudoku.width, normalRegions, cloneMaxHeight, cloneMaxWidth, min, max, count);
                regions = [];
                for (let i = 0; i < clonePairs.length; i++) {
                    regions.push(clonePairs[i][0].concat(clonePairs[i][1]));
                }

                sudoku.addClues(regions, {
                    solve: Clone.solve,
                    ruleFlags,
                    display: Clone.display,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            if ( !sudoku.hasSolution) {
                console.log("  clone region creation was unsuccessful");
                return copy;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
