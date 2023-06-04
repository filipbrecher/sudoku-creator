class RegionUtils {

    // get indexes of a rectangle within a larger rectangle(of certain width with the starting index of 0)
    public static getSubrectangle(from: number | [y: number ,x: number], height: number, width: number, masterWidth: number): number[] {
        if (typeof from !== "number") {
            from = from[0] * masterWidth + from[1];
        }
        let array = [];
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                array.push(from + y * masterWidth + x);
            }
        }
        return array;
    }

    public static getRowsForCellIds(ids: number[], masterWidth: number): number[][] {
        if (ids.length === 0) {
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
        return rows;
    }

    public static getColumnsForCellIds(ids: number[], masterWidth: number): number[][] {
        if (ids.length === 0) {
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
            }
        }
        return columns;
    }

    // return indexes for each column's and row's cells in a specified region (doesn't have to be a rectangle, but why
    // would you call this function otherwise?)
    public static getGridlinesForCellIds(ids: number[], masterWidth: number): number[][] {
        if (ids.length === 0) {
            return [];
        }
        return RegionUtils.getRowsForCellIds(ids, masterWidth).concat(RegionUtils.getColumnsForCellIds(ids, masterWidth));
    }

    // input: sortedIds, height: height of each Subregion, width: width of each Subregion
    public static getRegionsForSubrectangle(ids: number[], height: number, width: number): number[][] {
        let masterWidth = height * width;
        if (ids.length !== masterWidth**2) {
            return [];
        }
        let regions: number[][] = [];
        for (let i = 0; i < height * width; i++) {
            regions.push([]);
        }
        for (let i = 0; i < masterWidth**2; i++) {
            let y = Math.floor(i / masterWidth);
            let x = i % masterWidth;
            let regY = Math.floor(y / height);
            let regX = Math.floor(x / width);
            regions[regY * height + regX].push(ids[i]);
        }
        return regions;
    }

    // for a sudoku with regions
    public static getRegionSudokuRegionsForCellIds(ids: number[], masterWidth: number, height: number, width: number): number[][] {
        return RegionUtils.getRegionsForSubrectangle(ids, height, width).concat(RegionUtils.getGridlinesForCellIds(ids, masterWidth));
    }

}