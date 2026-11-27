import { Disparity } from "../../constraints/pair/disparity.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Log } from "../../log.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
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
            regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
            let outlinedRegions: number[][] = [];
            for (let i = 0; i < sudoku.clues.length; i++) {
                if (sudoku.clues[i]._display === Normal.display) {
                    outlinedRegions.push(sudoku.clues[i].region);
                }
            }

            let disparityRegions: number[][] = [];
            for (let i = 0; i < regions.length; i++) {
                let region = regions[i];
                let isInRegs: [number[], number[]] = [[], []];
                for (let j = 0; j < 2; j++) {
                    for (let k = 0; k < outlinedRegions.length; k++) {
                        if (outlinedRegions[k].indexOf(region[j]) !== -1) {
                            isInRegs[j].push(k);
                        }
                    }
                }
                let areAcrossBoldLine = true;
                if (isInRegs[0].length === isInRegs[1].length) {
                    let areSame = true;
                    for (let j = 0; j < isInRegs[0].length; j++) {
                        if (isInRegs[0][j] !== isInRegs[1][j]) {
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
