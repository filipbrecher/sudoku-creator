class ArrayUtils {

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

    public static createArray1d(length: number, value: any): any[] {
        let array = [];
        for (let i = 0; i < length; i++) {
            array.push(value);
        }
        return array;
    }

    public static createArray2d(height: number, width: number, value: number): number[][] {
        let array = [];
        for (let y = 0; y < height; y++) {
            let row = [];
            for (let x = 0; x < width; x++) {
                row.push(value);
            }
            array.push(row);
        }
        return array;
    }

    // copies all arrays in an array recursively, but stops at non-array elements
    public static deepcopy(array: any): any {
        if (Array.isArray(array)) {
            let copy = [];
            for (let i = 0; i < array.length; i++) {
                copy.push(ArrayUtils.deepcopy(array[i]));
            }
            return copy;
        } else {
            return array;
        }
    }
}