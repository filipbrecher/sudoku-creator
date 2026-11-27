import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";
import { SudokuError } from "../errors.js";

export class RegionUtils {

    public static readonly UP = 1;
    public static readonly RIGHT = RegionUtils.UP << 1;
    public static readonly DOWN = RegionUtils.RIGHT << 1;
    public static readonly LEFT = RegionUtils.DOWN << 1;
    public static readonly ALL_DIRS_4 = this.UP | this.RIGHT | this.DOWN | this.LEFT;
    public static readonly UP_LEFT = RegionUtils.LEFT << 1;
    public static readonly UP_RIGHT = RegionUtils.UP_LEFT << 1;
    public static readonly DOWN_RIGHT = RegionUtils.UP_RIGHT << 1;
    public static readonly DOWN_LEFT = RegionUtils.DOWN_RIGHT << 1;
    public static readonly ALL_DIRS_DIAGONAL = this.UP_LEFT | this.UP_RIGHT | this.DOWN_RIGHT | this.DOWN_LEFT;
    public static readonly ALL_DIRS_8 = this.ALL_DIRS_4 | this.ALL_DIRS_DIAGONAL;
    public static readonly DIRS_VERTICAL = this.UP | this.DOWN;
    public static readonly DIRS_HORIZONTAL = this.RIGHT | this.LEFT;

    public static TURNABILITY = {
        _0: 1,
        _45: 2,
        _90: 1 << 2,
        _135: 1 << 3,
        all: (1 << 4) - 1,
    }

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


    // an area, a region, or a rectangle should always have cellIds sorted;
    // CELL IDS - id's of cells in a 1d array
    // RECTANGLE - id's of cells in a 1d array that would make a rectangle in a 2d array with the width of masterWidth
    //              - can be an area
    // GRIDLINE - a row and a column / a row or a column, or diagonals
    // REGION - an array of cell ids
    // REGIONS - an array of arrays of a region ( number[][] === REGION[] )
    // AREA - an array of cell ids - usually meaning that there are regionCreator inside
    //      - although it doesn't have to be a connected graph
    // REGION SUDOKU - sudoku with rows, columns and regionCreator(as in normal sudoku) - all of those are called SUDOKU REGIONS
    // LINE - continuous strip of cells

    private static getSpacing(masterWidth: number, direction: number): number {
        let spacing = (direction & (RegionUtils.RIGHT | RegionUtils.LEFT)) !== 0 ? 1 : masterWidth;
        if ((direction & (RegionUtils.UP | RegionUtils.LEFT | RegionUtils.UP_LEFT | RegionUtils.UP_RIGHT)) !== 0) {
            spacing *= -1;
        }
        if ((direction & (RegionUtils.UP_LEFT | RegionUtils.DOWN_LEFT)) !== 0) {
            spacing -= 1;
        } else if ((direction & (RegionUtils.UP_RIGHT | RegionUtils.DOWN_RIGHT)) !== 0) {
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
            if ((direction & RegionUtils.ALL_DIRS_DIAGONAL) !== 0) {
                return direction >>> 4;
            } else if (direction === RegionUtils.LEFT) {
                return RegionUtils.UP_LEFT;
            } else {
                return direction << 5;
            }
        } else {
            if ((direction & RegionUtils.ALL_DIRS_4) !== 0) {
                return direction << 4;
            } else if (direction === RegionUtils.UP_LEFT) {
                return RegionUtils.LEFT;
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
            directions & RegionUtils.DIRS_VERTICAL,
            directions & RegionUtils.DIRS_HORIZONTAL,
            directions & (RegionUtils.UP_LEFT | RegionUtils.DOWN_RIGHT),
            directions & (RegionUtils.UP_RIGHT | RegionUtils.DOWN_LEFT)
        ];
        let flattenTo = [
            flattenToDirs & RegionUtils.DIRS_VERTICAL,
            flattenToDirs & RegionUtils.DIRS_HORIZONTAL,
            flattenToDirs & (RegionUtils.UP_LEFT | RegionUtils.DOWN_RIGHT),
            flattenToDirs & (RegionUtils.UP_RIGHT | RegionUtils.DOWN_LEFT)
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

    // get indexes of a rectangle within a larger rectangle(of certain width with the starting index of 0)
    public static getRectangle(from: number | [y: number, x: number], masterWidth: number, height: number, width: number): number[] {
        return RegionUtils.getRectangleStretched(from, masterWidth, height, width, 1, 1);
    }

    public static getRectangleStretched(
        from: number | [y: number, x: number],
        masterWidth: number, height: number, width: number,
        verticalStretch: number, horizontalStretch: number
    ): number[] {
        if (horizontalStretch < 1 || verticalStretch < 1) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getRectangleStretched", "Stretch can not be smaller than 1 in any direction.");
        }
        if (typeof from !== "number") {
            from = from[0] * masterWidth + from[1];
        }
        let array = [];
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                array.push(from + (y * verticalStretch) * masterWidth + (x * horizontalStretch));
            }
        }
        return array;
    }


    // GRIDLINES - orthogonal and diagonal

    private static getRowsForAreaByDirection(ids: number[], masterWidth: number, direction: number = RegionUtils.RIGHT): number[][] {
        if (ids.length === 0 || (direction & (RegionUtils.RIGHT | RegionUtils.LEFT)) === 0) {
            return [];
        }
        let sortedIds = ArrayUtils.sortNumbers(ArrayUtils.deepcopy(ids));
        let oldRow = -1;
        let row = Math.floor(sortedIds[0] / masterWidth);
        let rows = [];
        let newRow: number[] = [];
        for (let i = 0; i < sortedIds.length; i++) {
            oldRow = row;
            row = Math.floor(sortedIds[i] / masterWidth);
            if (oldRow !== row) {
                rows.push(newRow);
                newRow = [];
            }
            newRow.push(sortedIds[i]);
        }
        rows.push(newRow);
        if (direction === RegionUtils.LEFT) {
            for (let i = 0; i < rows.length; i++) {
                rows[i].reverse();
            }
        }
        return rows;
    }

    private static getColumnsForAreaByDirection(ids: number[], masterWidth: number, direction: number = RegionUtils.DOWN): number[][] {
        if (ids.length === 0 || (direction & (RegionUtils.UP | RegionUtils.DOWN)) === 0) {
            return [];
        }
        let allColumns: number[][] = [];
        for (let i = 0; i < masterWidth; i++) {
            allColumns.push([]);
        }
        for (let i = 0; i < ids.length; i++) {
            allColumns[ids[i] % masterWidth].push(ids[i]);
        }
        let columns = [];
        for (let i = 0; i < masterWidth; i++) {
            if (allColumns[i].length !== 0) {
                columns.push(allColumns[i]);
                if (direction === RegionUtils.UP) {
                    columns[columns.length - 1].reverse();
                }
            }
        }
        return columns;
    }

