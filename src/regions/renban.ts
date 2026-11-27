import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

// The non-touching regions of the renban variant.
export class RenbanRegions {

    public static twoRegionsTouch(masterWidth: number, first: number[], second: number[], canTouchDiagonally: boolean): boolean {
        let vertical = [-masterWidth, 0, masterWidth, 0, -masterWidth, -masterWidth, masterWidth, masterWidth];
        let horizontal = [0, 1, 0, -1, -1, 1, 1, -1];
        let dirCount = canTouchDiagonally ? 4 : 8;
        for (let i = 0; i < first.length; i++) {
            let firstId = first[i];
            for (let j = 0; j < dirCount; j++) {
                let down = vertical[j];
                let right = horizontal[j];
                if (firstId % masterWidth + right < 0 || firstId % masterWidth + right >= masterWidth) {
                    continue;
                }
                if (second.indexOf(firstId + down + right) !== -1) {
                    return true;
                }
            }
        }
        return false;
    }

    private static getNonTouchingRegionsForRegions(masterWidth: number, regions: number[][], canTouchDiagonally: boolean): number[][] {
        ArrayUtils.shuffle(regions);
        let neighbors: number[][] = [];
        for (let i = 0; i < regions.length; i++) {
            neighbors.push([]);
        }
        for (let i = 0; i < regions.length - 1; i++) {
            for (let j = i + 1; j < regions.length; j++) {
                if (RenbanRegions.twoRegionsTouch(masterWidth, regions[i], regions[j], canTouchDiagonally)) {
                    neighbors[i].push(j);
                    neighbors[j].push(i);
                }
            }
        }

        let nonTouchingRegions: number[][] = [];
        let isRegionAvailable: boolean[] = ArrayUtils.createArray1d(regions.length, true);
        for (let i = 0; i < regions.length; i++) {
            if (isRegionAvailable[i]) {
                for (let j = 0; j < neighbors[i].length; j++) {
                    isRegionAvailable[neighbors[i][j]] = false;
                }
                nonTouchingRegions.push(regions[i]);
            }
        }
        return nonTouchingRegions;
    }

    public static getRenbanRegionsForArea(ids: number[], masterWidth: number, minSize: number, maxSize: number, count: number, canTouchDiagonally: boolean = false): number[][] | null {
        if (minSize > maxSize) {
            throw new SudokuError("InvalidArgument", "RenbanRegions.getRenbanRegionsForArea", "minSize can not be bigger than maxSize when generating renban regions");
        }
        let regionCreator = new RegionCreator(ids, masterWidth);
        regionCreator.setRegionConditions(0, 0, true, minSize, minSize, maxSize);
        regionCreator.maxTries = 500;

        let triesLeft = 500;
        while (triesLeft > 0) {
            regionCreator.createNewRegionSizes();
            regionCreator.createNewBoard();
            if (regionCreator.hasBoard) {
                let nonTouchingRegions = RenbanRegions.getNonTouchingRegionsForRegions(masterWidth, regionCreator.regions, canTouchDiagonally);
                while (nonTouchingRegions.length > count) {
                    nonTouchingRegions.pop();
                }
                return nonTouchingRegions;
            }
            triesLeft--;
        }
        return null;
    }
}
