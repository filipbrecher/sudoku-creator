import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Directions } from "./directions.js";
import { LineRegions } from "./lines.js";

// Pyramids: three cells, first one is the tip, then two cells in the next directions to the specified direction.
export class PyramidRegions {

    // size === floor count
    public static getPyramidTriplesForArea(ids: number[], masterWidth: number, size: number, direction: number = Directions.DOWN): number[][] {
        if (BinaryUtils.countBits32(direction) !== 1 || (direction & ~Directions.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "PyramidRegions.getPyramidTriplesForArea", "Invalid single direction for pyramid pairs: " + direction);
        }
        size -= 1;
        let neighboringDirs = [Directions.getNextDir(direction, true), Directions.getNextDir(direction, false)];
        let spacings = [Directions.getSpacing(masterWidth, neighboringDirs[0]), Directions.getSpacing(masterWidth, neighboringDirs[1])];
        let shuffledIndexes = ArrayUtils.createArray1dIncremented(ids.length, 0, 1);
        ArrayUtils.shuffle(shuffledIndexes);
        while (shuffledIndexes.length !== 0) {
            let triples: number[][] = [];
            let topId = ids[shuffledIndexes.pop()!];
            let goesOut = false;
            for (let i = 0; i < 2; i++) {
                let dir = neighboringDirs[i];
                if (
                    (topId + size * spacings[i] < ids[0]) || (topId + size * spacings[i] > ids[ids.length - 1]) ||
                    ((dir & (Directions.UP_LEFT | Directions.LEFT | Directions.DOWN_LEFT)) !== 0 && topId % masterWidth < size) ||
                    ((dir & (Directions.UP_RIGHT | Directions.RIGHT |Directions.DOWN_RIGHT)) !== 0 && topId % masterWidth + 1 > masterWidth - size)
                ) {
                    goesOut = true;
                    break;
                }
            }
            if (goesOut) {
                continue;
            }
            let startIds = [topId];
            let isPossible = true;
            for (let i = 0; i < size; i++) {
                let nextRowIds: number[] = [];
                for (let j = 0; j < startIds.length; j++) {
                    let triple: number[] = [startIds[j]];
                    for (let k = 0; k < 2; k++) {
                        let id = startIds[j] + spacings[k];
                        if (ArrayUtils.indexOfNumberSorted(ids, id) === -1) {
                            isPossible = false;
                            break;
                        } else {
                            triple.push(id);
                        }
                        if (k === 0 || j === startIds.length - 1) {
                            nextRowIds.push(id);
                        }
                    }
                    if ( !isPossible) {
                        break;
                    }
                    triples.push(triple);
                }
                if ( !isPossible) {
                    break;
                }
                startIds = nextRowIds;
            }
            if (isPossible) {
                return triples;
            }
        }
        return [];
    }

    // gets triples of multiple pyramids for an area
    public static getPyramidsForArea(ids: number[], masterWidth: number, minSize: number, maxSize: number, count: number, directions: number): number[][] {
        if ((directions & ~Directions.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "PyramidRegions.getPyramidsForArea", "Invalid directions for pyramid pairs: " + directions);
        }
        let triples: number[][] = [];
        let freeIds = ids;
        let isIdFree = ArrayUtils.createArray1d(ids.length, true);
        let triesLeft = 1000;
        while (count > 0 && triesLeft > 0) {
            triesLeft--;
            let size = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
            let direction = BinaryUtils.getRandomBit(directions);
            let nextTriples = PyramidRegions.getPyramidTriplesForArea(freeIds, masterWidth, size, direction);
            if (nextTriples.length === 0) {
                continue;
            } else {
                for (let i = 0; i < nextTriples.length; i++) {
                    triples.push(nextTriples[i]);
                }
            }
            count--;
            if (count > 0) {
                for (let i = 0; i < nextTriples.length; i++) {
                    for (let j = 0; j < 3; j++) {
                        let nbIndexes = LineRegions.getNbIndexesByDirections(ids, true, masterWidth, nextTriples[i][j], Directions.ALL_DIRS_8);
                        for (let k = 0; k < nbIndexes.length; k++) {
                            isIdFree[nbIndexes[k]] = false;
                        }
                    }
                }
                let newFreeIds = [];
                for (let i = 0; i < ids.length; i++) {
                    if (isIdFree[i]) {
                        newFreeIds.push(ids[i]);
                    }
                }
                freeIds = newFreeIds;
            }
        }
        return triples;
    }
}
