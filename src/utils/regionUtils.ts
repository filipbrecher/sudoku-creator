class RegionUtils {

    public static readonly UP = 1;
    public static readonly RIGHT = RegionUtils.UP << 1;
    public static readonly DOWN = RegionUtils.RIGHT << 1;
    public static readonly LEFT = RegionUtils.DOWN << 1;
    public static readonly ALL_DIRS = this.UP | this.RIGHT | this.DOWN | this.LEFT;

    // CELL IDS - id's of cells in a 1d array
    // RECTANGLE - id's of cells in a 1d array that would make a rectangle in a 2d array with the width of masterWidth
    //              - can be an area
    // GRIDLINE - a row and a column / a row or a column
    // REGION - an array of cell ids
    // REGIONS - an array of arrays of a region ( number[][] === REGION[] )
    // AREA - an array of cell ids - usually meaning that there are regionCreator inside
    //      - although it doesn't have to be a connected graph
    // REGION SUDOKU - sudoku with rows, columns and regionCreator(as in normal sudoku) - all of those are called SUDOKU REGIONS


    // get indexes of a rectangle within a larger rectangle(of certain width with the starting index of 0)
    public static getRectangle(from: number | [y: number, x: number], masterWidth: number, height: number, width: number): number[] {
        return RegionUtils.getRectangleStretched(from, masterWidth, height, width, 1, 1);
    }

    public static getRectangleStretched(
        from: number | [y: number, x: number],
        masterWidth: number, height: number, width: number,
        verticalStretch: number, horizontalStretch: number
    ): number[] {
        if (horizontalStretch === 0 || verticalStretch === 0) {
            throw "GetRectangleStretchedException: stretch can not be 0 in any direction.";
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

    // GRIDLINES

    private static getRowsForArea(ids: number[], masterWidth: number, direction: number = RegionUtils.RIGHT): number[][] {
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

    private static getColumnsForArea(ids: number[], masterWidth: number, direction: number = RegionUtils.DOWN): number[][] {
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

    // return indexes for each gridline in specified directions
    public static getGridlinesForArea(ids: number[], masterWidth: number, directions: number = RegionUtils.RIGHT | RegionUtils.DOWN): number[][] {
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
                    gridlines = gridlines.concat(RegionUtils.getColumnsForArea(ids, masterWidth, direction));
                    break;
                case RegionUtils.RIGHT:
                case RegionUtils.LEFT:
                    gridlines = gridlines.concat(RegionUtils.getRowsForArea(ids, masterWidth, direction));
            }
        }
        return gridlines;
    }

    // input: sortedIds
    public static getRegionsForRectangle(ids: number[], subHeight: number, subWidth: number): number[][] {
        let masterWidth = subHeight * subWidth;
        if (ids.length !== masterWidth**2) {
            return [];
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

    // TODO - add diagonals + rename ALL_DIRS to ALL_DIRS_4 and add ALL_DIRS_DIAGONAL and ALL_DIRS_8

    // ORTHOGONAL

    private static getOrthogonalPairsByDirection(ids: number[], masterWidth: number, direction: number): number[][] {
        let spacing: number;
        let sign: (-1 | 1);
        switch (direction) {
            case RegionUtils.UP:
                spacing = masterWidth * -1; sign = -1; break;
            case RegionUtils.RIGHT:
                spacing = 1; sign = 1; break;
            case RegionUtils.DOWN:
                spacing = masterWidth; sign = 1; break;
            case RegionUtils.LEFT:
                spacing = -1; sign = -1; break;
            default: return [];
        }

        let pairs: number[][] = [];
        let sortedIds = ArrayUtils.sortNumbers(ArrayUtils.deepcopy(ids));
        for (let i = 0; i < sortedIds.length; i++) {
            let index = sortedIds[i]
            if (direction === RegionUtils.RIGHT && index % masterWidth === masterWidth - 1) {
                continue;
            } else if (direction === RegionUtils.LEFT && index % masterWidth === 0) {
                continue;
            }
            for (let j = i + sign; j * sign <= (i + spacing) * sign; j += sign) {
                if (j < 0 || j > sortedIds.length) {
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
    public static getOrthogonalPairsForArea(
        ids: number[], masterWidth: number, directions: number = RegionUtils.RIGHT | RegionUtils.DOWN
    ): number[][] {
        let pairs: number[][] = [];
        while (directions !== 0) {
            let direction = BinaryUtils.getFirstBit(directions);
            directions &= ~direction;
            pairs = pairs.concat(RegionUtils.getOrthogonalPairsByDirection(ids, masterWidth, direction));
        }
        return pairs;
    }

    public static getOrthogonalPairsForRegions(
        regions: number[][], masterWidth: number, directions: number = RegionUtils.RIGHT | RegionUtils.DOWN
    ): number[][] {
        let pairs: number[][] = [];
        for (let i = 0; i < regions.length; i++) {
            pairs = pairs.concat(RegionUtils.getOrthogonalPairsForArea(regions[i], masterWidth, directions));
        }
        return pairs;
    }

    // HINTS

    // for example a skyscraper hint, also this assumes that the hint fits on the board
    public static getHintPosForDirectionalRegion(region: number[]): number {
        if (region.length < 2) {
            throw "Cannot find out a hintPos for a region of size smaller than 2.";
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


}