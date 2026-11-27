import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Directions } from "./directions.js";

// The lines of the japanese arrow variant.
export class JapaneseArrowRegions {

    // getJapaneseArrowLines and RayRegions.getRaysForArea don't jump over empty cells: a line ends at the first cell outside the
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
            spacings.push(Directions.getSpacing(masterWidth, directions[i]));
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
                    if (lastPosition % masterWidth === 0 && (direction & (Directions.UP_LEFT | Directions.LEFT | Directions.DOWN_LEFT)) !== 0) {
                        break;
                    } else if (lastPosition % masterWidth === masterWidth - 1 && (direction & (Directions.UP_RIGHT | Directions.RIGHT | Directions.DOWN_RIGHT)) !== 0) {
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
                throw new SudokuError("Unsupported", "JapaneseArrowRegions.getJapaneseArrowLines", "Can't generate japanese arrow lines for an area with an id that has no neighbors.");
            }
            lines.push(line);
        }
        return lines;
    }
}
