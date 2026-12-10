import { GreaterThanOrEqual } from "../../constraints/pair/greaterThanOrEqual.js";
import { Normal } from "../../constraints/region/normal.js";
import { Builder } from "../../engine/builder.js";
import { Sudoku } from "../../model/sudoku.js";
import { FortressRegions } from "../../regions/fortress.js";
import { InsideVariant, VariantContext, retry } from "../variant.js";

export const FortressVariants = {
    fortress: {
        placement: "inside",
        names: {en: "fortress", cz: "pevnosti"},
        requiresSolution: true,
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, levels} = ctx;
            sudoku.updateBuilderTries(5, 2, 10);
            [sudoku] = retry(sudoku, Math.floor((1.6)**(area.length**0.5) * 2) + 1, "solution", "fortress creation", sudoku => {
                let fortressArea: number[] | null;
                let fortressPairs: [number, number][] | null;
                [fortressPairs, fortressArea] = FortressRegions.getFortressForArea(area, sudoku.width, 0.4);
                if (fortressPairs === null || fortressArea === null) {
                    return;
                }
                sudoku.addCustomDisplay(Normal.displayGreyBackground, fortressArea);
                sudoku.addClues(fortressPairs, {
                    solve: GreaterThanOrEqual.solve,
                    levels,
                    isDefault: true,
                    isForced: true,
                    hasHint: true,
                    defaultHintValues: [1],
                });
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
            });
            return sudoku;
        },
    },
} satisfies Record<string, InsideVariant>;
