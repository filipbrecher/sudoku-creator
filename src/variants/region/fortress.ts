import { GreaterThanOrEqual } from "../../constraints/pair/greaterThanOrEqual.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { InsideVariant, VariantContext } from "../variant.js";

export const FortressVariants = {
    fortress: {
        placement: "inside",
        names: {en: "fortress", cz: "pevnosti"},
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, ruleFlags} = ctx;
            let copy: Sudoku;
            let triesLeft;
            sudoku.updateBuilderTries(5, 2, 10);
            triesLeft = Math.floor((1.6)**(area.length**0.5) * 2) + 1;
            sudoku.hasSolution = false;
            copy = sudoku.deepcopy();
            while ( !sudoku.hasSolution && triesLeft > 0) {
                triesLeft--;
                sudoku = copy.deepcopy();
                let fortressArea: number[] | null;
                let fortressPairs: [number, number][] | null;
                [fortressPairs, fortressArea] = RegionUtils.getFortressForArea(area, sudoku.width, 0.4);
                if (fortressPairs === null || fortressArea === null) {
                    continue;
                }
                sudoku.addCustomDisplay(Normal.displayGreyBackground, fortressArea);
                sudoku.addClues(fortressPairs, {
                    solve: GreaterThanOrEqual.solve,
                    ruleFlags,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                    defaultHintValues: [1],
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            }
            if ( !sudoku.hasSolution) {
                console.log("  fortress creation was unsuccessful");
                return copy;
            }
            return sudoku;
        },
    },
} satisfies Record<string, InsideVariant>;
