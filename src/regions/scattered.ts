import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { RenbanRegions } from "./renban.js";

// The regions of a "scattered" normal region type.
export class ScatteredRegions {

    public static getScatteredRegionForArea(sortedArea: number[], masterWidth: number, regionSize: number): number[] | null {
        if (regionSize > sortedArea.length) {
            throw new SudokuError("InvalidArgument", "ScatteredRegions.getScatteredRegionForArea", "Can't get a scattered region for area of a smaller size than the region size.");
        }

        let triesLeft = Math.floor(regionSize / sortedArea.length * 100);
        while (triesLeft > 0) {
            triesLeft--;
            let copy = ArrayUtils.deepcopy(sortedArea);
            ArrayUtils.shuffle(copy);

            let scatteredReg: number[] = [];
            while (scatteredReg.length < regionSize) {
                if (copy.length === 0) {
                    break;
                }
                let nextCell = copy.pop();
                if ( !RenbanRegions.twoRegionsTouch(masterWidth, scatteredReg, [nextCell], true)) {
                    scatteredReg.push(nextCell);
                }
                ArrayUtils.sortNumbers(scatteredReg);
            }
            if (scatteredReg.length === regionSize) {
                return scatteredReg;
            }
        }
        return null;
    }
}