    private static getDiagonalGridlinesForAreaByDirection(ids: number[], masterWidth: number, direction: number): number[][] {
        if (ids.length === 0 || (direction & RegionUtils.ALL_DIRS_DIAGONAL) === 0) {
            return [];
        }
        let isTopLeft = (direction & (RegionUtils.DOWN_RIGHT | RegionUtils.UP_LEFT)) !== 0;
        let diagonalGridlines: number[][] = [];
        let usedIdCount = 0;
        let diagonalId = 0;
        let startId = isTopLeft ? masterWidth - 1 : 0;
        let spacing = isTopLeft ? masterWidth + 1 : masterWidth - 1;
        while (usedIdCount < ids.length) {
            let gridline: number[] = [];

            let gridlineLength = isTopLeft ? (masterWidth - startId % masterWidth) : (startId % masterWidth + 1);
            for (let i = 0; i < gridlineLength; i++) {
                let nextId = startId + i * spacing;
                if (ArrayUtils.indexOfNumberSorted(ids, nextId) !== -1) {
                    gridline.push(nextId);
                    usedIdCount++;
                }
            }

            if (gridline.length !== 0) {
                if ((direction & (RegionUtils.UP_LEFT | RegionUtils.UP_RIGHT)) !== 0) {
                    gridline.reverse();
                }
                diagonalGridlines.push(gridline);
            }

            diagonalId++;
            if (diagonalId < masterWidth) {
                startId += isTopLeft ? -1 : 1;
            } else {
                startId += masterWidth;
            }
        }
        return diagonalGridlines;
    }

    // return indexes for each gridline in specified directions - can be diagonal
    public static getGridlinesForArea(ids: number[], masterWidth: number, directions: number = RegionUtils.RIGHT | RegionUtils.DOWN): number[][] {
        if ((directions & ~(RegionUtils.ALL_DIRS_8)) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getGridlinesForArea", "Invalid gridline directions: " + directions);
        }
        if (ids.length === 0) {
            return [];
        }
        let gridlines: number[][] = [];
        while (directions !== 0) {
            let direction = BinaryUtils.getFirstBit(directions);
            directions &= ~direction;
            switch (direction) {
                case RegionUtils.UP:
                case RegionUtils.DOWN:
                    gridlines = gridlines.concat(RegionUtils.getColumnsForAreaByDirection(ids, masterWidth, direction));
                    break;
                case RegionUtils.RIGHT:
                case RegionUtils.LEFT:
                    gridlines = gridlines.concat(RegionUtils.getRowsForAreaByDirection(ids, masterWidth, direction));
                    break;
                case RegionUtils.DOWN_RIGHT:
                case RegionUtils.DOWN_LEFT:
                case RegionUtils.UP_LEFT:
                case RegionUtils.UP_RIGHT:
                    gridlines = gridlines.concat(RegionUtils.getDiagonalGridlinesForAreaByDirection(ids, masterWidth, direction));
            }
        }
        return gridlines;
    }

    // REGIONS

