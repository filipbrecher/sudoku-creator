import { Thermometer } from "../../constraints/line/thermometer.js";
import { ThermometerUnoriented } from "../../constraints/line/thermometerUnoriented.js";
import { UpAndDown } from "../../constraints/line/upAndDown.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext, emptyClueRegions, retry } from "../variant.js";

const constraints = {
    thermometer: Thermometer,
    thermometerUnoriented: ThermometerUnoriented,
    upAndDown: UpAndDown,
};

function thermometerVariant(name: keyof typeof constraints): InsideVariant["add"] {
    const constraint = constraints[name];
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, noGivens, levels} = ctx;
        let regions: number[][] = [];
        let turnability: number;
        let min: number;
        let max: number;
        let count: number;
        turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
        min = Math.min(3, area.length);
        max = Math.ceil(area.length**0.25 * 2);
        count = Math.floor(Math.random() * 3) + Math.floor(area.length**0.5 / 2);

        sudoku.updateBuilderTries(5, 2, 10);
        let succeeded: boolean;
        [sudoku, succeeded] = retry(sudoku, Math.floor((1.6)**(area.length**0.5)) + 10 * area.length, "solution", `${name} line creation`, sudoku => {
            if (Math.random() < 0.1) {
                count = Math.floor(Math.random() * 3) + Math.floor(area.length**0.5 / 2);
            }
            regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
            if (regions.length > 0) {
                sudoku.addClues(regions, {
                    solve: constraint.solve,
                    levels,
                    display: constraint.display,
                    isDefault: true,
                    isForced: true,
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
        });
        if ( !succeeded) {
            return sudoku;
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
        add: thermometerVariant("thermometer"),
    },

    thermometerUnoriented: {
        placement: "inside",
        names: {en: "unoriented thermometers", cz: "bezbaněčné teploměry"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: thermometerVariant("thermometerUnoriented"),
    },

    upAndDown: {
        placement: "inside",
        names: {en: "up and down", cz: "nahoru a dolů"},
        canHaveNoGivens: true,
        requiresSolution: true,
        add: thermometerVariant("upAndDown"),
    },
} satisfies Record<string, InsideVariant>;
