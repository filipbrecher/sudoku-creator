import { Skyscraper } from "../../constraints/line/skyscraper.js";
import { SkyscraperFirstHidden } from "../../constraints/line/skyscraperFirstHidden.js";
import { SkyscraperVisible } from "../../constraints/line/skyscraperVisible.js";
import { XSkyscraperVisible } from "../../constraints/line/xSkyscraperVisible.js";
import { Sudoku } from "../../model/sudoku.js";
import { ClueDisplay, ClueSolve } from "../../model/types.js";
import { OutsideContext, OutsideVariant, emptyClueRegions } from "../variant.js";

function skyscraperVariant(rule: "skyscraper" | "skyscraperVisible" | "skyscraperFirstHidden" | "xSkyscraperVisible", constraint: typeof Skyscraper | typeof SkyscraperVisible | typeof SkyscraperFirstHidden | typeof XSkyscraperVisible): OutsideVariant["add"] {
    return (ctx: OutsideContext): Sudoku => {
        let {sudoku, digitsRepeat, noGivens, ruleFlags, removePriority, regions, diagonalRegions, hintPos, diagonalHintPos, hasHintPos, areForced} = ctx;
        let solve: ClueSolve;
        let display: ClueDisplay | null;
        let skyscraperIsDefault = rule !== "xSkyscraperVisible" && hasHintPos;
        hintPos = rule === "xSkyscraperVisible" ? null : hintPos;
        diagonalHintPos = rule === "xSkyscraperVisible" ? null : diagonalHintPos;

        solve = digitsRepeat ? constraint.solveDigitsRepeat : constraint.solve;
        display = constraint.display;
        sudoku.addClues(regions, {
            solve,
            ruleFlags,
            display,
            isDefault: skyscraperIsDefault,
            isForced: areForced,
            hasHint: true,
            removePriority,
        }, {hintPos});
        sudoku.addClues(diagonalRegions, {
            solve: constraint.solveDigitsRepeat,
            ruleFlags,
            display,
            isDefault: skyscraperIsDefault,
            isForced: areForced,
            hasHint: true,
            removePriority,
        }, {hintPos: diagonalHintPos});
        return emptyClueRegions(sudoku, noGivens, regions, diagonalRegions);
    };
}

export const SkyscraperVariants = {
    skyscraper: {
        placement: "outside",
        names: {en: "skyscraper", cz: "mrakodrapy"},
        add: skyscraperVariant("skyscraper", Skyscraper),
    },

    skyscraperVisible: {
        placement: "outside",
        names: {en: "visible skyscraper", cz: "viditelné mrakodrapy"},
        add: skyscraperVariant("skyscraperVisible", SkyscraperVisible),
    },

    skyscraperFirstHidden: {
        placement: "outside",
        names: {en: "first hidden skyscraper", cz: "první skryté mrakodrapy"},
        canHaveNoGivens: true,
        add: skyscraperVariant("skyscraperFirstHidden", SkyscraperFirstHidden),
    },

    xSkyscraperVisible: {
        placement: "outside",
        names: {en: "X visible skyscraper", cz: "X viditelné mrakodrapy"},
        add: skyscraperVariant("xSkyscraperVisible", XSkyscraperVisible),
    },
} satisfies Record<string, OutsideVariant>;
