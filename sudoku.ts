class Sudoku {
    public size: number;

    public solution: number[][];

    public emptySquare: number; // binary value of square, where can be any number

    constructor(size: number) {
        this.size = size;

        this.emptySquare = (1 << size) - 1;

        this.solution = Utils.createArray2d(size, size, this.emptySquare);
    }
}