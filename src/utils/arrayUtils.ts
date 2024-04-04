class ArrayUtils {

    public static createArray1d(length: number, value: any): any[] {
        let array = [];
        for (let i = 0; i < length; i++) {
            array.push(value);
        }
        return array;
    }

    public static createArray1dIncremented(length: number, startingValue: number, increment: number): number[] {
        let array = [];
        let value = startingValue;
        while (length > 0) {
            array.push(value);
            value += increment;
            length--;
        }
        return array;
    }

    public static createArray1dFromSections(sections: [number, number][]): number[] {
        let array = [];
        for (let i = 0; i < sections.length; i++) {
            let start = sections[i][0];
            let end = sections[i][1];
            let increment = start < end ? 1 : -1;
            for (let j = start; j !== end + increment; j += increment) {
                array.push(j);
            }
        }
        return array;
    }

    // array and minus must be sorted in ascending order and with no duplicates
    public static sortedArray1dDifference(array: number[], minus: number[]): number[] {
        let difference: number[] = [];

        let i = 0;
        let j = 0;
        while (i < array.length) {
            if (j >= minus.length) {
                difference.push(array[i]);
                i++;
            } else if (array[i] > minus[j]) {
                j++;
            } else if (array[i] < minus[j]) {
                difference.push(array[i]);
                i++;
            } else {
                i++;
                j++;
            }
        }

        return difference;
    }

    public static mapArray1d(size: number, method: (i: number) => any): any[] {
        let array = [];
        for (let i = 0; i < size; i++) {
            array.push(method(i));
        }
        return array;
    }

    public static mapArray2d(height: number, width: number, method: (y: number, x: number) => any): any[][] {
        let array: any[][] = [];
        for (let y = 0; y < height; y++) {
            array.push([]);
            for (let x = 0; x < width; x++) {
                array[y].push(method(y, x));
            }
        }
        return array;
    }

    public static createArray2d(height: number, width: number, value: any): any[][] {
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

    public static createArray2dFrom1d(array: any[], masterWidth: number): any[][] {
        let newArr: any[][] = [];
        let height = Math.ceil(array.length / masterWidth);
        for (let y = 0; y < height; y++) {
            let row = [];
            for (let x = 0; x < masterWidth; x++) {
                let id = y * masterWidth + x;
                if (id < array.length) {
                    row.push(array[id]);
                }
            }
            newArr.push(row);
        }
        return newArr;
    }

    public static createArrayXYFrom1d(array: number[], masterWidth: number): [number, number][] {
        let arrayXY: [number, number][] = [];
        for (let i = 0; i < array.length; i++) {
            let id = array[i];
            let y = Math.floor(id / masterWidth);
            let x = id % masterWidth;
            arrayXY.push([y , x]);
        }
        return arrayXY;
    }

    public static getPosXYFromId(id: number, masterWidth: number): [number, number] {
        let posY = Math.floor(id / masterWidth);
        let posX = id % masterWidth;
        return [posY, posX];
    }

    public static isInArray2d(height: number, width: number, y: number, x: number): boolean {
        return y > -1 && y < height && x > -1 && x < width;
    }

    public static indexOfPosXY(array: [number, number][], posXY: [number, number]): number {
        for (let i = 0; i < array.length; i++) {
            if (array[i][0] === posXY[0] && array[i][1] === posXY[1]) {
                return i;
            }
        }
        return -1;
    }

    public static indexOfDoubleArrayNotSorted(array: [number, number][], notSortedElement: number[]): number {
        if (notSortedElement.length !== 2) {
            throw "IndexOfDoubleArrayException: can't check for an element of length !== 2";
        }
        for (let i = 0; i < array.length; i++) {
            if (
                (array[i][0] === notSortedElement[0] && array[i][1] === notSortedElement[1]) ||
                (array[i][0] === notSortedElement[1] && array[i][1] === notSortedElement[0])
            ) {
                return i;
            }
        }
        return -1;
    }

    // array must be sorted
    public static indexOfNumberSorted(array: number[], number: number): number {
        let min = 0;
        let max = array.length - 1;
        while (min < max) {
            let id = Math.floor((min + max) / 2);
            if (array[id] > number) {
                max = id - 1;
            } else if (array[id] < number) {
                min = id + 1;
            } else {
                return id;
            }
        }
        return array[min] === number ? min : -1;
    }

    public static getPosXYofLowestIdValue(array: [number, number][]): [number, number] {
        if (array.length === 0) {
            throw "Cannot find posXY of lowest id value in an array with no length";
        }
        let lowestY = Infinity;
        let lowestX = Infinity;
        for (let i = 0; i < array.length; i++) {
            let y = array[i][0];
            let x = array[i][1];
            if (y < lowestY) {
                lowestY = y;
                lowestX = x;
            } else if (y === lowestY && x < lowestX) {
                lowestX = x;
            }
        }
        return [lowestY, lowestX];
    }

    public static sortedArraysContainSameNumber(arrayOne: number[], arrayTwo: number[]): boolean {
        let i = 0;
        let j = 0;
        while (i < arrayOne.length && j < arrayTwo.length) {
            if (arrayOne[i] < arrayTwo[j]) {
                i++;
            } else if (arrayOne[i] > arrayTwo[j]) {
                j++;
            } else {
                return true;
            }
        }
        return false;
    }

    // depth 0 means that Array.isArray(array) is false
    public static isArrayToDepth(array: any, depth: number): boolean {
        while (depth > 0) {
            if ( !(array instanceof Array)) {
                return false;
            }
            if (array.length === 0) {
                return depth > 1 ? false : true!;
            }
            array = array[0];
            depth--;
        }
        return true;
    }

    public static sortNumbers(array: number[], asc: boolean = true): number[] {
        array.sort(
            (a: number, b: number) => { return asc ? a - b : b - a; }
        );
        return array;
    }

    public static sortByBinaryCounts(array: number[], asc: boolean = true): number[] {
        array.sort(
            (a: number, b: number) => {
                if (asc) {
                    return BinaryUtils.countBits32(a) - BinaryUtils.countBits32(b);
                } else {
                    return BinaryUtils.countBits32(b) - BinaryUtils.countBits32(a);
                }
            }
        );
        return array;
    }

    public static isSortedNumerically(array: number[], asc: boolean = true): boolean {
        for (let i = 0; i < array.length - 1; i++) {
            if (asc && array[i] > array[i + 1]) {
                return false;
            }
            if (!asc && array[i] < array[i + 1]) {
                return false;
            }
        }
        return true;
    }

    public static shuffle(array: any[]) {
        for (let i = array.length - 1; i > 0; i--) {
            let randomNum = Math.floor(Math.random() * (i + 1));
            let temp = array[i];
            array[i] = array[randomNum];
            array[randomNum] = temp;
        }
    }

    public static getRandomElement(array: any[]): any {
        return array[Math.floor(Math.random() * array.length)];
    }

    public static getRandomElementWithWeights(array: any[], weights: number[]): any {
        if (array.length !== weights.length) {
            throw "UnexpectedValues: Can't pick a random element of an array with a length different to the weights length.";
        }
        let chanceLeft = 0;
        for (let i = 0; i < weights.length; i++) {
            chanceLeft += weights[i];
        }
        for (let i = 0; i < array.length; i++) {
            if (Math.random() < weights[i] / chanceLeft) {
                return array[i];
            }
            chanceLeft -= weights[i];
        }
    }

    // array must contain array[i].weight: number AND array[i].elementIdentifier: any
    public static getRandomElementWithWeightsInObject(array: any[], elementIdentifier: string): any {
        let chanceLeft = 0;
        for (let i = 0; i < array.length; i++) {
            chanceLeft += array[i].weight;
        }
        for (let i = 0; i < array.length; i++) {
            if (Math.random() < array[i].weight / chanceLeft) {
                return array[i][elementIdentifier];
            }
            chanceLeft -= array[i].weight;
        }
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

    public static deepcopyArray1d(array: any[]): any[] {
        let output = [];
        for (const element of array) {
            output.push(element);
        }
        return output;
    }

    public static deepcopyArray2d(array: any[][]): any[][] {
        return array.map(row => row.slice());
    }

    // push all non-array elements to output ; return output
    public static flatten(array: any, output: any[] = []): any[] {
        if (Array.isArray(array)) {
            for (const element of array) {
                this.flatten(element, output);
            }
        } else {
            output.push(array);
        }
        return output;
    }
}