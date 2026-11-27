import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Directions } from "./directions.js";

// Lines: continuous strips of cells that can turn by the given angles (TURNABILITY), e.g. thermometers and arrows.
export class LineRegions {

    public static TURNABILITY = {
        _0: 1,
        _45: 2,
        _90: 1 << 2,
        _135: 1 << 3,
        all: (1 << 4) - 1,
    }

    // return indexes of elements of the input array
    public static getNbIndexesByDirections(sortedArray: number[], isAvailable: (boolean[] | true), masterWidth: number, originValue: number, directions: number): number[] {
        let neighbors: number[] = [];
        for (let i = 0; i < 8; i++) {
            let dir = 1 << i;
            if ((directions & dir) === 0) {
                continue;
            }
            let spacing = Directions.getSpacing(masterWidth, dir);
            let newValue = originValue + spacing;
            if ((dir & (Directions.RIGHT | Directions.UP_RIGHT | Directions.DOWN_RIGHT)) !== 0 && originValue % masterWidth === masterWidth - 1) {
                continue;
            } else if ((dir & (Directions.LEFT | Directions.UP_LEFT | Directions.DOWN_LEFT)) !== 0 && originValue % masterWidth === 0) {
                continue;
            }

            let id = ArrayUtils.indexOfNumberSorted(sortedArray, newValue);
            if (id !== -1 && (isAvailable === true || isAvailable[id])) {
                neighbors.push(id);
            }
        }
        return neighbors;
    }

    public static getLineForArea(ids: number[], masterWidth: number, turnability: number, length: number): number[] {
        if ((turnability & 15) === 0) {
            throw new SudokuError("InvalidArgument", "LineRegions.getLineForArea", "Invalid turnability: " + turnability);
        }
        if (length < 2) {
            throw new SudokuError("InvalidArgument", "LineRegions.getLineForArea", "Invalid line length: Must be 2 or more. Given length: " + length);
        }
        if (ids.length < length) {
            throw new SudokuError("InvalidArgument", "LineRegions.getLineForArea", "Invalid line length: " + length + ", can't be longer than the left area size: " + ids.length);
        }
        let turns = [];
        for (let i = 0; i < 4; i++) {
            if ((turnability & (1 << i)) !== 0) {
                turns.push(i);
                if (i !== 0) {
                    turns.push(8 - i);
                }
            }
        }
        let line: number[] = [];
        let triesLeft = 10 * length + 1;
        while (triesLeft > 0 || line.length < 2) {
            triesLeft--;
            line = [];
            let isIdAvailable = ArrayUtils.createArray1d(ids.length, true);

            let randomIndex = Math.floor(Math.random() * ids.length);
            line.push(ids[randomIndex]);
            isIdAvailable[randomIndex] = false;
            let dir = Math.floor(Math.random()*8); // 0 - top left, and continues clockwise
            while (line.length < length) {
                let dirs = 0;
                for (let i = 0; i < turns.length; i++) {
                    let nextDir = (dir + turns[i]) % 8;
                    if (nextDir % 2 === 1) {
                        dirs |= 1 << ((nextDir - 1) / 2);
                    } else {
                        dirs |= 1 << (nextDir / 2 + 4);
                    }
                }

                let nbIndexes = LineRegions.getNbIndexesByDirections(ids, isIdAvailable, masterWidth, line[line.length - 1], dirs);
                if (nbIndexes.length === 0) {
                    break;
                }
                let index = ArrayUtils.getRandomElement(nbIndexes);
                isIdAvailable[index] = false;
                line.push(ids[index]);

                let secondLast = line[line.length - 2];
                let last = line[line.length - 1]
                let difference = last - secondLast;
                if (difference === masterWidth) { dir = 5;
                } else if (difference === -masterWidth) { dir = 1;
                } else if (difference === masterWidth + 1) { dir = 4;
                } else if (difference === -masterWidth - 1) { dir = 0;
                } else if (difference === 1 && secondLast % masterWidth !== masterWidth - 1) { dir = 3;
                } else if (difference === -1 && secondLast % masterWidth !== 0) { dir = 7;
                } else if (difference === masterWidth - 1) { dir = 6;
                } else { dir = 2;
                }
            }
            if (line.length === length) {
                break;
            }
        }

        return line;
    }

    public static getLinesForArea(ids: number[], masterWidth: number, turnability: number, minLength: number, maxLength: number, count: number): number[][] {
        if ((turnability & 15) === 0) {
            throw new SudokuError("InvalidArgument", "LineRegions.getLinesForArea", "Invalid turnability: " + turnability);
        }
        if (ids.length < minLength * count) {
            throw new SudokuError("Unsupported", "LineRegions.getLinesForArea", "Invalid line lengths: The count and minLength make it so that the lines won't fit in the area");
        }
        let lines: number[][] = [];
        let freeIds = ids;
        while (count > 0) {
            let length = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
            if (length > freeIds.length) {
                if (minLength * count > freeIds.length) {
                    break;
                }
                continue;
            }
            let newLine = LineRegions.getLineForArea(freeIds, masterWidth, turnability, length);
            lines.push(newLine);
            count--;
            if (count > 0) {
                let newFreeIds = [];
                for (let i = 0; i < freeIds.length; i++) {
                    if (newLine.indexOf(freeIds[i]) === -1) {
                        newFreeIds.push(freeIds[i]);
                    }
                }
                freeIds = newFreeIds;
            }
        }
        return lines;
    }
}
