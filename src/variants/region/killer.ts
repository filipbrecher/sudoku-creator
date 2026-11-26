import { Killer } from "../../constraints/region/killer.js";
import { SudokuUtils } from "../../creation/sudokuUtils.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { Display } from "../../rendering/display.js";
import { InsideVariant, OutsideContext, Variant, VariantContext, emptyClueRegions } from "../variant.js";

function killerVariant(rule: "killer" | "killerRepeat"): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, ruleFlags} = ctx;
        let copy: Sudoku;
        let regions: number[][] = [];
        let triesLeft;
        sudoku.updateBuilderTries(5, 2, 10);
        if (noGivens) {
            sudoku.updateBuilderTries(5, 1, 5);
        }
        sudoku.hasTask = false;
        copy = sudoku.deepcopy();
        triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
        while ( !sudoku.hasTask && triesLeft > 0) {
            sudoku = copy.deepcopy();
            if (noGivens) {
                sudoku.updateBoardPreset("task", area, 0);
            }
            let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, Math.min(2, area.length), Math.ceil(area.length**(0.4)));
            if (killerRegions !== null) {
                regions = killerRegions;
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    digitsRepeat,
                    rule === "killerRepeat",
                    Killer.solve,
                    Killer.solveDigitsRepeat,
                    regions,
                    {
                        ruleFlags,
                        display: Killer.display,
                        isDefault: false,
                        isForced: true,
                        hasHint: true,
                    }
                );
                Builder.build(sudoku);
            }
            triesLeft--;
        }
        if ( !sudoku.hasTask) {
            console.log("  killer region creation was unsuccessful");
            return copy;
        }
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const KillerVariants = {
    killer: {
        placement: "inside",
        names: {en: "killer", cz: "killer"},
        canHaveNoGivens: true,
        requiresTask: true,
        add: killerVariant("killer"),
    },

    killerRepeat: {
        placement: "inside",
        names: {en: "killer repeat", cz: "killer repeat"},
        canHaveNoGivens: true,
        requiresTask: true,
        add: killerVariant("killerRepeat"),
    },

    littleKiller: {
        placement: "outside",
        names: {en: "little killer", cz: "zabijáček"},
        add(ctx: OutsideContext): Sudoku {
            let {sudoku, area, height, width, normalRegions, digitsRepeat, noGivens, ruleFlags, removePriority, regions, diagonalRegions, directions, areForced} = ctx;
            regions = [];
            let littleKillerRegions = RegionUtils.getLittleKillerLinesForRectangle(area[0], sudoku.width, height, width, directions, 2, null, true);
            let singleRegionIds = [];
            for (let i = 0; i < littleKillerRegions.length; i++) {
                if (littleKillerRegions[i].length === 2) {
                    singleRegionIds.push(i);
                    continue;
                }
                littleKillerRegions[i].shift()
                regions.push(littleKillerRegions[i]);
            }
            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                sudoku,
                normalRegions,
                digitsRepeat,
                true,
                Killer.solve,
                Killer.solveDigitsRepeat,
                regions,
                {
                    ruleFlags,
                    display: Display.line.littleKiller.display,
                    isDefault: false,
                    isForced: areForced,
                    hasHint: true,
                    removePriority,
                }
            );
            let singleRegions: number[][] = [];
            let singleRegionHintPos: number[] = [];
            for (let i = 0; i < singleRegionIds.length; i++) {
                let id = singleRegionIds[i];
                singleRegions.push([littleKillerRegions[id][1]]);
                singleRegionHintPos.push(littleKillerRegions[id][0]);
            }
            sudoku.addClues(singleRegions, {
                solve: Killer.solve,
                ruleFlags,
                display: Display.line.littleKiller.display,
                isDefault: true,
                isForced: areForced,
                hasHint: true,
                removePriority,
            }, {hintPos: singleRegionHintPos});
            sudoku.updateBoardPreset("fullBinary", singleRegionHintPos, ~0);
            sudoku.updateBoardPreset("task", singleRegionHintPos, 1);
            regions = regions.concat(singleRegions);
            return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
        },
    },
} satisfies Record<string, Variant>;
