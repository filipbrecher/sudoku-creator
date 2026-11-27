import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Directions } from "./directions.js";
import { Shapes } from "./shapes.js";

// Star product regions: returns regions of cells to multiply with each other, each region containing an additional cell, which is the first cell from that side.
export class StarProductRegions {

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
            throw new SudokuError("InvalidArgument", "StarProductRegions.getStarProductRegionsForRectangle", "minStarCount can not be smaller than 2.");
        }
        if (rowCount < minStarCount || colCount < minStarCount) {
            throw new SudokuError("Unsupported", "StarProductRegions.getStarProductRegionsForRectangle", "Can't have a row or a column count smaller than minStarCount for star product regions.");
        }
        if ((directions & ~Directions.ALL_DIRS_4) !== 0) {
            throw new SudokuError("InvalidArgument", "StarProductRegions.getStarProductRegionsForRectangle", "Invalid directions for Star product regions: " + directions);
        }

        let allRows = Shapes.getRowsForAreaByDirection(ids, masterWidth, Directions.RIGHT);
        let allCols = Shapes.getColumnsForAreaByDirection(ids, masterWidth, Directions.DOWN);
        if (allRows.length < rowCount || allCols.length < colCount) {
            throw new SudokuError("Unsupported", "StarProductRegions.getStarProductRegionsForRectangle", `Not enough rows or columns for the desired row or column count in star product region generation.
            rows.length ${allRows.length}, rowCount ${rowCount}, columns.length ${allCols.length}, columnCount ${colCount}`);
        }
        let [fullRows, fullCols, rows, columns] = StarProductRegions.getFullRowsColsAndRowsColsForStarProduct(rowCount, allRows, colCount, allCols);
        let rowIndexes = ArrayUtils.createArray1dIncremented(rowCount, 0, 1);
        let colIndexes = ArrayUtils.createArray1dIncremented(colCount, 0, 1);
        let [isStar, haveStarIds] = StarProductRegions.getIsStarAndHaveStarIdsForStarProduct(rows, rowCount, colCount, rowIndexes, colIndexes, minStarCount);

        // get regions
        let regions: number[][] = [];
        for (let i = 0; i < 4; i++) {
            let dir = 1 << i;
            if ((directions & dir) === 0) {
                continue;
            }
            let isReverse = (dir & (Directions.DOWN | Directions.RIGHT)) !== 0;
            let isVertical = (dir & (Directions.UP | Directions.DOWN)) !== 0;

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
