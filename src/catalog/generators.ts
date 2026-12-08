import type { GeneratorNames } from "../storage/generators.js";

// What the arguments of each generator (storage/generators.ts) are, so an editor can make a form for a recipe and
// check one (checkArgs). Arguments are positional; an optional one may be left out at the end (it gets its default).
export type Param = {
    name: string;
    optional?: boolean; // may be left out (the generator has a default)
    nullable?: boolean; // may be null (the generator chooses)
} & (
    | {type: "integer", min?: number, max?: number, values?: number[]}
    | {type: "boolean"}
    | {type: "text", values?: string[]}
    | {type: "variant", placement: "inside" | "outside" | null, allowNone: boolean} // a variant's name ("none": no variant)
    | {type: "variants"} // a variant's name or a list of them
    | {type: "solveName"} // a solve's name from storage/registry.ts
    | {type: "displayName"} // a display's name from storage/registry.ts
    | {type: "numbers"} // n: the numbers 1 to n, or a list of the numbers
    | {type: "binary"} // numbers as bits: bit 0 is number 1 (e.g. 3 = 0b11: 1 and 2)
    | {type: "cellValues"} // per cell, a number as bits or null
    | {type: "cellLists"} // lists of cell ids
    | {type: "levels"} // strategy levels (see engine/levels.ts)
    | {type: "levelsList"}
    | {type: "givens"} // a maximum count, or {min, max} (either may be null)
    | {type: "object", fields: Param[]}
);

export type GeneratorDescription = {label: string, params: Param[]};

const int = (name: string, more: Partial<Param> = {}): Param => <Param>{name, type: "integer", min: 1, ...more};
const bool = (name: string, more: Partial<Param> = {}): Param => <Param>{name, type: "boolean", ...more};
const sizes = (...values: number[]): Param => ({name: "size", type: "integer", values});
const REGION_TYPES = ["none", "region", "irregular", "scattered"];
const SIZE_AND_BOXES = [int("size"), int("width", {optional: true, nullable: true}),
    int("subHeight", {optional: true, nullable: true}), int("subWidth", {optional: true, nullable: true})];

