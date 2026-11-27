import { Palindrome } from "../../constraints/line/palindrome.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { PalindromeRegions } from "../../regions/palindrome.js";
import { InsideVariant, VariantContext, emptyClueRegions, retry } from "../variant.js";

export const PalindromeVariants = {
    palindrome: {
        placement: "inside",
        names: {en: "palindromes", cz: "palindromy"},
        canHaveNoGivens: true,
        requiresTask: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, normalRegions, noGivens, levels} = ctx;
            let regions: number[][] = [];
            let min: number;
            let max: number;
            let count: number;
            min = Math.min(4, area.length);
            max = Math.min(Math.floor(3 * Math.sqrt(area.length)), Math.floor(area.length / 4));
            count = Math.floor(Math.random()*Math.ceil(area.length / 25)) + 1;

            sudoku.updateBuilderTries(5, 2, 10);
            let succeeded: boolean;
            [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 10), "task", "palindrome line creation", sudoku => {
                regions = PalindromeRegions.getPalindromeLinesForArea(area, sudoku.width, normalRegions, min, max, count);
                for (let i = 0; i < regions.length; i++) {
                    sudoku.addClue(regions[i], {
                        solve: Palindrome.solve,
                        levels,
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
            });
            if ( !succeeded) {
                return sudoku;
            }
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
