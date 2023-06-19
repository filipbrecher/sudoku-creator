class Display {

    public static none(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        return;
    }

    public static default = {
        renderer: {
            displayBinary(square: Square): void {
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
    }

    public static border = {
        displayNormalBorder(square: Square): void {
            for (let i = 0; i < 4; i++) {
                square.setBorder(i, Style.border.width.normal, Style.PREVIOUS, Style.PREVIOUS);
            }
        },

        displayArea(frame: Frame, region: [number, number][], hintValues: number[] | null = null, hintPos: [number, number] | null = null): void {
            for (let i = 0; i < region.length; i++) {
                let y = region[i][0];
                let x = region[i][1];
                let square = frame.squares[y][x];
                for (let i = 0; i < 4; i++) {
                    let newY = square.y + Style.DIRS_XY[i].y;
                    let newX = square.x + Style.DIRS_XY[i].x;
                    if (ArrayUtils.indexOfPosXY(region, [newY, newX]) !== -1) {
                        square.setBorder(i, Style.border.width.normal, Style.PREVIOUS, Style.PREVIOUS);
                    } else {
                        square.setBorder(i, Style.border.width.strong, Style.PREVIOUS, Style.PREVIOUS);
                    }
                }
            }
        },
    }

    public static clue = {
        display01BoolValue(square: Square, value: number): void {
            if (value !== 0 && value !== 1) {
                return;
            }
            let div = CellContent.getText(square, value === 0 ? "✕" : "✓");
            square.addContent(div);
        },

        displayHintValues(square: Square, hintValues: number[]): void {
            if (hintValues.length === 0) {
                return;
            }
            let div: HTMLDivElement;
            if (hintValues.length === 1) {
                div = CellContent.getText(square, hintValues[0]);
            } else {
                div = CellContent.getMultiText(square, hintValues);
            }
            square.addContent(div);
        },

        skyscraper: {
            getHintPosForRegion(region: [number, number][]): [number, number] {
                if (region.length < 2) {
                    throw "Display.clue.skyscraper: Cannot find out a hintPos for a region of size smaller than 2.";
                }
                let ys = [region[0][0], region[1][0]];
                let xs = [region[0][1], region[1][1]];
                return [RegionUtils.getHintPosForDirectionalRegion(ys), RegionUtils.getHintPosForDirectionalRegion(xs)];
            },

            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintPos !== null || hintValues === null) {
                    return;
                }
                let [y, x] = Display.clue.skyscraper.getHintPosForRegion(region);
                Display.clue.displayHintValues(frame.squares[y][x], hintValues);
            },

            displayForRecursion(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.skyscraper.display(frame, region, hintValues, hintPos);
                if (hintPos === null) {
                    hintPos = Display.clue.skyscraper.getHintPosForRegion(region);
                }
                Display.border.displayNormalBorder(frame.squares[hintPos[0]][hintPos[1]]);
            },
        },

        xSkyscraperVisible: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintPos !== null || hintValues === null) {
                    return;
                }
                let [y, x] = Display.clue.skyscraper.getHintPosForRegion(region);
                Display.clue.display01BoolValue(frame.squares[y][x], hintValues[0]);
            },
        },
    }

    public static region = {
        normal: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null = null, hintPos: [number, number] | null = null): void {
                for (let i = 0; i < region.length; i++) {
                    let y = region[i][0];
                    let x = region[i][1];
                    let square = frame.squares[y][x];
                    for (let i = 0; i < 4; i++) {
                        let newY = square.y + Style.DIRS_XY[i].y;
                        let newX = square.x + Style.DIRS_XY[i].x;
                        if (ArrayUtils.indexOfPosXY(region, [newY, newX]) === -1) {
                            square.setBorder(i, Style.border.width.strong, Style.PREVIOUS, Style.PREVIOUS);
                        }
                    }
                }
            },

            displayGreyBackground(frame: Frame, region: [number, number][], hintValues: number[] | null = null, hintPos: [number, number] | null = null): void {
                for (let i = 0; i < region.length; i++) {
                    let y = region[i][0];
                    let x = region[i][1];
                    let square = frame.squares[y][x];
                    square.setBackgroundColor(Style.color.grey);
                }
            }
        },

    }

    public static orthogonal = {
        nonconsecutive: {

        },
    }

    // TODO add diagonal displaying
}