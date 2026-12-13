import type { Catalog } from "../catalog/catalog.js";
import type { VariantOptions } from "../engine/variantRequest.js";
import type { HintValues } from "../model/types.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";
import type { EditScope, Editing } from "./puzzle.js";

// What the parts of Clues mode (clueMode.ts, clueList.ts, clueProperties.ts) share.

// what the editor lets Clues mode do
export interface ClueHost {
    readonly file: PuzzleFile;
    readonly version: number; // changes with every change of the file
    readonly selection: number[];
    select(cells: number[]): void;
    // changes the file; scope says what it touches (see EditScope: what goes of a built solution); apply returns
    // what is wrong, if it can't change it. Returns whether the file changed.
    edit(apply: (file: PuzzleFile) => string | null | void, scope: EditScope, key?: string): boolean;
    setStatus(text: string, error?: boolean): void;
    refresh(): void; // the overlay and the info panels
    // the hint of every clue for the puzzle's solution, if the engine has worked them out yet (see
    // engine/solutionHints.ts); null: no solution, or not known yet
    knownSolutionHints(): HintValues[] | null;
    // the file with a variant's clues added on an area (by the engine), or what went wrong
    addVariant(file: PuzzleFile, variant: string, area: number[], options: VariantOptions): Promise<{file: PuzzleFile, added: number, problem: string | null}>;
}

// a selected thing of the list
export type Item = {kind: "clue" | "group" | "display" | "number", index: number}; // number: a number display

// what the list and the properties panel of Clues mode see of it
export interface ClueView {
    readonly host: ClueHost;
    readonly file: PuzzleFile;
    readonly catalog: Catalog; // (set before anything is drawn)
    readonly item: Item | null; // the selected clue, group or display
    readonly side: Editing; // what is edited: the rules, what guides the builder, or the task
    readonly editing: (Item & {before: number[]}) | null; // changing the cells (or area) of an item
    readonly open: Set<string>; // the open parts of the list
    toggleItem(item: Item): void;
    toggleInTask(index: number, on: boolean): void;
    startCells(item: Item, cells: number[]): void;
    applyCells(): void;
    cancelCells(): void;
    deleteItem(): void;
    edit(apply: (file: PuzzleFile) => string | null, scope: EditScope): void; // an edit whose problem is shown
    render(): void;
    cellsText(cells: number[]): string;
}

// a clue type's label (or its name, if the catalog doesn't know it)
export function label(catalog: Catalog, name: string): string {
    return catalog.clueTypes.find(type => type.constraint === name)?.label ?? name;
}

// cells as text: r1c2 r1c3, or the first and last of more than four
export function cellsText(file: PuzzleFile, cells: number[]): string {
    const width = file.definition.width;
    const position = (id: number) => `r${Math.floor(id / width) + 1}c${id % width + 1}`;
    return cells.length <= 4 ? cells.map(position).join(" ") : `${position(cells[0])} … ${position(cells[cells.length - 1])} (${cells.length})`;
}
