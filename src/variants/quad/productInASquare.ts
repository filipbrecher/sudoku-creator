import { ProductInASquare } from "../../constraints/quad/productInASquare.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const ProductInASquareVariants = {
    productInASquare: {
        placement: "inside",
        names: {en: "product in a square", cz: "součiny ve čtverci"},
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, height, width, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
            let copy: Sudoku;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            let triesLeft;
            min = Math.min((height - 1) * (width - 1), Math.ceil(area.length * 0.05));
            max = Math.min((height - 1) * (width - 1), Math.ceil(area.length * 0.13));
            let minBlackDotsCount = Math.floor(Math.random() * (max - min + 1)) + min;

            regions = RegionUtils.getQuadsForArea(area, sudoku.width);

            sudoku.updateBuilderTries(10, 1, 10);
            sudoku.hasSolution = false;
            copy = sudoku.deepcopy();
            triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
            while ( !sudoku.hasSolution && triesLeft > 0) {
                sudoku = copy.deepcopy();
                triesLeft--;
                if (Math.random() < 0.1) {
                    minBlackDotsCount = Math.floor(Math.random() * (max - min + 1)) + min;
                }

                let forcedBlackDotRegs: number[][] = [];
                let defaultRegs: number[][] = [];
                let blackDotsLeft = minBlackDotsCount;
                let dotsLeft = regions.length;
                for (let i = 0; i < regions.length; i++) {
                    if (Math.random() < blackDotsLeft / dotsLeft) {
                        forcedBlackDotRegs.push(regions[i]);
                        blackDotsLeft--;
                    } else {
                        defaultRegs.push(regions[i]);
                    }
                    dotsLeft--;
                }
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    digitsRepeat,
                    true,
                    ProductInASquare.solve,
                    ProductInASquare.solveDigitsRepeat,
                    defaultRegs,
                    {
                        ruleFlags,
                        display: ProductInASquare.display,
                        isDefault: false,
                        isForced: true,
                        hasHint: true,
                    }
                );
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    digitsRepeat,
                    true,
                    ProductInASquare.solve,
                    ProductInASquare.solveDigitsRepeat,
                    forcedBlackDotRegs,
                    {
                        ruleFlags,
                        display: ProductInASquare.display,
                        isDefault: true,
                        isForced: true,
                        hasHint: true,
                        defaultHintValues: [1],
                    }
                );
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            if ( !sudoku.hasSolution) {
                console.log("  productInASquare blackDot creation was unsuccessful");
                return copy;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
