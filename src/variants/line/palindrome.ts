import { Palindrome } from "../../constraints/line/palindrome.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

export const PalindromeVariants = {
    palindrome: {
        placement: "inside",
        names: {en: "palindromes", cz: "palindromy"},
        canHaveNoGivens: true,
        requiresTask: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, noGivens, ruleFlags} = ctx;
            let copy: Sudoku;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            let count: number;
            let triesLeft;
            min = Math.min(4, area.length);
            max = Math.min(Math.floor(3 * Math.sqrt(area.length)), Math.floor(area.length / 4));
            count = Math.floor(Math.random()*Math.ceil(area.length / 25)) + 1;

            sudoku.updateBuilderTries(5, 2, 10);
            triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
            sudoku.hasTask = false;
            copy = sudoku.deepcopy();
            while ( !sudoku.hasTask && triesLeft > 0) {
                sudoku = copy.deepcopy();
                regions = RegionUtils.getPalindromeLinesForArea(area, sudoku.width, normalRegions, min, max, count);
                for (let i = 0; i < regions.length; i++) {
                    sudoku.addClue(regions[i], {
                        solve: Palindrome.solve,
                        ruleFlags,
                        display: regions[i].length > 8 ? Palindrome.displayNumbered : Palindrome.display,
                        isDefault: true,
                        isForced: true,
                    });
                }
                if (regions.length > 0) {
                    if (noGivens) { // important
                        for (let i = 0; i < regions.length; i++) {
                            sudoku.updateBoardPreset("task", regions[i], 0);
                        }
                    }
                    Builder.build(sudoku);
                }
                triesLeft--;
            }
            if ( !sudoku.hasTask) {
                console.log("  palindrome line creation was unsuccessful");
                return copy;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
