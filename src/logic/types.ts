type LoopClueSizes = {
    height: number,
    width: number,
    clueHeight: number,
    clueWidth: number,
    puzzleWidth: number,
    offsetY: number,
    offsetX: number,
    extraOffsetY: number,
    extraOffsetX: number,
}

type LoopBoardInformation = { name: string, height: number, width: number, fullBinary: number, canBeInTask: boolean }

type LoopBoards = { [key: string]: number[][] }

type LoopPositions = { [key: string]: number[][] }

type SlitherlinkBoards = {
    hints: number[][],
    cells: number[][],
    crosses: number[][],
    coral: number[][],
    horizontalEdges: number[][],
    verticalEdges: number[][],
}

type SlitherlinkBoardsPositions = SlitherlinkBoards;