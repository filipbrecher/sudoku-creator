import { SudokuError } from "../errors.js";
import { Directions } from "./directions.js";

// The diagonal lines of the little killer variant.
export class LittleKillerRegions {

    // return little killer regions - hintPos included - diagonal direction returns the diagonal region
    public static getLittleKillerLinesForRectangle(
        upLeftCornerId: number | [y: number, x: number], masterWidth: number, height: number, width: number,
        directions: number, minLength: number, maxLength: number | null = null, isClockwise: boolean = true
    ): number[][] {
        if ((directions & ~Directions.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "LittleKillerRegions.getLittleKillerLinesForRectangle", "Invalid directions for littleKiller generation: " + directions);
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
            spacings.push(Directions.getSpacing(masterWidth, actualDirs[i]));
        }
        let startingCorners: number[] = [];
        let increments: [number, number][] = [];
        for (let i = 0; i < 8; i++) {
            let direction = 1 << i;
            let cornerId = upLeftCornerId;
            switch (direction) {
                case Directions.UP:
                    increments.push([0, isClockwise ? 1 : -1]);
                    cornerId += isClockwise ? 0 : width - 1;
                    break;
                case Directions.RIGHT:
                    increments.push([isClockwise ? 1 : -1, 0]);
                    cornerId += width - 1;
                    cornerId += isClockwise ? 0 : (height - 1) * masterWidth;
                    break;
                case Directions.DOWN:
                    increments.push([0, isClockwise ? -1 : 1]);
                    cornerId += (height - 1) * masterWidth;
                    cornerId += isClockwise ? (width - 1) : 0;
                    break;
                case Directions.LEFT:
                    increments.push([isClockwise ? -1 : 1, 0]);
                    cornerId += isClockwise ? (height - 1) * masterWidth : 0;
                    break;
                case Directions.UP_RIGHT: cornerId += width - 1; break;
                case Directions.DOWN_RIGHT: cornerId += width - 1 + (height - 1) * masterWidth; break;
                case Directions.DOWN_LEFT: cornerId += (height - 1) * masterWidth; break;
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
}
