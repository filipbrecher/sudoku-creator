class CellContent {
    // these methods make a div to be inserted into masterDiv and insert it

    public static getText(
        square: Square,
        text: number | string,
        color: string | null = null,
        fontWeight: string | null = null,
        decoration: number = 0): HTMLDivElement {
        if (typeof text === "number") {
            text = text.toString();
        }
        let wrapper = document.createElement("div");
        wrapper.classList.add("text-wrapper");

        let div = document.createElement("div");
        div.textContent = text;
        if (color === null) {
            color = Style.text.color.black;
        }
        div.style.setProperty("color", color);
        if (fontWeight !== null) {
            div.style.setProperty("font-weight", fontWeight)
        }
        let decorationStr = "";
        while (decoration !== 0) {
            let decoded = BinaryUtils.getFirstBitShift(decoration);
            decoration &= ~BinaryUtils.getFirstBit(decoration);
            decorationStr += " " + Style.text.decorationDecoding[decoded];
        }
        if (decorationStr !== "") {
            div.style.setProperty("text-decoration", decorationStr);
        }

        let textSize = GraphicUtils.getTextInContainerSize(square.height, square.width, text);
        div.style.setProperty("font-size", GraphicUtils.getPxSize(textSize));

        wrapper.appendChild(div);

        return wrapper;
    }

    public static getMultiText(square: Square, texts: (number | string)[]): HTMLDivElement {
        let gridSize = Math.ceil(Math.sqrt(texts.length));
        let gridCellWidth = square.width / gridSize;
        let gridCellHeight = square.height / gridSize;

        let wrapper = document.createElement("div");
        wrapper.classList.add("multi-text-wrapper");
        let gridTemplateColumn = (GraphicUtils.getPxSize(gridCellWidth) + " ").toString().repeat(gridSize);
        let gridTemplateRow = (GraphicUtils.getPxSize(gridCellHeight) + " ").toString().repeat(gridSize);
        // let gridTemplate = "auto ".repeat(gridSize);
        wrapper.style.setProperty("--grid-template-columns", gridTemplateColumn);
        wrapper.style.setProperty("--grid-template-rows", gridTemplateRow);

        console.log("");
        console.log("next");
        for (let i = 0; i < texts.length; i++) {
            let text = texts[i];
            if (typeof text === "number") {
                text = text.toString();
            }
            let textDiv = document.createElement("div");
            textDiv.classList.add("multi-text");
            textDiv.textContent = text;

            let colMin = i % gridSize + 1;
            let rowMin = Math.floor(i / gridSize) + 1;
            textDiv.style.setProperty("--grid-column-min", colMin.toString());
            textDiv.style.setProperty("--grid-column-max", (colMin + 1).toString());
            textDiv.style.setProperty("--grid-row-min", rowMin.toString());
            textDiv.style.setProperty("--grid-row-max", (rowMin + 1).toString());
            let size = GraphicUtils.getTextInContainerSize(gridCellHeight, gridCellWidth, text);
            console.log(size);
            textDiv.style.setProperty("font-size", GraphicUtils.getPxSize(size));

            wrapper.appendChild(textDiv);
        }

        return wrapper;
    }
}

