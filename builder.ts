class Builder {
    public static size: number;

    public static build(): Sudoku {
        let sudoku = new Sudoku(this.size);

        return sudoku;
    }
}