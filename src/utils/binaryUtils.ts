class BinaryUtils {

    public static countBits32(binary: number): number {
        binary = binary - ((binary >>> 1) & 0x55555555);
        binary = (binary & 0x33333333) + ((binary >>> 2) & 0x33333333);
        return ((binary + (binary >>> 4) & 0xF0F0F0F) * 0x1010101) >>> 24;
    }

    // bits have incremented values by 1, starting from 1 from the least important bit
    public static binary32ToNumbers(binary: number): number[] {
        let numbers = [];
        let i = 1
        while (binary !== 0) {
            if ((binary & 1) !== 0) {
                numbers.push(i);
            }
            i++;
            binary >>>= 1;
        }
        return numbers;
    }

    // converts a value n of 1-32 to a 1 shifted to the left n-1 times
    public static valuesToBinary32(values: number[]): number {
        let binary = 0;
        for (let i = 0; i < values.length; i++) {
            let value = values[i];
            if (value < 1 || value > 32) {
                throw "Only values from 1 to 32 can be converted to binary representation";
            }
            binary |= 1 << (value - 1);
        }
        return binary;
    }


}

