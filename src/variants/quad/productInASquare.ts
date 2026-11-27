import { ProductInASquare } from "../../constraints/quad/productInASquare.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Shapes } from "../../regions/shapes.js";
import { InsideVariant, VariantContext, emptyClueRegions, retry } from "../variant.js";

export const ProductInASquareVariants = {
    productInASquare: {
        placement: "inside",
        names: {en: "product in a square", cz: "součiny ve čtverci"},
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, height, width, normalRegions, digitsRepeat, noGivens, levels} = ctx;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            min = Math.min((height - 1) * (width - 1), Math.ceil(area.length * 0.05));
            max = Math.min((height - 1) * (width - 1), Math.ceil(area.length * 0.13));
            let minBlackDotsCount = Math.floor(Math.random() * (max - min + 1)) + min;

            regions = Shapes.getQuadsForArea(area, sudoku.width);

            sudoku.updateBuilderTries(10, 1, 10);
            let succeeded: boolean;
            [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 10), "solution", "productInASquare blackDot creation", sudoku => {
                if (Math.random() < 0.1) {
                    minBlackDotsCount = Math.floor(Math.random() * (max - min + 1)) + min;
                }

                let forcedBlackDotRegions: number[][] = [];
                let defaultRegions: number[][] = [];
                let blackDotsLeft = minBlackDotsCount;
                let dotsLeft = regions.length;
                for (let i = 0; i < regions.length; i++) {
                    if (Math.random() < blackDotsLeft / dotsLeft) {
                        forcedBlackDotRegions.push(regions[i]);
                        blackDotsLeft--;
                    } else {
                        defaultRegions.push(regions[i]);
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
                    defaultRegions,
                    {
                        levels,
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
                    forcedBlackDotRegions,
                    {
                        levels,
                        display: ProductInASquare.display,
                        isDefault: true,
                        isForced: true,
                        hasHint: true,
                        defaultHintValues: [1],
                    }
                );
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            });
            if ( !succeeded) {
                return sudoku;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
