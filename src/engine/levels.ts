import { NormalLevels } from "../constraints/region/normal.js";

// Strategy levels. Each axis is a list of levels from the easiest to the hardest, with the level used when nothing
// sets it. An axis that only some constraints read is declared by the constraint that owns it (e.g. NormalLevels).
// Values in "internal" can be used by the code, but are not levels of difficulty (they are not in the order).
export const LevelAxes = {
    solver: {order: ["baby", "child", "normal", "bruteforce"], default: "normal"}, // how the Solver passes the board to the clues
    clueInput: {order: ["solved", "all"], default: "all"}, // "solved": a clue only sees the cells that are solved
    clueOutput: {order: ["solved", "all"], default: "all"}, // "solved": a clue only writes the cells it solves completely
    ...NormalLevels,
} as const;

type Axes = typeof LevelAxes;
export type LevelAxis = keyof Axes;
type AxisValue<A extends LevelAxis> = Axes[A]["order"][number] | (Axes[A] extends {internal: readonly (infer I)[]} ? I : never);

// levels set by a sudoku or a clue; an axis that isn't set gets its level from elsewhere (see resolveLevels)
export type Levels = { [A in LevelAxis]?: AxisValue<A> };
// the levels a clue is solved with: every axis has a level
export type ResolvedLevels = { [A in LevelAxis]: AxisValue<A> };

const AXES = <LevelAxis[]>Object.keys(LevelAxes);

// each axis: the sudoku's level, otherwise the clue's level, otherwise the axis default
export function resolveLevels(sudokuLevels: Levels, clueLevels: Levels): ResolvedLevels {
    const resolved: {[axis: string]: string} = {};
    for (const axis of AXES) {
        resolved[axis] = sudokuLevels[axis] ?? clueLevels[axis] ?? LevelAxes[axis].default;
    }
    return <ResolvedLevels>resolved;
}

// the level of one axis for a sudoku (no clue levels)
export function levelOf<A extends LevelAxis>(levels: Levels, axis: A): AxisValue<A> {
    return <AxisValue<A>>(levels[axis] ?? LevelAxes[axis].default);
}
