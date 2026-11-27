import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Directions } from "./directions.js";

// Each cell of an area with its neighbors in the given directions.
export class NeighborRegions {

    // for each id gets its neighbors in specified directions(if it has any) and can include the center id as the first id
    public static getNeighborsForIdsOfArea(ids: number[], masterWidth: number, includeOrigin: boolean, directions: number): number[][] {
        if ((directions & ~Directions.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "NeighborRegions.getNeighborsForIdsOfArea", "Invalid directions for neighboring cells: " + directions);
        }
        let dirs = [];
        for (let i = 0; i < 8; i++) {
            if ((directions & (1 << i)) !== 0) {
                dirs.push(1 << i);
            }
        }
        let spacings = [];
        for (let i = 0; i < dirs.length; i++) {
            spacings.push(Directions.getSpacing(masterWidth, dirs[i]));
        }
        let regions: number[][] = [];
        for (let i = 0; i < ids.length; i++) {
            let originId = ids[i];
            let region: number[] = includeOrigin ? [originId] : [];
            for (let j = 0; j < dirs.length; j++) {
                let dir = dirs[j];
                if (originId % masterWidth === 0 && (dir & (Directions.UP_LEFT | Directions.LEFT | Directions.DOWN_LEFT)) !== 0) {
                    continue;
                } else if (originId % masterWidth === masterWidth - 1 && (dir & (Directions.UP_RIGHT | Directions.RIGHT | Directions.DOWN_RIGHT)) !== 0) {
                    continue;
                }
                let nextId = originId + spacings[j];
                if (ArrayUtils.indexOfNumberSorted(ids, nextId) !== -1) {
                    region.push(nextId);
                }
            }
            if (includeOrigin ? (region.length === 1) : (region.length === 0)) {
                continue;
            }
            regions.push(region);
        }
        return regions;
    }
}
