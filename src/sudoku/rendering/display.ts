class Display {
    
    // binary displays must be of type: 
    //      (square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null) => void;
    
    // clue/custom displays should be of type:
    //      (frame: Frame, region: [number, number][], hintValues: (number[] & string[]) | null, hintPos: [number, number] | null, parameters: any[] | null) => void;
    // but this type works also for some reason (but if you want to you parameters, you must include them): 
    //      (frame: Frame, region: [number, number][], hintValues: (number[] & string[]) | null, hintPos: [number, number] | null) => void;
    
    
    public static none(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        return;
    }

    public static binary = {
        default: {
            display(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null): void {
                if (square.binary === null || doNotRender) {
                    return;
                }
                let bitCount = BinaryUtils.countBits32(square.binary);
                if (bitCount > 1 && square.binary === square.fullBinary) {
                    return;
                }
                let text: (number | string)[] | (number | string);
                let color: string;
                let textShadow: boolean;
                if (bitCount <= 1) {
                    text = bitCount === 0 ? "☒" : BinaryUtils.getFirstBitShift(square.binary) + 1;
                    color = isNotSameInTask ? Style.color.darkgray : Style.color.black;
                    textShadow = isNotSameInTask;
                } else {
                    text = BinaryUtils.binary32ToNumbers(square.binary);
                    color = Style.color.darkgray;
                    textShadow = true;
                }
                let div = CellContent.getText(square, text, color, null, null, textShadow, Style.color.white);
                square.addContent(div);
            },
            
            displayMapped(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null): void {
                if (square.binary === null || doNotRender) {
                    return;
                }
                let bitCount = BinaryUtils.countBits32(square.binary);
                if (parameters === null || parameters.length < bitCount) {
                    throw "Cannot display mapped binary because parameters are either null or their length is smaller than square.bitCount.";
                }
                if (bitCount > 1 && square.binary === square.fullBinary) {
                    return;
                }
                let text: (number | string)[] | (number | string);
                let color: string;
                let textShadow: boolean;
                let shifts = BinaryUtils.binary32ToShifts(square.binary);
                if (bitCount <= 1) {
                    text = bitCount === 0 ? "☒" : parameters[shifts[0]];
                    color = isNotSameInTask ? Style.color.darkgray : Style.color.black;
                    textShadow = isNotSameInTask;
                } else {
                    text = [];
                    for (let i = 0; i < shifts.length; i++) {
                        text.push(parameters[shifts[i]]);
                    }
                    color = Style.color.darkgray;
                    textShadow = true;
                }
                let div = CellContent.getText(square, text, color, null, null, textShadow, Style.color.white);
                square.addContent(div);
            },
        },

        fromZero: {
            display(square: Square, isNotSameInTask: boolean, notRenderOne: boolean, parameters: any[] | null): void {
                if (square.binary === null || notRenderOne) {
                    return;
                }
                let binaryCount = BinaryUtils.countBits32(square.binary);
                if (binaryCount > 1 && square.binary === square.fullBinary) {
                    return;
                }
                let text: (number | string)[] | (number | string);
                let color: string;
                let textShadow: boolean;
                if (binaryCount <= 1) {
                    text = binaryCount === 0 ? "☒" : BinaryUtils.getFirstBitShift(square.binary);
                    color = isNotSameInTask ? Style.color.darkgray : Style.color.black;
                    textShadow = isNotSameInTask;
                } else {
                    text = BinaryUtils.binary32ToShifts(square.binary);
                    color = Style.color.darkgray;
                    textShadow = true;
                }
                let div = CellContent.getText(square, text, color, null, null, textShadow, Style.color.white);
                square.addContent(div);
            },
        },

        testing: {
            displayIdText(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null): void {
                let text = square.y * square.frame.sudokuWidth + square.x;
                let div = CellContent.getText(square, text, null, null, null, null, null, text > 99 ? 1.5 : 1);
                square.addContent(div);
            },
        },

        parquet: {
            displayByDir(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null): void {
                if (square.binary === null || doNotRender || parameters === null || parameters.length !== 1) {
                    return;
                }
                let direction: number = parameters[0];
                let bitCount = BinaryUtils.countBits32(square.binary);
                if (bitCount > 1 && square.binary === square.fullBinary) {
                    return;
                }
                let text: (number | string)[] | (number | string);
                let color: string;
                let textShadow: boolean;
                if (bitCount <= 1) {
                    text = bitCount === 0 ? "☒" : BinaryUtils.getFirstBitShift(square.binary) + 1;
                    color = isNotSameInTask ? Style.color.darkgray : Style.color.black;
                    textShadow = isNotSameInTask;
                } else {
                    text = BinaryUtils.binary32ToNumbers(square.binary);
                    color = Style.color.darkgray;
                    textShadow = true;
                }
                let div = CellContent.getBorderText(square, direction, text, color,
                    Style.color.transparent, Style.text.fontWeight.bold, null, textShadow, Style.color.white, 1, 1.5);
                square.addContent(div);
            },
        },

        halvedSquares: {
            displayByDirAndAbovePos(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any | null): void {
                if (square.binary === null || doNotRender || parameters === null || parameters.length !== 2) {
                    return;
                }
                let direction: number = parameters[0];
                let aboveBy: number = parameters[1];
                let displaySquare = square.frame.squares[square.y - aboveBy][square.x];
                let bitCount = BinaryUtils.countBits32(square.binary);
                if (bitCount > 1 && square.binary === square.fullBinary) {
                    return;
                }
                let text: (number | string)[] | (number | string);
                let color: string;
                let textShadow: boolean;
                if (bitCount <= 1) {
                    text = bitCount === 0 ? "☒" : BinaryUtils.getFirstBitShift(square.binary) + 1;
                    color = isNotSameInTask ? Style.color.darkgray : Style.color.black;
                    textShadow = isNotSameInTask;
                } else {
                    text = BinaryUtils.binary32ToNumbers(square.binary);
                    color = Style.color.darkgray;
                    textShadow = true;
                }
                let div = CellContent.getOutskirtText(square, direction, text, color,
                    Style.color.transparent, Style.text.fontWeight.bold, null, textShadow, Style.color.white, 0.5, 1.5);
                displaySquare.addContent(div);
            },
        },

        splitSquares: {
            displayByDirAndAbovePos(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null): void {
                if (square.binary === null || doNotRender || parameters === null || parameters.length !== 2) {
                    return;
                }
                let direction: number = parameters[0];
                let aboveBy: number = parameters[1];
                let displaySquare = square.frame.squares[square.y - aboveBy][square.x];
                let bitCount = BinaryUtils.countBits32(square.binary);
                if (bitCount > 1 && square.binary === square.fullBinary) {
                    return;
                }
                let text: (number | string)[] | (number | string);
                let color: string;
                let textShadow: boolean;
                if (bitCount <= 1) {
                    text = bitCount === 0 ? "☒" : BinaryUtils.getFirstBitShift(square.binary) + 1;
                    color = isNotSameInTask ? Style.color.darkgray : Style.color.black;
                    textShadow = isNotSameInTask;
                } else {
                    text = BinaryUtils.binary32ToNumbers(square.binary);
                    color = Style.color.darkgray;
                    textShadow = true;
                }
                let div = CellContent.getOutskirtText(square, direction, text, color,
                    Style.color.transparent, Style.text.fontWeight.bold, null, textShadow, Style.color.white, 0.5, 1.5);
                displaySquare.addContent(div);
            },
        },

        mokunarabe: {
            shapes: [Style.shape.cross, Style.shape.circle, Style.shape.triangleUpHollowThick, Style.shape.square],
            display(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null): void {
                if (square.binary === null || doNotRender) {
                    return;
                }
                let bitCount = BinaryUtils.countBits32(square.binary);
                if (bitCount > 1 && square.binary === square.fullBinary) {
                    return;
                }
                let commonColor = isNotSameInTask ? Style.color.darkgray : Style.color.black;
                let div: HTMLDivElement;
                if (bitCount === 0) {
                    div = CellContent.getText(square, "☒");
                } else if (bitCount === 1) {
                    let shift = BinaryUtils.getFirstBitShift(square.binary);
                    let shapes = <string[]>Display.binary.mokunarabe.shapes;
                    if (shift >= shapes.length) {
                        throw "Shapes list out of range for mokunarabe binary display.";
                    }
                    let shape = shapes[shift];
                    let renderBorder = shape === Style.shape.circle || shape === Style.shape.square;
                    let color = renderBorder ? Style.color.transparent : commonColor;
                    div = CellContent.getShape(square, shape, color, commonColor, Style.shape.bWidth.stronger, 1, null, 0.7);
                } else {
                    div = CellContent.getText(square, "?");
                }
                square.addContent(div);
            },
        },
    }

    public static custom = {
        variations: {
            stretched: {
                displayOctagonSquareOutline(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getShape(square, Style.shape.octagonSquareHollow, Style.color.darkgray, null, null, null, null, 0.9);
                        square.addContent(div);
                    }
                },
                displaySquareOutline(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getShape(square, Style.shape.squareHollow, Style.color.darkgray, null, null, null, null, 0.9);
                        square.addContent(div);
                    }
                },
            },
            inAndOut: {
                displayHintsWithArrow(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    Display.line.outside.display(frame, region, hintValues, hintPos);
                    hintPos = GraphicUtils.getHintPosForDirectionalRegion(region);
                    let square = frame.squares[hintPos[0]][hintPos[1]];
                    let dir = GraphicUtils.getDirForTwoPositions(hintPos, region[0]);
                    let rotation = GraphicUtils.getRotationByDir(dir);
                    let div = CellContent.getOutskirtShape(square, dir, Style.shape.arrow, Style.color.black, null, null, rotation, 0.18, 0.8);
                    square.addContent(div);
                },
            },
            parquet: {
                displayTopLeftDiagonal(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, 1.02, 1.02, -0.5, -0.5,
                            Style.line.type.angular, Style.line.width.normal, Style.color.black, Style.line.style.solid, 1);
                        square.addContent(div);
                    }
                },
                displayBottomLeftDiagonal(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, -1.02, 1.02, 0.5, -0.5,
                            Style.line.type.angular, Style.line.width.normal, Style.color.black, Style.line.style.solid, 1);
                        square.addContent(div);
                    }
                },
                displayRightBorderNormal(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        square.setBorder(Style.RIGHT, Style.border.width.normal, null, null);
                    }
                },
                displayLightningStrike(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    let startsRight =  region[1][1] > region[2][1];
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        if (i < 2) {
                            square.setBorder(startsRight ? Style.RIGHT : Style.LEFT, Style.border.width.normal, null, null);
                        } else {
                            square.setBorder(startsRight ? Style.LEFT : Style.RIGHT, Style.border.width.normal, null, null);
                        }
                        if (i === 1) {
                            square.setBorder(Style.BOTTOM, Style.border.width.normal, null, null);
                        } else if (i === 2) {
                            square.setBorder(Style.TOP, Style.border.width.normal, null, null);
                        }
                    }
                }
            },
            halvedSquares: {
                displayDiagonals(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, -0.7, 0.7, 0.35, -0.35, Style.line.type.angular, Style.line.width.normal);
                        square.addContent(div);
                    }
                },
            },
            splitSquares: {
                displayHorizontalLine(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, 0, 1, 0, -0.49, Style.line.type.angular, Style.line.width.normal);
                        square.addContent(div);
                    }
                },
                displayVerticalLine(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, 1, 0, -0.49, 0, Style.line.type.angular, Style.line.width.normal);
                        square.addContent(div);
                    }
                },
            },
            lowerUpperEstimate: {
                displayLimitHints(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null, parameters: any[] | null): void {
                    if (parameters === null || parameters.length !== 1) {
                        return;
                    }
                    let isUpper: boolean = parameters[0];
                    let renderSmallestBiggest = true;
                    for (let i = 0; i < region.length - 1; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        if (square.binary === 1) {
                            renderSmallestBiggest = false;
                        }
                    }
                    if (renderSmallestBiggest) {
                        let square = frame.squares[region[region.length - 1][0]][region[region.length - 1][1]];
                        let text = isUpper ? BinaryUtils.getLastBitShift(square.fullBinary!) + 1 : BinaryUtils.getFirstBitShift(square.fullBinary!) + 1;
                        let div = CellContent.getOutskirtText(square, Style.TOP_RIGHT, text, Style.color.darkgray, null, null, null,
                            null, null, 0.4, 1.8);
                        square.addContent(div);
                    }
                },
            },
        },

        figural: {
            beer: {
                displayRightBorder(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        square.setBorder(Style.RIGHT, Style.border.width.strong, Style.PREVIOUS, Style.PREVIOUS);
                    }
                }
            },
        },

        displayOutskirtRegion(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            Display.outskirt.region.displayRegion(frame, region, null, Style.border.style.solid);
        },

        mashup: {
            // display the size of the region in the top left corner of the first cell of that region
            displaySudokuSize(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                let square = frame.squares[region[0][0]][region[0][1]];
                let text = region.length;
                let div = CellContent.getOutskirtText(square, Style.TOP_LEFT, text, Style.color.black, Style.color.gray, null, null,
                    null, null, 0.4, 1.5);
                square.addContent(div);
            },

            clump: {
                displayTopRightStars(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getOutskirtShape(square, Style.TOP_RIGHT, Style.shape.star,
                            Style.color.black, Style.color.black, null, null, 0.4);
                        square.addContent(div);
                    }
                },
            },
        },

        testing: {
            displayShape(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                let square = frame.squares[region[0][0]][region[0][1]];
                let shape = Style.shape.circle;
                let color = Style.color.black;
                let borderColor = Style.color.black;
                let bWidth = Style.shape.bWidth.normal;
                let opacity = 0.5;
                let rotation = 0;
                let shapeMultiplier = 0.9;
                let div = CellContent.getShape(square, shape, color, borderColor, bWidth, opacity, rotation, shapeMultiplier);
                square.addContent(div);
            },

            displayLine(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                let square = frame.squares[region[0][0]][region[0][1]];
                let lengthDown = 1;
                let lengthRight = 2;
                let moveDown = -0.5;
                let moveRight = -0.5;
                let type = Style.line.type.rounded;
                let width = Style.line.width.normal;
                let color = Style.color.darkgray;
                let style = Style.line.style.dashed;
                let opacity = 0.5;
                let div = CellContent.getLine(square, lengthDown, lengthRight, moveDown, moveRight, type, width, color, style, opacity);
                square.addContent(div);
            },
        },

        logic: {
            backgroundColors: {
                display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null, parameters: string[] | null): void {
                    if (parameters === null) {
                        throw "Parameters cannot be null.";
                    }

                    let board = frame.state.board;
                    let width = frame.state.sudoku.width;

                    for (const [y, x] of region) {
                        frame.squares[y][x].setBackgroundColor(parameters[board[y * width + x]!]);
                    }
                }
            },

            loopEdgeCombination: {
                display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null, parameters: any[] | null): void {
                    let board = frame.state.board;
                    let width = frame.state.sudoku.width;

                    for (const [y, x] of region) {
                        let shifts = BinaryUtils.binary32ToShifts(board[y * width + x]!);
                        let square = frame.squares[y][x];
                        if (shifts.length === 1) {
                            let text = ArrayUtils.createArray1d(9, "");
                            for (let shift2 = 0; shift2 < 4; shift2++) {
                                text[[1, 5, 7, 3][shift2]] = (shifts[0] & 1 << shift2) !== 0 ? "■" : "□";
                            }
                            let div = CellContent.getText(square, text, "#000", null, null, null, Style.color.white, 2);
                            square.addContent(div);
                        } else {
                            Display.binary.fromZero.display(square, false, false, null);
                        }
                    }
                }
            }
        },
    }

    public static outskirt = {
        text: {
            displayByDir(square: Square, direction: number, text: number | string, color: string | null = null, bgColor: string | null = null): void {
                let div = CellContent.getOutskirtText(square, direction, text, color, bgColor);
                square.addContent(div);
            },
        },

        region: {
            SideForNoNb: [ // orthogonal
                Style.SIDE.BOTTOM, Style.SIDE.LEFT, Style.SIDE.TOP, Style.SIDE.RIGHT,
            ],
            nbForDiagonalDir: [ // quad
                [3, 4, 0], [0, 5, 1], [1, 6, 2], [2, 7, 3]
            ],
            dirByDirAndCheck: [ // quad
                {first: Style.LEFT, second: Style.TOP},
                {first: Style.TOP, second: Style.RIGHT},
                {first: Style.RIGHT, second: Style.BOTTOM},
                {first: Style.BOTTOM, second: Style.LEFT}
            ],
            sideByDirAndCheck: [ // quad
                {first: Style.SIDE.TOP, second: Style.SIDE.LEFT},
                {first: Style.SIDE.RIGHT, second: Style.SIDE.TOP},
                {first: Style.SIDE.BOTTOM, second: Style.SIDE.RIGHT},
                {first: Style.SIDE.LEFT, second: Style.SIDE.BOTTOM}
            ],

            displayOne(
                square: Square, direction: number, fullSides: number,
                bWidth: number | null = null, bStyle: string | null = null, bColor: string | null = null
            ): void {
                let div = CellContent.getOutskirtRegion(square, direction, fullSides, bWidth, bStyle, bColor);
                square.addContent(div);
            },

            displayRegion(
                frame: Frame, region: [number, number][],
                bWidth: number | null = null, bStyle: string | null = null, bColor: string | null = null
            ): void {
                for (let i = 0; i < region.length; i++) {
                    let square = frame.squares[region[i][0]][region[i][1]]
                    let areNbIn = [];
                    for (let j = 0; j < 8; j++) {
                        let neighborY = square.y + Style.DIRS_8_XY[j].y;
                        let neighborX = square.x + Style.DIRS_8_XY[j].x;
                        areNbIn.push(ArrayUtils.indexOfPosXY(region, [neighborY, neighborX]) !== -1);
                    }
                    let skipRight = areNbIn[Style.RIGHT];
                    let skipBottom = areNbIn[Style.BOTTOM];

                    let _this = Display.outskirt.region;
                    let fullSides = [0, 0, 0, 0];
                    for (let j = 0; j < 4; j++) {
                        if ( !areNbIn[j]) {
                            fullSides[j] |= _this.SideForNoNb[j];
                        }
                    }

                    for (let j = 0; j < 4; j++) { // QUAD
                        let nbs = _this.nbForDiagonalDir[j];
                        let isFirst = areNbIn[nbs[0]];
                        let isSecond = areNbIn[nbs[1]];
                        let isThird = areNbIn[nbs[2]];
                        if (isFirst && ( !isSecond || !isThird)) {
                            fullSides[_this.dirByDirAndCheck[j].first] |= _this.sideByDirAndCheck[j].first;
                        }
                        if (isThird && ( !isFirst || !isSecond)) {
                            fullSides[_this.dirByDirAndCheck[j].second] |= _this.sideByDirAndCheck[j].second;
                        }
                    }
                    for (let j = 0; j < 4; j++) {
                        if (j === Style.RIGHT && skipRight) {
                            continue;
                        }
                        if (j === Style.BOTTOM && skipBottom) {
                            continue;
                        }
                        _this.displayOne(square, j, fullSides[j], bWidth, bStyle, bColor);
                    }
                }
            },
        },
    }

    public static border = {
        displayNormalBorder(square: Square): void {
            for (let i = 0; i < 4; i++) {
                square.setBorder(i, Style.border.width.normal, Style.border.style.solid, Style.PREVIOUS);
            }
        },

        displayNormalBorders(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            for (let i = 0; i < region.length; i++) {
                let square = frame.squares[region[i][0]][region[i][1]];
                Display.border.displayNormalBorder(square);
            }
        },

        displayArea(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            for (let i = 0; i < region.length; i++) {
                let square = frame.squares[region[i][0]][region[i][1]];
                for (let j = 0; j < 4; j++) {
                    let newY = square.y + Style.DIRS_8_XY[j].y;
                    let newX = square.x + Style.DIRS_8_XY[j].x;
                    if (ArrayUtils.indexOfPosXY(region, [newY, newX]) !== -1) {
                        square.setBorder(j, Style.border.width.normal, Style.border.style.solid, Style.PREVIOUS);
                    } else {
                        square.setBorder(j, Style.border.width.strong, Style.border.style.solid, Style.PREVIOUS);
                    }
                }
            }
        },

        displayAreaDotted(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            for (let i = 0; i < region.length; i++) {
                let square = frame.squares[region[i][0]][region[i][1]];
                for (let j = 0; j < 4; j++) {
                    let newY = square.y + Style.DIRS_8_XY[j].y;
                    let newX = square.x + Style.DIRS_8_XY[j].x;
                    if (ArrayUtils.indexOfPosXY(region, [newY, newX]) !== -1) {
                        square.setBorder(j, Style.border.width.normal, Style.border.style.dotted, Style.PREVIOUS);
                    } else {
                        square.setBorder(j, Style.border.width.strong, Style.border.style.dotted, Style.PREVIOUS);
                    }
                }
            }
        },

        displaySpiral(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            for (let i = 0; i < region.length; i++) {
                let square = frame.squares[region[i][0]][region[i][1]];
                for (let j = 0; j < 4; j++) {
                    let newY = square.y + Style.DIRS_8_XY[j].y;
                    let newX = square.x + Style.DIRS_8_XY[j].x;
                    if ((i > 0 && region[i - 1][0] === newY && region[i - 1][1] === newX) ||
                        (i < region.length - 1 && region[i + 1][0] === newY && region[i + 1][1] === newX)) {
                        square.setBorder(j, Style.border.width.normal, Style.border.style.solid, Style.PREVIOUS);
                    } else {
                        square.setBorder(j, Style.border.width.strong, Style.border.style.solid, Style.PREVIOUS);
                    }
                }
            }
        },
    }

    private static clue = {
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
            let div = CellContent.getText(square, hintValues.length === 1 ? hintValues[0] : hintValues);
            square.addContent(div);
        },

        displayHintValuesForDirectionalRegion(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintPos !== null || hintValues === null) {
                return;
            }
            let [y, x] = GraphicUtils.getHintPosForDirectionalRegion(region);
            Display.clue.displayHintValues(frame.squares[y][x], hintValues);
        },

        displayLikeOutside(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null, rotate: boolean, sort: boolean): void {
            if (hintPos !== null || hintValues === null) {
                return;
            }
            let [y, x] = GraphicUtils.getHintPosForDirectionalRegion(region);
            let square = frame.squares[y][x];
            let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
            let rotation = rotate ? GraphicUtils.getRotationByDirForText(dir) : null;
            let div: HTMLDivElement;
            if (hintValues.length > 1) {
                div = CellContent.getText(square, "?", null, null, rotation);
            } else {
                let numbers = [];
                let hintValue = hintValues[0];
                while (hintValue !== 0) {
                    numbers.unshift(hintValue % 100);
                    hintValue = Math.floor(hintValue / 100);
                }
                if (sort) {
                    ArrayUtils.sortNumbers(numbers, true);
                }
                let areBelowTen = true;
                for (let i = 0; i < region.length; i++) {
                    let square = frame.squares[region[i][0]][region[i][1]];
                    if ((square.fullBinary! & ~((1 << 9) - 1)) !== 0) {
                        areBelowTen = false;
                        break;
                    }
                }
                let text = numbers.length === 1 ? numbers[0] : numbers;
                let textMultiplier = 1;
                if (numbers.length > 1) {
                    if (areBelowTen) {
                        textMultiplier = 2;
                    } else {
                        textMultiplier = 1.4;
                    }
                }

                div = CellContent.getText(square, text, null, null, rotation,
                    null, null, textMultiplier, null, true);
            }
            square.addContent(div);
        },

        displayArrow(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintPos === null) {
                return;
            }
            let hintSquare = frame.squares[hintPos[0]][hintPos[1]];
            let shapeMultiplier = 0.7;
            let div = CellContent.getShape(hintSquare, Style.shape.circle, Style.color.transparent, Style.color.black, null, 0.4, null, shapeMultiplier);
            hintSquare.addContent(div);

            let lastSquare = frame.squares[region[region.length - 1][0]][region[region.length - 1][1]];
            let dir = GraphicUtils.getDirForTwoPositions([lastSquare.y, lastSquare.x], [region[region.length - 2][0], region[region.length - 2][1]]);
            for (let i = 0; i < 2; i++) {
                let nextDir = i === 0 ? GraphicUtils.getNextDirClockwise(dir) : GraphicUtils.getNextDirAnticlockwise(dir);
                let lDown = Style.DIRS_8_XY[nextDir].y * 0.4;
                let lRight = Style.DIRS_8_XY[nextDir].x * 0.4;
                if (nextDir > Style.LEFT) {
                    lDown *= 1 / 1.414;
                    lRight *= 1 / 1.414;
                }
                let div = CellContent.getLine(lastSquare, lDown, lRight, 0, 0, null, Style.line.width.stronger, Style.color.black, Style.line.style.solid, 0.4);
                lastSquare.addContent(div);
            }

            let square: Square;
            for (let i = -1; i < region.length - 1; i++) {
                let thisCell = region[i];
                let nextCell = region[i + 1];
                if (i === -1) {
                    thisCell = hintPos;
                    nextCell = region[0];
                    square = hintSquare;
                } else {
                    square = frame.squares[thisCell[0]][thisCell[1]];
                }

                let lDown = nextCell[0] > thisCell[0] ? 1 : -1;
                if (nextCell[0] === thisCell[0]) {
                    lDown = 0;
                }
                let lRight = nextCell[1] > thisCell[1] ? 1 : -1;
                if (nextCell[1] === thisCell[1]) {
                    lRight = 0;
                }
                if (i === -1) {
                    let lToEdge = ((lDown === 0 || lRight === 0) ? (1 - shapeMultiplier) : (1 - shapeMultiplier / 1.414)) / 2;
                    lDown *= 1.1 * (lToEdge + 0.5);
                    lRight *= 1.1 * (lToEdge + 0.5);
                } else {
                    lDown *= 1.1;
                    lRight *= 1.1;
                }

                let mDown = 0;
                let mRight = 0;
                if (i === -1) {
                    let lToCircumference = ((lDown === 0 || lRight === 0) ? shapeMultiplier : shapeMultiplier / 1.414) / 2;
                    mDown = lDown === 0 ? 0 : lToCircumference;
                    mRight = lRight === 0 ? 0 : lToCircumference;
                    mDown *= lDown < 0 ? -1 : 1;
                    mRight *= lRight < 0 ? -1 : 1;
                }

                let div = CellContent.getLine(square, lDown, lRight, mDown, mRight, null, Style.line.width.stronger, Style.color.black, Style.line.style.solid, 0.4);
                square.addContent(div);
            }},
    }

    public static region = {
        normal: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                for (let i = 0; i < region.length; i++) {
                    let y = region[i][0];
                    let x = region[i][1];
                    let square = frame.squares[y][x];
                    for (let i = 0; i < 4; i++) {
                        let newY = square.y + Style.DIRS_8_XY[i].y;
                        let newX = square.x + Style.DIRS_8_XY[i].x;
                        if (ArrayUtils.indexOfPosXY(region, [newY, newX]) === -1) {
                            square.setBorder(i, Style.border.width.strong, Style.border.style.solid, Style.PREVIOUS);
                        }
                    }
                }
            },

            displayDashedBorder(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                for (let i = 0; i < region.length; i++) {
                    let y = region[i][0];
                    let x = region[i][1];
                    let square = frame.squares[y][x];
                    for (let i = 0; i < 4; i++) {
                        let newY = square.y + Style.DIRS_8_XY[i].y;
                        let newX = square.x + Style.DIRS_8_XY[i].x;
                        if (ArrayUtils.indexOfPosXY(region, [newY, newX]) === -1) {
                            square.setBorder(i, Style.border.width.strong, Style.border.style.dashed, Style.PREVIOUS);
                        }
                    }
                }
            },

            displayGreyBackground(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                for (let i = 0; i < region.length; i++) {
                    let y = region[i][0];
                    let x = region[i][1];
                    let square = frame.squares[y][x];
                    square.setBackgroundColor(Style.color.grey);
                }
            }
        },

        extraRegion: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.outskirt.region.displayRegion(frame, region, null, Style.border.style.solid);
            },
        },

        clone: {
            // the region is actually two regions joined together
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (region.length % 2 === 1) {
                    return;
                }
                Display.outskirt.region.displayRegion(frame, region.slice(0, region.length / 2), null, Style.border.style.solid);
                Display.outskirt.region.displayRegion(frame, region.slice(region.length / 2), null, Style.border.style.solid);
            },
        },

        killer: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintPos !== null || hintValues === null) {
                    return;
                }
                let hintValue: string;
                if (hintValues.length !== 1) {
                    hintValue = "?";
                } else {
                    hintValue = hintValues[0].toString();
                }
                let [y, x] = ArrayUtils.getPosXYofLowestIdValue(region);
                let hintSquare = frame.squares[y][x];
                Display.outskirt.text.displayByDir(hintSquare, Style.TOP_LEFT, hintValue);
                Display.outskirt.region.displayRegion(frame, region, null, Style.border.style.dashed);
            },
        },

        starProduct: {
            displayHint(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (region.length < 2 || hintPos !== null || hintValues === null || hintValues.length === 0) {
                    return;
                }
                let yDiff = region[region.length - 1][0] - region[0][0];
                let xDiff = region[region.length - 1][1] - region[0][1];
                let dir: number;
                if (yDiff === 0) {
                    dir = xDiff > 0 ? Style.LEFT : Style.RIGHT;
                } else {
                    dir = yDiff > 0 ? Style.TOP : Style.BOTTOM;
                }
                let y = region[0][0] + Style.DIRS_8_XY[dir].y;
                let x = region[0][1] + Style.DIRS_8_XY[dir].x;
                let square = frame.squares[y][x];
                let text: string = hintValues.length > 1 ? "?" : hintValues[0].toString();
                let textMultiplier = text.length > 2 ? 1.5 : 1;
                let div = CellContent.getText(square, text, null, null, null, null, null, textMultiplier);
                square.addContent(div);
            },
            displayStars(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                for (let i = 0; i < region.length; i++) {
                    let square = frame.squares[region[i][0]][region[i][1]];
                    let div = CellContent.getShape(square, Style.shape.star, Style.color.black, null, null, 0.25, 0, 0.7);
                    square.addContent(div);
                }
            },
        },

        renban: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.outskirt.region.displayRegion(frame, region, null, Style.border.style.solid);
            },

            displayGreyBackground(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.region.normal.displayGreyBackground(frame, region, hintValues, hintPos);
            },
        },

        countNeighbors: {
            displayCircle(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let div = CellContent.getShape(square, Style.shape.circle, Style.color.transparent, Style.color.black, Style.shape.bWidth.stronger, 0.22, null, 0.7);
                square.addContent(div);
            },

            displayCross(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let div = CellContent.getShape(square, Style.shape.cross, Style.color.black, null, null, 0.22, null, 0.65);
                square.addContent(div);
            },
        },

        mines: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
                    return;
                }
                Display.region.normal.displayGreyBackground(frame, [region[0]], null, null);
            },
        },
    }

    public static line = {
        // first cell is the cell with the arrow
        displaySmallArrowInFirstCell(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
                return;
            }
            let square = frame.squares[region[0][0]][region[0][1]];
            let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
            let rotation = GraphicUtils.getRotationByDir(dir);
            let div = CellContent.getOutskirtShape(square, dir, Style.shape.arrow, Style.color.black, null, null, rotation, 0.25, 0.8);
            square.addContent(div);
        },

        // display like childSudoku - displayed values must not be larger than the largest fullBinary from the region
        displayIncreaseMarginRule(frame: Frame, region: [number, number][], hintValues: string[] | number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || hintValues.length === 0) {
                return;
            }
            hintPos = GraphicUtils.getHintPosForDirectionalRegion(region);
            let square = frame.squares[hintPos[0]][hintPos[1]];

            let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
            let rotation = GraphicUtils.getRotationByDirForText(dir);
            let text: string;
            if (hintValues.length > 1) {
                text = "? ";
            } else {
                let numbers = [];
                if (typeof hintValues[0] === "string") {
                    let split = hintValues[0].split(" ");
                    for (let i = 0; i < split.length; i++) {
                        numbers.push(parseInt(split[i]));
                    }
                } else {
                    let hintValue = hintValues[0];
                    while (hintValue !== 0) {
                        numbers.unshift(hintValue % 100);
                        hintValue = Math.floor(hintValue / 100);
                    }
                }

                let areBelowTen = true;
                for (let i = 0; i < region.length; i++) {
                    let square = frame.squares[region[i][0]][region[i][1]];
                    if (square.fullBinary === null) {
                        continue;
                    }
                    let biggestNumber = BinaryUtils.getLastBitShift(square.fullBinary) + 1;
                    if (biggestNumber > 9) {
                        areBelowTen = false;
                    }
                }
                let isInOppositeDir = (dir === Style.RIGHT || dir === Style.BOTTOM_RIGHT || dir === Style.TOP_RIGHT);
                text = "";
                if (isInOppositeDir) {
                    for (let i = numbers.length - 1; i > 0; i--) {
                        text += `${numbers[i]}${areBelowTen ? "" : " "}`;
                    }
                    text += `${numbers[0]}`;
                } else {
                    for (let i = 0; i < numbers.length - 1; i++) {
                        text += `${numbers[i]}${areBelowTen ? "" : " "}`;
                    }
                    text += `${numbers[numbers.length - 1]}`;
                }
                let spacesLeftToAdd = text.length - 2;
                while (spacesLeftToAdd > 0) {
                    if (isInOppositeDir) {
                        text += " ";
                    } else {
                        text = " " + text;
                    }
                    spacesLeftToAdd--;
                }
            }
            let div = CellContent.getText(square, text, null, null, rotation, null, null, null, false);
            square.addContent(div);
        },

        skyscraper: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
            },
            displayForRecursion(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.line.skyscraper.display(frame, region, hintValues, hintPos);
                if (hintPos === null) {
                    hintPos = GraphicUtils.getHintPosForDirectionalRegion(region);
                }
                Display.border.displayNormalBorder(frame.squares[hintPos[0]][hintPos[1]]);
            },
        },
        skyscraperFirstHidden: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
            },
        },
        skyscraperVisible: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
            },
        },
        xSkyscraperVisible: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintPos !== null || hintValues === null) {
                    return;
                }
                let [y, x] = GraphicUtils.getHintPosForDirectionalRegion(region);
                Display.clue.display01BoolValue(frame.squares[y][x], hintValues[0]);
            },
        },
        outsideSum: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
            },
        },
        sandwich: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
            },
        },
        littleKiller: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                let dir = 0;
                if (hintPos === null) {
                    if (region.length < 2) {
                        return;
                    }
                    Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
                    hintPos = GraphicUtils.getHintPosForDirectionalRegion(region);
                    dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                } else {
                    if (region.length < 1) {
                        return;
                    }
                    dir = GraphicUtils.getDirForTwoPositions(hintPos, region[0]);
                }
                let square = frame.squares[hintPos[0]][hintPos[1]];
                let rotation = GraphicUtils.getRotationByDir(dir);
                let div = CellContent.getOutskirtShape(square, dir, Style.shape.arrowThin, Style.color.black, null, null, rotation, 0.35, 0.8);
                square.addContent(div);
            },
        },
        rossini: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintPos !== null || hintValues === null || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let [y, x] = GraphicUtils.getHintPosForDirectionalRegion(region);
                let square = frame.squares[y][x];
                if (hintValues.length > 1) {
                    let div = CellContent.getText(square, "?");
                    square.addContent(div);
                } else {
                    let dir = GraphicUtils.getDirForTwoPositions([y, x], region[0]);
                    let rotation = GraphicUtils.getRotationByDir(dir);
                    let shape = hintValues[0] === -1 ? Style.shape.triangleDownHollowThin : Style.shape.triangleUpHollowThin;
                    let div = CellContent.getShape(square, shape, Style.color.black, null, null, null, rotation, 0.7);
                    square.addContent(div);
                }
            },
        },
        xPositionValue: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayHintValuesForDirectionalRegion(frame, region, hintValues, hintPos);
            },
        },
        xLoopLengths: {
            display(frame: Frame, region: [number, number][], hintValues: string[] | null, hintPos: [number, number] | null): void {
                let renderPosition = GraphicUtils.getHintPosForDirectionalRegion(region);
                let square = frame.squares[renderPosition[0]][renderPosition[1]];
                let text;
                if (hintValues === null) {
                    text = "";
                }
                else if (hintValues.length === 1) {
                    text = hintValues[0].split(" ");
                }
                else {
                    text = "?";
                }
                let div = CellContent.getText(square, text, null, null, null, null, null, 1.7, null, true);
                square.addContent(div);
            },
        },
        nextToSmallestBiggest: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayLikeOutside(frame, region, hintValues, hintPos, false, true);
            },
        },
        outside: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayLikeOutside(frame, region, hintValues, hintPos, true, false);
            },
        },
        firstSeenVariant: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayLikeOutside(frame, region, hintValues, hintPos, false, false);
            },
        },

        straightDashed: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (region.length < 2) {
                    return;
                }
                let lengthDown = region[1][0] - region[0][0];
                let lengthRight = region[1][1] - region[0][1];
                let moveDown = -lengthDown / 2;
                let moveRight = -lengthRight / 2;
                for (let i = 0; i < region.length; i++) {
                    let square = frame.squares[region[i][0]][region[i][1]];
                    let div = CellContent.getLine(square, lengthDown, lengthRight, moveDown, moveRight, null, null, Style.color.darkgray, Style.line.style.dashed);
                    square.addContent(div);
                }
            },
        },
        diagonal: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.line.straightDashed.display(frame, region, null, null);
            }
        },
        palindrome: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                let lineWidth = Style.line.width.wide;
                for (let i = 0; i < region.length - 1; i++) {
                    let square = frame.squares[region[i][0]][region[i][1]];

                    let lDown = region[i + 1][0] > region[i][0] ? 1.15 : -1.15;
                    if (region[i + 1][0] === region[i][0]) {
                        lDown = 0;
                    }
                    let lRight = region[i + 1][1] > region[i][1] ? 1.15 : -1.15;
                    if (region[i + 1][1] === region[i][1]) {
                        lRight = 0;
                    }
                    let div = CellContent.getLine(square, lDown, lRight, 0, 0, null, lineWidth, Style.color.black, Style.line.style.solid, 0.2);
                    square.addContent(div);
                }
            },

            displayNumbered(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.line.palindrome.display(frame, region, hintValues, hintPos);
                for (let i = 0; i < region.length; i++) {
                    if (i === (region.length - 1) / 2) {
                        continue;
                    }
                    let square = frame.squares[region[i][0]][region[i][1]];
                    let text = i > (region.length - 1) / 2 ? region.length - i : i + 1;
                    let div = CellContent.getOutskirtText(square, Style.TOP_RIGHT, text, null, Style.color.transparent, null, null, true, null, 0.5, 1);
                    square.addContent(div);
                }
            },
        },
        sequence: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                for (let i = 0; i < region.length - 1; i++) {
                    let square = frame.squares[region[i][0]][region[i][1]];
                    let lDown = region[i + 1][0] > region[i][0] ? 1.08 : -1.08;
                    if (region[i + 1][0] === region[i][0]) {
                        lDown = 0;
                    }
                    let lRight = region[i + 1][1] > region[i][1] ? 1.08 : -1.08;
                    if (region[i + 1][1] === region[i][1]) {
                        lRight = 0;
                    }
                    let div = CellContent.getLine(square, lDown, lRight, 0, 0, null, Style.line.width.normal, Style.color.black, Style.line.style.solid, 0.6);
                    square.addContent(div);
                }
            },
        },
        thermometer: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                let shapeMultiplier = 0.7;
                let lineWidth = Style.line.width.fat;

                let firstSquare = frame.squares[region[0][0]][region[0][1]];
                let div = CellContent.getShape(firstSquare, Style.shape.circle, Style.color.black, Style.color.black, null, 0.22, null, shapeMultiplier);
                firstSquare.addContent(div);

                let square: Square;
                for (let i = 0; i < region.length - 1; i++) {
                    let thisCell = region[i];
                    let nextCell = region[i + 1];
                    square = frame.squares[thisCell[0]][thisCell[1]];

                    let downSign = nextCell[0] > thisCell[0] ? 1 : -1;
                    if (nextCell[0] === thisCell[0]) {
                        downSign = 0;
                    }
                    let rightSign = nextCell[1] > thisCell[1] ? 1 : -1;
                    if (nextCell[1] === thisCell[1]) {
                        rightSign = 0;
                    }
                    let lDown = downSign;
                    let lRight = rightSign;
                    if (i === 0) {
                        let lToEdge = ((downSign === 0 || rightSign === 0) ? (1 - shapeMultiplier) : (1 - shapeMultiplier / 1.414)) / 2;
                        lDown *= (lToEdge + 0.5);
                        lRight *= (lToEdge + 0.5);
                    }
                    lDown += downSign * lineWidth * 1.5;
                    lRight += rightSign * lineWidth * 1.5;

                    let mDown = -1 * downSign * lineWidth * 0.75;
                    let mRight = -1 * rightSign * lineWidth * 0.75;
                    if (i === 0) {
                        let lToCircumference = ((lDown === 0 || lRight === 0) ? shapeMultiplier : shapeMultiplier / 1.414) / 2;
                        mDown += (lDown === 0 ? 0 : lToCircumference) * downSign;
                        mRight += (lRight === 0 ? 0 : lToCircumference) * rightSign;
                    }

                    let div = CellContent.getLine(square, lDown, lRight, mDown, mRight, null, lineWidth, Style.color.black, Style.line.style.solid, 0.22);
                    square.addContent(div);
                }
            },
        },
        thermometerUnoriented: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                let lineWidth = Style.line.width.fat;

                let square: Square;
                for (let i = 0; i < region.length - 1; i++) {
                    let thisCell = region[i];
                    let nextCell = region[i + 1];
                    square = frame.squares[thisCell[0]][thisCell[1]];

                    let downSign = nextCell[0] > thisCell[0] ? 1 : -1;
                    if (nextCell[0] === thisCell[0]) {
                        downSign = 0;
                    }
                    let rightSign = nextCell[1] > thisCell[1] ? 1 : -1;
                    if (nextCell[1] === thisCell[1]) {
                        rightSign = 0;
                    }
                    let lDown = downSign;
                    let lRight = rightSign;
                    lDown += downSign * lineWidth * 1.5;
                    lRight += rightSign * lineWidth * 1.5;

                    let mDown = -1 * downSign * lineWidth * 0.75;
                    let mRight = -1 * rightSign * lineWidth * 0.75;

                    let div = CellContent.getLine(square, lDown, lRight, mDown, mRight, null, lineWidth, Style.color.black, Style.line.style.solid, 0.22);
                    square.addContent(div);
                }
            },
        },
        upAndDown: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.line.thermometerUnoriented.display(frame, region, hintValues, hintPos);
            },
        },
        skyscraperArrow: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayArrow(frame, region, hintValues, hintPos);
            },
        },
        sumArrow: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayArrow(frame, region, hintValues, hintPos);
            },
        },
        meanArrow: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayArrow(frame, region, hintValues, hintPos);
            },
        },
        countTheParityOnes: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayArrow(frame, region, hintValues, hintPos);
            },
        },
        countDifferentOnes: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.clue.displayArrow(frame, region, hintValues, hintPos);
            },
        },
        japaneseArrow: {
            // for japaneseArrows variation with countDifferentOnes rule
            displayBigArrow(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintPos === null || region.length < 1) {
                    return;
                }
                let square = frame.squares[hintPos[0]][hintPos[1]];
                let dir = GraphicUtils.getDirForTwoPositions(hintPos, region[0]);
                let rotation = GraphicUtils.getRotationByDir(dir);
                let div = CellContent.getShape(square, Style.shape.arrowThick, Style.color.black, null, null, 0.22, rotation, 0.8);
                square.addContent(div);
            },
            displaySmallArrow(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.line.displaySmallArrowInFirstCell(frame, region, hintValues, hintPos);
            },
        },
        detection: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.line.displaySmallArrowInFirstCell(frame, region, hintValues, hintPos);
            },
        },
        pointToSmallestBiggest: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.line.displaySmallArrowInFirstCell(frame, region, hintValues, hintPos);
            },
        },
        offset: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.region.normal.displayGreyBackground(frame, [region[0]], null, null);
            },
        },
    }

    public static single = {
        // 1 odd, 2 even, all even cells are highlighted
        evenOrOdd: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 1) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                square.setBackgroundColor(Style.color.gray);
            },
        },
        // 1 odd, 2 even, cells with squares are even, cells with circles are odd
        evenAndOdd: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintValues.length !== 1) {
                    return;
                }
                if (hintValues[0] === 1) {
                    let square = frame.squares[region[0][0]][region[0][1]];
                    let div = CellContent.getShape(square, Style.shape.circle, Style.color.black, Style.color.black, null, 0.22, null, 1);
                    square.addContent(div);
                } else {
                    Display.single.evenOrOdd.display(frame, region, hintValues, hintPos);
                }
            },
        },
        even: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.single.evenAndOdd.display(frame, region, hintValues, hintPos);
            },
        },
        odd: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.single.evenAndOdd.display(frame, region, hintValues, hintPos);
            },
        },
        lowerUpperEstimate: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintPos !== null || hintValues === null || hintValues.length === 0) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let text = hintValues.length === 1 ? hintValues[0] : "?";
                let div = CellContent.getOutskirtText(square, Style.TOP_RIGHT, text, Style.color.darkgray, null, null, null,
                    null, null, 0.4, 1.8);
                square.addContent(div);
            },
        },
        // first region pos is 1 or 3, 3 means do not render hintValues - hintValues get rendered in the square of region[2] position
        lowerUpperEstimateVariation: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintPos !== null || hintValues === null || hintValues.length === 0) {
                    return;
                }
                let printIndicatorSquare = frame.squares[region[0][0]][region[0][1]];
                if (printIndicatorSquare.binary !== 1) {
                    return;
                }
                let square = frame.squares[region[2][0]][region[2][1]];
                let text = hintValues.length === 1 ? hintValues[0] : "?";
                let div = CellContent.getOutskirtText(square, Style.TOP_RIGHT, text, Style.color.darkgray, null, null, null,
                    null, null, 0.4, 1.8);
                square.addContent(div);
            },
        },
    }

    public static orthogonal = {
        displayLineNormal(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            let square = frame.squares[region[0][0]][region[0][1]];
            let dLength = region[1][0] - region[0][0];
            let rLength = region[1][1] - region[0][1];
            let div = CellContent.getLine(square, dLength, rLength, 0, 0,
                Style.line.type.angular, Style.line.width.strong, Style.color.black, Style.line.style.solid, 0.4);
            square.addContent(div);
        },
        displayNumber(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || region.length < 2) {
                return;
            }
            let square = frame.squares[region[0][0]][region[0][1]];
            let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);

            let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.black, null, null, null, 1.6);
            square.addContent(div);
            div = CellContent.getBorderText(square, dir, hintValues.length > 1 ? "?" : hintValues[0], null, Style.color.transparent);
            square.addContent(div);
        },
        displayNumberInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || region.length < 2) {
                return;
            }
            let y = (region[0][0] + region[1][0]) / 2;
            let x = (region[0][1] + region[1][1]) / 2;
            let square = frame.squares[y][x];
            let div = CellContent.getText(square, hintValues.length > 1 ? "?" : hintValues[0]);
            square.addContent(div);
        },

        consecutive: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || hintValues.length > 1 || hintValues[0] === 0) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.black)
                square.addContent(div);
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || hintValues.length > 1 || hintValues[0] === 0) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];
                let div = CellContent.getShape(square, Style.shape.circle, Style.color.white, Style.color.black, null, 1, null, 0.5);
                square.addContent(div);
            },
        },
        greaterThanConsecutive: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                let rotation = GraphicUtils.getRotationByDir(dir);
                if (hintValues.length > 1) {
                    let div = CellContent.getBorderText(square, dir, "?");
                    square.addContent(div);
                } else {
                    let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.white, null, null, null, 1.2);
                    square.addContent(div);
                    let shape = hintValues[0] === -1 ? Style.shape.triangleDownHollow : Style.shape.triangleUpHollow;
                    div = CellContent.getBorderShape(square, dir, shape, Style.color.black, Style.color.black, null, rotation);
                    square.addContent(div);
                }
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], [y, x]);
                let rotation = GraphicUtils.getRotationByDir(dir);
                if (hintValues.length > 1) {
                    let div = CellContent.getText(square, "?");
                    square.addContent(div);
                } else {
                    let shape = hintValues[0] === -1 ? Style.shape.triangleDownHollow : Style.shape.triangleUpHollow;
                    let div = CellContent.getShape(square, shape, Style.color.black, Style.color.black, null, null, rotation, 0.4);
                    square.addContent(div);
                }
            },
        },
        greaterThanOrEqual: {
            signsOrthogonal: [Style.shape.smallerThanSignThin, Style.shape.equalSign, Style.shape.biggerThanSignThin],
            signs: [Style.shape.smallerThanSignThin, Style.shape.equalSignThin, Style.shape.biggerThanSignThin],
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                let rotation = GraphicUtils.getRotationByDir(dir);
                if (hintValues.length > 1) {
                    let div = CellContent.getBorderText(square, dir, "?");
                    square.addContent(div);
                } else {
                    let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.white, null, null, null, 1.2);
                    square.addContent(div);
                    let shape = Display.orthogonal.greaterThanOrEqual.signsOrthogonal[hintValues[0] + 1];
                    div = CellContent.getBorderShape(square, dir, shape, Style.color.black, null, null, rotation, null, 0.8);
                    square.addContent(div);
                }
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], [y, x]);
                let rotation = GraphicUtils.getRotationByDir(dir);
                if (hintValues.length > 1) {
                    let div = CellContent.getText(square, "?");
                    square.addContent(div);
                } else {
                    let shape = Display.orthogonal.greaterThanOrEqual.signs[hintValues[0] + 1];
                    let div = CellContent.getShape(square, shape, Style.color.black, null, null, null, rotation, 0.4);
                    square.addContent(div);
                }
            },
        },
        kropki: {
            colors: [Style.color.purple, Style.color.white, Style.color.black, Style.color.purple, Style.color.darkgray], // together with kropkiSquared
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                if (hintValues.length > 1) {
                    let div = CellContent.getBorderText(square, dir, "?");
                    square.addContent(div);
                } else {
                    let color = Display.orthogonal.kropki.colors[hintValues[0]];
                    let div = CellContent.getBorderShape(square, dir, Style.shape.circle, color, Style.color.black);
                    square.addContent(div);
                }
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 ||(hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];
                if (hintValues.length > 1) {
                    let div = CellContent.getText(square, "?");
                    square.addContent(div);
                } else {
                    let color = Display.orthogonal.kropki.colors[hintValues[0]];
                    let div = CellContent.getShape(square, Style.shape.circle, color, Style.color.black, null, 1, null, 0.5);
                    square.addContent(div);
                }
            },
        },
        antikropki: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.display(frame, region, hintValues, hintPos);
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        fadedKropki: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.display(frame, region, hintValues, hintPos);
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        twoThreeKropki: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.display(frame, region, hintValues, hintPos);
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        doubleKropki: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.display(frame, region, hintValues, hintPos);
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        kropkiSquared: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.display(frame, region, hintValues, hintPos);
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.kropki.displayInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        romanIntersection: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                let text = hintValues.length > 1 ? "?" : GraphicUtils.getRomanNumeral(hintValues[0]);
                let div = CellContent.getBorderText(square, dir, text, null, Style.color.transparent, null, null,
                    null, null, null, 1.6);
                square.addContent(div);
                div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.black, null, null, null, 1.6);
                square.addContent(div);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];
                let div = CellContent.getText(square, hintValues.length > 1 ? "?" : GraphicUtils.getRomanNumeral(hintValues[0]));
                square.addContent(div);
            },
        },
        XV: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                let text = hintValues.length > 1 ? "?" : GraphicUtils.getRomanNumeral(hintValues[0]);
                let div = CellContent.getBorderText(square, dir, text, null, Style.color.transparent,
                    null, null, true, Style.color.white, null, 1.8);
                square.addContent(div);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];
                let text = hintValues.length > 1 ? "?" : GraphicUtils.getRomanNumeral(hintValues[0]);
                let div = CellContent.getText(square, text);
                square.addContent(div);
            },
        },
        XVIXV: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.XV.display(frame, region, hintValues, hintPos);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.XV.displayInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        sum: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        difference: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        sumOrDifference: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        sumThenDifference: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        pyramidPair: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (region.length < 2 || hintPos === null) {
                    return;
                }
                Display.region.normal.displayGreyBackground(frame, [region[0], region[1], hintPos], null, null);
            },
        },
        plusMinusLine: {
            // hintValue 0 means not true, 1 means true
            displayMinus(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let div = CellContent.getLine(square, 0, 0.7, 0, -0.35,
                    null, Style.line.width.strong, Style.color.black, Style.line.style.solid, 0.2);
                square.addContent(div);
            },
            displayPlus(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintValues.length !== 1 || hintValues[0] === 0) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let div = CellContent.getLine(square, 0.7, 0, -0.35, 0,
                    null, Style.line.width.strong, Style.color.black, Style.line.style.solid, 0.2);
                square.addContent(div);
            },
        },
        product: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumber(frame, region, hintValues, hintPos);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.orthogonal.displayNumberInOneCellGap(frame, region, hintValues, hintPos);
            },
        },
        quotient: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2) {
                    return;
                }

                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                let text = "1";
                if (hintValues.length > 1) {
                    text = "?";
                } else if (hintValues[0] !== 101) {
                    let numerator = Math.floor(hintValues[0] / 100);
                    let denominator = hintValues[0] % 100;
                    text = `${numerator}/${denominator}`;
                }
                let div = CellContent.getBorderText(square, dir, text, null, Style.color.transparent, null, null,
                    null, null, null, 2);
                square.addContent(div);
                div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.black, null, null, null, 1.6);
                square.addContent(div);
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];
                let text = "1";
                if (hintValues.length > 1) {
                    text = "?";
                } else if (hintValues[0] !== 101) {
                    let numerator = Math.floor(hintValues[0] / 100);
                    let denominator = hintValues[0] % 100;
                    text = `${numerator}/${denominator}`;
                }
                let div = CellContent.getText(square, text);
                square.addContent(div);
            },
        },
        squarePrime: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);
                if (hintValues.length > 1) {
                    let div = CellContent.getBorderText(square, dir, "?");
                    square.addContent(div);
                } else {
                    let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.white, null, null, null, 1.2);
                    square.addContent(div);
                    let shape = hintValues[0] === 1 ? Style.shape.square : Style.shape.starHollow;
                    let shapeMultiplier = hintValues[0] === 1 ? 0.7 : 1;
                    div = CellContent.getBorderShape(square, dir, shape, Style.color.black, Style.color.black, null, null, null, shapeMultiplier);
                    square.addContent(div);
                }
            },
            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || hintValues.length > 1 || hintValues[0] === 0) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];
                if (hintValues.length > 1) {
                    let div = CellContent.getText(square, "?");
                    square.addContent(div);
                } else {
                    let shape = hintValues[0] === 1 ? Style.shape.square : Style.shape.starHollow;
                    let shapeMultiplier = hintValues[0] === 1 ? 0.35 : 0.5;
                    let div = CellContent.getShape(square, shape, Style.color.black, Style.color.black, null, 1, null, shapeMultiplier);
                    square.addContent(div);
                }
            },
        },
        makodoku: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);

                if (hintValues.length === 1) {
                    let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.white, null, null, null, 1.2);
                    square.addContent(div);
                    let shape = hintValues[0] === 1 ? Style.shape.plusSign : Style.shape.multiplicationSign;
                    let size = hintValues[0] === 1 ? 0.7 : 0.6 ;
                    div = CellContent.getBorderShape(square, dir, shape, Style.color.black, null, null, null, null, size);
                    square.addContent(div);
                } else {
                    let div = CellContent.getBorderText(square, dir, "?");
                    square.addContent(div);
                }
            },

            displayInOneCellGap(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || region.length < 2 || (hintValues.length === 1 && hintValues[0] === 0)) {
                    return;
                }
                let y = (region[0][0] + region[1][0]) / 2;
                let x = (region[0][1] + region[1][1]) / 2;
                let square = frame.squares[y][x];

                if (hintValues.length === 1) {
                    let shape = hintValues[0] === 1 ? Style.shape.plusSignThin : Style.shape.multiplicationSignThin;
                    let size = hintValues[0] === 1 ? 0.5 : 0.4 ;
                    let div = CellContent.getShape(square, shape, Style.color.black, null, null, null, null, size);
                    square.addContent(div);
                } else {
                    let div = CellContent.getText(square, "?");
                    square.addContent(div);
                }
            },
        },
    }

    public static pair = {
        displayWithHintPos(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintPos === null || hintValues === null) {
                return;
            }
            let square = frame.squares[hintPos[0]][hintPos[1]];
            let div = CellContent.getText(square, hintValues.length > 1 ? "?" : hintValues[0]);
            square.addContent(div);
        },
    }

    public static quad = {
        // dotColors: colors by the index which is determined by the hintValue - null means it doesn't get displayed
        displayDots(frame: Frame, region: [number, number][], hintValues: number[] | null, dotColors: (string | null)[]): void {
            if (hintValues === null || region.length < 4 || hintValues.length === 0) {
                return;
            }
            let square = frame.squares[region[0][0]][region[0][1]];
            let dir = Style.BOTTOM_RIGHT;
            if (hintValues.length > 1) {
                let div = CellContent.getBorderText(square, dir, "?");
                square.addContent(div);
            } else {
                let color = dotColors[hintValues[0]];
                if (color === null) {
                    return;
                }
                let div = CellContent.getBorderShape(square, dir, Style.shape.circle, color, Style.color.black);
                square.addContent(div);
            }
        },

        quadruple: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintPos !== null || region.length < 4) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = Style.BOTTOM_RIGHT;

                let numbers = [];
                let hintValue = hintValues[0];
                while (hintValue !== 0) {
                    numbers.push(hintValue % 100);
                    hintValue = Math.floor(hintValue / 100);
                }
                ArrayUtils.sortNumbers(numbers);

                let div = CellContent.getBorderText(square, dir, hintValues.length > 1 ? "?" : numbers, null, Style.color.transparent,
                    null, null, true, Style.color.white, 0.9, 1.4);
                square.addContent(div);
            },
        },
        fullOrHalf: {
            // 0 black same parity, 1 no color quadro, 2 white two even two odd
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.quad.displayDots(frame, region, hintValues, [Style.color.black, null, Style.color.white]);
            },
        },
        groupSum: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (hintValues === null || hintPos !== null || region.length < 4) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                let dir = Style.BOTTOM_RIGHT;
                let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, Style.color.black, null, null, null, 1.6);
                square.addContent(div);
                div = CellContent.getBorderText(square, dir, hintValues.length > 1 ? "?" : hintValues[0], null, Style.color.transparent);
                square.addContent(div);
            },
        },
        quadSum: {
            // 0 no color, 1 black
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.quad.displayDots(frame, region, hintValues, [null, Style.color.black]);
            },
        },
        clockface: {
            // 0 no color, 1 white clockwise, 2 black anti-clockwise
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.quad.displayDots(frame, region, hintValues, [null, Style.color.white, Style.color.black]);
            },
        },
        productInASquare: {
            // 0 no color, 1 black
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.quad.displayDots(frame, region, hintValues, [null, Style.color.black]);
            },
        },
    }
}