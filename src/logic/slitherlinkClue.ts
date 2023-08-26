class SlitherlinkClue extends Clue {
    private static readonly borderColors = ["impossible", "empty", "full", "both"];
    private static readonly borderDirectionNames = ["top", "right", "bottom", "left"];
    private static readonly coralBackgroundColors = ["#F00", "#FFF", "#000", "#999"];

    private static getBorderClass(direction: 0 | 1 | 2 | 3, values: number): string {
        return `slitherlink-border-${this.borderDirectionNames[direction]}-${this.borderColors[values]}`;
    }

    private static setBorderClass(square: Square, direction: 0 | 1 | 2 | 3, values: number): void {
        for (let i = 0; i < 4; i++) {
            if (i === values) {
                square.td.classList.add(this.getBorderClass(direction, i));
            } else {
                square.td.classList.remove(this.getBorderClass(direction, i));
            }
        }
    }

    public static createPuzzle(height: number, width: number): Sudoku {
        let sudoku = new Sudoku(6 * height + 7, width + 1);

        let clue = new SlitherlinkClue(height, width);
        sudoku.clues.push(clue);
        clue.onConfig(sudoku);

        return sudoku;
    }

    private static copyFromBoard(board: number[], positions: number[][]): number[][] {
        let clueBoard: number[][] = [];
        for (let y = 0; y < positions.length; y++) {
            clueBoard.push([]);
            for (let x = 0; x < positions[y].length; x++) {
                clueBoard[y].push(board[positions[y][x]]);
            }
        }
        return clueBoard;
    }

    private static copyToBoard(board: any[], positions: number[][], clueBoard: number[][]): void {
        for (let y = 0; y < positions.length; y++) {
            for (let x = 0; x < positions[y].length; x++) {
                board[positions[y][x]] = clueBoard[y][x];
            }
        }
    }

    private height: number;
    private width: number;
    private totalWidth: number;
    private offsetY: number;
    private offsetX: number;
    private extraOffsetY: number;
    private extraOffsetX: number;

    private hintPositions: number[][]; // numerical hints
    private cellPositions: number[][]; // 16-bit binary representation of all combinations of 4 edges next to a cell
    private crossPositions: number[][]; // 16-bit binary representation of all combinations of 4 edges next to a cross
    private coralPositions: number[][]; // 2-bit representation of cells for coral (2: black, 1: white)
    private edgePositions: number[][][]; // [horizontal, vertical] 2-bit representation of an edge (2: is, 1: is not)

    constructor (
        height: number, width: number, totalWidth: number = width + 1,
        offsetY: number = 0, offsetX: number = 0, extraOffsetY: number = offsetY + height + 1, extraOffsetX: number = offsetX
    ) {
        super(null!, null, null, true, true, null!, false, null, null, null);

        this.height = height;
        this.width = width;
        this.totalWidth = totalWidth;
        this.offsetY = offsetY;
        this.offsetX = offsetX;
        this.extraOffsetY = extraOffsetY;
        this.extraOffsetX = extraOffsetX;

        this.hintPositions = ArrayUtils.createArray2d(height, width, null);
        this.cellPositions = ArrayUtils.createArray2d(height, width, null);
        this.crossPositions = ArrayUtils.createArray2d(height + 1, width + 1, null);
        this.coralPositions = ArrayUtils.createArray2d(height, width, null);
        this.edgePositions = [ArrayUtils.createArray2d(height + 1, width, null), ArrayUtils.createArray2d(height, width + 1, null)];
        this.setBoardPositions();
    }

    public override solve(board: (number | null)[], hint: (Hint | null), fullBinaries: (number | null)[], ruleFlags: number): void {
        let hints = SlitherlinkClue.copyFromBoard(<number[]>board, this.hintPositions);
        let cells = SlitherlinkClue.copyFromBoard(<number[]>board, this.cellPositions);
        let crosses = SlitherlinkClue.copyFromBoard(<number[]>board, this.crossPositions);
        let coral = SlitherlinkClue.copyFromBoard(<number[]>board, this.coralPositions);
        let edges = [
            SlitherlinkClue.copyFromBoard(<number[]>board, this.edgePositions[0]),
            SlitherlinkClue.copyFromBoard(<number[]>board, this.edgePositions[1]),
        ];

        LoopSolver.solveHintsAndBinaries16(hints, cells, LoopSolver.countToBinary16);
        LoopSolver.solveBinaries16andBinaries2(cells, edges, LoopSolver.cellDirectionToEdge);
        LoopSolver.solveBinaries16andBinaries2(crosses, edges, LoopSolver.crossDirectionToEdge);
        LoopSolver.solveCoralAndEdges(coral, edges);
        CoralSolver.solveAtLeastOne(coral, 2);
        CoralSolver.solveConnectivity(coral, 2, CoralSolver.orthogonalDirections);
        CoralSolver.solveConnectivityToSide(coral, 1, CoralSolver.orthogonalDirections);

        SlitherlinkClue.copyToBoard(board, this.hintPositions, hints);
        SlitherlinkClue.copyToBoard(board, this.cellPositions, cells);
        SlitherlinkClue.copyToBoard(board, this.crossPositions, crosses);
        SlitherlinkClue.copyToBoard(board, this.coralPositions, coral);
        SlitherlinkClue.copyToBoard(board, this.edgePositions[0], edges[0]);
        SlitherlinkClue.copyToBoard(board, this.edgePositions[1], edges[1]);
    }

    public override display(frame: Frame, hint: Hint | null): void {
        let board = frame.state.board;

        // base borders
        for (const index of ArrayUtils.flatten([this.cellPositions, this.crossPositions, this.edgePositions])) {
            let square = frame.squares[Math.floor(index / this.totalWidth)][index % this.totalWidth];
            square.setBorder(Style.TOP, 2, "solid", "#FB7");
            square.setBorder(Style.BOTTOM, 2, "solid", "#FB7");
            square.setBorder(Style.LEFT, 2, "solid", "#FB7");
            square.setBorder(Style.RIGHT, 2, "solid", "#FB7");
        }
        for (const index of ArrayUtils.flatten(this.coralPositions)) {
            let square = frame.squares[Math.floor(index / this.totalWidth)][index % this.totalWidth];
            square.setBorder(Style.TOP, 2, "solid", "#666");
            square.setBorder(Style.BOTTOM, 2, "solid", "#666");
            square.setBorder(Style.LEFT, 2, "solid", "#666");
            square.setBorder(Style.RIGHT, 2, "solid", "#666");
        }

        // squares between hints
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                let directions = [Style.TOP_LEFT];
                if (y == this.height - 1) {
                    directions.push(Style.BOTTOM_LEFT);
                }
                if (x == this.width - 1) {
                    directions.push(Style.TOP_RIGHT);
                }
                if (y == this.height - 1 && x == this.width - 1) {
                    directions.push(Style.BOTTOM_RIGHT);
                }

                let index = this.hintPositions[y][x];
                let square = frame.squares[Math.floor(index / this.totalWidth)][index % this.totalWidth];
                for (const dir of directions) {
                    let div = CellContent.getBorderShape(square, dir, Style.shape.square, "#FFF", "#000", null, null, null);
                    // @ts-ignore
                    div.firstElementChild.firstElementChild.style.setProperty("border-width", "1px");
                    square.addContent(div);
                }
            }
        }

        // lines
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                let index = this.hintPositions[y][x];
                let square = frame.squares[Math.floor(index / this.totalWidth)][index % this.totalWidth];

                SlitherlinkClue.setBorderClass(square, Style.TOP, board[this.edgePositions[0][y][x]]!);
                SlitherlinkClue.setBorderClass(square, Style.LEFT, board[this.edgePositions[1][y][x]]!);

                if (y === this.height - 1) {
                    SlitherlinkClue.setBorderClass(square, Style.BOTTOM, board[this.edgePositions[0][y + 1][x]]!);
                }
                if (x === this.width - 1) {
                    SlitherlinkClue.setBorderClass(square, Style.RIGHT, board[this.edgePositions[1][y][x + 1]]!);
                }
            }
        }
    }

    public override callBeforeSolution(solution: State): boolean {
        let success = super.callBeforeSolution(solution);
        if (! success) {
            return false;
        }

        CoralGenerator.typeSlitherlink();
        let coral = CoralGenerator.build(this.width, this.height, false);
        if (coral === null) {
            return false;
        }
        SlitherlinkClue.copyToBoard(solution.board, this.coralPositions, coral);
        return true;
    }

    public override callBeforeTask(solution: State, task: State): boolean {
        let success = super.callBeforeTask(solution, task);
        if (! success) {
            return false;
        }

        for (const position of ArrayUtils.flatten([this.cellPositions, this.crossPositions, this.coralPositions, this.edgePositions])) {
            task.board[position] = task.fullBinaries[position];
        }
        return true;
    }

    private setBoardPositions(): void {
        let hintOffsetY = this.offsetY;
        let hintOffsetX = this.offsetX;
        let cellOffsetY = this.extraOffsetY;
        let cellOffsetX = this.extraOffsetX;
        let crossOffsetY = this.extraOffsetY + this.height + 1;
        let crossOffsetX = this.extraOffsetX;
        let coralOffsetY = this.extraOffsetY + 2 * this.height + 3;
        let coralOffsetX = this.extraOffsetX;
        let horizontalEdgeOffsetY = this.extraOffsetY + 3 * this.height + 4;
        let horizontalEdgeOffsetX = this.extraOffsetX;
        let verticalEdgeOffsetY = this.extraOffsetY + 4 * this.height + 6;
        let verticalEdgeOffsetX = this.extraOffsetX;

        for (let y = 0; y <= this.height; y++) {
            for (let x = 0; x <= this.width; x++) {
                if (y !== this.height && x !== this.width) {
                    this.hintPositions[y][x] = (hintOffsetY + y) * this.totalWidth + (hintOffsetX + x);
                    this.cellPositions[y][x] = (cellOffsetY + y) * this.totalWidth + (cellOffsetX + x);
                    this.coralPositions[y][x] = (coralOffsetY + y) * this.totalWidth + (coralOffsetX + x);
                }
                if (y !== this.height) { // vertical edge
                    this.edgePositions[1][y][x] = (verticalEdgeOffsetY + y) * this.totalWidth + (verticalEdgeOffsetX + x);
                }
                if (x !== this.width) { // horizontal edge
                    this.edgePositions[0][y][x] = (horizontalEdgeOffsetY + y) * this.totalWidth + (horizontalEdgeOffsetX + x);
                }
                this.crossPositions[y][x] = (crossOffsetY + y) * this.totalWidth + (crossOffsetX + x);
            }
        }
    }

    public onConfig(sudoku: Sudoku): void {
        sudoku.updateBoardPreset("fullBinary", ArrayUtils.flatten([this.coralPositions, this.edgePositions]), BinaryUtils.createFullBinary(2));
        sudoku.updateBoardPreset("fullBinary", ArrayUtils.flatten(this.hintPositions), BinaryUtils.createFullBinary(5));
        sudoku.updateBoardPreset("fullBinary", ArrayUtils.flatten(this.cellPositions), BinaryUtils.createFullBinary(16));
        sudoku.updateBoardPreset("fullBinary", ArrayUtils.flatten(this.crossPositions), LoopSolver.crossFullBinary);

        sudoku.updateBoardPreset("task", ArrayUtils.flatten([this.cellPositions, this.crossPositions, this.coralPositions, this.edgePositions]), 0);

        sudoku.addBinaryDisplay(Display.binary.fromZero.display, ArrayUtils.flatten(this.hintPositions));

        sudoku.addBinaryDisplay(Display.binary.default.display, ArrayUtils.flatten(this.edgePositions));
        sudoku.addCustomDisplay(Display.custom.logic.slitherlinkEdgeCombination.display, ArrayUtils.flatten([this.cellPositions, this.crossPositions]));
        sudoku.addCustomDisplay(
            Display.custom.logic.backgroundColors.display,
            ArrayUtils.flatten(this.coralPositions),
            SlitherlinkClue.coralBackgroundColors,
        );
    }
}