import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { Directions } from "./directions.js";

// Rays: lines from a cell to the edge of the area in the given directions.
export class RayRegions {

    // for each id gets lines starting from that id going in the specified direction for each direction, but up to the first edge
    public static getRaysForArea(ids: number[], masterWidth: number, directions: number): number[][] {
        if ((directions & ~Directions.ALL_DIRS_8) !== 0) {
            throw new SudokuError("InvalidArgument", "RayRegions.getRaysForArea", "Invalid directions for rays: " + directions);
        }
        let rays: number[][] = [];
        while (directions !== 0) {
            let direction = BinaryUtils.getFirstBit(directions);
            directions &= ~direction;
            let spacing = Directions.getSpacing(masterWidth, direction);
            for (let i = 0; i < ids.length; i++) {
                let lastPosition = ids[i];
                let ray: number[] = [lastPosition];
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
}
