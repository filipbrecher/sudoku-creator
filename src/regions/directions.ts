import { BinaryUtils } from "../utils/binaryUtils.js";

// The directions as bits (UP, DOWN_RIGHT, ...), and how to step and turn in them on a grid of width masterWidth.
export class Directions {

    public static readonly UP = 1;
    public static readonly RIGHT = Directions.UP << 1;
    public static readonly DOWN = Directions.RIGHT << 1;
    public static readonly LEFT = Directions.DOWN << 1;
    public static readonly ALL_DIRS_4 = Directions.UP | Directions.RIGHT | Directions.DOWN | Directions.LEFT;
    public static readonly UP_LEFT = Directions.LEFT << 1;
    public static readonly UP_RIGHT = Directions.UP_LEFT << 1;
    public static readonly DOWN_RIGHT = Directions.UP_RIGHT << 1;
    public static readonly DOWN_LEFT = Directions.DOWN_RIGHT << 1;
    public static readonly ALL_DIRS_DIAGONAL = Directions.UP_LEFT | Directions.UP_RIGHT | Directions.DOWN_RIGHT | Directions.DOWN_LEFT;
    public static readonly ALL_DIRS_8 = Directions.ALL_DIRS_4 | Directions.ALL_DIRS_DIAGONAL;
    public static readonly DIRS_VERTICAL = Directions.UP | Directions.DOWN;
    public static readonly DIRS_HORIZONTAL = Directions.RIGHT | Directions.LEFT;

    public static getSpacing(masterWidth: number, direction: number): number {
        let spacing = (direction & (Directions.RIGHT | Directions.LEFT)) !== 0 ? 1 : masterWidth;
        if ((direction & (Directions.UP | Directions.LEFT | Directions.UP_LEFT | Directions.UP_RIGHT)) !== 0) {
            spacing *= -1;
        }
        if ((direction & (Directions.UP_LEFT | Directions.DOWN_LEFT)) !== 0) {
            spacing -= 1;
        } else if ((direction & (Directions.UP_RIGHT | Directions.DOWN_RIGHT)) !== 0) {
            spacing += 1;
        }
        return spacing;
    }

    public static getOppositeDirs(directions: number): number {
        let opposite = 0;
        for (let i = 0; i < 4; i++) {
            if ((directions & (1 << i)) !== 0) {
                opposite |= (1 << ((i + 2) % 4));
            }
        }
        for (let i = 4; i < 8; i++) {
            if ((directions & (1 << i)) !== 0) {
                opposite |= (1 << ((i + 2) % 4 + 4));
            }
        }
        return opposite;
    }

    public static getNextDir(direction: number, isClockwise: boolean): number {
        if (isClockwise) {
            if ((direction & Directions.ALL_DIRS_DIAGONAL) !== 0) {
                return direction >>> 4;
            } else if (direction === Directions.LEFT) {
                return Directions.UP_LEFT;
            } else {
                return direction << 5;
            }
        } else {
            if ((direction & Directions.ALL_DIRS_4) !== 0) {
                return direction << 4;
            } else if (direction === Directions.UP_LEFT) {
                return Directions.LEFT;
            } else {
                return direction >>> 5;
            }
        }
    }

    // if there are two opposite dirs, this function will choose the preferredOne(it will flatten the dirs to that one)
    // if doStrict, then this will also change directions to their flattened variant
    public static flattenDirs(directions: number, flattenToDirs: number, doStrict: boolean): number {
        let flattenedDirs = 0;
        let dirs = [
            directions & Directions.DIRS_VERTICAL,
            directions & Directions.DIRS_HORIZONTAL,
            directions & (Directions.UP_LEFT | Directions.DOWN_RIGHT),
            directions & (Directions.UP_RIGHT | Directions.DOWN_LEFT)
        ];
        let flattenTo = [
            flattenToDirs & Directions.DIRS_VERTICAL,
            flattenToDirs & Directions.DIRS_HORIZONTAL,
            flattenToDirs & (Directions.UP_LEFT | Directions.DOWN_RIGHT),
            flattenToDirs & (Directions.UP_RIGHT | Directions.DOWN_LEFT)
        ];

        for (let i = 0; i < dirs.length; i++) {
            if (dirs[i] === 0) {
                continue;
            }
            if (doStrict) {
                flattenedDirs |= flattenTo[i];
            } else {
                if ((BinaryUtils.countBits32(dirs[i]) === 2)) {
                    flattenedDirs |= flattenTo[i];
                } else {
                    flattenedDirs |= dirs[i];
                }
            }
        }
        return flattenedDirs;
    }
}
