import { ArrayUtils } from "./arrayUtils.js";
import { SudokuError } from "../errors.js";

// Helpers for the possible numbers of a cell as bits (number 1 is the lowest bit): counting, converting, finding
// and masking bits.
// Numbers go from 1 to 31: number 32 would be the bit 1 << 31, which is negative in JavaScript's 32-bit bit operations,
// and only some constraints handle it (e.g. skyscraper, skyscraperVisible, greaterThanOrEqual).
export class BinaryUtils {

    public static countBits32(binary: number): number {
        binary = binary - ((binary >>> 1) & 0x55555555);
        binary = (binary & 0x33333333) + ((binary >>> 2) & 0x33333333);
        return ((binary + (binary >>> 4) & 0xF0F0F0F) * 0x1010101) >>> 24;
    }

    public static has1Bit32(binary: number): boolean {
        return ((binary & (binary - 1)) === 0) && (binary !== 0);
    }

    // add up all 1s - 1 in all binaries, if a binary has zero 1s then return -1
    public static countExtraBits32(binaries: (number | null)[]): number {
        let extraBitCount = 0;
        for (let i = 0; i < binaries.length; i++) {
            if (binaries[i] === null) {
                continue;
            }
            if (binaries[i] === 0) {
                return -1;
            }
            extraBitCount += BinaryUtils.countBits32(binaries[i]!) - 1;
        }
        return extraBitCount;
    }

    public static binary32ToString(binary: number): string {
        let string = "";
        for (let i = 31; i >= 0; i--) {
            string += (binary & (1 << i)) === 0 ? "0" : "1";
        }
        return string;
    }

    // bits have incremented values by 1, starting from 1 from the least important bit
    public static binary32ToNumbers(binary: number): number[] {
        let numbers = [];
        let i = 1;
        while (binary !== 0) {
            if ((binary & 1) !== 0) {
                numbers.push(i);
            }
            i++;
            binary >>>= 1;
        }
        return numbers;
    }

    public static binary32ToShifts(binary: number): number[] {
        let shifts = [];
        let i = 0;
        while (binary !== 0) {
            if ((binary & 1) !== 0) {
                shifts.push(i);
            }
            i++;
            binary >>>= 1;
        }
        return shifts;
    }

    public static numberToBinary32(number: number): number {
        return 1 << (number - 1);
    }

    // converts a value n of 1-32 to a 1 shifted to the left n-1 times
    public static numbersToBinary32(numbers: number[]): number {
        let binary = 0;
        for (let i = 0; i < numbers.length; i++) {
            let number = numbers[i];
            if (number < 1 || number > 32) {
                throw new SudokuError("InvalidArgument", "BinaryUtils.numbersToBinary32", "Only an array with numbers from 1 to 32 can be converted to binary representation");
            }
            binary |= 1 << (number - 1);
        }
        return binary;
    }

    // 1 => 1, 2 => 2, 3 => 4, 4 => 8, 5 => 16, and so on
    public static numbersToBinaries32(numbers: number[]): number[] {
        return numbers.map(
            (value: number) => { return 1 << (value - 1); }
        );
    }

    // leftSide 2 and rightSide 10 gives 210, lS 5 + rS 2 gives 52, lS 0 + rS 2 gives 2, lS 2 + rS 0 gives 20
    public static concatenateTwoDigitNumbers(leftSide: number, rightSide: number): number {
        if (leftSide >= 100 || leftSide < 0 || rightSide >= 100 || rightSide < 0) {
            throw new SudokuError("InvalidArgument", "BinaryUtils.concatenateTwoDigitNumbers", "Cannot concatenate two numbers if one of them is 100 or more, or smaller than 0.");
        }
        return leftSide * (rightSide < 10 ? 10 : 100) + rightSide;
    }

    // return the index of a binary with the least amount of 1s but more than one 1.
    public static getBinaryIdWithLeastValues(binaries: (number | null)[]): number {
        let leastOnes = 33;
        let index = -1;

        for (let i = 0; i < binaries.length; i++) {
            if (binaries[i] === null) {
                continue;
            }
            let bitCount = BinaryUtils.countBits32(binaries[i]!);
            if (bitCount < leastOnes && bitCount > 1) {
                leastOnes = bitCount;
                index = i;
            }
        }
        return index;
    }

    public static diagonallyReflectBits32Array1d(binaries: number[], fromFullBinary: number, toFullBinary: number): void {
        if (binaries.length > 32) {
            throw new SudokuError("InvalidArgument", "BinaryUtils.diagonallyReflectBits32Array1d", "Can not diagonally reflect binaries of length bigger than 32.");
        }
        let fromShifts = BinaryUtils.binary32ToShifts(fromFullBinary);
        let toShifts = BinaryUtils.binary32ToShifts(toFullBinary);
        if (binaries.length !== toShifts.length) {
            throw new SudokuError("InvalidArgument", "BinaryUtils.diagonallyReflectBits32Array1d", "Can not diagonally reflect binaries to a different binary count than the binaries' length.");
        }
        let reflection = ArrayUtils.createArray1d(fromShifts.length, 0);
        for (let i = 0; i < binaries.length; i++) {
            for (let j = 0; j < fromShifts.length; j++) {
                if (((1 << fromShifts[j]) & binaries[i]) !== 0) {
                    reflection[j] |= 1 << toShifts[i];
                }
            }
        }
        while (binaries.length > reflection.length) {
            binaries.pop();
        }
        for (let i = 0; i < reflection.length; i++) {
            if (i < binaries.length) {
                binaries[i] = reflection[i];
            } else {
                binaries.push(reflection[i]);
            }
        }
    }

    public static getMaxBinary(binaries: number[]): number {
        let max = 0;
        for (let i = 0; i < binaries.length; i++) {
            max |= binaries[i];
        }
        return max;
    }

    public static getRandomBit(binary: number): number {
        let bitCount = BinaryUtils.countBits32(binary);
        let chosen = Math.floor(Math.random() * bitCount);
        let nextBit;
        while (true) {
            nextBit = ~(binary - 1) & binary
            if (chosen === 0) {
                return nextBit;
            }
            binary -= nextBit;
            chosen--;
        }
    }

    public static getFirstBitShift(binary: number): number {
        if (binary === 0) {
            return -1;
        }
        let shift = 0;
        while ((binary & 1) !== 1) {
            binary >>>= 1;
            shift++;
        }
        return shift;
    }

    public static getLastBitShift(binary: number): number {
        if (binary === 0) {
            return -1;
        }
        let shift = 31;
        while((binary & (1 << shift)) === 0) {
            shift--;
        }
        return shift;
    }

    public static getFirstBit(binary: number): number {
        return ~(binary - 1) & binary;
    }

    public static getLastBit(binary: number): number {
        binary |= binary >>> 1;
        binary |= binary >>> 2;
        binary |= binary >>> 4;
        binary |= binary >>> 8;
        binary |= binary >>> 16;
        return ((binary + 1) >>> 1) | (binary & (1 << 31));
    }

    public static getEvenMask(): number {
        return 0xAAAAAAAA;
    }

    public static getOddMask(): number {
        return 0x55555555;
    }

    // 2, 8, 32, ...
    public static getEvenBits(binary: number): number{
        return binary & 0xAAAAAAAA;
    }

    // 1, 4, 16, ...
    public static getOddBits(binary: number): number{
        return binary & 0x55555555;
    }
}

