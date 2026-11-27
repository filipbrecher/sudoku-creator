import { SudokuError } from "../errors.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

// The cages of the killer variant.
export class KillerRegions {

    public static getKillerRegionsForArea(ids: number[], masterWidth: number, minSize: number, maxSize: number, strictness: number = 0.4): number[][] | null {
        if (minSize > maxSize) {
            throw new SudokuError("InvalidArgument", "KillerRegions.getKillerRegionsForArea", "minSize can not be bigger than maxSize when generating killer regions");
        }
        let regionCreator = new RegionCreator(ids, masterWidth);
        regionCreator.setRegionConditions(strictness, 0, true, minSize, minSize, maxSize);
        regionCreator.maxTries = 500;

        let triesLeft = 500;
        while (triesLeft > 0) {
            regionCreator.createNewRegionSizes();
            regionCreator.createNewBoard();
            if (regionCreator.hasBoard) {
                return regionCreator.regions;
            }
            triesLeft--;
        }
        return null;
    }
}
