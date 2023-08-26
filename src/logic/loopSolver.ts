class LoopSolver {
    // [hint] === mask for cell
    public static readonly countToBinary16: number[] = (
        (): number[] => {
            let output = ArrayUtils.createArray1d(5, 0);
            for (let i = 0; i < 16; i++) {
                output[BinaryUtils.countBits32(i)] |= 1 << i;
            }
            return output;
        }
    )();
    public static readonly crossFullBinary = LoopSolver.countToBinary16[0] | LoopSolver.countToBinary16[2];
    // [edge shift][direction] === mask for cell / cross
    public static readonly directionToBinary16: number[][] = (
        (): number[][] => {
            let output = ArrayUtils.createArray2d(2, 4, 0);
            for (let i = 0; i < 16; i++) {
                for (let shift = 0; shift < 4; shift++) {
                    if ((i & 1 << shift) !== 0) {
                        output[1][shift] |= 1 << i;
                    } else {
                        output[0][shift] |= 1 << i;
                    }
                }
            }
            return output;
        }
    )();
    // [edge direction, y offset, x offset][direction]
    // cell edge direction := top 0, right 1, bottom 2, left 3
    public static readonly cellDirectionToEdge: [number, number, number][] = [[0, 0, 0], [1, 0, 1], [0, 1, 0], [1, 0, 0]];
    // [edge direction, y offset, x offset][direction]
    // cross edge direction := top 0, right 1, bottom 2, left 3
    public static readonly crossDirectionToEdge: [number, number, number][] = [[1, -1, 0], [0, 0, 0], [1, 0, 0], [0, 0, -1]];
    // [0, y offset, x offset][direction]
    // cell16 cross2 direction := top-left 0, top-right 1, bottom-right 2, bottom-left 3
    public static readonly cell16directionToCross2: [number, number, number][] = [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]];
    // [y offset, x offset][direction] (find the other coral cell in the direction)
    // coral edge direction := cell edge direction
    public static readonly coralDirectionToNeighbour: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];

    public static solveHintsAndBinaries16(hints: number[][], binaries16: number[][], mapping: number[]): void {
        for (let y = 0; y < hints.length; y++) {
            for (let x = 0; x < hints[y].length; x++) {
                let newBinary16 = 0;
                let newBinaryCount = 0;
                for (let countShift = 0; countShift < 5; countShift++) {
                    if ((hints[y][x] & 1 << countShift) !== 0) {
                        newBinary16 |= mapping[countShift];
                    }
                    if ((binaries16[y][x] & mapping[countShift]) !== 0) {
                        newBinaryCount |= 1 << countShift;
                    }
                }
                binaries16[y][x] &= newBinary16;
                hints[y][x] &= newBinaryCount;
            }
        }
    }

    // return binary, if it exists. otherwise return defaultValue
    private static getBinary(binaries: number[][], y: number, x: number, defaultValue: number): number {
        if (y >= 0 && y < binaries.length && x >= 0 && x < binaries[y].length) {
            return binaries[y][x];
        } else {
            return defaultValue;
        }
    }

    // if binary exists, &= it
    private static andSetBinary(binaries: number[][], y: number, x: number, value: number): void {
        if (y >= 0 && y < binaries.length && x >= 0 && x < binaries[y].length) {
            binaries[y][x] &= value;
        }
    }

    public static solveBinaries16andBinaries2(binaries16: number[][], binaries2: number[][][], mapping: [number, number, number][]): void {
        for (let y = 0; y < binaries16.length; y++) {
            for (let x = 0; x < binaries16[y].length; x++) {
                let newBinary16 = binaries16[y][x];
                let newBinaries2 = ArrayUtils.createArray1d(4, 0);
                for (let dir = 0; dir < 4; dir++) {
                    let [binary2orientation, binary2offsetY, binary2offsetX] = mapping[dir];
                    for (let binary2shift = 0; binary2shift < 2; binary2shift++) {
                        if ((binaries16[y][x] & this.directionToBinary16[binary2shift][dir]) !== 0) {
                            newBinaries2[dir] |= 1 << binary2shift;
                        }
                        if ((this.getBinary(binaries2[binary2orientation], y + binary2offsetY, x + binary2offsetX, 1) & 1 << binary2shift) === 0) {
                            newBinary16 &= ~ this.directionToBinary16[binary2shift][dir];
                        }
                    }
                }
                binaries16[y][x] &= newBinary16;
                for (let dir = 0; dir < 4; dir++) {
                    let [binary2orientation, binary2offsetY, binary2offsetX] = mapping[dir];
                    this.andSetBinary(binaries2[binary2orientation], y + binary2offsetY, x + binary2offsetX, newBinaries2[dir]);
                }
            }
        }
    }

    // edges must be between different coral tiles
    public static solveCoralAndEdges(coral: number[][], edges: number[][][]): void {
        for (let y = 0; y < coral.length; y++) {
            for (let x = 0; x < coral[y].length; x++) {
                for (let dir = 0; dir < 4; dir++) {
                    let [dy, dx] = this.coralDirectionToNeighbour[dir];
                    let [edgeOrientation, edgeOffsetY, edgeOffsetX] = this.cellDirectionToEdge[dir];
                    let coral2Value = this.getBinary(coral, y + dy, x + dx, 1);
                    if (coral[y][x] !== 3 && coral2Value !== 3) {
                        let newEdge = 1 << (1 - BinaryUtils.countBits32(coral[y][x] & coral2Value));
                        this.andSetBinary(edges[edgeOrientation], y + edgeOffsetY, x + edgeOffsetX, newEdge);
                    }
                    let edgeValue = this.getBinary(edges[edgeOrientation], y + edgeOffsetY, x + edgeOffsetX, 1);
                    if (edgeValue !== 3) {
                        let newCoral = coral2Value;
                        let newCoral2 = coral[y][x];
                        if (edgeValue === 2) {
                            newCoral = newCoral >>> 1 | (newCoral & 1) << 1;
                            newCoral2 = newCoral2 >>> 1 | (newCoral2 & 1) << 1;
                        }
                        coral[y][x] &= newCoral;
                        this.andSetBinary(coral, y + dy, x + dx, newCoral2);
                    }
                }
            }
        }
    }
}