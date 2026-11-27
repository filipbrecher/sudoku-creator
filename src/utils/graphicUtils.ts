import { SudokuError } from "../errors.js";
import { HintPositions } from "../regions/hintPositions.js";
import { Style } from "../rendering/style.js";
import { ArrayUtils } from "./arrayUtils.js";

// Helpers for drawing: roman numerals, text and shape sizes, directions and rotations, and whether a character renders.
export class GraphicUtils {
    private static romanNumeralLookup: {size: number, symbol: string}[] = [
        {size: 1000, symbol: "M"},{size: 900, symbol: "CM"},{size: 500, symbol: "D"},{size: 400, symbol: "CD"},
        {size: 100, symbol: "C"},{size: 90, symbol: "XC"},{size: 50, symbol: "L"},{size: 40, symbol: "XL"},
        {size: 10, symbol: "X"},{size: 9, symbol: "IX"},{size: 5, symbol: "V"},{size: 4, symbol: "IV"},
        {size: 1, symbol: "I"}
    ];

    public static getRomanNumeral(number: number): string {
        let roman = "";
        for (let i = 0; i < GraphicUtils.romanNumeralLookup.length; i++) {
            let nextLookup = GraphicUtils.romanNumeralLookup[i];
            while (number >= nextLookup.size) {
                roman += nextLookup.symbol;
                number -= nextLookup.size;
            }
        }
        return roman === "" ? "0" : roman;
    }

    public static getNumberListSortedShort(numbers: number[]): string {
        numbers = ArrayUtils.deepcopy(numbers);
        ArrayUtils.sortNumbers(numbers);
        if (numbers.length === 0) {
            return "";
        }
        let string = `${numbers[0]}`;
        let sectionCount = 1;
        let last = numbers[0];
        for (let i = 1; i < numbers.length; i++) {
            let next = numbers[i];
            if (next === last + 1) {
                sectionCount++;
            } else {
                if (sectionCount === 2) {
                    string += `,${last}`;
                } else if (sectionCount > 2) {
                    string += `-${last}`;
                }
                string += `,${next}`;
                sectionCount = 1;
            }
            last = next;
        }
        if (sectionCount === 2) {
            string += `,${last}`;
        } else if (sectionCount > 2) {
            string += `-${last}`;
        }
        return string;
    }

    public static getTextInWrapperSize(wrapperHeight: number, wrapperWidth: number, text: string, scaleText: boolean): number {
        let sizeMultiplier: number
        if (scaleText) {
            sizeMultiplier = text.length < 3 ? 0.9 : (1 / (text.length**0.75));
        } else {
            sizeMultiplier = 0.9
        }
        if (wrapperHeight / wrapperWidth >= 0.9) { // if the text should be sized by width
            return wrapperWidth * sizeMultiplier * 0.6;
        } else { // size the text by height
            return wrapperHeight * sizeMultiplier * 0.7;
        }
    }

    public static getShapeInWrapperSize(wrapperHeight: number, wrapperWidth: number): number {
        if (wrapperHeight > wrapperWidth) {
            return wrapperWidth;
        } else {
            return wrapperHeight;
        }
    }

    public static getHintPosForDirectionalRegion(region: [number, number][]): [number, number] {
        if (region.length < 2) {
            throw new SudokuError("InvalidArgument", "GraphicUtils.getHintPosForDirectionalRegion", "Cannot find out a hintPos for a region of size smaller than 2.");
        }
        let ys = [region[0][0], region[1][0]];
        let xs = [region[0][1], region[1][1]];
        return [HintPositions.getHintPosForDirectionalRegion(ys), HintPositions.getHintPosForDirectionalRegion(xs)];
    }

    public static getDirForTwoPositions(first: [number, number], second: [number, number]): number {
        let y = second[0] - first[0];
        let x = second[1] - first[1];
        for (let i = 0; i < Style.DIRS_8_XY.length; i++) {
            if (Style.DIRS_8_XY[i].y === y && Style.DIRS_8_XY[i].x === x) {
                return i;
            }
        }
        throw new SudokuError("InvalidArgument", "GraphicUtils.getDirForTwoPositions", `Invalid two positions: Aren't diagonally or orthogonally adjacent: [${first[0]}, ${first[1]}] [${second[0]}, ${second[1]}].`);
    }

    public static getRotationByDirForText(dir: number): number {
        switch (dir) {
            case Style.RIGHT:
            case Style.LEFT:
                return 0;
            case Style.BOTTOM:
                return 270;
            case Style.TOP:
                return 90;
            case Style.TOP_RIGHT:
            case Style.BOTTOM_LEFT:
                return 315;
            case Style.TOP_LEFT:
            case Style.BOTTOM_RIGHT:
                return 45;
            default:
                return 0;
        }
    }

    public static getRotationByDir(dir: number): number {
        return Style.cellContent.orthogonal.rotation[dir];
    }

    public static getNextDirClockwise(dir: number): number {
        if (dir > Style.LEFT) {
            return dir - 4;
        } else if (dir === Style.LEFT) {
            return Style.TOP_LEFT;
        } else {
            return dir + 5;
        }
    }

    public static getNextDirAnticlockwise(dir: number): number {
        if (dir < Style.TOP_LEFT) {
            return dir + 4;
        } else if (dir === Style.TOP_LEFT) {
            return Style.LEFT;
        } else {
            return dir - 5;
        }
    }

    // there are still some characters that it will incorrectly recognize as not rendering, but it is only a minimal amount of them
    public static unicodeCharacterRenders(char: string): boolean {
        if (char.length !== 1) {
            throw new SudokuError("InvalidArgument", "GraphicUtils.unicodeCharacterRenders", "Input must be a single character.");
        }

        const span = document.createElement('span');
        document.body.appendChild(span);

        span.style.visibility = 'hidden';
        span.style.fontFamily = 'Arial, sans-serif';

        span.innerText = '঱';
        const defaultWidth = span.offsetWidth;
        const defaultHeight = span.offsetHeight;

        span.innerText = char;
        const charWidth = span.offsetWidth;
        const charHeight = span.offsetHeight;

        document.body.removeChild(span);
        const placeholder = document.createElement('span');
        const testChar = document.createElement('span');
        document.body.appendChild(placeholder);
        document.body.appendChild(testChar);

        document.body.removeChild(placeholder);
        document.body.removeChild(testChar);
        return charWidth !== defaultWidth || charHeight !== defaultHeight;
    }
}
