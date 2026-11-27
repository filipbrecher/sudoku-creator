import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Directions } from "./directions.js";

// Pairs of cells: neighbors in given directions, and the moves of the anti pieces (PAIR_VARIANTS).
export class Pairs {

    // !must be all leading to ids bigger than the origin id, must be following after each other like in text (row by row, from left to right)
    public static PAIR_VARIANTS: {
        [key: string]: { y: number, x: number }[];
    } = {
        ferz: [{y: 1, x: -1}, {y: 1, x: 1}], // for binarySize !== size (for normal Sudokus)
        king: [{y: 0, x: 1}, {y: 1, x: -1}, {y: 1, x: 0}, {y: 1, x: 1}],
        knight: [{y: 1, x: -2}, {y: 1, x: 2}, {y: 2, x: -1}, {y: 2, x: 1}],
        camel: [{y: 1, x: -3}, {y: 1, x: 3}, {y: 3, x: -1}, {y: 3, x: 1}],
        gnu: [{y: 1, x: -3}, {y: 1, x: -2}, {y: 1, x: 2}, {y: 1, x: 3}, {y: 2, x: -1}, {y: 2, x: 1}, {y: 3, x: -1}, {y: 3, x: 1}], // knight + camel
        elephant: [{y: 2, x: -2}, {y: 2, x: 2}],
        kangaroo: [{y: 1, x: -2}, {y: 1, x: 2}, {y: 2, x: -2}, {y: 2, x: -1}, {y: 2, x: 1}, {y: 2, x: 2}], // knight + elephant
        giraffe: [{y: 1, x: -4}, {y: 1, x: 4}, {y: 4, x: -1}, {y: 4, x: 1}],
        zebra: [{y: 2, x: -3}, {y: 2, x: 3}, {y: 3, x: -2}, {y: 3, x: 2}],
        bison: [{y: 1, x: -3}, {y: 1, x: 3}, {y: 2, x: -3}, {y: 2, x: 3}, {y: 3, x: -2}, {y: 3, x: -1}, {y: 3, x: 1}, {y: 3, x: 2}], // camel + zebra
        antelope: [{y: 3, x: -4}, {y: 3, x: 4}, {y: 4, x: -3}, {y: 4, x: 3}],
        wizard: [{y: 1, x: -3}, {y: 1, x: -1}, {y: 1, x: 1}, {y: 1, x: 3}, {y: 3, x: -1}, {y: 3, x: 1}], // ferz + camel
    }

    // paired up, so that the pairs are {origin,1st}<->{2nd,3rd} and {origin,3rd}<->{1st,2nd} where lines are in order of 1st,2nd,3rd
    public static ANTI_ANTIKNIGHT_LINES: { y: number, x: number }[][] = [
        [{y: 1, x: -2}, {y: 2, x: -4}, {y: 1, x: -2}],
        [{y: 2, x: -1}, {y: 4, x: -2}, {y: 2, x: -1}],
        [{y: 2, x: 1}, {y: 4, x: 2}, {y: 2, x: 1}],
        [{y: 1, x: 2}, {y: 2, x: 4}, {y: 1, x: 2}],
        [{y: 1, x: -2}, {y: 2, x: 0}, {y: 1, x: 2}],
        [{y: 2, x: -1}, {y: 4, x: 0}, {y: 2, x: 1}],
        [{y: 1, x: -2}, {y: 3, x: -1}, {y: 2, x: 1}],
        [{y: 2, x: -1}, {y: 3, x: 1}, {y: 1, x: 2}],
        [{y: 1, x: -2}, {y: 3, x: -3}, {y: 2, x: -1}],
        [{y: 2, x: 1}, {y: 3, x: 3}, {y: 1, x: 2}],
    ]

    private static getPairsByDirection(ids: number[], masterWidth: number, direction: number): number[][] {
        if (BinaryUtils.countBits32(direction) !== 1 || (direction & Directions.ALL_DIRS_8) === 0) {
            throw new SudokuError("InvalidArgument", "Pairs.getPairsByDirection", "Invalid single direction: " + direction);
        }

        let sign = (direction & (Directions.UP | Directions.LEFT | Directions.UP_LEFT | Directions.UP_RIGHT)) === 0 ? 1 : -1;
        let spacing = Directions.getSpacing(masterWidth, direction);

        let pairs: number[][] = [];
        let sortedIds = ArrayUtils.sortNumbers(ArrayUtils.deepcopy(ids));
        for (let i = 0; i < sortedIds.length; i++) {
            let index = sortedIds[i];
            if ((direction & (Directions.RIGHT | Directions.UP_RIGHT | Directions.DOWN_RIGHT)) !== 0 && index % masterWidth === masterWidth - 1) {
                continue;
            } else if ((direction & (Directions.LEFT | Directions.UP_LEFT | Directions.DOWN_LEFT)) !== 0 && index % masterWidth === 0) {
                continue;
            }
            for (let j = i + sign; j * sign <= (i + spacing) * sign; j += sign) {
                if (j < 0 || j >= sortedIds.length) {
                    break;
                }
                if (sortedIds[j] - sortedIds[i] === spacing) {
                    pairs.push([sortedIds[i], sortedIds[j]]);
                    break;
                }
            }
        }
        return pairs;
    }

    // get pairs of all adjacent cells
    public static getNeighborPairsForArea(
        ids: number[], masterWidth: number, directions: number = Directions.RIGHT | Directions.DOWN
    ): number[][] {
        if ((directions & ~(Directions.ALL_DIRS_8)) !== 0) {
            throw new SudokuError("InvalidArgument", "Pairs.getNeighborPairsForArea", "Invalid pair directions: " + directions);
        }
        let pairs: number[][] = [];
        while (directions !== 0) {
            let direction = BinaryUtils.getFirstBit(directions);
            directions &= ~direction;
            pairs = pairs.concat(Pairs.getPairsByDirection(ids, masterWidth, direction));
        }
        return pairs;
    }

    public static getNeighborPairsForRegions(
        regions: number[][], masterWidth: number, directions: number = Directions.RIGHT | Directions.DOWN
    ): number[][] {
        if ((directions & ~(Directions.ALL_DIRS_8)) !== 0) {
            throw new SudokuError("InvalidArgument", "Pairs.getNeighborPairsForRegions", "Invalid pair directions: " + directions);
        }
        let pairs: number[][] = [];
        for (let i = 0; i < regions.length; i++) {
            pairs = pairs.concat(Pairs.getNeighborPairsForArea(regions[i], masterWidth, directions));
        }
        return pairs;
    }

    public static getPairsForVariantForArea(ids: number[], masterWidth: number, variant: {y: number, x: number}[]): number[][] {
        let pairs: number[][] = [];
        for (let i = 0; i < ids.length; i++) {
            let thisId = ids[i];
            let dir = -1;
            let nextId = -1;
            for (let j = i + 1; j < ids.length; j++) {
                let tryingId = ids[j];
                if (tryingId > nextId) {
                    dir++;
                    if (dir === variant.length) {
                        break;
                    }
                    nextId = thisId + variant[dir].y * masterWidth + variant[dir].x;
                    j--;
                } else if (tryingId === nextId) {
                    if (variant[dir].x + (thisId % masterWidth) < 0 || variant[dir].x + (thisId % masterWidth) >= masterWidth) {
                        j--;
                        nextId = -1;
                        continue;
                    }
                    pairs.push([thisId, nextId]);
                    nextId = -1;
                }
            }

        }
        return pairs;
    }
}
