import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Directions } from "./directions.js";

// Basic shapes on a grid of width masterWidth: rectangles, gridlines, sudoku regions, straight and diagonal lines,
// spirals, patterns and 2x2 quads.
//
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
export class Shapes {

    // get indexes of a rectangle within a larger rectangle(of certain width with the starting index of 0)
    public static getRectangle(from: number | [y: number, x: number], masterWidth: number, height: number, width: number): number[] {
        return Shapes.getRectangleStretched(from, masterWidth, height, width, 1, 1);
    }

    public static getRectangleStretched(
        from: number | [y: number, x: number],
        masterWidth: number, height: number, width: number,
        verticalStretch: number, horizontalStretch: number
    ): number[] {
        if (horizontalStretch < 1 || verticalStretch < 1) {
            throw new SudokuError("InvalidArgument", "Shapes.getRectangleStretched", "Stretch can not be smaller than 1 in any direction.");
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

    public static getRowsForAreaByDirection(ids: number[], masterWidth: number, direction: number = Directions.RIGHT): number[][] {
        if (ids.length === 0 || (direction & (Directions.RIGHT | Directions.LEFT)) === 0) {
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
        if (direction === Directions.LEFT) {
            for (let i = 0; i < rows.length; i++) {
                rows[i].reverse();
            }
        }
        return rows;
    }

    public static getColumnsForAreaByDirection(ids: number[], masterWidth: number, direction: number = Directions.DOWN): number[][] {
        if (ids.length === 0 || (direction & (Directions.UP | Directions.DOWN)) === 0) {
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
                if (direction === Directions.UP) {
                    columns[columns.length - 1].reverse();
                }
            }
        }
        return columns;
    }

    private static getDiagonalGridlinesForAreaByDirection(ids: number[], masterWidth: number, direction: number): number[][] {
        if (ids.length === 0 || (direction & Directions.ALL_DIRS_DIAGONAL) === 0) {
            return [];
        }
        let isTopLeft = (direction & (Directions.DOWN_RIGHT | Directions.UP_LEFT)) !== 0;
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
                if ((direction & (Directions.UP_LEFT | Directions.UP_RIGHT)) !== 0) {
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
    public static getGridlinesForArea(ids: number[], masterWidth: number, directions: number = Directions.RIGHT | Directions.DOWN): number[][] {
        if ((directions & ~(Directions.ALL_DIRS_8)) !== 0) {
            throw new SudokuError("InvalidArgument", "Shapes.getGridlinesForArea", "Invalid gridline directions: " + directions);
        }
        if (ids.length === 0) {
            return [];
        }
        let gridlines: number[][] = [];
        while (directions !== 0) {
            let direction = BinaryUtils.getFirstBit(directions);
            directions &= ~direction;
            switch (direction) {
                case Directions.UP:
                case Directions.DOWN:
                    gridlines = gridlines.concat(Shapes.getColumnsForAreaByDirection(ids, masterWidth, direction));
                    break;
                case Directions.RIGHT:
                case Directions.LEFT:
                    gridlines = gridlines.concat(Shapes.getRowsForAreaByDirection(ids, masterWidth, direction));
                    break;
                case Directions.DOWN_RIGHT:
                case Directions.DOWN_LEFT:
                case Directions.UP_LEFT:
                case Directions.UP_RIGHT:
                    gridlines = gridlines.concat(Shapes.getDiagonalGridlinesForAreaByDirection(ids, masterWidth, direction));
            }
        }
        return gridlines;
    }

    // input: sortedIds
    public static getRegionsForRectangle(ids: number[], subHeight: number, subWidth: number): number[][] {
        let masterWidth = subHeight * subWidth;
        if (ids.length !== masterWidth**2) {
            throw new SudokuError("InvalidArgument", "Shapes.getRegionsForRectangle", "ids.length must be the same as (subHeight * subWidth)**2");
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
        return Shapes.getRegionsForRectangle(ids, subHeight, subWidth).concat(Shapes.getGridlinesForArea(ids, masterWidth));
    }

    public static getStraightLineByDirection(from: number | [y: number, x: number], masterWidth: number, length: number, direction: number): number[] {
        if (typeof from !== "number") {
            from = from[0] * masterWidth + from[1];
        }
        if (BinaryUtils.countBits32(direction) !== 1 || (direction & Directions.ALL_DIRS_8) === 0) {
            throw new SudokuError("InvalidArgument", "Shapes.getStraightLineByDirection", "Invalid single direction: " + direction);
        }

        let spacing = Directions.getSpacing(masterWidth, direction);

        if (from + (length - 1) * spacing < 0) {
            throw new SudokuError("InvalidArgument", "Shapes.getStraightLineByDirection", "Line would reach into the negative numbers.");
        }
        if ((direction & (Directions.UP_LEFT | Directions.LEFT | Directions.DOWN_LEFT)) !== 0 && from % masterWidth + 1 < length) {
            throw new SudokuError("InvalidArgument", "Shapes.getStraightLineByDirection", "Line would go through the left side.");
        }
        if ((direction & (Directions.UP_RIGHT | Directions.RIGHT |Directions.DOWN_RIGHT)) !== 0 && from % masterWidth > masterWidth - length) {
            throw new SudokuError("InvalidArgument", "Shapes.getStraightLineByDirection", "Line would go through the right side.");
        }

        let line = [];
        for (let i = 0; i < length; i++) {
            line.push(from + spacing * i);
        }
        return line;
    }

    // generates diagonals starting from each corner - can generate for rectangles (height !== width)
    public static getDiagonalsByDirections(
        upLeftCornerId: number | [y: number, x: number], masterWidth: number, height: number, width: number,
        directions: number = Directions.DOWN_RIGHT | Directions.UP_RIGHT
    ): number[][] {
        if ((directions & ~(Directions.ALL_DIRS_DIAGONAL)) !== 0) {
            throw new SudokuError("InvalidArgument", "Shapes.getDiagonalsByDirections", "Invalid diagonal directions: " + directions);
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
            if ((direction & (Directions.DOWN_LEFT | Directions.UP_LEFT)) !== 0) {
                from += width - 1;
            }
            if ((direction & (Directions.UP_LEFT | Directions.UP_RIGHT)) !== 0) {
                from += (height - 1) * masterWidth;
            }
            lines.push(Shapes.getStraightLineByDirection(from, masterWidth, length, direction));
        }
        return lines;
    }

    public static getSpiralForRectangle(
        upLeftCornerId: number | [y: number, x: number], masterWidth: number, height: number, width: number,
        startCornerDir: number = Directions.UP_LEFT, isClockwise: boolean = true
    ): number[] {
        if ((startCornerDir & ~Directions.ALL_DIRS_DIAGONAL) !== 0 || BinaryUtils.countBits32(startCornerDir) !== 1) {
            throw new SudokuError("InvalidArgument", "Shapes.getSpiralForRectangle", "Invalid single diagonal direction: " + startCornerDir);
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
                    if ((startCornerDir & (Directions.UP_LEFT | Directions.DOWN_LEFT)) !== 0) {
                        direction = Directions.RIGHT;
                    } else {
                        id = upLeftCornerId + width - 1;
                        direction = Directions.LEFT;
                    }
                } else { // width === 1
                    length = height;
                    if ((startCornerDir & (Directions.UP_LEFT | Directions.UP_RIGHT)) !== 0) {
                        direction = Directions.DOWN;
                    } else {
                        id = upLeftCornerId + (masterWidth * (height - 1));
                        direction = Directions.UP;
                    }
                }
                spiral = spiral.concat(Shapes.getStraightLineByDirection(id, masterWidth, length, direction));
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
}