    // input: sortedIds
    public static getRegionsForRectangle(ids: number[], subHeight: number, subWidth: number): number[][] {
        let masterWidth = subHeight * subWidth;
        if (ids.length !== masterWidth**2) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getRegionsForRectangle", "ids.length must be the same as (subHeight * subWidth)**2");
        }
        let regions: number[][] = [];
        for (let i = 0; i < subHeight * subWidth; i++) {
            regions.push([]);
        }
        for (let i = 0; i < masterWidth**2; i++) {
            let y = Math.floor(i / masterWidth);
            let x = i % masterWidth;
            let regY = Math.floor(y / subHeight);
            let regX = Math.floor(x / subWidth);
            regions[regY * subHeight + regX].push(ids[i]);
        }
        return regions;
    }

    // for a sudoku with regionCreator
    public static getRegionSudokuRegionsForRectangle(ids: number[], masterWidth: number, subHeight: number, subWidth: number): number[][] {
        return RegionUtils.getRegionsForRectangle(ids, subHeight, subWidth).concat(RegionUtils.getGridlinesForArea(ids, masterWidth));
    }


    // LINES - orthogonal and diagonal

    public static getStraightLineByDirection(from: number | [y: number, x: number], masterWidth: number, length: number, direction: number): number[] {
        if (typeof from !== "number") {
            from = from[0] * masterWidth + from[1];
        }
        if (BinaryUtils.countBits32(direction) !== 1 || (direction & RegionUtils.ALL_DIRS_8) === 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getStraightLineByDirection", "Invalid single direction: " + direction);
        }

        let spacing = RegionUtils.getSpacing(masterWidth, direction);

        if (from + (length - 1) * spacing < 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getStraightLineByDirection", "Line would reach into the negative numbers.");
        }
        if ((direction & (RegionUtils.UP_LEFT | RegionUtils.LEFT | RegionUtils.DOWN_LEFT)) !== 0 && from % masterWidth + 1 < length) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getStraightLineByDirection", "Line would go through the left side.");
        }
        if ((direction & (RegionUtils.UP_RIGHT | RegionUtils.RIGHT |RegionUtils.DOWN_RIGHT)) !== 0 && from % masterWidth > masterWidth - length) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getStraightLineByDirection", "Line would go through the right side.");
        }

        let line = [];
        for (let i = 0; i < length; i++) {
            line.push(from + spacing * i);
        }
        return line;
    }

    // public static getLines(from: number | [y: number, x: number], masterWidth: number, length: number, directions: number): number[][] {
    //     let lines: number[][] = [];
    //     while (directions !== 0) {
    //         let direction = BinaryUtils.getFirstBit(directions);
    //         directions &= ~direction;
    //         lines.push(RegionUtils.getLineByDirection(from, masterWidth, length, direction));
    //     }
    //     return lines;
    // }

    // generates diagonals starting from each corner - can generate for rectangles (height !== width)
    public static getDiagonalsByDirections(
        upLeftCornerId: number | [y: number, x: number], masterWidth: number, height: number, width: number,
        directions: number = RegionUtils.DOWN_RIGHT | RegionUtils.UP_RIGHT
    ): number[][] {
        if ((directions & ~(RegionUtils.ALL_DIRS_DIAGONAL)) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getDiagonalsByDirections", "Invalid diagonal directions: " + directions);
        }
        if (typeof upLeftCornerId !== "number") {
            upLeftCornerId = upLeftCornerId[0] * masterWidth + upLeftCornerId[1];
        }
        let lines: number[][] = [];
        let length = height < width ? height : width;
        while (directions !== 0) {
            let direction = BinaryUtils.getFirstBit(directions);
            directions &= ~ direction;
            let from = upLeftCornerId;
            if ((direction & (RegionUtils.DOWN_LEFT | RegionUtils.UP_LEFT)) !== 0) {
                from += width - 1;
            }
            if ((direction & (RegionUtils.UP_LEFT | RegionUtils.UP_RIGHT)) !== 0) {
                from += (height - 1) * masterWidth;
            }
            lines.push(this.getStraightLineByDirection(from, masterWidth, length, direction));
        }
        return lines;
    }

    public static getSpiralForRectangle(
        upLeftCornerId: number | [y: number, x: number], masterWidth: number, height: number, width: number,
        startCornerDir: number = RegionUtils.UP_LEFT, isClockwise: boolean = true
    ): number[] {
        if ((startCornerDir & ~RegionUtils.ALL_DIRS_DIAGONAL) !== 0 || BinaryUtils.countBits32(startCornerDir) !== 1) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getSpiralForRectangle", "Invalid single diagonal direction: " + startCornerDir);
        }
        if (typeof upLeftCornerId !== "number") {
            upLeftCornerId = upLeftCornerId[0] * masterWidth + upLeftCornerId[1];
        }

        let spiral: number[] = [];

        let dirOffset = 0;
        for (let i = 4; i < 8; i++) {
            if (startCornerDir === 1 << i) {
                dirOffset = i - 4;
                break;
            }
        }
        let spacings = [1, masterWidth, -1, -masterWidth];
        let clockSign = isClockwise ? 1 : -1;
        while (height >= 0 && width >= 0 && width + height !== 0) {
            if (height === 1 && width === 1) {
                spiral.push(upLeftCornerId);
                break;
            } else if (height === 1 || width === 1) {
                let id = upLeftCornerId;
                let length = 0;
                let direction = 0;
                if (height === 1) {
                    length = width;
                    if ((startCornerDir & (RegionUtils.UP_LEFT | RegionUtils.DOWN_LEFT)) !== 0) {
                        direction = RegionUtils.RIGHT;
                    } else {
                        id = upLeftCornerId + width - 1;
                        direction = RegionUtils.LEFT;
                    }
                } else { // width === 1
                    length = height;
                    if ((startCornerDir & (RegionUtils.UP_LEFT | RegionUtils.UP_RIGHT)) !== 0) {
                        direction = RegionUtils.DOWN;
                    } else {
                        id = upLeftCornerId + (masterWidth * (height - 1));
                        direction = RegionUtils.UP;
                    }
                }
                spiral = spiral.concat(RegionUtils.getStraightLineByDirection(id, masterWidth, length, direction));
                break;
            }

            let corners = [upLeftCornerId, upLeftCornerId + width - 1, upLeftCornerId + width - 1 + (height - 1) * masterWidth, upLeftCornerId + (height - 1) * masterWidth];
            for (let i = 0; i < 4; i++) {
                let dir = (i * clockSign + dirOffset + 4) % 4;
                let cornerId = corners[dir];
                let spacingDir = (dir + (isClockwise ? 0 : 3)) % 4;
                let spacing = spacings[spacingDir] * clockSign;
                let length = (spacingDir === 0 || spacingDir === 2) ? width - 1 : height - 1;
                for (let i = 0; i < length; i++) {
                    spiral.push(cornerId + spacing * i);
                }
            }

            height -= 2;
            width -= 2;
            upLeftCornerId += masterWidth + 1;
        }
        return spiral;
    }

    // assumes variant isn't sorted, returns all regions that fit in the area, the regions get interpreted as [origin, origin+variant[0], ...]
    public static getUnsortedRegionsForArea(ids: number[], masterWidth: number, variant: { x: number; y: number }[]): number[][] {
        const idSet = new Set(ids);
        const regions: number[][] = [];

        for (const origin of ids) {
            const ox = origin % masterWidth;
            const oy = Math.floor(origin / masterWidth);

            const region: number[] = [origin];
            let valid = true;

            for (const { x, y } of variant) {
                const nx = ox + x;
                const ny = oy + y;

                if (nx < 0 || nx >= masterWidth || ny < 0) {
                    valid = false;
                    break;
                }

                const nid = ny * masterWidth + nx;
                if (!idSet.has(nid)) {
                    valid = false;
                    break;
                }

                region.push(nid);
            }

            if (valid) {
                regions.push(region);
            }
        }

        return regions;
    }

    // PAIRS

    private static getPairsByDirection(ids: number[], masterWidth: number, direction: number): number[][] {
        if (BinaryUtils.countBits32(direction) !== 1 || (direction & RegionUtils.ALL_DIRS_8) === 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getPairsByDirection", "Invalid single direction: " + direction);
        }

        let sign = (direction & (RegionUtils.UP | RegionUtils.LEFT | RegionUtils.UP_LEFT | RegionUtils.UP_RIGHT)) === 0 ? 1 : -1;
        let spacing = RegionUtils.getSpacing(masterWidth, direction);

        let pairs: number[][] = [];
        let sortedIds = ArrayUtils.sortNumbers(ArrayUtils.deepcopy(ids));
        for (let i = 0; i < sortedIds.length; i++) {
            let index = sortedIds[i];
            if ((direction & (RegionUtils.RIGHT | RegionUtils.UP_RIGHT | RegionUtils.DOWN_RIGHT)) !== 0 && index % masterWidth === masterWidth - 1) {
                continue;
            } else if ((direction & (RegionUtils.LEFT | RegionUtils.UP_LEFT | RegionUtils.DOWN_LEFT)) !== 0 && index % masterWidth === 0) {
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
        ids: number[], masterWidth: number, directions: number = RegionUtils.RIGHT | RegionUtils.DOWN
    ): number[][] {
        if ((directions & ~(RegionUtils.ALL_DIRS_8)) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getNeighborPairsForArea", "Invalid pair directions: " + directions);
        }
        let pairs: number[][] = [];
        while (directions !== 0) {
            let direction = BinaryUtils.getFirstBit(directions);
            directions &= ~direction;
            pairs = pairs.concat(RegionUtils.getPairsByDirection(ids, masterWidth, direction));
        }
        return pairs;
    }

    public static getNeighborPairsForRegions(
        regions: number[][], masterWidth: number, directions: number = RegionUtils.RIGHT | RegionUtils.DOWN
    ): number[][] {
        if ((directions & ~(RegionUtils.ALL_DIRS_8)) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getNeighborPairsForRegions", "Invalid pair directions: " + directions);
        }
        let pairs: number[][] = [];
        for (let i = 0; i < regions.length; i++) {
            pairs = pairs.concat(RegionUtils.getNeighborPairsForArea(regions[i], masterWidth, directions));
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

    // QUADS - 2x2 regions

    // returns quads starting from the top left corner going clockwise
    public static getQuadsForArea(ids: number[], masterWidth: number): number[][] {
        let quads: number[][] = [];
        let sortedIds = ArrayUtils.sortNumbers(ArrayUtils.deepcopy(ids));

        for (let i = 0; i < sortedIds.length - 3; i++) {
            let firstId = sortedIds[i];
            if (firstId % masterWidth === masterWidth - 1) {
                continue;
            }
            if (sortedIds[i + 1] !== firstId + 1) {
                continue;
            }
            for (let j = i + 3; j <= i + masterWidth + 1; j++) {
                if (j >= sortedIds.length) {
                    break;
                }
                if (sortedIds[j] === firstId + masterWidth + 1 && sortedIds[j - 1] === firstId + masterWidth) {
                    quads.push([firstId, firstId + 1, firstId + masterWidth + 1, firstId + masterWidth]);
                    break;
                }
            }
        }

        return quads;
    }

    // HINTS

    // for example a skyscraper hint, also this assumes that the hint fits on the board
    public static getHintPosForDirectionalRegion(region: number[]): number {
        if (region.length < 2) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getHintPosForDirectionalRegion", "Cannot find out a hintPos for a region of size smaller than 2.");
        }
        return 2 * region[0] - region[1];
    }

    public static getHintPosForDirectionalRegions(regions: number[][]): number[] {
        let hintPoss = [];
        for (let i = 0; i < regions.length; i++) {
            hintPoss.push(RegionUtils.getHintPosForDirectionalRegion(regions[i]));
        }
        return hintPoss;
    }

    // SCATTERED REGION

    public static getScatteredRegionForArea(sortedArea: number[], masterWidth: number, regionSize: number): number[] | null {
        if (regionSize > sortedArea.length) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getScatteredRegionForArea", "Can't get a scattered region for area of a smaller size than the region size.");
        }

        let triesLeft = Math.floor(regionSize / sortedArea.length * 100);
        while (triesLeft > 0) {
            triesLeft--;
            let copy = ArrayUtils.deepcopy(sortedArea);
            ArrayUtils.shuffle(copy);

            let scatteredReg: number[] = [];
            while (scatteredReg.length < regionSize) {
                if (copy.length === 0) {
                    break;
                }
                let nextCell = copy.pop();
                if ( !RegionUtils.twoRegionsTouch(masterWidth, scatteredReg, [nextCell], true)) {
                    scatteredReg.push(nextCell);
                }
                ArrayUtils.sortNumbers(scatteredReg);
            }
            if (scatteredReg.length === regionSize) {
                return scatteredReg;
            }
        }
        return null;
    }

    // EXTRA REGION

    public static isRegionSubregion(sortedRegions: number[][], sortedRegion: number[]): boolean {
        let isSubregion = false;
        for (let j = 0; j < sortedRegions.length; j++) {
            let region = sortedRegions[j];
            if (sortedRegion.length > region.length) {
                continue;
            }
            isSubregion = true;
            let k = 0;
            let l = 0;
            while (k < sortedRegion.length && l < region.length) {
                if (sortedRegion[k] === region[l]) {
                    k++;
                    l++;
                } else if (region[l] < sortedRegion[k]) {
                    l++;
                } else {
                    isSubregion = false;
                    break;
                }
            }
            if (k !== sortedRegion.length) {
                isSubregion = false;
            }
            if (isSubregion) {
                return true;
            }
        }
        return false;
    }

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

            let onesCount = this.setRegCreatorRegionSizes(regCreator, ids.length, minSize, maxSize, fillInPercent);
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
                    if (RegionUtils.isRegionSubregion(normalRegions, regions[i])) {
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

    // CLONES

    // get a clone shape that is of a different shape from some other clones (rotation and reflection changes the shape)
    // the clone must fit in a desired rectangle and is of a specified size
    // forbiddenClones are saved with ids according to masterWidth
    private static getCloneShape(masterWidth: number, maxHeight: number, maxWidth: number, size: number, forbiddenClones: number[][]): number[] | null {
        if (size > maxHeight * maxWidth) {
            throw new SudokuError("Unsupported", "RegionUtils.getCloneShape", "Can't get a clone shape of a size bigger than maxHeight * maxWidth");
        }
        let regionCreator = new RegionCreator(maxHeight * maxWidth, maxWidth);
        regionCreator.setRegionConditions(1, 0, true, 1, 1, 1);
        regionCreator.forcedRegionSizes = [size];
        regionCreator.createNewRegionSizes();
        let triesLeft = 100;
        while (triesLeft > 0) {
            triesLeft--;
            let clone: number[] = [];
            regionCreator.createNewBoard();
            if ( !regionCreator.hasBoard) {
                continue;
            }
            let regs = regionCreator.regions;
            let cloneRegion: number[] = [];
            for (let i = 0; i < regs.length; i++) {
                if (regs[i].length === size) {
                    cloneRegion = regs[i];
                    break;
                }
            }
            for (let i = 0; i < cloneRegion.length; i++) {
                let y = Math.floor(cloneRegion[i] / maxWidth);
                let x = cloneRegion[i] % maxWidth;
                clone.push(y * masterWidth + x);
            }
            let isUnique = true;
            for (let i = 0; i < forbiddenClones.length; i++) {
                let other = forbiddenClones[i];
                if (other.length !== clone.length) {
                    continue;
                }
                let differs = false;
                let differCount = clone[0] - other[0];
                for (let j = 0; j < clone.length; j++) {
                    if (clone[j] - other[j] !== differCount) {
                        differs = true;
                        break;
                    }
                }
                if ( !differs) {
                    isUnique = false;
                    break;
                }
            }
            if (isUnique) {
                return clone;
            }
        }
        return null;
    }

    public static getClonePairForArea(
        ids: number[], masterWidth: number, normalRegions: number[][], maxHeight: number, maxWidth: number, size: number, forbiddenClones: number[][] = []
    ): [number[], number[]] | null {
        if (size > maxHeight * maxWidth) {
            throw new SudokuError("Unsupported", "RegionUtils.getClonePairForArea", "Can't get a clone pair of a size bigger than maxHeight * maxWidth");
        } else if (ids.length < size * 2) {
            throw new SudokuError("Unsupported", "RegionUtils.getClonePairForArea", "Can't get a clone pair for a region that isn't big enough for the clones to fit in.");
        }
        let triesLeft = ids.length * size;
        while (triesLeft > 0) {
            triesLeft--;
            let cloneShape = RegionUtils.getCloneShape(masterWidth, maxHeight, maxWidth, size, forbiddenClones);
            if (cloneShape === null) {
                continue;
            } else {
                forbiddenClones.push(cloneShape);
            }
            let possibleStarts: number[] = [];
            for (let i = 0; i < ids.length; i++) {
                let startId = ids[i];
                let difference = startId - cloneShape[0];
                let baseY = Math.floor(startId / masterWidth);
                let baseCloneY = Math.floor(cloneShape[0] / masterWidth);
                let canFit = true;
                for (let j = 1; j < cloneShape.length; j++) {
                    let nextId = cloneShape[j] + difference;
                    let nextY = Math.floor(nextId / masterWidth);
                    let nextCloneY = Math.floor(cloneShape[j] / masterWidth);
                    if (
                        nextY - baseY !== nextCloneY - baseCloneY ||
                        ArrayUtils.indexOfNumberSorted(ids, nextId) === -1
                    ) {
                        canFit = false;
                        break;
                    }
                }
                if (canFit) {
                    possibleStarts.push(startId);
                }
            }
            ArrayUtils.shuffle(possibleStarts);
            for (let i = 0; i < possibleStarts.length - 1; i++) {
                let firstDiff = possibleStarts[i] - cloneShape[0];
                let firstClone = [];
                for (let k = 0; k < cloneShape.length; k++) {
                    firstClone.push(cloneShape[k] + firstDiff);
                }
                for (let j = i + 1; j < possibleStarts.length; j++) {
                    let secondDiff = possibleStarts[j] - cloneShape[0];
                    let secondClone = [];
                    for (let k = 0; k < cloneShape.length; k++) {
                        secondClone.push(cloneShape[k] + secondDiff);
                    }
                    if (ArrayUtils.sortedArraysContainSameNumber(firstClone, secondClone)) {
                        continue;
                    }
                    let bothFit = true;
                    for (let k = 0; k < cloneShape.length; k++) {
                        if (RegionUtils.twoIdsAreSubregion(normalRegions, firstClone[k], secondClone[k])) {
                            bothFit = false;
                            break;
                        }
                    }
                    if (bothFit) {
                        return [firstClone, secondClone];
                    }
                }
            }
        }
        return null;
    }

    public static getClonePairsForArea(
        ids: number[], masterWidth: number, normalRegions: number[][],
        maxHeight: number, maxWidth: number, minSize: number, maxSize: number, count: number
    ): [number[], number[]][] {
        let pairs: [number[], number[]][] = [];
        if (minSize * count * 2 > ids.length) {
            throw new SudokuError("Unsupported", "RegionUtils.getClonePairsForArea", "Can't get clone pairs for a region that isn't big enough for the clone pairs to fit in.");
        }
        let freeIds = ids;
        let forbiddenClones = [];
        let countLeft = count;
        let triesLeft = 1000;
        while (countLeft > 0 && triesLeft > 0) {
            triesLeft--;
            let size = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
            let newPair = RegionUtils.getClonePairForArea(freeIds, masterWidth, normalRegions, maxHeight, maxWidth, size, forbiddenClones);
            if (newPair === null) {
                continue;
            } else {
                forbiddenClones.push(newPair[0]);
            }
            pairs.push(newPair);
            countLeft--;
            if (countLeft > 0) {
                let newFreeIds = [];
                for (let i = 0; i < freeIds.length; i++) {
                    if (newPair[0].indexOf(freeIds[i]) === -1 && newPair[1].indexOf(freeIds[i]) === -1) {
                        newFreeIds.push(freeIds[i]);
                    }
                }
                freeIds = newFreeIds;
            }
        }
        return pairs;
    }

    // KILLER REGION

    public static getKillerRegionsForArea(ids: number[], masterWidth: number, minSize: number, maxSize: number, strictness: number = 0.4): number[][] | null {
        if (minSize > maxSize) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getKillerRegionsForArea", "minSize can not be bigger than maxSize when generating killer regions");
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

    // LITTLE KILLER REGION

    // return little killer regions - hintPos included - diagonal direction returns the diagonal region
    public static getLittleKillerLinesForRectangle(
        upLeftCornerId: number | [y: number, x: number], masterWidth: number, height: number, width: number,
        directions: number, minLength: number, maxLength: number | null = null, isClockwise: boolean = true
    ): number[][] {
        if ((directions & ~RegionUtils.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getLittleKillerLinesForRectangle", "Invalid directions for littleKiller generation: " + directions);
        }
        if (maxLength === null) {
            maxLength = Infinity;
        }
        if (typeof upLeftCornerId !== "number") {
            upLeftCornerId = upLeftCornerId[0] * masterWidth + upLeftCornerId[1];
        }
        let actualDirs = [];
        for (let i = 2; i < 6; i++) {
            actualDirs.push(1 << ((i + (isClockwise ? 1 : 0)) % 4 + 4));
        }
        for (let i = 2; i < 6; i++) {
            actualDirs.push(1 << (i % 4 + 4));
        }
        let spacings = [];
        for (let i = 0; i < actualDirs.length; i++) {
            spacings.push(RegionUtils.getSpacing(masterWidth, actualDirs[i]));
        }
        let startingCorners: number[] = [];
        let increments: [number, number][] = [];
        for (let i = 0; i < 8; i++) {
            let direction = 1 << i;
            let cornerId = upLeftCornerId;
            switch (direction) {
                case RegionUtils.UP:
                    increments.push([0, isClockwise ? 1 : -1]);
                    cornerId += isClockwise ? 0 : width - 1;
                    break;
                case RegionUtils.RIGHT:
                    increments.push([isClockwise ? 1 : -1, 0]);
                    cornerId += width - 1;
                    cornerId += isClockwise ? 0 : (height - 1) * masterWidth;
                    break;
                case RegionUtils.DOWN:
                    increments.push([0, isClockwise ? -1 : 1]);
                    cornerId += (height - 1) * masterWidth;
                    cornerId += isClockwise ? (width - 1) : 0;
                    break;
                case RegionUtils.LEFT:
                    increments.push([isClockwise ? -1 : 1, 0]);
                    cornerId += isClockwise ? (height - 1) * masterWidth : 0;
                    break;
                case RegionUtils.UP_RIGHT: cornerId += width - 1; break;
                case RegionUtils.DOWN_RIGHT: cornerId += width - 1 + (height - 1) * masterWidth; break;
                case RegionUtils.DOWN_LEFT: cornerId += (height - 1) * masterWidth; break;
            }
            startingCorners.push(cornerId);
        }
        // get diagonals
        let lines: number[][] = [];
        let diagonalLength = Math.min(height, width);
        for (let i = 0; i < 8; i++) {
            if ((directions & (1 << i)) === 0) {
                continue;
            }
            let spacing = spacings[i];
            if (i < 4) {
                let count = (i === 0 || i === 2) ? width - 1 : height - 1;
                let oppositeDimension = (i === 0 || i === 2) ? height : width;
                for (let j = 0; j < count; j++) {
                    let line: number[] = [];
                    let startingId = startingCorners[i] + (increments[i][0] * masterWidth + increments[i][1]) * j;
                    let length = Math.min(oppositeDimension, j + 1);
                    line.push(startingId - spacing);
                    for (let k = 0; k < length; k++) {
                        line.push(startingId + k * spacing);
                    }
                    if (line.length < (minLength + 1) || line.length > (maxLength + 1)) {
                        continue;
                    }
                    lines.push(line);
                }
            } else { // diagonal
                let line: number[] = [];
                let cornerId = startingCorners[i];
                line.push(cornerId - spacing);
                for (let i = 0; i < diagonalLength; i++) {
                    line.push(cornerId + i * spacing);
                }
                if (line.length < (minLength + 1) || line.length > (maxLength + 1)) {
                    continue;
                }
                lines.push(line);
            }
        }

        return lines;
    }

    // RENBAN REGION

    private static twoRegionsTouch(masterWidth: number, first: number[], second: number[], canTouchDiagonally: boolean): boolean {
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
                if (RegionUtils.twoRegionsTouch(masterWidth, regions[i], regions[j], canTouchDiagonally)) {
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
            throw new SudokuError("InvalidArgument", "RegionUtils.getRenbanRegionsForArea", "minSize can not be bigger than maxSize when generating renban regions");
        }
        let regionCreator = new RegionCreator(ids, masterWidth);
        regionCreator.setRegionConditions(0, 0, true, minSize, minSize, maxSize);
        regionCreator.maxTries = 500;

        let triesLeft = 500;
        while (triesLeft > 0) {
            regionCreator.createNewRegionSizes();
            regionCreator.createNewBoard();
            if (regionCreator.hasBoard) {
                let nonTouchingRegions = RegionUtils.getNonTouchingRegionsForRegions(masterWidth, regionCreator.regions, canTouchDiagonally);
                while (nonTouchingRegions.length > count) {
                    nonTouchingRegions.pop();
                }
                return nonTouchingRegions;
            }
            triesLeft--;
        }
        return null;
    }

    // OFFSET REGION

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

    // FORTRESS PAIRS AND REGION

    // for fortress area, fillInPercent is of a value between 0 a 1;
    private static getFortressAreaForArea(ids: number[], masterWidth: number, fillInPercent: number): number[] | null {
        let regCreator = new RegionCreator(ids, masterWidth);
        regCreator.setRegionConditions(0.4, 0, true, 1, 1, 4);
        regCreator.createNewRegionSizes();
        regCreator.createNewBoard();
        if ( !regCreator.hasBoard) {
            return null;
        }
        let regions = regCreator.regions;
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
        let fortressArea = RegionUtils.getFortressAreaForArea(ids, masterWidth, fillInPercent);
        if (fortressArea === null) {
            return [null, null];
        }
        let spacings = [];
        for (let i = 0; i < 4; i++) {
            spacings.push(RegionUtils.getSpacing(masterWidth, 1 << i));
        }
        ArrayUtils.sortNumbers(fortressArea);
        let pairs: [number, number][] = [];
        for (let i = 0; i < fortressArea.length; i++) {
            let nextId = fortressArea[i];
            for (let i = 0; i < 4; i++) {
                let spacing = spacings[i];
                let dir = 1 << i;
                if (
                    ((dir & RegionUtils.LEFT) !== 0 && nextId % masterWidth === 0) ||
                    ((dir & RegionUtils.RIGHT) !== 0 && nextId % masterWidth === masterWidth - 1)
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

    // LINE

    // return indexes of elements of the input array
    private static getNbIndexesByDirections(sortedArray: number[], isAvailable: (boolean[] | true), masterWidth: number, originValue: number, directions: number): number[] {
        let neighbors: number[] = [];
        for (let i = 0; i < 8; i++) {
            let dir = 1 << i;
            if ((directions & dir) === 0) {
                continue;
            }
            let spacing = RegionUtils.getSpacing(masterWidth, dir);
            let newValue = originValue + spacing;
            if ((dir & (RegionUtils.RIGHT | RegionUtils.UP_RIGHT | RegionUtils.DOWN_RIGHT)) !== 0 && originValue % masterWidth === masterWidth - 1) {
                continue;
            } else if ((dir & (RegionUtils.LEFT | RegionUtils.UP_LEFT | RegionUtils.DOWN_LEFT)) !== 0 && originValue % masterWidth === 0) {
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
            throw new SudokuError("InvalidArgument", "RegionUtils.getLineForArea", "Invalid turnability: " + turnability);
        }
        if (length < 2) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getLineForArea", "Invalid line length: Must be 2 or more. Given length: " + length);
        }
        if (ids.length < length) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getLineForArea", "Invalid line length: " + length + ", can't be longer than the left area size: " + ids.length);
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

                let nbIndexes = RegionUtils.getNbIndexesByDirections(ids, isIdAvailable, masterWidth, line[line.length - 1], dirs);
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
            throw new SudokuError("InvalidArgument", "RegionUtils.getLinesForArea", "Invalid turnability: " + turnability);
        }
        if (ids.length < minLength * count) {
            throw new SudokuError("Unsupported", "RegionUtils.getLinesForArea", "Invalid line lengths: The count and minLength make it so that the lines won't fit in the area");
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
            let newLine = RegionUtils.getLineForArea(freeIds, masterWidth, turnability, length);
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

    // PALINDROME LINE

    private static twoIdsAreSubregion(regions: number[][], firstId: number, secondId: number): boolean {
        for (let i = 0; i < regions.length; i++) {
            let region = regions[i];
            let firstIsIn = false;
            let secondIsIn = false;
            for (let j = 0; j < region.length; j++) {
                if (firstId === region[j]) {
                    if (secondIsIn) {
                        return true;
                    }
                    firstIsIn = true;
                }
                if (secondId === region[j]) {
                    if (firstIsIn) {
                        return true;
                    }
                    secondIsIn = true;
                }
            }
        }
        return false;
    }

    // numbers should not repeat in normal regions
    public static getPalindromeLineForArea(ids: number[], masterWidth: number, normalRegions: number[][], length: number): number[] {
        if (ids.length < length) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getPalindromeLineForArea", "Palindrome line of length: " + length + ", can't be longer than the area it is supposed to be in: " + ids.length);
        }
        let line: number[] = [];
        let spacings = [];
        for (let i = 0; i < 8; i++) {
            spacings.push(this.getSpacing(masterWidth, 1 << i));
        }

        let triesLeft = 10 * length * ids.length / length * 10 + 1;
        while (triesLeft > 0) {
            triesLeft--;
            line = [];
            let isIdAvailable = ArrayUtils.createArray1d(ids.length, true);

            let randomIndex = Math.floor(Math.random() * ids.length);
            let firstCell = ids[randomIndex];
            isIdAvailable[randomIndex] = false;
            line.push(firstCell);

            let lastCell = firstCell;
            if (length % 2 === 0) {
                let neighborIndexes = RegionUtils.getNbIndexesByDirections(ids, isIdAvailable, masterWidth, firstCell, RegionUtils.ALL_DIRS_8);
                ArrayUtils.shuffle(neighborIndexes);
                for (let i = 0; i < neighborIndexes.length; i++) {
                    if (
                        !RegionUtils.twoIdsAreSubregion(normalRegions, firstCell, ids[neighborIndexes[i]])
                    ) {
                        lastCell = ids[neighborIndexes[i]];
                        isIdAvailable[neighborIndexes[i]] = false;
                        line.push(lastCell);
                        break;
                    }
                }
                if (firstCell === lastCell) {
                    continue;
                }
            }

            while (line.length < length) {
                let nbIndexesFirst = RegionUtils.getNbIndexesByDirections(ids, isIdAvailable, masterWidth, line[0], RegionUtils.ALL_DIRS_8);
                let nbIndexesLast = RegionUtils.getNbIndexesByDirections(ids, isIdAvailable, masterWidth, line[line.length - 1], RegionUtils.ALL_DIRS_8);
                ArrayUtils.shuffle(nbIndexesFirst);
                ArrayUtils.shuffle(nbIndexesLast);
                let found = false;
                for (let i = 0; i < nbIndexesFirst.length; i++) {
                    let firstIndex = nbIndexesFirst[i];
                    for (let j = 0; j < nbIndexesLast.length; j++) {
                        let lastIndex = nbIndexesLast[j];
                        if (firstIndex === lastIndex) {
                            continue;
                        }
                        if (
                            !RegionUtils.twoIdsAreSubregion(normalRegions, ids[firstIndex], ids[lastIndex])
                        ) {
                            isIdAvailable[firstIndex] = false;
                            isIdAvailable[lastIndex] = false;
                            line.unshift(ids[firstIndex]);
                            line.push(ids[lastIndex]);
                            found = true;
                            break;
                        }
                    }
                    if (found) {
                        break;
                    }
                }
                if ( !found) {
                    break;
                }
            }
            if (line.length === length) {
                return line;
            }
        }
        return line;
    }

    public static getPalindromeLinesForArea(ids: number[], masterWidth: number, normalRegions: number[][], minLength: number, maxLength: number, count: number): number[][] {
        if (ids.length < minLength * count) {
            throw new SudokuError("Unsupported", "RegionUtils.getPalindromeLinesForArea", "Palindrome minLength and count can't be so big that the lines can't fit in the area.");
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
            let newLine = RegionUtils.getPalindromeLineForArea(freeIds, masterWidth, normalRegions, length);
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

    // JAPANESE ARROW LINES

    // getJapaneseArrowLines and getRaysForArea don't jump over empty cells: a line ends at the first cell outside the
    // area, even if there are more cells of the area further in that direction
    // TODO add an option to jump over them

    // the lines only go to the first edge, so this wouldn't work for a donut
    public static getJapaneseArrowLines(ids: number[], masterWidth: number): number[][] {
        let lines: number[][] = [];
        let directions = [];
        for (let i = 0; i < 8; i++) {
            directions.push(1 << i);
        }
        let directionIndexes = ArrayUtils.createArray1dIncremented(8, 0, 1);
        let spacings = [];
        for (let i = 0; i < directions.length; i++) {
            spacings.push(RegionUtils.getSpacing(masterWidth, directions[i]));
        }
        for (let i = 0; i < ids.length; i++) {
            let line: number[] = [];
            ArrayUtils.shuffle(directionIndexes);
            for (let j = 0; j < directionIndexes.length; j++) {
                let direction = directions[directionIndexes[j]];
                let spacing = spacings[directionIndexes[j]];
                let lastPosition = ids[i];
                line = [lastPosition];
                while (true) {
                    if (lastPosition % masterWidth === 0 && (direction & (RegionUtils.UP_LEFT | RegionUtils.LEFT | RegionUtils.DOWN_LEFT)) !== 0) {
                        break;
                    } else if (lastPosition % masterWidth === masterWidth - 1 && (direction & (RegionUtils.UP_RIGHT | RegionUtils.RIGHT | RegionUtils.DOWN_RIGHT)) !== 0) {
                        break;
                    }
                    lastPosition += spacing;
                    if (ArrayUtils.indexOfNumberSorted(ids, lastPosition) === -1) {
                        break;
                    } else {
                        line.push(lastPosition);
                    }
                }
                if (line.length > 1) {
                    break;
                }
            }
            if (line.length < 2) {
                throw new SudokuError("Unsupported", "RegionUtils.getJapaneseArrowLines", "Can't generate japanese arrow lines for an area with an id that has no neighbors.");
            }
            lines.push(line);
        }
        return lines;
    }

    // RAY

    // for each id gets lines starting from that id going in the specified direction for each direction, but up to the first edge
    public static getRaysForArea(ids: number[], masterWidth: number, directions: number): number[][] {
        if ((directions & ~RegionUtils.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getRaysForArea", "Invalid directions for rays: " + directions);
        }
        let rays: number[][] = [];
        while (directions !== 0) {
            let direction = BinaryUtils.getFirstBit(directions);
            directions &= ~direction;
            let spacing = RegionUtils.getSpacing(masterWidth, direction);
            for (let i = 0; i < ids.length; i++) {
                let lastPosition = ids[i];
                let ray: number[] = [lastPosition];
                while (true) {
                    if (lastPosition % masterWidth === 0 && (direction & (RegionUtils.UP_LEFT | RegionUtils.LEFT | RegionUtils.DOWN_LEFT)) !== 0) {
                        break;
                    } else if (lastPosition % masterWidth === masterWidth - 1 && (direction & (RegionUtils.UP_RIGHT | RegionUtils.RIGHT | RegionUtils.DOWN_RIGHT)) !== 0) {
                        break;
                    }
                    lastPosition += spacing;
                    if (ArrayUtils.indexOfNumberSorted(ids, lastPosition) === -1) {
                        break;
                    } else {
                        ray.push(lastPosition);
                    }
                }
                if (ray.length > 1) {
                    rays.push(ray);
                }
            }
        }
        return rays;
    }

    // NEIGHBORS

    // for each id gets its neighbors in specified directions(if it has any) and can include the center id as the first id
    public static getNeighborsForIdsOfArea(ids: number[], masterWidth: number, includeOrigin: boolean, directions: number): number[][] {
        if ((directions & ~RegionUtils.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getNeighborsForIdsOfArea", "Invalid directions for neighboring cells: " + directions);
        }
        let dirs = [];
        for (let i = 0; i < 8; i++) {
            if ((directions & (1 << i)) !== 0) {
                dirs.push(1 << i);
            }
        }
        let spacings = [];
        for (let i = 0; i < dirs.length; i++) {
            spacings.push(RegionUtils.getSpacing(masterWidth, dirs[i]));
        }
        let regions: number[][] = [];
        for (let i = 0; i < ids.length; i++) {
            let originId = ids[i];
            let region: number[] = includeOrigin ? [originId] : [];
            for (let j = 0; j < dirs.length; j++) {
                let dir = dirs[j];
                if (originId % masterWidth === 0 && (dir & (RegionUtils.UP_LEFT | RegionUtils.LEFT | RegionUtils.DOWN_LEFT)) !== 0) {
                    continue;
                } else if (originId % masterWidth === masterWidth - 1 && (dir & (RegionUtils.UP_RIGHT | RegionUtils.RIGHT | RegionUtils.DOWN_RIGHT)) !== 0) {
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

    // PYRAMID - three cells, first one is the tip, then two cells in the next directions to the specified direction

    // size === floor count
    public static getPyramidTriplesForArea(ids: number[], masterWidth: number, size: number, direction: number = RegionUtils.DOWN): number[][] {
        if (BinaryUtils.countBits32(direction) !== 1 || (direction & ~RegionUtils.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getPyramidTriplesForArea", "Invalid single direction for pyramid pairs: " + direction);
        }
        size -= 1;
        let neighboringDirs = [RegionUtils.getNextDir(direction, true), RegionUtils.getNextDir(direction, false)];
        let spacings = [RegionUtils.getSpacing(masterWidth, neighboringDirs[0]), RegionUtils.getSpacing(masterWidth, neighboringDirs[1])];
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
                    ((dir & (RegionUtils.UP_LEFT | RegionUtils.LEFT | RegionUtils.DOWN_LEFT)) !== 0 && topId % masterWidth < size) ||
                    ((dir & (RegionUtils.UP_RIGHT | RegionUtils.RIGHT |RegionUtils.DOWN_RIGHT)) !== 0 && topId % masterWidth + 1 > masterWidth - size)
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
        if ((directions & ~RegionUtils.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getPyramidsForArea", "Invalid directions for pyramid pairs: " + directions);
        }
        let triples: number[][] = [];
        let freeIds = ids;
        let isIdFree = ArrayUtils.createArray1d(ids.length, true);
        let triesLeft = 1000;
        while (count > 0 && triesLeft > 0) {
            triesLeft--;
            let size = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
            let direction = BinaryUtils.getRandomBit(directions);
            let nextTriples = RegionUtils.getPyramidTriplesForArea(freeIds, masterWidth, size, direction);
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
                        let nbIndexes = RegionUtils.getNbIndexesByDirections(ids, true, masterWidth, nextTriples[i][j], RegionUtils.ALL_DIRS_8);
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

    // STAR PRODUCT REGIONS - returns regions of cells to multiply with each other, each region containing an additional cell, which is the first cell from that side

    private static getFullRowsColsAndRowsColsForStarProduct(rowCount: number, allRows: number[][], colCount: number, allCols: number[][]): [number[][], number[][], number[][], number[][]] {
        let fullRows: number[][] = [];
        let toChooseLeft = rowCount;
        let left = allRows.length;
        let i = 0;
        while (toChooseLeft > 0) {
            if (Math.random() < toChooseLeft / left) {
                fullRows.push(allRows[i]);
                toChooseLeft--;
            }
            left--;
            i++;
        }
        let fullCols: number[][] = [];
        toChooseLeft = colCount;
        left = allCols.length;
        i = 0;
        while (toChooseLeft > 0) {
            if (Math.random() < toChooseLeft / left) {
                fullCols.push(allCols[i]);
                toChooseLeft--;
            }
            left--;
            i++;
        }

        let rows: number[][] = [];
        let cols: number[][] = [];
        for (let i = 0; i < fullCols.length; i++) {
            cols.push([]);
        }
        for (let i = 0; i < fullRows.length; i++) {
            let row: number[] = [];
            for (let j = 0; j < fullRows[i].length; j++) {
                let id = fullRows[i][j];
                for (let k = 0; k < fullCols.length; k++) {
                    if (ArrayUtils.indexOfNumberSorted(fullCols[k], id) !== -1) {
                        row.push(id);
                        cols[k].push(id);
                        break;
                    }
                }
            }
            rows.push(row);
        }

        return [fullRows, fullCols, rows, cols];
    }

    private static getIsStarAndHaveStarIdsForStarProduct(
        rows: number[][], rowCount: number, colCount: number, rowIndexes: number[], colIndexes: number[], minStarCount: number
    ): [boolean[][], number[]] {
        let haveStarIds: number[] = [];
        let isStar: boolean[][] = <boolean[][]>ArrayUtils.createArray2d(rowCount, colCount, false);
        for (let y = 0; y < rowIndexes.length; y++) {
            ArrayUtils.shuffle(colIndexes);
            for (let x = 0; x < minStarCount; x++) {
                isStar[rowIndexes[y]][colIndexes[x]] = true;
                haveStarIds.push(rows[rowIndexes[y]][colIndexes[x]]);
            }
        }
        for (let x = 0; x < colIndexes.length; x++) {
            let starCount = 0;
            for (let y = 0; y < rowIndexes.length; y++) {
                if ( isStar[rowIndexes[y]][colIndexes[x]]) {
                    starCount++;
                }
            }
            if (starCount >= minStarCount) {
                continue;
            }
            ArrayUtils.shuffle(rowIndexes);
            let y = 0;
            while (starCount < minStarCount) {
                if ( !isStar[rowIndexes[y]][colIndexes[x]]) {
                    isStar[rowIndexes[y]][colIndexes[x]] = true;
                    haveStarIds.push(rows[rowIndexes[y]][colIndexes[x]]);
                    starCount++;
                }
                y++;
            }
        }
        return [isStar, haveStarIds];
    }

    public static getStarProductRegionsForRectangle(ids: number[], masterWidth: number, rowCount: number, colCount: number, minStarCount: number, directions: number): [number[][], number[]] {
        if (minStarCount < 2) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getStarProductRegionsForRectangle", "minStarCount can not be smaller than 2.");
        }
        if (rowCount < minStarCount || colCount < minStarCount) {
            throw new SudokuError("Unsupported", "RegionUtils.getStarProductRegionsForRectangle", "Can't have a row or a column count smaller than minStarCount for star product regions.");
        }
        if ((directions & ~RegionUtils.ALL_DIRS_4) !== 0) {
            throw new SudokuError("InvalidArgument", "RegionUtils.getStarProductRegionsForRectangle", "Invalid directions for Star product regions: " + directions);
        }

        let allRows = RegionUtils.getRowsForAreaByDirection(ids, masterWidth, RegionUtils.RIGHT);
        let allCols = RegionUtils.getColumnsForAreaByDirection(ids, masterWidth, RegionUtils.DOWN);
        if (allRows.length < rowCount || allCols.length < colCount) {
            throw new SudokuError("Unsupported", "RegionUtils.getStarProductRegionsForRectangle", `Not enough rows or columns for the desired row or column count in star product region generation.
            rows.length ${allRows.length}, rowCount ${rowCount}, columns.length ${allCols.length}, columnCount ${colCount}`);
        }
        let [fullRows, fullCols, rows, columns] = RegionUtils.getFullRowsColsAndRowsColsForStarProduct(rowCount, allRows, colCount, allCols);
        let rowIndexes = ArrayUtils.createArray1dIncremented(rowCount, 0, 1);
        let colIndexes = ArrayUtils.createArray1dIncremented(colCount, 0, 1);
        let [isStar, haveStarIds] = RegionUtils.getIsStarAndHaveStarIdsForStarProduct(rows, rowCount, colCount, rowIndexes, colIndexes, minStarCount);

        // get regions
        let regions: number[][] = [];
        for (let i = 0; i < 4; i++) {
            let dir = 1 << i;
            if ((directions & dir) === 0) {
                continue;
            }
            let isReverse = (dir & (RegionUtils.DOWN | RegionUtils.RIGHT)) !== 0;
            let isVertical = (dir & (RegionUtils.UP | RegionUtils.DOWN)) !== 0;

            let jCount = isVertical ? colCount : rowCount;
            for (let j = 0; j < jCount; j++) {
                let fullGridline = isVertical ? fullCols[j] : fullRows[j];
                let gridline = isVertical ? columns[j] : rows[j];
                let region: number[] = [fullGridline[isReverse ? fullGridline.length - 1 : 0]];
                for (let k = 0; k < gridline.length; k++) {
                    let yCounter = isVertical ? k : j;
                    let xCounter = isVertical ? j : k;
                    let y = (isReverse && isVertical) ? (rowCount - yCounter - 1) : yCounter;
                    let x = (isReverse && !isVertical) ? (colCount - xCounter - 1) : xCounter;
                    if (isStar[y][x]) {
                        region.push(gridline[isReverse ? gridline.length - k - 1 : k]);
                    }
                }
                ArrayUtils.sortNumbers(region, !isReverse)
                regions.push(region);
            }
        }
        return [regions, haveStarIds];
    }

}