export const GeneratorDescriptions = {
    "testing.idBackground": {label: "Empty grid with cell ids", params: SIZE_AND_BOXES},
    "testing.onlyOutline": {label: "Empty grid", params: SIZE_AND_BOXES},
    "basic": {label: "Sudoku with variants", params: [{name: "options", type: "object", fields: [
        int("size"),
        {name: "binarySize", type: "numbers", optional: true, nullable: true},
        {name: "variants", type: "variants", optional: true, nullable: true},
        {name: "regionType", type: "text", values: REGION_TYPES},
        int("subHeight", {optional: true, nullable: true}),
        int("subWidth", {optional: true, nullable: true}),
        bool("noGivens", {optional: true, nullable: true}),
        bool("outsideCluesAreForced", {optional: true, nullable: true}),
        bool("diagonalOutsideClues", {optional: true, nullable: true}),
        int("solutionTries", {optional: true, nullable: true}),
        {name: "givens", type: "givens", optional: true, nullable: true},
        {name: "levels", type: "levels", optional: true, nullable: true},
        {name: "require", type: "levelsList", optional: true, nullable: true},
    ]}]},
    "normal.withSetGivens": {label: "Sudoku with set givens", params: [
        int("size"), {name: "fullBinary", type: "binary"}, int("subHeight"), int("subWidth"), bool("isDiagonal"), bool("taskRequire"),
        {name: "taskDefaults", type: "cellValues"},
    ]},
    "normal.irregularBySolutionCount": {label: "Irregular sudoku by solution count", params: [int("size"), int("solutionCount", {optional: true})]},
    "samurai.custom": {label: "Samurai", params: [int("sudokuRows", {optional: true}), int("sudokuColumns", {optional: true})]},
    "mashup.clones6_s": {label: "Clones 6", params: []},
    "mashup.killer6_s": {label: "Killer 6", params: []},
    "mashup.clump19x19": {label: "Clump 19x19", params: []},
    "mashup.clump25x19": {label: "Clump 25x19", params: []},
    "mashup.threeSideBySide6x6": {label: "Three 6x6 side by side", params: [
        {name: "variant1", type: "variant", placement: "inside", allowNone: true},
        {name: "variant2", type: "variant", placement: "inside", allowNone: true},
        {name: "variant3", type: "variant", placement: "inside", allowNone: true},
        {name: "pairSolve", type: "solveName"},
        {name: "pairDisplay", type: "displayName"},
        {name: "variantName", type: "text"},
    ]},
    "fourConnected.random6666": {label: "Four connected 6x6", params: [{name: "glue", type: "text", optional: true, nullable: true}]},
    "nonstandard.duodoku": {label: "Duodoku", params: [int("size"), bool("hasRegions"),
        int("subHeight", {optional: true, nullable: true}), int("subWidth", {optional: true, nullable: true})]},
    "nonstandard.multidimensional": {label: "Multidimensional", params: [int("size"), {name: "dimensions", type: "integer", values: [3, 4]},
        bool("diagonal", {optional: true}), bool("doDoubles", {optional: true})]},
    "nonstandard.shifted": {label: "Shifted", params: [sizes(4, 6, 8, 9)]},
    "nonstandard.parquet": {label: "Parquet", params: [sizes(4, 6, 9), bool("hintsInBig", {optional: true})]},
    "nonstandard.parquetOther66": {label: "Parquet (other 6x6)", params: [bool("hintsInBig", {optional: true})]},
    "nonstandard.halvedSquares": {label: "Halved squares", params: [sizes(4, 6, 8), bool("hintsInHalved", {optional: true})]},
    "nonstandard.splitSquares": {label: "Split squares", params: [sizes(4, 6)]},
    "nonstandard.splitSquaresEverywhere": {label: "Split squares everywhere", params: [sizes(4, 6)]},
    "nonstandard.lowerUpperEstimate": {label: "Lower or upper estimate", params: [int("size"), {name: "regionType", type: "text", values: REGION_TYPES},
        int("subHeight"), int("subWidth"), bool("isUpper"), bool("displayLimit", {optional: true})]},
    "nonstandard.disjointGroups": {label: "Disjoint groups", params: [sizes(4, 6, 8, 9)]},
    "nonstandard.nonconsecutiveSpiral": {label: "Nonconsecutive spiral", params: [int("size")]},
    "nonstandard.doubleSkyscraper": {label: "Double skyscraper", params: [int("size"), int("maxHints", {optional: true})]},
    "nonstandard.suguru": {label: "Suguru", params: [int("height"), int("width"), int("minSize"), int("maxSize"), int("tries"),
        bool("doBlob", {optional: true})]},
    "nonstandard.mokunarabe": {label: "Mokunarabe", params: [int("height"), int("width"),
        {name: "type", type: "text", values: ["sanmoku", "yonmoku", "gomoku"]},
        bool("doOrthogonal", {optional: true}), bool("doDiagonal", {optional: true}), {name: "fullBinary", type: "binary", optional: true}]},
    "nonstandard.japaneseArrows": {label: "Japanese arrows", params: [int("height"), int("width"), int("tries"),
        int("maxBinaries", {optional: true}), int("minNumber", {optional: true})]},
    "figural.fish12x12": {label: "Fish 12x12", params: []},
    "skyscraper.renbanRegionsInHintsRecursion66region23": {label: "Skyscraper with renban regions in the hints", params: []},
    "xSkyscraperVisible.noClues77IrregularRegionDiagonalBruteforce": {label: "X skyscraper visible 7x7, irregular, diagonal", params: []},
    "xSkyscraperVisible.noClues66IrregularRegion": {label: "X skyscraper visible 6x6, irregular", params: []},
    "nonconsecutive.byLines99region33": {label: "Nonconsecutive by lines", params: [{name: "lines", type: "cellLists"}]},
    "consecutive.line66region23": {label: "Consecutive line 6x6", params: []},
    "consecutive.line99region33": {label: "Consecutive line 9x9", params: []},
    "palindrome.longestTry66region23": {label: "Longest palindrome 6x6", params: []},
    "palindrome.longLong66region23": {label: "Long long palindromes 6x6", params: []},
    "palindrome.long66region23": {label: "Long palindromes 6x6", params: []},
    "palindrome.long99region33": {label: "Long palindromes 9x9", params: []},
    "killer.noClues99IrregularRegion": {label: "Killer 9x9 without givens, irregular", params: []},
    "killer.noClues99region33": {label: "Killer 9x9 without givens", params: []},
    "killer.customDonut99region33": {label: "Killer donut 9x9", params: []},
    "killer.customHoles99region33": {label: "Killer with holes 9x9", params: []},
} satisfies Record<keyof typeof GeneratorNames, GeneratorDescription>;

