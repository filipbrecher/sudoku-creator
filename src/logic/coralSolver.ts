class CoralSolver {
    public static readonly orthogonalDirections: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    public static readonly diagonalDirections: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    public static readonly allDirections: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1], [-1, -1], [1, -1], [1, 1], [-1, 1]];

    public static solveAtLeastOne(coral: number[][], mask: number): void {
        let valueCount = 0;
        for (const row of coral) {
            for (const binary of row) {
                if ((binary & mask) !== 0) {
                    valueCount += 1;
                    if (valueCount > 1) {
                        return;
                    }
                }
            }
        }
        if (valueCount === 0) {
            coral[0][0] = 0;
        } else if (valueCount === 1) {
            for (let y = 0; y < coral.length; y++) {
                for (let x = 0; x < coral[y].length; x++) {
                    if ((coral[y][x] & mask) !== 0) {
                        coral[y][x] &= mask;
                    }
                }
            }
        }
    }

    public static bfd(startY: number, startX: number, coral: number[][], mask: number, directions: [number, number][], already: boolean[][]): boolean[][] {
        if (! already[startY][startX] && (coral[startY][startX] & mask) !== 0) {
            let border: [number, number][] = [[startY, startX]];
            already[startY][startX] = true;
            while (border.length !== 0) {
                let [y, x] = border[border.length - 1];
                border.pop();
                for (const [dy, dx] of directions) {
                    let newY = y + dy;
                    let newX = x + dx;
                    if (ArrayUtils.isInArray2d(coral.length, coral[0].length, newY, newX)) {
                        if ((coral[newY][newX] & mask) !== 0) {
                            if (! already[newY][newX]) {
                                already[newY][newX] = true;
                                border.push([newY, newX]);
                            }
                        }
                    }
                }
            }
        }
        return already;
    }

    public static solveConnectivity(coral: number[][], mask: number, directions: [number, number][]): void {
        for (let startY = 0; startY < coral.length; startY++) {
            for (let startX = 0; startX < coral[startY].length; startX++) {
                if (coral[startY][startX] === mask) {
                    let already = this.bfd(startY, startX, coral, mask, directions, ArrayUtils.createArray2d(coral.length, coral[0].length, false));
                    for (let y = 0; y < coral.length; y++) {
                        for (let x = 0; x < coral[y].length; x++) {
                            if (! already[y][x]) {
                                coral[y][x] &= ~ mask;
                            }
                        }
                    }
                    return;
                }
            }
        }
    }

    public static solveConnectivityToSide(coral: number[][], mask: number, directions: [number, number][]): void {
        let already = ArrayUtils.createArray2d(coral.length, coral[0].length, false);
        for (let startY = 0; startY < coral.length; startY++) {
            for (let startX = 0; startX < coral[startY].length; startX++) {
                if (startY === 0 || startX === 0 || startY === coral.length - 1 || startX === coral[0].length - 1) {
                    already = this.bfd(startY, startX, coral, mask, directions, already);
                }
            }
        }
        for (let y = 0; y < coral.length; y++) {
            for (let x = 0; x < coral[y].length; x++) {
                if (! already[y][x]) {
                    coral[y][x] &= ~ mask;
                }
            }
        }
    }
}