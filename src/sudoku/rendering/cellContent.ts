class CellContent {
    // these methods make a div to be inserted into masterDiv

    // b is border, bg is background

    // TEXT

    private static getSingleTextDiv(
        wrapperHeight: number,
        wrapperWidth: number,
        text: number | string,
        color: string | null = null,
        fontWeight: string | null = null,
        rotation: number | null = null,
        textShadow: boolean | null = null,
        shadowColor: string | null = null,
        textMultiplier: number | null = null,
        scaleText: boolean | null = null,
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
        if (rotation === null) {
            rotation = 0;
        }
        if (textShadow === null) {
            textShadow = false;
        }
        if (textMultiplier === null) {
            textMultiplier = 1;
        }
        if (scaleText === null) {
            scaleText = true;
        }
        wrapperHeight *= textMultiplier;
        wrapperWidth *= textMultiplier;

        let div = document.createElement("div");
        div.textContent = text;
        div.style.setProperty("color", color);
        div.style.setProperty("font-weight", fontWeight)
        if (textShadow) {
            if (shadowColor === null) {
                shadowColor = Style.default.text.shadowColor;
            }
            let actualWidth = Style.default.text.shadowWidth * Math.min(wrapperHeight, wrapperWidth);
            let sizes = [`-${actualWidth}px -${actualWidth}px`, `-${actualWidth}px ${actualWidth}px`, `${actualWidth}px -${actualWidth}px`, `${actualWidth}px ${actualWidth}px`,
            `${actualWidth}px 0`, `-${actualWidth}px 0`, `0 ${actualWidth}px`, `0 -${actualWidth}px`];
            div.style.setProperty("text-shadow", `${sizes[0]} ${shadowColor}, ${sizes[1]} ${shadowColor}, ${sizes[2]} ${shadowColor}, ${sizes[3]} ${shadowColor},
            ${sizes[4]} ${shadowColor}, ${sizes[5]} ${shadowColor}, ${sizes[6]} ${shadowColor}, ${sizes[7]} ${shadowColor}`);
        }

        let textSize = GraphicUtils.getTextInWrapperSize(wrapperHeight, wrapperWidth, text, scaleText);
        div.style.setProperty("font-size", GraphicUtils.getPxSize(textSize));
        if (rotation !== 0) {
            let deg = GraphicUtils.getRotationDegrees(rotation);
            div.style.setProperty("transform", `rotate(${deg})`);
        }

        return div;
    }

    private static getMultiTextDiv(
        wrapperHeight: number,
        wrapperWidth: number,
        texts: (number | string)[],
        color: string | null = null,
        fontWeight: string | null = null,
        rotation: number | null = null,
        textShadow: boolean | null = null,
        shadowColor: string | null = null,
        textMultiplier: number | null = null,
        scaleText: boolean | null = null,
        doCenterMultiText: boolean | null = null,
    ): HTMLDivElement {
        if (rotation === null) {
            rotation = 0;
        }
        if (textMultiplier === null) {
            textMultiplier = 1.2;
        }
        if (scaleText === null) {
            scaleText = true;
        }
        if (doCenterMultiText === null) {
            doCenterMultiText = false;
        }
        let sizeMultiplier = 0.85;
        let gridSize = Math.ceil(Math.sqrt(texts.length));
        let gridHeight = Math.ceil(texts.length / gridSize);
        let gridWidth = gridSize;
        let gridCellHeight = wrapperHeight / gridSize * sizeMultiplier;
        let gridCellWidth = wrapperWidth / gridSize * sizeMultiplier;

        let div = document.createElement("div");
        div.classList.add("multi-text-wrapper");
        div.style.setProperty("height", `${100 * sizeMultiplier}%`);
        div.style.setProperty("width", `${100 * sizeMultiplier}%`);

        let gridTemplateRow: string; let gridTemplateColumn: string;
        if (doCenterMultiText) {
            gridTemplateRow = `auto `.repeat(gridHeight);
            gridTemplateColumn = `auto `.repeat(gridWidth);
        } else {
            gridTemplateRow = `${gridCellHeight}px `.repeat(gridSize);
            gridTemplateColumn = `${gridCellWidth}px `.repeat(gridSize);
        }
        div.style.setProperty("--grid-template-rows", gridTemplateRow);
        div.style.setProperty("--grid-template-columns", gridTemplateColumn);

        for (let i = 0; i < texts.length; i++) {
            let text = texts[i];
            if (typeof text === "number") {
                text = text.toString();
            }

            let textDiv = CellContent.getSingleTextDiv(wrapperHeight, wrapperWidth, text, color, fontWeight, null, textShadow, shadowColor, 1, scaleText);
            textDiv.classList.add("multi-text");

            let colMin = i % gridSize + 1;
            let rowMin = Math.floor(i / gridSize) + 1;
            textDiv.style.setProperty("--grid-column-min", colMin.toString());
            textDiv.style.setProperty("--grid-column-max", (colMin + 1).toString());
            textDiv.style.setProperty("--grid-row-min", rowMin.toString());
            textDiv.style.setProperty("--grid-row-max", (rowMin + 1).toString());
            let size = GraphicUtils.getTextInWrapperSize(gridCellHeight, gridCellWidth, text, scaleText) * textMultiplier;
            textDiv.style.setProperty("font-size", GraphicUtils.getPxSize(size));

            div.appendChild(textDiv);
        }
        if (rotation !== 0) {
            let deg = GraphicUtils.getRotationDegrees(rotation);
            div.style.setProperty("transform", `rotate(${deg})`);
        }

        return div;
    }

    private static getTextDiv(
        wrapperHeight: number,
        wrapperWidth: number,
        text: (number | string)[] | (number | string),
        color: string | null = null,
        fontWeight: string | null = null,
        rotation: number | null = null,
        textShadow: boolean | null = null,
        shadowColor: string | null = null,
        textMultiplier: number | null = null,
        scaleText: boolean | null = null,
        doCenterMultiText: boolean | null = null,
    ): HTMLDivElement {
        let div: HTMLDivElement;
        if (Array.isArray(text)) {
            div = CellContent.getMultiTextDiv(wrapperHeight, wrapperWidth, text, color, fontWeight, rotation, textShadow, shadowColor, textMultiplier, scaleText, doCenterMultiText);
        } else {
            div = CellContent.getSingleTextDiv(wrapperHeight, wrapperWidth, text, color, fontWeight, rotation, textShadow, shadowColor, textMultiplier, scaleText);
        }
        return div;
    }


    private static getOutskirtTextWrapper(
        height: number,
        width: number,
        textMultiplier: number,
        text: (number | string)[] | (number | string),
        color: string | null = null,
        bgColor: string | null = null,
        fontWeight: string | null = null,
        rotation: number | null = null,
        textShadow: boolean | null = null,
        shadowColor: string | null = null,
        scaleText: boolean | null = null,
    ): HTMLDivElement {
        if (bgColor === null) {
            bgColor = Style.default.text.bgColor;
        }
        let textWrapper = document.createElement("div");
        textWrapper.classList.add("text-wrapper");

        textWrapper.style.setProperty("height", GraphicUtils.getPxSize(height));
        textWrapper.style.setProperty("width", GraphicUtils.getPxSize(width));
        textWrapper.style.setProperty("background-color", bgColor);

        let div = CellContent.getTextDiv(height, width, text, color, fontWeight, rotation, textShadow, shadowColor, textMultiplier, scaleText);

        textWrapper.appendChild(div);

        return textWrapper;
    }

    private static getBorderTextWrapper(
        dir: number,
        height: number,
        width: number,
        textMultiplier: number,
        text: (number | string)[] | (number | string),
        color: string | null = null,
        bgColor: string | null = null,
        fontWeight: string | null = null,
        rotation: number | null = null,
        textShadow: boolean | null = null,
        shadowColor: string | null = null,
        scaleText: boolean | null = null,
    ): HTMLDivElement {
        let textWrapper = CellContent.getOutskirtTextWrapper(height, width, textMultiplier, text, color, bgColor, fontWeight, rotation, textShadow, shadowColor, scaleText);

        let rSign = Style.cellContent.outskirt.rightSignMultiplier[dir];
        let dSign = Style.cellContent.outskirt.downSignMultiplier[dir];
        let right = GraphicUtils.getPxSize((width + 2) / 2 * rSign);
        let down = GraphicUtils.getPxSize((height + 2) / 2 * dSign);
        textWrapper.style.setProperty("transform", `translate(${right}, ${down})`);

        return textWrapper;
    }


    public static getText(
        square: Square,
        text: (number | string)[] | (number | string),
        color: string | null = null,
        fontWeight: string | null = null,
        rotation: number | null = null,
        textShadow: boolean | null = null,
        shadowColor: string | null = null,
        textMultiplier: number | null = null,
        scaleText: boolean | null = null,
        doCenterMultiText: boolean | null = null,
    ): HTMLDivElement {
        let textWrapper = document.createElement("div");
        textWrapper.classList.add("text-wrapper");
        if (Array.isArray(text)) { // multi-text
            textWrapper.style.setProperty("z-index", "25");
        }

        let div = CellContent.getTextDiv(square.height, square.width, text, color, fontWeight, rotation, textShadow, shadowColor, textMultiplier, scaleText, doCenterMultiText);

        textWrapper.appendChild(div);
        return textWrapper;
    }


    public static getOutskirtText(
        square: Square,
        dir: number,
        text: (number | string)[] | (number | string),
        color: string | null = null,
        bgColor: string | null = null,
        fontWeight: string | null = null,
        rotation: number | null = null,
        textShadow: boolean | null = null,
        shadowColor: string | null = null,
        sizeMultiplier: number | null = null,
        textMultiplier: number | null = null,
        scaleText: boolean | null = null,
    ): HTMLDivElement   {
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

        let textWrapper = CellContent.getOutskirtTextWrapper(square.height * sizeMultiplier, square.width * sizeMultiplier, textMultiplier,
            text, color, bgColor, fontWeight, rotation, textShadow, shadowColor, scaleText);

        wrapper.appendChild(textWrapper);

        return wrapper;
    }

    public static getBorderText(
        square: Square,
        dir: number,
        text: (number | string)[] | (number | string),
        color: string | null = null,
        bgColor: string | null = null,
        fontWeight: string | null = null,
        rotation: number | null = null,
        textShadow: boolean | null = null,
        shadowColor: string | null = null,
        sizeMultiplier: number | null = null,
        textMultiplier: number | null = null,
        scaleText: boolean | null = null,
    ): HTMLDivElement {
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

        let textWrapper = CellContent.getBorderTextWrapper(dir, square.height * sizeMultiplier, square.width * sizeMultiplier,
            textMultiplier, text, color, bgColor, fontWeight, rotation, textShadow, shadowColor, scaleText);

        wrapper.appendChild(textWrapper);

        return wrapper;
    }

    // REGION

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
        let right = GraphicUtils.getPxSize((borderDistance + bWidth + 1) * rSign);
        let down = GraphicUtils.getPxSize((borderDistance + bWidth + 1) * dSign);
        regDiv.style.setProperty("transform", `translate(${right}, ${down})`);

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

    // LINE

    private static getLineDiv(
        wrapperHeight: number,
        wrapperWidth: number,
        lengthDown: number, // in wrapperHeight units
        lengthRight: number, // in wrapperWidth units
        moveDown: number, // in wrapperHeight units // by default the line starts at the center of the div
        moveRight: number, // in wrapperWidth units
        type: string | null = null,
        width: number | null = null,
        color: string | null = null,
        style: string | null = null,
        opacity: number | null = null,
    ): HTMLDivElement {
        if (type === null) {
            type = Style.default.line.type;
        }
        if (width === null) {
            width = Style.default.line.width;
        }
        if (color === null) {
            color = Style.default.line.color;
        }
        if (style === null) {
            style = Style.default.line.style;
        }
        if (opacity === null) {
            opacity = Style.default.line.opacity;
        }

        let div = document.createElement("div");
        div.classList.add("shape");
        div.classList.add("line");
        div.classList.add(type);

        let actualWidth = width * Math.min(wrapperHeight, wrapperWidth);
        if (type === "rounded") {
            div.style.setProperty("border", `${GraphicUtils.getPxSize(actualWidth)} ${style} ${color}`);
            div.style.setProperty("border-radius", GraphicUtils.getPxSize(actualWidth));
            if (style === Style.line.style.solid) {
                div.style.setProperty("background-color", color);
            }
        } else { // type === "angular" - has no style
            div.style.setProperty("width", GraphicUtils.getPxSize(actualWidth));
            div.style.setProperty("background-color", color);
        }

        div.style.setProperty("--opacity", `${opacity}`);

        let length = Math.sqrt((lengthDown * wrapperHeight)**2 + (lengthRight * wrapperWidth)**2);
        div.style.setProperty("--length", GraphicUtils.getPxSize(length));

        let downOffset = (lengthDown * wrapperHeight) / 2;
        let rightOffset = (lengthRight * wrapperWidth) / 2;
        let down = GraphicUtils.getPxSize(moveDown * wrapperHeight + moveDown % 1 + downOffset);
        let right = GraphicUtils.getPxSize(moveRight * wrapperWidth + moveRight % 1 + rightOffset);
        let rad = GraphicUtils.getRotationRadians(Math.atan(- (lengthRight * wrapperWidth) / (lengthDown * wrapperHeight)));
        div.style.setProperty("transform", `translate(${right}, ${down}) rotate(${rad})`);

        return div;
    }

    public static getLine(
        square: Square,
        lengthDown: number, // in wrapperHeight units
        lengthRight: number, // in wrapperWidth units
        moveDown: number, // in wrapperHeight units // by default the line starts at the center of the div
        moveRight: number, // in wrapperWidth units
        type: string | null = null,
        width: number | null = null,
        color: string | null = null,
        style: string | null = null,
        opacity: number | null = null,
    ): HTMLDivElement {
        let shapeWrapper = document.createElement("div");
        shapeWrapper.classList.add("shape-wrapper");
        shapeWrapper.style.setProperty("z-index", "10");

        let div = CellContent.getLineDiv(square.height, square.width, lengthDown, lengthRight, moveDown, moveRight, type, width, color, style, opacity);

        shapeWrapper.appendChild(div);
        return shapeWrapper
    }

    // SHAPE

    private static getShapeDiv(
        wrapperHeight: number,
        wrapperWidth: number,
        shape: string,
        color: string,
        borderColor: string | null = null,
        bWidth: number | null = null,
        opacity: number | null = null,
        rotation: number | null = null,
        shapeMultiplier: number | null = null,
    ): HTMLDivElement {
        if (borderColor === null) {
            borderColor = color;
        }
        if (bWidth === null) {
            bWidth = Style.default.shape.bWidth;
        }
        if (opacity === null) {
            opacity = Style.default.shape.opacity;
        }
        if (rotation === null) {
            rotation = Style.default.shape.rotation;
        }
        if (shapeMultiplier === null) {
            shapeMultiplier = Style.default.shape.multiplier;
        }

        let div = document.createElement("div");
        div.classList.add("shape");
        div.classList.add(shape);

        div.style.setProperty("--height", GraphicUtils.getPxSize(wrapperHeight * shapeMultiplier));
        div.style.setProperty("--width", GraphicUtils.getPxSize(wrapperWidth * shapeMultiplier));

        let actualBorderWidth = bWidth * (wrapperHeight < wrapperWidth ? wrapperHeight : wrapperWidth);
        div.style.setProperty("--color", color);
        div.style.setProperty("--border-color", borderColor);
        div.style.setProperty("border-width", GraphicUtils.getPxSize(actualBorderWidth));
        div.style.setProperty("--opacity", `${opacity}`);

        if (rotation !== 0) {
            let deg = GraphicUtils.getRotationDegrees(rotation);
            div.style.setProperty("transform", `rotate(${deg})`);
        }

        return div;
    }

    private static getOutskirtShapeWrapper(
        height: number,
        width: number,
        shape: string,
        color: string,
        borderColor: string | null = null,
        bWidth: number | null = null,
        rotation: number | null = null,
        shapeMultiplier: number | null = null,
    ): HTMLDivElement {
        let shapeWrapper = document.createElement("div");
        shapeWrapper.classList.add("shape-wrapper");

        shapeWrapper.style.setProperty("height", GraphicUtils.getPxSize(height));
        shapeWrapper.style.setProperty("width", GraphicUtils.getPxSize(width));

        let div = CellContent.getShapeDiv(height, width, shape, color, borderColor, bWidth, 1, rotation, shapeMultiplier);

        shapeWrapper.appendChild(div);
        shapeWrapper.style.setProperty("z-index", "15");

        return shapeWrapper;
    }

    private static getBorderShapeWrapper(
        dir: number,
        height: number,
        width: number,
        shape: string,
        color: string,
        borderColor: string | null = null,
        bWidth: number | null = null,
        rotation: number | null = null,
        shapeMultiplier: number | null = null,
    ): HTMLDivElement {
        let shapeWrapper = CellContent.getOutskirtShapeWrapper(height, width, shape, color, borderColor, bWidth, rotation, shapeMultiplier);

        let rSign = Style.cellContent.outskirt.rightSignMultiplier[dir];
        let dSign = Style.cellContent.outskirt.downSignMultiplier[dir];
        let right = GraphicUtils.getPxSize((width + 2) / 2 * rSign);
        let down = GraphicUtils.getPxSize((height + 2) / 2 * dSign);
        shapeWrapper.style.setProperty("transform", `translate(${right}, ${down})`);

        return shapeWrapper;
    }

    public static getShape(
        square: Square,
        shape: string,
        color: string,
        borderColor: string | null = null,
        bWidth: number | null = null,
        opacity: number | null = null,
        rotation: number | null = null,
        shapeMultiplier: number | null = null,
    ): HTMLDivElement {
        let shapeWrapper = document.createElement("div");
        shapeWrapper.classList.add("shape-wrapper");

        let div = CellContent.getShapeDiv(square.height, square.width, shape, color, borderColor, bWidth, opacity, rotation, shapeMultiplier);

        shapeWrapper.appendChild(div);

        return shapeWrapper
    }

    public static getOutskirtShape(
        square: Square,
        dir: number,
        shape: string,
        color: string,
        borderColor: string | null = null,
        bWidth: number | null = null,
        rotation: number | null = null,
        sizeMultiplier: number | null = null,
        shapeMultiplier: number | null = null,
    ): HTMLDivElement {
        if (sizeMultiplier === null) {
            sizeMultiplier = 0.3;
        }

        let wrapper = document.createElement("div");
        wrapper.style.setProperty("align-items", Style.cellContent.outskirt.alignItems[dir]);
        wrapper.style.setProperty("justify-content", Style.cellContent.outskirt.justifyContent[dir]);
        wrapper.classList.add("outskirt-wrapper");

        let shapeWrapper = CellContent.getOutskirtShapeWrapper(square.height * sizeMultiplier, square.width * sizeMultiplier,
            shape, color, borderColor, bWidth, rotation, shapeMultiplier);

        wrapper.appendChild(shapeWrapper);

        return wrapper;
    }

    public static getBorderShape(
        square: Square,
        dir: number,
        shape: string,
        color: string,
        borderColor: string | null = null,
        bWidth: number | null = null,
        rotation: number | null = null,
        sizeMultiplier: number | null = null,
        shapeMultiplier: number | null = null,
    ): HTMLDivElement {
        if (sizeMultiplier === null) {
            sizeMultiplier = 0.3;
        }

        let wrapper = document.createElement("div");
        wrapper.style.setProperty("align-items", Style.cellContent.outskirt.alignItems[dir]);
        wrapper.style.setProperty("justify-content", Style.cellContent.outskirt.justifyContent[dir]);
        wrapper.classList.add("outskirt-wrapper");

        let shapeWrapper = CellContent.getBorderShapeWrapper(dir, square.height * sizeMultiplier, square.width * sizeMultiplier,
            shape, color, borderColor, bWidth, rotation, shapeMultiplier);

        wrapper.appendChild(shapeWrapper);

        return wrapper;
    }
}

