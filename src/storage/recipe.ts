import { SudokuError } from "../errors.js";
import { Sudoku } from "../model/sudoku.js";
import { GeneratorNames } from "./generators.js";

// How a puzzle is generated: a generator (by its name in GeneratorNames) and its arguments, which must be JSON.
// Running a recipe again makes another puzzle like it, not the same one.
export type Recipe = {
    generator: string,
    args: unknown[],
};

export class Recipes {
    // the sudoku the recipe's generator makes (null or without a task if it didn't succeed)
    public static run(recipe: Recipe): Sudoku | null {
        if ( !Object.prototype.hasOwnProperty.call(GeneratorNames, recipe.generator)) {
            throw new SudokuError("InvalidArgument", "Recipes.run", `Unknown generator name: ${recipe.generator}`);
        }
        const generator = <(...args: unknown[]) => Sudoku | null>GeneratorNames[<keyof typeof GeneratorNames>recipe.generator];
        return generator(...recipe.args);
    }
}
