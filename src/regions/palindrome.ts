import { SudokuError } from "../errors.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { Directions } from "./directions.js";
import { LineRegions } from "./lines.js";

// The lines of the palindrome variant.
export class PalindromeRegions {

    public static twoIdsAreSubregion(regions: number[][], firstId: number, secondId: number): boolean {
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
            throw new SudokuError("InvalidArgument", "PalindromeRegions.getPalindromeLineForArea", "Palindrome line of length: " + length + ", can't be longer than the area it is supposed to be in: " + ids.length);
        }
        let line: number[] = [];
        let spacings = [];
        for (let i = 0; i < 8; i++) {
            spacings.push(Directions.getSpacing(masterWidth, 1 << i));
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
                let neighborIndexes = LineRegions.getNbIndexesByDirections(ids, isIdAvailable, masterWidth, firstCell, Directions.ALL_DIRS_8);
                ArrayUtils.shuffle(neighborIndexes);
                for (let i = 0; i < neighborIndexes.length; i++) {
                    if (
                        !PalindromeRegions.twoIdsAreSubregion(normalRegions, firstCell, ids[neighborIndexes[i]])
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
                let nbIndexesFirst = LineRegions.getNbIndexesByDirections(ids, isIdAvailable, masterWidth, line[0], Directions.ALL_DIRS_8);
                let nbIndexesLast = LineRegions.getNbIndexesByDirections(ids, isIdAvailable, masterWidth, line[line.length - 1], Directions.ALL_DIRS_8);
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
                            !PalindromeRegions.twoIdsAreSubregion(normalRegions, ids[firstIndex], ids[lastIndex])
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
            throw new SudokuError("Unsupported", "PalindromeRegions.getPalindromeLinesForArea", "Palindrome minLength and count can't be so big that the lines can't fit in the area.");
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
            let newLine = PalindromeRegions.getPalindromeLineForArea(freeIds, masterWidth, normalRegions, length);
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
}
