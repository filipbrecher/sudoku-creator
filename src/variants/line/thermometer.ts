import { Thermometer } from "../../constraints/line/thermometer.js";
import { ThermometerUnoriented } from "../../constraints/line/thermometerUnoriented.js";
import { UpAndDown } from "../../constraints/line/upAndDown.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

function thermometerVariant(rule: "thermometer" | "thermometerUnoriented" | "upAndDown", constraint: typeof Thermometer | typeof ThermometerUnoriented | typeof UpAndDown): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, noGivens, ruleFlags} = ctx;
        let copy: Sudoku;
        let regions: number[][] = [];
        let turnability: number;
        let min: number;
        let max: number;
        let count: number;
        let triesLeft;
        turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
        min = Math.min(3, area.length);
        max = Math.ceil(area.length**0.25 * 2);
        count = Math.floor(Math.random() * 3) + Math.floor(area.length**0.5 / 2);

        sudoku.updateBuilderTries(5, 2, 10);
        triesLeft = Math.floor((1.6)**(area.length**0.5)) + 10 * area.length;
        sudoku.hasSolution = false;
        copy = sudoku.deepcopy();
        while ( !sudoku.hasSolution && triesLeft > 0) {
            sudoku = copy.deepcopy();
            if (Math.random() < 0.1) {
                count = Math.floor(Math.random() * 3) + Math.floor(area.length**0.5 / 2);
            }
            regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
            if (regions.length > 0) {
                sudoku.addClues(regions, {
                    solve: constraint.solve,
                    ruleFlags,
                    display: constraint.display,
                    isDefault: true,
                    isForced: true,
                });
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

export const ThermometerVariants = {
    thermometer: {
        placement: "inside",
        names: {en: "thermometers", cz: "teploměry"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: thermometerVariant("thermometer", Thermometer),
    },

    thermometerUnoriented: {
        placement: "inside",
        names: {en: "unoriented thermometers", cz: "bezbaněčné teploměry"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: thermometerVariant("thermometerUnoriented", ThermometerUnoriented),
    },

    upAndDown: {
        placement: "inside",
        names: {en: "up and down", cz: "nahoru a dolů"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: thermometerVariant("upAndDown", UpAndDown),
    },
} satisfies Record<string, InsideVariant>;
