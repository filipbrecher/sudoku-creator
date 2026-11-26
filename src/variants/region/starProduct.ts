import { StarProduct } from "../../constraints/region/starProduct.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

export const StarProductVariants = {
    starProduct: {
        placement: "outside",
        names: {en: "star product", cz: "hvězdné součiny"},
        canHaveNoGivens: true,
        requiresTask: true,
        keepsGivens: true,
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, area, height, width, normalRegions, digitsRepeat, noGivens, ruleFlags, removePriority, regions, diagonalRegions, diagonalHintPos, orthogonals} = ctx;
            let triesLeft: number;
            let copy: Sudoku;
            let flattenedDirs: number;
            let rowMin = Math.min(height, Math.floor(height / 2));
            let rowMax = Math.min(height, Math.floor(height * 3 / 4));
            let colMin = Math.min(width, Math.floor(width / 2));
            let colMax = Math.min(width, Math.floor(width * 3 / 4));
            let rowCount = Math.floor(Math.random() * (rowMax - rowMin + 1)) + rowMin;
            let columnCount = Math.floor(Math.random() * (colMax - colMin + 1)) + colMin;
            let minStarCount = 2;

            flattenedDirs = RegionUtils.flattenDirs(orthogonals, RegionUtils.RIGHT | RegionUtils.DOWN, false);

            sudoku.updateBuilderTries(5, 2, 10);
            triesLeft = Math.floor(area.length);
            sudoku.hasTask = false;
            copy = sudoku.deepcopy();
            let starRegions: number[][];
            let haveStarIds: number[];
            while ( !sudoku.hasTask && triesLeft > 0) {
                sudoku = copy.deepcopy();

                [starRegions, haveStarIds] = RegionUtils.getStarProductRegionsForRectangle(area, sudoku.width, rowCount, columnCount, minStarCount, flattenedDirs);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    digitsRepeat,
                    true,
                    StarProduct.solve,
                    StarProduct.solveDigitsRepeat,
                    starRegions,
                    {
                        ruleFlags,
                        display: StarProduct.displayHint,
                        isDefault: false,
                        isForced: true,
                        hasHint: true,
                        removePriority,
                    }
                );
                sudoku.addCustomDisplay(
                    StarProduct.displayStars,
                    haveStarIds
                );

                regions = [];
                for (let i = 0; i < starRegions.length; i++) {
                    let region = [];
                    for (let j = 1; j < starRegions[i].length; j++) {
                        region.push(starRegions[i][j]);
                    }
                    regions.push(region);
                }
                if (regions.length > 0) {
                    if (noGivens) {
                        for (let i = 0; i < regions.length; i++) {
                            sudoku.updateBoardPreset("task", regions[i], 0);
                        }
                    }
                    Builder.build(sudoku);
                }
                triesLeft--;
            }
            if ( !sudoku.hasTask) {
                console.log("  starProduct region creation was unsuccessful");
                return copy;
            }
            // DOESN'T WORK WITH DIAGONAL REGIONS
            diagonalRegions = [];
            diagonalHintPos = [];
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },
} satisfies Record<string, OutsideVariant>;
