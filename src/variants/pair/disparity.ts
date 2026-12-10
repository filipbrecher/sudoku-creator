import { Disparity } from "../../constraints/pair/disparity.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Log } from "../../log.js";
import { Sudoku } from "../../model/sudoku.js";
import { Pairs } from "../../regions/pairs.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const DisparityVariants = {
    disparity: {
        placement: "inside",
        names: {en: "disparity", cz: "disparita"},
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, levels} = ctx;
            let copy: Sudoku;
            let regions: number[][] = [];
            regions = Pairs.getNeighborPairsForArea(area, sudoku.width);
            let outlinedRegions: number[][] = [];
            for (let i = 0; i < sudoku.clues.length; i++) {
                if (sudoku.clues[i].displayFunction === Normal.display) {
                    outlinedRegions.push(sudoku.clues[i].region);
                }
            }

            let disparityRegions: number[][] = [];
            for (let i = 0; i < regions.length; i++) {
                let region = regions[i];
                let isInRegions: [number[], number[]] = [[], []];
                for (let j = 0; j < 2; j++) {
                    for (let k = 0; k < outlinedRegions.length; k++) {
                        if (outlinedRegions[k].indexOf(region[j]) !== -1) {
                            isInRegions[j].push(k);
                        }
                    }
                }
                let areAcrossBoldLine = true;
                if (isInRegions[0].length === isInRegions[1].length) {
                    let areSame = true;
                    for (let j = 0; j < isInRegions[0].length; j++) {
                        if (isInRegions[0][j] !== isInRegions[1][j]) {
                            areSame = false;
                            break;
                        }
                    }
                    if (areSame) {
                        areAcrossBoldLine = false;
                    }
                }
                if (areAcrossBoldLine) {
                    disparityRegions.push(region);
                }
            }

            regions = disparityRegions;
            sudoku.hasSolution = false;
            copy = sudoku.deepcopy();
            sudoku.addClues(regions, {
                solve: Disparity.solve,
                levels,
                isDefault: true,
                isForced: true,
            });
            sudoku.updateBuilderTries(200, 1, 200);
            Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            if ( !sudoku.hasSolution) {
                Log.warning("Variants.add", "disparity pair addition was unsuccessful");
                return copy;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
