import { Killer } from "../../constraints/region/killer.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { KillerRegions } from "../../regions/killer.js";
import { LittleKillerRegions } from "../../regions/littleKiller.js";
import { Display } from "../../rendering/display.js";
import { InsideVariant, OutsideContext, Variant, VariantContext, emptyClueRegions, retry } from "../variant.js";

function killerVariant(name: "killer" | "killerRepeat"): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens, levels} = ctx;
        let regions: number[][] = [];
        sudoku.updateBuilderTries(5, 2, 10);
        if (noGivens) {
            sudoku.updateBuilderTries(5, 1, 5);
        }
        let succeeded: boolean;
        [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 10), "task", "killer region creation", sudoku => {
            if (noGivens) {
                sudoku.updateBoardPreset("task", area, 0);
            }
            let killerRegions = KillerRegions.getKillerRegionsForArea(area, sudoku.width, Math.min(2, area.length), Math.ceil(area.length**(0.4)));
            if (killerRegions !== null) {
                regions = killerRegions;
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku,
                    normalRegions,
                    digitsRepeat,
                    name === "killerRepeat",
                    Killer.solve,
                    Killer.solveDigitsRepeat,
                    regions,
                    {
                        levels,
                        display: Killer.display,
                        isDefault: false,
                        isForced: true,
                        hasHint: true,
                    }
                );
                Builder.build(sudoku);
            }
        });
        if ( !succeeded) {
            return sudoku;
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
            let {sudoku, area, height, width, normalRegions, digitsRepeat, noGivens, levels, removePriority, regions, diagonalRegions, directions, areForced} = ctx;
            regions = [];
            let littleKillerRegions = LittleKillerRegions.getLittleKillerLinesForRectangle(area[0], sudoku.width, height, width, directions, 2, null, true);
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
                    levels,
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
                levels,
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
