class LoopRule {
    public static slitherlink = {
        getSizes: (height: number, width: number): LoopClueSizes => {
            return {
                height: height, width: width,
                clueHeight: 6 * height + 7,
                clueWidth: width + 1,
                puzzleWidth: width + 1,
                offsetY: 0,
                offsetX: 0,
                extraOffsetY: height + 1,
                extraOffsetX: 0,
            }
        },

        baseBoardName: "hints",

        getBoardsInformation(sizes: LoopClueSizes): LoopBoardInformation[] {
            return [
                { name: "hints", height: sizes.height, width: sizes.width, fullBinary: BinaryUtils.createFullBinary(5), canBeInTask: true },
                { name: "cells", height: sizes.height, width: sizes.width, fullBinary: BinaryUtils.createFullBinary(16), canBeInTask: false },
                { name: "crosses", height: sizes.height + 1, width: sizes.width + 1, fullBinary: BinaryUtils.createFullBinary(16), canBeInTask: false },
                { name: "coral", height: sizes.height, width: sizes.width, fullBinary: BinaryUtils.createFullBinary(2), canBeInTask: false },
                { name: "horizontalEdges", height: sizes.height + 1, width: sizes.width, fullBinary: BinaryUtils.createFullBinary(2), canBeInTask: false },
                { name: "verticalEdges", height: sizes.height, width: sizes.width + 1, fullBinary: BinaryUtils.createFullBinary(2), canBeInTask: false },
            ];
        },

        solve: (boards: SlitherlinkBoards): void => {
            let edges = [boards.horizontalEdges, boards.verticalEdges];
            LoopSolver.solveHintsAndBinaries16(boards.hints, boards.cells, LoopSolver.countToBinary16);
            LoopSolver.solveBinaries16andBinaries2(boards.cells, edges, LoopSolver.cellDirectionToEdge);
            LoopSolver.solveBinaries16andBinaries2(boards.crosses, edges, LoopSolver.crossDirectionToEdge);
            LoopSolver.solveCoralAndEdges(boards.coral, edges);
            CoralSolver.solveAtLeastOne(boards.coral, 2);
            CoralSolver.solveConnectivity(boards.coral, 2, CoralSolver.orthogonalDirections);
            CoralSolver.solveConnectivityToSide(boards.coral, 1, CoralSolver.orthogonalDirections);
        },

        callBeforeSolution: (solution: State, clue: LoopClue): boolean => {
            CoralGenerator.typeSlitherlink();
            let coral = CoralGenerator.build(clue.sizes.width, clue.sizes.height, false);
            if (coral === null) {
                return false;
            }
            clue.copyToBoard(solution.board, clue.positions.coral, coral);
            return true;
        },

        onConfig: (sudoku: Sudoku, clue: LoopClue): void => {
            let positions: SlitherlinkBoardsPositions = <SlitherlinkBoardsPositions>clue.positions;

            sudoku.addBinaryDisplay(Display.binary.fromZero.display, ArrayUtils.flatten(positions.hints));

            sudoku.addBinaryDisplay(Display.binary.default.display, ArrayUtils.flatten([positions.horizontalEdges, positions.verticalEdges]));
            sudoku.addCustomDisplay(Display.custom.logic.loopEdgeCombination.display, ArrayUtils.flatten([positions.cells, positions.crosses]));
            sudoku.addCustomDisplay(
                Display.custom.logic.backgroundColors.display,
                ArrayUtils.flatten(positions.coral),
                LoopClue.coralBackgroundColors,
            );
        },

        display: (clue: LoopClue, board: number[], frame: Frame): void => {
            let sizes: LoopClueSizes = <LoopClueSizes>clue.sizes;
            let positions: SlitherlinkBoardsPositions = <SlitherlinkBoardsPositions>clue.positions;

            // base borders
            for (const index of ArrayUtils.flatten([positions.cells, positions.crosses, positions.horizontalEdges, positions.verticalEdges])) {
                let square = frame.squares[Math.floor(index / sizes.puzzleWidth)][index % sizes.puzzleWidth];
                square.setBorder(Style.TOP, 2, "solid", "#FB7");
                square.setBorder(Style.BOTTOM, 2, "solid", "#FB7");
                square.setBorder(Style.LEFT, 2, "solid", "#FB7");
                square.setBorder(Style.RIGHT, 2, "solid", "#FB7");
            }
            for (const index of ArrayUtils.flatten(positions.coral)) {
                let square = frame.squares[Math.floor(index / sizes.puzzleWidth)][index % sizes.puzzleWidth];
                square.setBorder(Style.TOP, 2, "solid", "#666");
                square.setBorder(Style.BOTTOM, 2, "solid", "#666");
                square.setBorder(Style.LEFT, 2, "solid", "#666");
                square.setBorder(Style.RIGHT, 2, "solid", "#666");
            }

            // squares between hints
            for (let y = 0; y < sizes.height; y++) {
                for (let x = 0; x < sizes.width; x++) {
                    let directions = [Style.TOP_LEFT];
                    if (y == sizes.height - 1) {
                        directions.push(Style.BOTTOM_LEFT);
                    }
                    if (x == sizes.width - 1) {
                        directions.push(Style.TOP_RIGHT);
                    }
                    if (y == sizes.height - 1 && x == sizes.width - 1) {
                        directions.push(Style.BOTTOM_RIGHT);
                    }

                    let index = positions.hints[y][x];
                    let square = frame.squares[Math.floor(index / sizes.puzzleWidth)][index % sizes.puzzleWidth];
                    for (const dir of directions) {
                        let div = CellContent.getBorderShape(square, dir, Style.shape.square, "#FFF", "#000");
                        // @ts-ignore
                        div.firstElementChild.firstElementChild.style.setProperty("border-width", "1px");
                        square.addContent(div);
                    }
                }
            }

            // edges
            for (let y = 0; y < sizes.height; y++) {
                for (let x = 0; x < sizes.width; x++) {
                    let index = positions.hints[y][x];
                    let square = frame.squares[Math.floor(index / sizes.puzzleWidth)][index % sizes.puzzleWidth];

                    LoopClue.setBorderClass(square, Style.TOP, board[positions.horizontalEdges[y][x]]!);
                    LoopClue.setBorderClass(square, Style.LEFT, board[positions.verticalEdges[y][x]]!);

                    if (y === sizes.height - 1) {
                        LoopClue.setBorderClass(square, Style.BOTTOM, board[positions.horizontalEdges[y + 1][x]]!);
                    }
                    if (x === sizes.width - 1) {
                        LoopClue.setBorderClass(square, Style.RIGHT, board[positions.verticalEdges[y][x + 1]]!);
                    }
                }
            }
        }
    }
}