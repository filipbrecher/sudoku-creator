import { Anti } from "../../constraints/pair/anti.js";
import { AntiAnti } from "../../constraints/pair/antiAnti.js";
import { Sudoku } from "../../model/sudoku.js";
import { SudokuUtils } from "../../model/sudokuUtils.js";
import { Pairs } from "../../regions/pairs.js";
import { Shapes } from "../../regions/shapes.js";
import { InsideVariant, VariantContext, emptyClueRegions } from "../variant.js";

type AntiName = "antiferz" | "antiking" | "antiknight" | "anticamel" | "antignu" | "antielephant"
    | "antikangaroo" | "antigiraffe" | "antizebra" | "antibison" | "antiantelope" | "antiwizard";

function antiPiece(name: AntiName): InsideVariant["add"] {
    return (ctx: VariantContext): Sudoku => {
        let {sudoku, area, normalRegions, digitsRepeat, noGivens} = ctx;
        let regions: number[][] = [];
        let variant = name.slice(4);
        regions = Pairs.getPairsForVariantForArea(area, sudoku.width, Pairs.PAIR_VARIANTS[variant]);
        SudokuUtils.addAntiPairs(
            sudoku, normalRegions, digitsRepeat,
            Anti.solve,
            regions
        );
        return emptyClueRegions(sudoku, noGivens, regions);
    };
}

export const AntiVariants = {
    antiferz: {
        placement: "inside",
        names: {en: "antiferz", cz: "antiferz"},
        add: antiPiece("antiferz"),
    },

    antiking: {
        placement: "inside",
        names: {en: "antiking", cz: "antiking"},
        add: antiPiece("antiking"),
    },

    antiknight: {
        placement: "inside",
        names: {en: "antiknight", cz: "antiknight"},
        add: antiPiece("antiknight"),
    },

    anticamel: {
        placement: "inside",
        names: {en: "anticamel", cz: "anticamel"},
        add: antiPiece("anticamel"),
    },

    antignu: {
        placement: "inside",
        names: {en: "antignu", cz: "antignu"},
        add: antiPiece("antignu"),
    },

    antielephant: {
        placement: "inside",
        names: {en: "antielephant", cz: "antielephant"},
        add: antiPiece("antielephant"),
    },

    antikangaroo: {
        placement: "inside",
        names: {en: "antikangaroo", cz: "antikangaroo"},
        add: antiPiece("antikangaroo"),
    },

    antigiraffe: {
        placement: "inside",
        names: {en: "antigiraffe", cz: "antigiraffe"},
        add: antiPiece("antigiraffe"),
    },

    antizebra: {
        placement: "inside",
        names: {en: "antizebra", cz: "antizebra"},
        add: antiPiece("antizebra"),
    },

    antibison: {
        placement: "inside",
        names: {en: "antibison", cz: "antibison"},
        add: antiPiece("antibison"),
    },

    antiantelope: {
        placement: "inside",
        names: {en: "antiantelope", cz: "antiantelope"},
        add: antiPiece("antiantelope"),
    },

    antiwizard: {
        placement: "inside",
        names: {en: "antiwizard", cz: "antiwizard"},
        add: antiPiece("antiwizard"),
    },

    antiAntiknight: {
        placement: "inside",
        names: {en: "anti-antiknight", cz: "anti-antiknight"},
        add(ctx: VariantContext): Sudoku {
            let {sudoku, area, noGivens, levels} = ctx;
            let regions: number[][] = [];
            Pairs.ANTI_ANTIKNIGHT_LINES.forEach(line => {
                regions = Shapes.getUnsortedRegionsForArea(area, sudoku.width, line).concat(regions);
            });
            sudoku.addClues(regions, {
                solve: AntiAnti.solve,
                levels,
                isDefault: true,
                isForced: true,
            });
            return emptyClueRegions(sudoku, noGivens, regions);
        },
    },
} satisfies Record<string, InsideVariant>;
