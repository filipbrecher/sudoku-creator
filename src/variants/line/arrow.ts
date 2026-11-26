import { MeanArrow } from "../../constraints/line/meanArrow.js";
import { SkyscraperArrow } from "../../constraints/line/skyscraperArrow.js";
import { SumArrow } from "../../constraints/line/sumArrow.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { ArrayUtils } from "../../utils/arrayUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function arrowVariant(rule: "skyscraperArrow" | "sumArrow" | "meanArrow", constraint: typeof SkyscraperArrow | typeof SumArrow | typeof MeanArrow): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
        let copy: Sudoku;
        let regions: number[][] = [];
        let turnability: number;
        let min: number;
        let max: number;
        let count: number;
        let triesLeft;
        turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
        if (rule === "skyscraperArrow") {
            min = Math.min(4, area.length);
        } else {
            min = Math.min(3, area.length);
        }
        max = Math.ceil(area.length**0.25 * 2);
        count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2);

        sudoku.updateBuilderTries(5, 2, 10);
        triesLeft = Math.floor((1.6)**(area.length**0.5) * 100);
        sudoku.hasSolution = false;
        copy = sudoku.deepcopy();
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            if (Math.random() < 0.1) {
                count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2);
            }
            regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
            for (let i = 0; i < regions.length; i++) {
                let sumRegion = ArrayUtils.deepcopy(regions[i]);
                let sumPos = sumRegion.shift();
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    digitsRepeat,
                    true,
                    constraint.solve,
                    constraint.solveDigitsRepeat,
                    [sumRegion],
                    {
                        ruleFlags,
                        display: constraint.display,
                        isDefault: true,
                        isForced: true,
                        hasHint: true,
                        hintPos: sumPos,
                    }
                );
            }
            if (regions.length > 0) {
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            triesLeft--;
        }
        if ( !sudoku.hasSolution) {
            console.log(`  ${rule} line creation was unsuccessful`);
            return copy;
        }
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const ArrowVariants = {
    skyscraperArrow: {
        placement: "inside",
        names: {en: "skyscraper arrows", cz: "mrakodrapové šipky"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: arrowVariant("skyscraperArrow", SkyscraperArrow),
    },

    sumArrow: {
        placement: "inside",
        names: {en: "sum arrows", cz: "součtové šipky"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: arrowVariant("sumArrow", SumArrow),
    },

    meanArrow: {
        placement: "inside",
        names: {en: "mean arrows", cz: "průměrové šipky"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: arrowVariant("meanArrow", MeanArrow),
    },
} satisfies Record<string, InsideVariant>;
