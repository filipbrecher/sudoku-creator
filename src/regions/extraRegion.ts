import { ArrayUtils } from "../utils/arrayUtils.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";
import { Shapes } from "./shapes.js";

// The regions of the extra region variant (regions that aren't a subregion of a normal region).
export class ExtraRegions {

    // onesCount is the number of one-sized regions that should be removed after region generation, return -1 for error
    public static setRegCreatorRegionSizes(regCreator: RegionCreator, cellCount: number, minSize: number, maxSize: number, fillInPercent: number): number {
        regCreator.forcedRegionSizes = null;

        let sizes: number[] = [];
        let cellsLeft: number = cellCount;
        let triesLeft = cellCount * 10;
        while (triesLeft > 0) {
            triesLeft--;

            regCreator.createNewRegionSizes();
            sizes = regCreator.regionSizes;
            ArrayUtils.shuffle(sizes);
            cellsLeft = cellCount;
            while (cellsLeft / cellCount > fillInPercent && sizes.length > 0) {
                cellsLeft -= sizes.pop()!;
            }
            if (sizes.length > 0) {
                break;
            }
            fillInPercent += 0.05;
        }
        if (sizes.length === 0) {
            return -1;
        }

        let onesCount = cellCount - cellsLeft;
        regCreator.forcedRegionSizes = ArrayUtils.createArray1d(onesCount, 1).concat(sizes);
        regCreator.createNewRegionSizes();

        return onesCount;
    }

    public static getExtraRegionsForArea(
        ids: number[], masterWidth: number, normalRegions: number[][], minSize: number, maxSize: number, fillInPercent: number, allowSubregions: boolean
    ): number[][] {
        let regCreator = new RegionCreator(ids, masterWidth);
        regCreator.setRegionConditions(0, 0, true, minSize, minSize, maxSize);

        let triesLeft = 100;
        while (triesLeft > 0) {
            triesLeft--;

            let onesCount = ExtraRegions.setRegCreatorRegionSizes(regCreator, ids.length, minSize, maxSize, fillInPercent);
            if (onesCount === -1) {
                continue;
            }

            let secondTriesLeft = 100;
            let regions: number[][] = [];
            while (secondTriesLeft > 0) {
                secondTriesLeft--;

                regCreator.createNewBoard();
                if ( !regCreator.hasBoard) {
                    continue;
                }

                regions = regCreator.regions;
                if (allowSubregions) {
                    break;
                }
                let doBreak = true;
                for (let i = 0; i < regions.length; i++) {
                    if (Shapes.isRegionSubregion(normalRegions, regions[i])) {
                        doBreak = false;
                        break;
                    }
                }
                if (doBreak) {
                    break;
                }
            }
            if (regions.length === 0) {
                continue;
            }

            let finalRegions: number[][] = [];
            ArrayUtils.shuffle(regions);
            for (let i = 0; i < regions.length; i++) {
                if (regions[i].length === 1 && onesCount > 0) {
                    onesCount--;
                    continue;
                }
                finalRegions.push(regions[i]);
            }
            return finalRegions;
        }
        return [];
    }
}
