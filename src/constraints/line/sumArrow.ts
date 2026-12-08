import { ResolvedLevels } from "../../engine/levels.js";
import { HintValues } from "../../model/types.js";
import { Display } from "../../rendering/display.js";
import { Frame } from "../../rendering/frame.js";
import { HintFormats } from "../hintFormat.js";
import { Killer } from "../region/killer.js";

// the hint (in the circle) is the sum of the arrow's cells (Killer's logic)
export const SumArrow = {
    hint: HintFormats.positive,
    solve(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Killer.logic.solve(binaries, fullBinary, hintValues, solveType, false);
    },
    solveDigitsRepeat(levels: ResolvedLevels, binaries: number[], fullBinary: number, hintValues: number[] | null, solveType: number): HintValues {
        return Killer.logic.solve(binaries, fullBinary, hintValues, solveType, true);
    },

    display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        Display.clue.displayArrow(frame, region, hintValues, hintPos);
    },
};
