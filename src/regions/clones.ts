import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";
import { PalindromeRegions } from "./palindrome.js";

// Pairs of same-shaped regions for the clone variant.
export class CloneRegions {

    // get a clone shape that is of a different shape from some other clones (rotation and reflection changes the shape)
    // the clone must fit in a desired rectangle and is of a specified size
    // forbiddenClones are saved with ids according to masterWidth
    private static getCloneShape(masterWidth: number, maxHeight: number, maxWidth: number, size: number, forbiddenClones: number[][]): number[] | null {
        if (size > maxHeight * maxWidth) {
            throw new SudokuError("Unsupported", "CloneRegions.getCloneShape", "Can't get a clone shape of a size bigger than maxHeight * maxWidth");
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
            let regions = regionCreator.regions;
            let cloneRegion: number[] = [];
            for (let i = 0; i < regions.length; i++) {
                if (regions[i].length === size) {
                    cloneRegion = regions[i];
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
            throw new SudokuError("Unsupported", "CloneRegions.getClonePairForArea", "Can't get a clone pair of a size bigger than maxHeight * maxWidth");
        } else if (ids.length < size * 2) {
            throw new SudokuError("Unsupported", "CloneRegions.getClonePairForArea", "Can't get a clone pair for a region that isn't big enough for the clones to fit in.");
        }
        let triesLeft = ids.length * size;
        while (triesLeft > 0) {
            triesLeft--;
            let cloneShape = CloneRegions.getCloneShape(masterWidth, maxHeight, maxWidth, size, forbiddenClones);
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
                        if (PalindromeRegions.twoIdsAreSubregion(normalRegions, firstClone[k], secondClone[k])) {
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
            throw new SudokuError("Unsupported", "CloneRegions.getClonePairsForArea", "Can't get clone pairs for a region that isn't big enough for the clone pairs to fit in.");
        }
        let freeIds = ids;
        let forbiddenClones = [];
        let countLeft = count;
        let triesLeft = 1000;
        while (countLeft > 0 && triesLeft > 0) {
            triesLeft--;
            let size = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
            let newPair = CloneRegions.getClonePairForArea(freeIds, masterWidth, normalRegions, maxHeight, maxWidth, size, forbiddenClones);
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
}
