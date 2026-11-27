import { SudokuError } from "../errors.js";

// Where the hint of a directional region (e.g. a skyscraper) goes: the cell just before its first cell.
export class HintPositions {

    // for example a skyscraper hint, also this assumes that the hint fits on the board
    public static getHintPosForDirectionalRegion(region: number[]): number {
        if (region.length < 2) {
            throw new SudokuError("InvalidArgument", "HintPositions.getHintPosForDirectionalRegion", "Cannot find out a hintPos for a region of size smaller than 2.");
        }
        return 2 * region[0] - region[1];
    }

    public static getHintPosForDirectionalRegions(regions: number[][]): number[] {
        let hintPoss = [];
        for (let i = 0; i < regions.length; i++) {
            hintPoss.push(HintPositions.getHintPosForDirectionalRegion(regions[i]));
        }
        return hintPoss;
    }
}
