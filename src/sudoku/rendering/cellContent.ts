class CellContent {
    // these methods make a div to be inserted into masterDiv and insert it

    private static getTextDiv(
        wrapperHeight: number,
        wrapperWidth: number,
        text: number | string,
        color: string | null = null,
        fontWeight: string | null = null,
        decoration: number | null = null,
        rotation: number | null = null
    ): HTMLDivElement {
        if (typeof text === "number") {
            text = text.toString();
        }
        if (color === null) {
            color = Style.default.text.color;
        }
        if (fontWeight === null) {
            fontWeight = Style.default.text.fontWeight;
        }
        if (decoration === null) {
            decoration = Style.default.text.decoration;
        }
        if (rotation === null) {
            rotation = 0;
        }

        let div = document.createElement("div");
        div.textContent = text;
        div.style.setProperty("color", color);
        div.style.setProperty("font-weight", fontWeight)

        let decorationStr = "";
        while (decoration !== 0) {
            let decoded = BinaryUtils.getFirstBitShift(decoration);
            decoration &= ~BinaryUtils.getFirstBit(decoration);
            decorationStr += " " + Style.text.decorationDecoding[decoded];
        }
        if (decorationStr !== "") {
            div.style.setProperty("text-decoration", decorationStr);
        }

        let textSize = GraphicUtils.getTextInContainerSize(wrapperHeight, wrapperWidth, text);
        div.style.setProperty("font-size", GraphicUtils.getPxSize(textSize));
        let deg = GraphicUtils.getRotationDegrees(rotation);
        div.style.setProperty("transform", `rotate(${deg})`);

        return div;
    }

    private static getOutskirtTextWrapper(
        isBorder: boolean,
        dir: number | null,
        wrapperHeight: number,
        wrapperWidth: number,
        sizeMultiplier: number,
        textMultiplier: number,
        text: number | string,
        color: string | null = null,
        bgColor: string | null = null,
        fontWeight: string | null = null,
        decoration: number | null = null,
        rotation: number | null = null
    ): HTMLDivElement {
        let textShapeWrapper = document.createElement("div");
        textShapeWrapper.classList.add("text-shape-wrapper");

        let height = wrapperHeight * sizeMultiplier;
        let width = wrapperWidth * sizeMultiplier;
        textShapeWrapper.style.setProperty("height", GraphicUtils.getPxSize(height));
        textShapeWrapper.style.setProperty("width", GraphicUtils.getPxSize(width));
        textShapeWrapper.style.setProperty("background-color", bgColor);
        if (isBorder) {
            if (dir === null) {
                throw "Can't create a border text wrapper without a specified direction.";
            }
            let rSign = Style.cellContent.outskirt.rightSignMultiplier[dir];
            let dSign = Style.cellContent.outskirt.downSignMultiplier[dir];
            let right = (width + 1) / 2 * rSign;
            let down = (height + 1) / 2 * dSign;
            textShapeWrapper.style.setProperty("transform", `translate(${right}px, ${down}px)`);
        }

        let textDiv = CellContent.getTextDiv(height * textMultiplier, width * textMultiplier, text, color, fontWeight, decoration, rotation);


        textShapeWrapper.appendChild(textDiv);

        return textShapeWrapper;
    }

    // private static getShapeDiv(
    //
    // ): HTMLDivElement {
    //     // todo
    // }

    // private static getTextShapeWrapper(
    //     height: number,
    //     width: number,
    //     textDiv: HTMLDivElement,
    //     shapeDiv: HTMLDivElement
    // ): HTMLDivElement {
    //     let wrapper = document.createElement("div");
    //     wrapper.classList.add("text-shape-wrapper");
    //
    //     // todo
    //
    //     return wrapper;
    // }

    public static getSingleText(
        square: Square,
        text: number | string,
        color: string | null = null,
        fontWeight: string | null = null,
        decoration: number | null = null,
        rotation: number | null = null
    ): HTMLDivElement {
        let wrapper = document.createElement("div");
        wrapper.classList.add("text-wrapper");

        let textDiv = CellContent.getTextDiv(square.height, square.width, text, color, fontWeight, decoration, rotation);

        wrapper.appendChild(textDiv);

        return wrapper;
    }

    public static getMultiText(
        square: Square,
        texts: (number | string)[],
        color: string | null = null,
        fontWeight: string | null = null,
        decoration: number | null = null
    ): HTMLDivElement {
        let gridSize = Math.ceil(Math.sqrt(texts.length));
        let gridCellWidth = square.width / gridSize;
        let gridCellHeight = square.height / gridSize;

        let wrapper = document.createElement("div");
        wrapper.classList.add("multi-text-wrapper");

        let gridTemplateColumn = (GraphicUtils.getPxSize(gridCellWidth) + " ").toString().repeat(gridSize);
        let gridTemplateRow = (GraphicUtils.getPxSize(gridCellHeight) + " ").toString().repeat(gridSize);
        wrapper.style.setProperty("--grid-template-columns", gridTemplateColumn);
        wrapper.style.setProperty("--grid-template-rows", gridTemplateRow);

        for (let i = 0; i < texts.length; i++) {
            let text = texts[i];
            if (typeof text === "number") {
                text = text.toString();
            }

            let textDiv = CellContent.getTextDiv(square.height, square.width, text, color, fontWeight, decoration);
            textDiv.classList.add("multi-text");

            let colMin = i % gridSize + 1;
            let rowMin = Math.floor(i / gridSize) + 1;
            textDiv.style.setProperty("--grid-column-min", colMin.toString());
            textDiv.style.setProperty("--grid-column-max", (colMin + 1).toString());
            textDiv.style.setProperty("--grid-row-min", rowMin.toString());
            textDiv.style.setProperty("--grid-row-max", (rowMin + 1).toString());
            let size = GraphicUtils.getTextInContainerSize(gridCellHeight, gridCellWidth, text);
            textDiv.style.setProperty("font-size", GraphicUtils.getPxSize(size));

            wrapper.appendChild(textDiv);
        }

        return wrapper;
    }

    public static getOutskirtText(
        square: Square,
        dir: number,
        text: number | string,
        color: string | null = null,
        bgColor: string | null = null,
        fontWeight: string | null = null,
        decoration: number | null = null,
        rotation: number | null = null,
        sizeMultiplier: number | null = null,
        textMultiplier: number | null = null,
    ): HTMLDivElement {
        if (bgColor === null) {
            bgColor = Style.color.white;
        }
        if (sizeMultiplier === null) {
            sizeMultiplier = 0.3;
        }
        if (textMultiplier === null) {
            textMultiplier = 1.4
        }

        let wrapper = document.createElement("div");
        wrapper.style.setProperty("align-items", Style.cellContent.outskirt.alignItems[dir]);
        wrapper.style.setProperty("justify-content", Style.cellContent.outskirt.justifyContent[dir]);
        wrapper.classList.add("outskirt-wrapper");

        let textWrapper = CellContent.getOutskirtTextWrapper(false, null, square.height, square.width, sizeMultiplier, textMultiplier, text, color, bgColor, fontWeight, decoration, rotation);

        wrapper.appendChild(textWrapper);

        return wrapper;
    }

    public static getOutskirtRegion(
        square: Square,
        dir: number,
        fullSides: number,
        bWidth: number | null = null,
        bStyle: string | null = null,
        bColor: string | null = null,
    ): HTMLDivElement {
        if (bWidth === null) {
            bWidth = Style.default.outskirtRegion.bWidth;
        }
        if (bStyle === null) {
            bStyle = Style.default.outskirtRegion.bStyle;
        }
        if (bColor === null) {
            bColor = Style.default.outskirtRegion.bColor;
        }

        let wrapper = document.createElement("div");
        wrapper.classList.add("outskirt-region-wrapper");
        wrapper.style.setProperty("align-items", Style.cellContent.outskirt.alignItems[dir]);
        wrapper.style.setProperty("justify-content", Style.cellContent.outskirt.justifyContent[dir]);

        let regDiv = document.createElement("div");
        regDiv.classList.add("outskirt-region");
        let borderDistance = 2;
        if (square.height < 15 || square.width < 15) {
            borderDistance = 0;
        }
        let height = (borderDistance + bWidth) * 2 + 2;
        let width = (borderDistance + bWidth) * 2 + 2;
        if (dir === Style.TOP || dir === Style.CENTER || dir === Style.BOTTOM) {
            width = square.width - (borderDistance + bWidth) * 2;
        }
        if (dir === Style.RIGHT || dir === Style.CENTER || dir === Style.LEFT) {
            height = square.height - (borderDistance + bWidth) * 2;
        }

        regDiv.style.setProperty("height", GraphicUtils.getPxSize(height));
        regDiv.style.setProperty("width", GraphicUtils.getPxSize(width));
        let rSign = Style.cellContent.outskirt.rightSignMultiplier[dir];
        let dSign = Style.cellContent.outskirt.downSignMultiplier[dir];
        let right = (borderDistance + bWidth + 1) * rSign;
        let down = (borderDistance + bWidth + 1) * dSign;
        regDiv.style.setProperty("transform", `translate(${right}px, ${down}px)`);

        regDiv.style.setProperty("border-style", bStyle);
        regDiv.style.setProperty("border-color", bColor);
        while (fullSides !== 0) {
            let nextSide = BinaryUtils.getFirstBitShift(fullSides);
            fullSides &= ~(1 << (nextSide));
            regDiv.style.setProperty(`border-${Style.DIRS_8_NAMES[nextSide]}-width`, GraphicUtils.getPxSize(bWidth));
        }

        wrapper.appendChild(regDiv);

        return wrapper;
    }

    public static getBorderText(
        square: Square,
        dir: number,
        text: number | string,
        color: string | null = null,
        bgColor: string | null = null,
        fontWeight: string | null = null,
        decoration: number | null = null,
        rotation: number | null = null,
        sizeMultiplier: number | null = null,
        textMultiplier: number | null = null
    ): HTMLDivElement {
        if (bgColor === null) {
            bgColor = Style.color.white;
        }
        if (sizeMultiplier === null) {
            sizeMultiplier = 0.4;
        }
        if (textMultiplier === null) {
            textMultiplier = 1.4
        }
        let wrapper = document.createElement("div");
        wrapper.style.setProperty("align-items", Style.cellContent.outskirt.alignItems[dir]);
        wrapper.style.setProperty("justify-content", Style.cellContent.outskirt.justifyContent[dir]);
        wrapper.classList.add("outskirt-wrapper");

        let textWrapper = CellContent.getOutskirtTextWrapper(true, dir, square.height, square.width, sizeMultiplier, textMultiplier, text, color, bgColor, fontWeight, decoration, rotation);

        wrapper.appendChild(textWrapper);

        return wrapper;
    }

    // TODO add shapes
    // TODO add background, outskirt and border shapes
    // TODO add custom line generator (for diagonal, palindromes, etc.)
}

