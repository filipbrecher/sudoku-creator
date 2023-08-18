class Slitherlink {
    public readonly height: number;
    public readonly width: number;

    public hints: number[][]; // 5-bit
    public cells: number[][]; // 16-bit
    public crosses: number[][]; // 16-bit
    public coral: number[][]; // 2-bit
    public edges: number[][][]; // 2-bit ; [horizontal, vertical]

    constructor(height: number, width: number) {
        this.height = height;
        this.width = width;

        this.hints = ArrayUtils.createArray2d(height, width, 0);
        this.cells = ArrayUtils.createArray2d(height, width, 0);
        this.crosses = ArrayUtils.createArray2d(height + 1, width + 1, 0);
        this.coral = ArrayUtils.createArray2d(height, width, 0);
        this.edges = [ArrayUtils.createArray2d(height + 1, width, 0), ArrayUtils.createArray2d(height, width + 1, 0)];
    }
}