// the names an argument can refer to
export type KnownNames = {variants: {name: string, placement: "inside" | "outside"}[], solves: string[], displays: string[]};

// what is wrong with these arguments of a generator, one problem per entry (none: they fit)
export function checkArgs(description: GeneratorDescription, args: unknown[], known: KnownNames): string[] {
    const problems: string[] = [];
    if (args.length > description.params.length) {
        problems.push(`${args.length} arguments, but it takes ${description.params.length}`);
    }
    description.params.forEach((param, i) => checkValue(param, args[i], i >= args.length, param.name, known, problems));
    return problems;
}

function checkValue(param: Param, value: unknown, missing: boolean, where: string, known: KnownNames, problems: string[]): void {
    if (missing || value === undefined) {
        if ( !param.optional) {
            problems.push(`${where} is missing`);
        }
        return;
    }
    if (value === null) {
        if ( !param.nullable) {
            problems.push(`${where} can't be null`);
        }
        return;
    }
    const isInteger = (x: unknown) => typeof x === "number" && Number.isInteger(x);
    const fail = (what: string) => problems.push(`${where} must be ${what}`);
    switch (param.type) {
        case "integer":
            if ( !isInteger(value)) {
                fail("a whole number");
            } else if (param.values !== undefined && param.values.indexOf(<number>value) === -1) {
                fail(`one of ${param.values.join(", ")}`);
            } else if ((param.min !== undefined && <number>value < param.min) || (param.max !== undefined && <number>value > param.max)) {
                fail(`from ${param.min ?? "-"} to ${param.max ?? "-"}`);
            }
            break;
        case "boolean":
            if (typeof value !== "boolean") {
                fail("true or false");
            }
            break;
        case "text":
            if (typeof value !== "string") {
                fail("a text");
            } else if (param.values !== undefined && param.values.indexOf(value) === -1) {
                fail(`one of ${param.values.join(", ")}`);
            }
            break;
        case "variant":
            if ( !(param.allowNone && value === "none") && !known.variants.some(variant => variant.name === value && (param.placement === null || variant.placement === param.placement))) {
                fail(`the name of ${param.placement === null ? "a" : "an " + param.placement} variant`);
            }
            break;
        case "variants": {
            const names = Array.isArray(value) ? value : [value];
            if ( !names.every(name => known.variants.some(variant => variant.name === name))) {
                fail("a variant's name or a list of them");
            }
            break;
        }
        case "solveName":
            if (typeof value !== "string" || known.solves.indexOf(value) === -1) {
                fail("a solve's name");
            }
            break;
        case "displayName":
            if (typeof value !== "string" || known.displays.indexOf(value) === -1) {
                fail("a display's name");
            }
            break;
        case "numbers":
            if ( !(isInteger(value) && <number>value >= 1) && !(Array.isArray(value) && value.length > 0 && value.every(x => isInteger(x) && x >= 1))) {
                fail("a count of numbers or a list of the numbers");
            }
            break;
        case "binary":
            if ( !isInteger(value) || <number>value < 0) {
                fail("numbers as bits");
            }
            break;
        case "cellValues":
            if ( !Array.isArray(value) || !value.every(x => x === null || isInteger(x))) {
                fail("a list of cell values (numbers as bits or null)");
            }
            break;
        case "cellLists":
            if ( !Array.isArray(value) || !value.every(list => Array.isArray(list) && list.every(x => isInteger(x) && x >= 0))) {
                fail("lists of cell ids");
            }
            break;
        case "levels":
            if (typeof value !== "object" || Array.isArray(value)) {
                fail("strategy levels");
            }
            break;
        case "levelsList":
            if ( !Array.isArray(value) || !value.every(x => typeof x === "object" && x !== null && !Array.isArray(x))) {
                fail("a list of strategy levels");
            }
            break;
        case "givens":
            if ( !isInteger(value) && !(typeof value === "object" && !Array.isArray(value))) {
                fail("a count or {min, max}");
            }
            break;
        case "object": {
            if (typeof value !== "object" || Array.isArray(value)) {
                fail("an object");
                break;
            }
            const record = <Record<string, unknown>>value;
            for (const key in record) {
                if ( !param.fields.some(field => field.name === key)) {
                    problems.push(`${where}.${key} isn't an option`);
                }
            }
            for (const field of param.fields) {
                checkValue(field, record[field.name], !(field.name in record), `${where}.${field.name}`, known, problems);
            }
            break;
        }
    }
}
