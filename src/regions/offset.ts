import { ArrayUtils } from "../utils/arrayUtils.js";

// The regions of the offset variant.
export class OffsetRegions {

    public static getOffsetRegionsForArea(ids: number[], masterWidth: number, fillInPercent: number): number[][] {
        let regions: number[][] = [];
        let idsToTry = ArrayUtils.createArray1dIncremented(ids.length, 0, 1);
        ArrayUtils.shuffle(idsToTry);
        let i = -1;
        while (fillInPercent > regions.length / ids.length && i !== idsToTry.length - 1) {
            i++;
            let nextId = ids[idsToTry[i]];
            if (nextId % masterWidth === masterWidth - 1) {
                continue;
            }
            if (ArrayUtils.indexOfNumberSorted(ids, nextId + 1) === -1) {
                continue;
            }
            let region: number[] = [nextId, nextId + 1];
            let nextRowId = (Math.floor(nextId / masterWidth) + 1) * masterWidth;
            let j = 0;
            let k = 0;
            while (j < ids.length && k < masterWidth) {
                if (ids[j] > nextRowId + k) {
                    k++;
                } else if (ids[j] < nextRowId + k) {
                    j++;
                } else {
                    region.push(nextRowId + k);
                    j++;
                    k++;
                }
            }
            if (region.length > 2) {
                regions.push(region);
            }
        }
        return regions;
    }
}
