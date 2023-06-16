class GraphicUtils {
    public static getTextInContainerSize(containerHeight: number, containerWidth: number, text: string): number {
        let sizeMultiplier = text.length < 3 ? 0.9 : 1 / (text.length**0.75);
        if (containerHeight / containerWidth >= 0.9) { // if the text should be sized by width
            return containerWidth * sizeMultiplier * 0.6;
        } else { // size the text by height
            return containerHeight * sizeMultiplier * 0.7;
        }
    }

    public static getPxSize(size: number): string {
        if (size === 0) {
            return "0";
        } else {
            return `${size}px`;
        }
    }
}
