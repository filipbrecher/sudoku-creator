class Display {

    public static none(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        return;
    }

    public static default = {
        renderer: {
            binary(square: Square): void {
                if (square.binary === null || square.binary === square.fullBinary) {
                    return;
                }
                let binaryCount = BinaryUtils.countBits32(square.binary);
                let div: HTMLDivElement;
                if (binaryCount <= 1) {
                    let text = BinaryUtils.getFirstBitShift(square.binary) + 1;
                    div = CellContent.getText(square, text);
                } else {
                    let text = BinaryUtils.binary32ToNumbers(square.binary);
                    div = CellContent.getMultiText(square, text);
                }
                square.addContent(div);
            },
        },

        area(frame: Frame, region: [number, number][], hintValues: number[] | null = null, hintPos: [number, number] | null = null): void {
            for (let i = 0; i < region.length; i++) {
                let y = region[i][0];
                let x = region[i][1];
                let square = frame.squares[y][x];
                for (let i = 0; i < 4; i++) {
                    let newY = square.y + Style.DIRS_XY[i].y;
                    let newX = square.x + Style.DIRS_XY[i].x;
                    if (ArrayUtils.isInArray2d(frame.sudokuHeight, frame.sudokuWidth, newY, newX)) {
                        if (ArrayUtils.indexOfPosXY(region, [newY, newX]) !== -1) {
                            square.setBorder(i, Style.border.width.normal, Style.PREVIOUS, Style.PREVIOUS);
                        } else {
                            square.setBorder(i, Style.border.width.strong, Style.PREVIOUS, Style.PREVIOUS);
                        }
                    } else {
                        square.setBorder(i, Style.border.width.strong, Style.PREVIOUS, Style.PREVIOUS, false);
                    }
                }
            }
        }
    }

    public static clue = {
        skyscraper: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                // TODO - if hintPos is not set, it displays the values
            },
        },
    }

    public static region = {
        normal: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                // TODO - displays just border
            },
        },

    }

    public static orthogonal = {
        nonconsecutive: {

        },
    }
}