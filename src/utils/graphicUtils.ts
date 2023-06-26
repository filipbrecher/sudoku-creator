class GraphicUtils {
    public static getTextInWrapperSize(wrapperHeight: number, wrapperWidth: number, text: string): number {
        let sizeMultiplier = text.length < 3 ? 0.9 : 1 / (text.length**0.75);
        if (wrapperHeight / wrapperWidth >= 0.9) { // if the text should be sized by width
            return wrapperWidth * sizeMultiplier * 0.6;
        } else { // size the text by height
            return wrapperHeight * sizeMultiplier * 0.7;
        }
    }

    public static getShapeInWrapperSize(wrapperHeight: number, wrapperWidth: number): number {
        if (wrapperHeight > wrapperWidth) {
            return wrapperWidth;
        } else {
            return wrapperHeight;
        }
    }

    public static getPxSize(size: number): string {
        if (size === 0) {
            return "0";
        } else {
            return `${size}px`;
        }
    }

    public static getRotationDegrees(degrees: number): string {
        if (degrees === 0) {
            return "0";
        } else {
            return `${degrees}deg`;
        }
    }

    public static getDirForTwoPositions(first: [number, number], second: [number, number]): number {
        let y = second[0] - first[0];
        let x = second[1] - first[1];
        for (let i = 0; i < Style.DIRS_8_XY.length; i++) {
            if (Style.DIRS_8_XY[i].y === y && Style.DIRS_8_XY[i].x === x) {
                return i;
            }
        }
        throw `Invalid two positions: Aren't diagonally or orthogonally adjacent: [${first[0]}, ${first[1]}] [${second[0]}, ${second[1]}].`;
    }
}
