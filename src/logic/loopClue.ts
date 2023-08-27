class LoopClue extends Clue {
    private static readonly borderColors = ["impossible", "empty", "full", "both"];
    private static readonly borderDirectionNames = ["top", "right", "bottom", "left"];
    public static readonly coralBackgroundColors = ["#F00", "#FFF", "#000", "#999"];

    private static getBorderClass(direction: 0 | 1 | 2 | 3, values: number): string {
        return `slitherlink-border-${this.borderDirectionNames[direction]}-${this.borderColors[values]}`;
    }

    public static setBorderClass(square: Square, direction: 0 | 1 | 2 | 3, values: number): void {
        for (let i = 0; i < 4; i++) {
            if (i === values) {
                square.td.classList.add(this.getBorderClass(direction, i));
            } else {
                square.td.classList.remove(this.getBorderClass(direction, i));
            }
        }
    }

    public static createSlitherlink(height: number, width: number): Sudoku {
        let _this = LoopRule.slitherlink;
        let sizes = _this.getSizes(height, width);

        let sudoku = new Sudoku(sizes.clueHeight, sizes.clueWidth);

        let clue = new LoopClue(sizes, _this.baseBoardName, _this.getBoardsInformation(sizes), <any>_this.solve, _this.display, _this.callBeforeSolution, _this.onConfig);
        sudoku.clues.push(clue);
        clue.onConfig(sudoku);

        return sudoku;
    }

    public readonly sizes: LoopClueSizes;
    public readonly baseBoardPositions: number[][]; // 1d positions of base board (does not necessarily have to have any binaries)
    public readonly positions: LoopPositions; // 1d positions of all boards
    private readonly boardsInformation: LoopBoardInformation[];

    private readonly solveLoop: (boards: LoopBoards) => void;
    private readonly displayLoop: (clue: LoopClue, board: number[], frame: Frame) => void;
    private readonly callBeforeSolutionLoop: ( (solution: State, clue: LoopClue) => boolean ) | null;
    private readonly onConfigLoop: ( (sudoku: Sudoku, clue: LoopClue) => void ) | null;

    constructor (
        sizes: LoopClueSizes,
        baseBoardName: string | null,
        boardsInformation: LoopBoardInformation[],
        solveLoop: (boards: LoopBoards) => void,
        displayLoop: (clue: LoopClue, board: number[], frame: Frame) => void,
        callBeforeSolutionLoop: ( (solution: State, clue: LoopClue) => boolean ) | null,
        onConfigLoop: ( (sudoku: Sudoku, clue: LoopClue) => void ) | null
    ) {
        super(null!, null, null, true, true, null!, false, null, null, null);

        this.sizes = sizes;

        this.baseBoardPositions = ArrayUtils.mapArray2d(this.sizes.height, this.sizes.width, (y: number, x: number) => {
            return (this.sizes.offsetY + y) * this.sizes.puzzleWidth + (this.sizes.offsetX + x);
        });

        this.positions = {  };
        let currentOffsetY = this.sizes.extraOffsetY;
        let currentOffsetX = this.sizes.extraOffsetX;
        for (const board of boardsInformation) {
            if (board.name === baseBoardName) {
                this.positions[board.name] = ArrayUtils.deepcopyArray2d(this.baseBoardPositions);
            } else {
                this.positions[board.name] = ArrayUtils.mapArray2d(board.height, board.width, (y: number, x: number) => {
                    return (currentOffsetY + y) * this.sizes.puzzleWidth + (currentOffsetX + x);
                });
                currentOffsetY += board.height + 1;
            }
        }

        this.boardsInformation = boardsInformation;

        this.solveLoop = solveLoop;
        this.displayLoop = displayLoop;
        this.callBeforeSolutionLoop = callBeforeSolutionLoop;
        this.onConfigLoop = onConfigLoop;
    }

    private copyFromBoard(board: number[], positions: number[][]): number[][] {
        let clueBoard: number[][] = [];
        for (let y = 0; y < positions.length; y++) {
            clueBoard.push([]);
            for (let x = 0; x < positions[y].length; x++) {
                clueBoard[y].push(board[positions[y][x]]);
            }
        }
        return clueBoard;
    }

    public copyToBoard(board: any[], positions: number[][], clueBoard: number[][]): void {
        for (let y = 0; y < positions.length; y++) {
            for (let x = 0; x < positions[y].length; x++) {
                board[positions[y][x]] = clueBoard[y][x];
            }
        }
    }

    public override solve(board: (number | null)[], hint: (Hint | null), fullBinaries: (number | null)[], ruleFlags: number): void {
        let boards: { [key: string]: number[][] } = {  };
        for (const boardName in this.positions) {
            boards[boardName] = this.copyFromBoard(<number[]>board, this.positions[boardName]);
        }

        this.solveLoop(boards);

        for (const boardName in this.positions) {
            this.copyToBoard(<number[]>board, this.positions[boardName], boards[boardName]);
        }
    }

    public override display(frame: Frame, hint: Hint | null): void {
        let board = frame.state.board;
        this.displayLoop(this, <number[]>board, frame);
    }

    public override callBeforeSolution(solution: State): boolean {
        if (this.callBeforeSolutionLoop !== null) {
            return this.callBeforeSolutionLoop(solution, this);
        } else {
            return true;
        }
    }

    public onConfig(sudoku: Sudoku): void {
        for (const board of this.boardsInformation) {
            sudoku.updateBoardPreset("fullBinary", ArrayUtils.flatten(this.positions[board.name]), board.fullBinary);
            if (! board.canBeInTask) {
                sudoku.updateBoardPreset("task", ArrayUtils.flatten(this.positions[board.name]), 0);
            }
        }

        if (this.onConfigLoop !== null) {
            this.onConfigLoop(sudoku, this);
        }
    }

    public override deepcopy(): Clue {
        throw "LoopClue does not support copy";
    }
}