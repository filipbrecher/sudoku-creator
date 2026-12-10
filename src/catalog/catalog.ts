import { DisplayNames, NumberDisplayNames, SolveNames } from "../storage/registry.js";
import { LevelAxes } from "../engine/levels.js";
import { Variants } from "../variants/index.js";
import { ClueType, clueTypes } from "./clueTypes.js";
import { DisplayShape, DisplayShapes, HINT_CELL_DISPLAYS } from "./displays.js";
import { GeneratorDescriptions, KnownNames, Param } from "./generators.js";
import { PatternName, Patterns, PatternShape } from "./patterns.js";

// Everything an editor needs to know about what it can put into a puzzle, as plain data (the engine's catalog
// request): the clue types, the displays and their shapes, the placement patterns of groups, the generators and
// their arguments, the variants (which the generators take by name), and the strategy levels (see engine/levels.ts).
export type Catalog = {
    clueTypes: ClueType[];
    displays: {name: string, shape: DisplayShape, needsHintCell: boolean}[]; // (needsHintCell: see HINT_CELL_DISPLAYS)
    numberDisplays: string[];
    patterns: {name: string, label: string, shape: PatternShape}[];
    generators: {name: string, label: string, params: Param[]}[];
    variants: {name: string, label: string, placement: "inside" | "outside", canHaveNoGivens: boolean}[];
    solves: string[]; // every solve's name (a clue type's name, or that + ".digitsRepeat")
    levels: {axis: string, order: string[], default: string}[]; // each axis: its levels, easiest first
};

export function catalog(): Catalog {
    return {
        clueTypes: clueTypes(),
        displays: Object.keys(DisplayNames).map(name => ({name, shape: DisplayShapes[<keyof typeof DisplayShapes>name],
            needsHintCell: HINT_CELL_DISPLAYS.indexOf(name) !== -1})),
        numberDisplays: Object.keys(NumberDisplayNames),
        patterns: (<PatternName[]>Object.keys(Patterns)).map(name => ({name, label: Patterns[name].label, shape: Patterns[name].shape})),
        generators: Object.keys(GeneratorDescriptions).map(name => ({name, ...GeneratorDescriptions[<keyof typeof GeneratorDescriptions>name]})),
        variants: Object.keys(Variants.all).map(name => {
            const variant = Variants.all[<keyof typeof Variants.all>name];
            return {name, label: variant.names.en, placement: variant.placement, canHaveNoGivens: Variants.canHaveNoGivens(name)};
        }),
        solves: Object.keys(SolveNames),
        levels: Object.keys(LevelAxes).map(axis => {
            const levels = LevelAxes[<keyof typeof LevelAxes>axis];
            return {axis, order: [...levels.order], default: levels.default};
        }),
    };
}

// the names a generator's arguments can refer to (see checkArgs)
export function knownNames(): KnownNames {
    const all = catalog();
    return {variants: all.variants, solves: all.solves, displays: all.displays.map(display => display.name)};
}
