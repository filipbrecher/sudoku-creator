class SlitherlinkSolver {
    // [hint] === mask for cell
    public static readonly hintToCell: number[] = (
        (): number[] => {
            let output = ArrayUtils.createArray1d(5, 0);
            for (let i = 0; i < 16; i++) {
                output[BinaryUtils.countBits32(i)] |= 1 << i;
            }
            return output;
        }
    )();
    public static readonly crossFullBinary = SlitherlinkSolver.hintToCell[0] | SlitherlinkSolver.hintToCell[2];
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

    public static hintsAndCells(slitherlink: Slitherlink): void {
        for (let y = 0; y < slitherlink.height; y++) {
            for (let x = 0; x < slitherlink.width; x++) {
                let cell = 0;
                let hint = 0;
                for (let hintShift = 0; hintShift < 5; hintShift++) {
                    if ((slitherlink.hints[y][x] & 1 << hintShift) !== 0) {
                        cell |= this.hintToCell[hintShift];
                    }
                    if ((slitherlink.cells[y][x] & this.hintToCell[hintShift]) !== 0) {
                        hint |= 1 << hintShift;
                    }
                }
                slitherlink.cells[y][x] &= cell;
                slitherlink.hints[y][x] &= hint;
            }
        }
    }

    public static cellsAndEdges(slitherlink: Slitherlink): void {
        for (let y = 0; y < slitherlink.height; y++) {
            for (let x = 0; x < slitherlink.width; x++) {
                let cell = BinaryUtils.createFullBinary(16);
                let edges = ArrayUtils.createArray1d(4, 0);
                for (let dir = 0; dir < 4; dir++) {
                    let edgeOrientation = this.cellDirectionToEdge[dir][0];
                    let edgeY = y + this.cellDirectionToEdge[dir][1];
                    let edgeX = x + this.cellDirectionToEdge[dir][2];
                    for (let edgeShift = 0; edgeShift < 2; edgeShift++) {
                        if ((slitherlink.cells[y][x] & this.directionToBinary16[edgeShift][dir]) !== 0) {
                            edges[dir] |= 1 << edgeShift;
                        }
                        if ((slitherlink.edges[edgeOrientation][edgeY][edgeX] & 1 << edgeShift) === 0) {
                            cell &= ~ this.directionToBinary16[edgeShift][dir];
                        }
                    }
                }
                slitherlink.cells[y][x] &= cell;
                for (let dir = 0; dir < 4; dir++) {
                    let edgeOrientation = this.cellDirectionToEdge[dir][0];
                    let edgeY = y + this.cellDirectionToEdge[dir][1];
                    let edgeX = x + this.cellDirectionToEdge[dir][2];
                    slitherlink.edges[edgeOrientation][edgeY][edgeX] &= edges[dir];
                }
            }
        }
    }

    // return edge, if it exists. otherwise return 1
    private static getEdge(edges: number[][], y: number, x: number): number {
        if (y >= 0 && y < edges.length && x >= 0 && x < edges[y].length) {
            return edges[y][x];
        } else {
            return 1;
        }
    }

    // if edge exists, &= it
    private static setEdge(edges: number[][], y: number, x: number, value: number): void {
        if (y >= 0 && y < edges.length && x >= 0 && x < edges[y].length) {
            edges[y][x] &= value;
        }
    }

    public static crossesAndEdges(slitherlink: Slitherlink, flags: number): void {
        for (let y = 0; y < slitherlink.height + 1; y++) {
            for (let x = 0; x < slitherlink.width + 1; x++) {
                let cross = this.crossFullBinary;
                let edges = ArrayUtils.createArray1d(4, 0);
                for (let dir = 0; dir < 4; dir++) {
                    let edgeOrientation = this.crossDirectionToEdge[dir][0];
                    let edgeY = y + this.crossDirectionToEdge[dir][1];
                    let edgeX = x + this.crossDirectionToEdge[dir][2];
                    for (let edgeShift = 0; edgeShift < 2; edgeShift++) {
                        if ((slitherlink.crosses[y][x] & this.directionToBinary16[edgeShift][dir]) !== 0) {
                            edges[dir] |= 1 << edgeShift;
                        }
                        if ((this.getEdge(slitherlink.edges[edgeOrientation], edgeY, edgeX) & 1 << edgeShift) === 0) {
                            cross &= ~ this.directionToBinary16[edgeShift][dir];
                        }
                    }
                }
                slitherlink.crosses[y][x] &= cross;
                for (let dir = 0; dir < 4; dir++) {
                    let edgeOrientation = this.crossDirectionToEdge[dir][0];
                    let edgeY = y + this.crossDirectionToEdge[dir][1];
                    let edgeX = x + this.crossDirectionToEdge[dir][2];
                    this.setEdge(slitherlink.edges[edgeOrientation], edgeY, edgeX, edges[dir]);
                }
            }
        }
    }

    public static solveAll(slitherlink: Slitherlink, flags: number): void {
        this.hintsAndCells(slitherlink);
        this.cellsAndEdges(slitherlink);
        this.crossesAndEdges(slitherlink, flags);
    }

    public static solve(slitherlink: Slitherlink): void {
        throw "Solve for slitherlink not implemented. Use solveAll(). (only solves one iteration)";
    }
}