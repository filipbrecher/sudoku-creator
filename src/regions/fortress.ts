import { ArrayUtils } from "../utils/arrayUtils.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";
import { Directions } from "./directions.js";

// The fortress area and its pairs for the fortress variant.
export class FortressRegions {

    // for fortress area, fillInPercent is of a value between 0 a 1;
    private static getFortressAreaForArea(ids: number[], masterWidth: number, fillInPercent: number): number[] | null {
        let regionCreator = new RegionCreator(ids, masterWidth);
        regionCreator.setRegionConditions(0.4, 0, true, 1, 1, 4);
        regionCreator.createNewRegionSizes();
        regionCreator.createNewBoard();
        if ( !regionCreator.hasBoard) {
            return null;
        }
        let regions = regionCreator.regions;
        ArrayUtils.shuffle(regions);
        let leftCellsCount = ids.length;
        let threshold = fillInPercent * leftCellsCount;
        while (threshold < leftCellsCount) {
            if (regions.length === 0) {
                return null;
            }
            leftCellsCount -= regions.pop()!.length;
        }
        let fortressArea: number[] = [];
        for (let i = 0; i < regions.length; i++) {
            for (let j = 0; j < regions[i].length; j++) {
                fortressArea.push(regions[i][j]);
            }
        }
        return fortressArea;
    }

    // return pairs(first cell is the bigger one) and the occupied area
    public static getFortressForArea(ids: number[], masterWidth: number, fillInPercent: number): [[number, number][], number[]] | [null, null] {
        let fortressArea = FortressRegions.getFortressAreaForArea(ids, masterWidth, fillInPercent);
        if (fortressArea === null) {
            return [null, null];
        }
        let spacings = [];
        for (let i = 0; i < 4; i++) {
            spacings.push(Directions.getSpacing(masterWidth, 1 << i));
        }
        ArrayUtils.sortNumbers(fortressArea);
        let pairs: [number, number][] = [];
        for (let i = 0; i < fortressArea.length; i++) {
            let nextId = fortressArea[i];
            for (let i = 0; i < 4; i++) {
                let spacing = spacings[i];
                let dir = 1 << i;
                if (
                    ((dir & Directions.LEFT) !== 0 && nextId % masterWidth === 0) ||
                    ((dir & Directions.RIGHT) !== 0 && nextId % masterWidth === masterWidth - 1)
                ) {
                    continue;
                }
                if (ArrayUtils.indexOfNumberSorted(ids, nextId + spacing) !== -1 &&
                    ArrayUtils.indexOfNumberSorted(fortressArea, nextId + spacing) === -1) {
                    pairs.push([nextId, nextId + spacing]);
                }
            }
        }
        return [pairs, fortressArea]
    }
}
