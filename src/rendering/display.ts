import { Outside } from "../constraints/line/outside.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { GraphicUtils } from "../utils/graphicUtils.js";
import { CellContent } from "./cellContent.js";
import { Frame } from "./frame.js";
import { CellDrawing, Square } from "./square.js";
import { Style } from "./style.js";
import { SudokuError } from "../errors.js";

// The display functions of numbers (binary), clues and custom displays that aren't part of a single constraint.
export class Display {
    
    // binary displays must be of type: 
    //      (square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null) => void;
    
    // clue/custom displays should be of type:
    //      (frame: Frame, region: [number, number][], hintValues: (number[] & string[]) | null, hintPos: [number, number] | null, parameters: any[] | null) => void;
    // but this type works also for some reason (but if you want to you parameters, you must include them): 
    //      (frame: Frame, region: [number, number][], hintValues: (number[] & string[]) | null, hintPos: [number, number] | null) => void;
    
    
    // the numbers of a hint drawn by Display.line.displayIncreaseMargin, in order: a text ("12 3 4") or a number with
    // two digits for each of them (120304)
    public static lineHintNumbers(hintValue: string | number): number[] {
        let numbers: number[] = [];
        if (typeof hintValue === "string") {
            for (const part of hintValue.split(" ")) {
                numbers.push(parseInt(part));
            }
        } else {
            while (hintValue > 0) {
                numbers.unshift(hintValue % 100);
                hintValue = Math.floor(hintValue / 100);
            }
        }
        return numbers;
    }

    // whether no cell can hold a number above 9 (cells without numbers don't count); such numbers are written
    // without spaces between them
    public static areBelowTen(fullBinaries: (number | null)[]): boolean {
        for (const fullBinary of fullBinaries) {
            if (fullBinary !== null && BinaryUtils.getLastBitShift(fullBinary) + 1 > 9) {
                return false;
            }
        }
        return true;
    }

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
                let div = CellContent.getText(square, text, {color, textShadow, shadowColor: Style.color.white});
                square.addContent(div);
            },
            
            displayMapped(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null): void {
                if (square.binary === null || doNotRender) {
                    return;
                }
                let bitCount = BinaryUtils.countBits32(square.binary);
                if (parameters === null || parameters.length <= BinaryUtils.getLastBitShift(square.binary)) {
                    throw new SudokuError("InvalidArgument", "Display.binary.default.displayMapped", "Cannot display mapped binary because parameters are either null or don't have a value for every bit of square.binary.");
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
                let div = CellContent.getText(square, text, {color, textShadow, shadowColor: Style.color.white});
                square.addContent(div);
            },
        },

        testing: {
            displayIdText(square: Square, isNotSameInTask: boolean, doNotRender: boolean, parameters: any[] | null): void {
                let text = square.y * square.frame.sudokuWidth + square.x;
                let div = CellContent.getText(square, text, {textMultiplier: text > 99 ? 1.5 : 1});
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
                let div = CellContent.getBorderText(square, direction, text,
                    {color, bgColor: Style.color.transparent, fontWeight: Style.text.fontWeight.bold, textShadow, shadowColor: Style.color.white, sizeMultiplier: 1, textMultiplier: 1.5});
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
                let div = CellContent.getOutskirtText(square, direction, text,
                    {color, bgColor: Style.color.transparent, fontWeight: Style.text.fontWeight.bold, textShadow, shadowColor: Style.color.white, sizeMultiplier: 0.5, textMultiplier: 1.5});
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
                let div = CellContent.getOutskirtText(square, direction, text,
                    {color, bgColor: Style.color.transparent, fontWeight: Style.text.fontWeight.bold, textShadow, shadowColor: Style.color.white, sizeMultiplier: 0.5, textMultiplier: 1.5});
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
                let div: CellDrawing;
                if (bitCount === 0) {
                    div = CellContent.getText(square, "☒");
                } else if (bitCount === 1) {
                    let shift = BinaryUtils.getFirstBitShift(square.binary);
                    let shapes = <string[]>Display.binary.mokunarabe.shapes;
                    if (shift >= shapes.length) {
                        throw new SudokuError("InvalidArgument", "Display.binary.mokunarabe.display", "Shapes list out of range for mokunarabe binary display.");
                    }
                    let shape = shapes[shift];
                    let renderBorder = shape === Style.shape.circle || shape === Style.shape.square;
                    let color = renderBorder ? Style.color.transparent : commonColor;
                    div = CellContent.getShape(square, shape, color, {borderColor: commonColor, borderWidth: Style.shape.bWidth.stronger, opacity: 1, shapeMultiplier: 0.7});
                } else {
                    div = CellContent.getText(square, "?");
                }
                square.addContent(div);
            },
        },
    }

    public static custom = {
        fourConnected: {
            stretched: {
                displayOctagonSquareOutline(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getShape(square, Style.shape.octagonSquareHollow, Style.color.darkgray, {shapeMultiplier: 0.9});
                        square.addContent(div);
                    }
                },
                displaySquareOutline(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getShape(square, Style.shape.squareHollow, Style.color.darkgray, {shapeMultiplier: 0.9});
                        square.addContent(div);
                    }
                },
            },
        },
        nonstandard: {
            inAndOut: {
                displayHintsWithArrow(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    Outside.display(frame, region, hintValues, hintPos);
                    hintPos = GraphicUtils.getHintPosForDirectionalRegion(region);
                    let square = frame.squares[hintPos[0]][hintPos[1]];
                    let dir = GraphicUtils.getDirForTwoPositions(hintPos, region[0]);
                    let rotation = GraphicUtils.getRotationByDir(dir);
                    let div = CellContent.getOutskirtShape(square, dir, Style.shape.arrow, Style.color.black, {rotation, sizeMultiplier: 0.18, shapeMultiplier: 0.8});
                    square.addContent(div);
                },
            },
            parquet: {
                displayTopLeftDiagonal(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, {lengthDown: 1.02, lengthRight: 1.02, moveDown: -0.5, moveRight: -0.5},
                            {type: Style.line.type.angular, width: Style.line.width.normal, color: Style.color.black, style: Style.line.style.solid, opacity: 1});
                        square.addContent(div);
                    }
                },
                displayBottomLeftDiagonal(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, {lengthDown: -1.02, lengthRight: 1.02, moveDown: 0.5, moveRight: -0.5},
                            {type: Style.line.type.angular, width: Style.line.width.normal, color: Style.color.black, style: Style.line.style.solid, opacity: 1});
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
                        let div = CellContent.getLine(square, {lengthDown: -0.7, lengthRight: 0.7, moveDown: 0.35, moveRight: -0.35}, {type: Style.line.type.angular, width: Style.line.width.normal});
                        square.addContent(div);
                    }
                },
            },
            splitSquares: {
                displayHorizontalLine(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, {lengthDown: 0, lengthRight: 1, moveDown: 0, moveRight: -0.49}, {type: Style.line.type.angular, width: Style.line.width.normal});
                        square.addContent(div);
                    }
                },
                displayVerticalLine(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getLine(square, {lengthDown: 1, lengthRight: 0, moveDown: -0.49, moveRight: 0}, {type: Style.line.type.angular, width: Style.line.width.normal});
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
                        let div = CellContent.getOutskirtText(square, Style.TOP_RIGHT, text,
                            {color: Style.color.darkgray, sizeMultiplier: 0.4, textMultiplier: 1.8});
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
                let div = CellContent.getOutskirtText(square, Style.TOP_LEFT, text,
                    {color: Style.color.black, bgColor: Style.color.gray, sizeMultiplier: 0.4, textMultiplier: 1.5});
                square.addContent(div);
            },

            clump: {
                displayTopRightStars(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                    for (let i = 0; i < region.length; i++) {
                        let square = frame.squares[region[i][0]][region[i][1]];
                        let div = CellContent.getOutskirtShape(square, Style.TOP_RIGHT, Style.shape.star, Style.color.black,
                            {borderColor: Style.color.black, sizeMultiplier: 0.4});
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
                let div = CellContent.getShape(square, shape, color, {borderColor, borderWidth: bWidth, opacity, rotation, shapeMultiplier});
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
                let div = CellContent.getLine(square, {lengthDown, lengthRight, moveDown, moveRight}, {type, width, color, style, opacity});
                square.addContent(div);
            },
        },
    }

    public static outskirt = {
        text: {
            displayByDir(square: Square, direction: number, text: number | string, color: string | null = null, bgColor: string | null = null): void {
                let div = CellContent.getOutskirtText(square, direction, text, {color, bgColor});
                square.addContent(div);
            },
        },

        region: {
            // a cage line inside the region's outline (one closed line per loop, see CellContent.getRegionOutline)
            displayRegion(
                frame: Frame, region: [number, number][],
                bWidth: number | null = null, bStyle: string | null = null, bColor: string | null = null
            ): void {
                if (region.length === 0) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                square.addContent(CellContent.getRegionOutline(square, GraphicUtils.relativeCells(region, region[0]),
                    {borderWidth: bWidth, borderStyle: bStyle, borderColor: bColor}));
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
            let div: CellDrawing;
            if (hintValues.length > 1) {
                div = CellContent.getText(square, "?", {rotation});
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

                div = CellContent.getText(square, text, {rotation, textMultiplier, centerMultiText: true});
            }
            square.addContent(div);
        },

        // the circle (the hint's cell), and a line from it through the region's cells to a tip in the last one, drawn as
        // one (so where they overlap isn't darker)
        displayArrow(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintPos === null) {
                return;
            }
            let hintSquare = frame.squares[hintPos[0]][hintPos[1]];
            hintSquare.addContent(CellContent.getArrow(hintSquare, GraphicUtils.relativeCells([hintPos, ...region], hintPos),
                {circleMultiplier: 0.7, width: Style.line.width.stronger, opacity: 0.4}));
        },
    }

    public static region = {

        extraRegion: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.outskirt.region.displayRegion(frame, region, null, Style.border.style.solid);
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
            let div = CellContent.getOutskirtShape(square, dir, Style.shape.arrow, Style.color.black, {rotation, sizeMultiplier: 0.25, shapeMultiplier: 0.8});
            square.addContent(div);
        },

        // display like childSudoku - displayed values must not be larger than the largest fullBinary from the region
        displayIncreaseMargin(frame: Frame, region: [number, number][], hintValues: string[] | number[] | null, hintPos: [number, number] | null): void {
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
                let numbers = Display.lineHintNumbers(hintValues[0]);
                let areBelowTen = Display.areBelowTen(region.map(([row, col]) => frame.squares[row][col].fullBinary));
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
            let div = CellContent.getText(square, text, {rotation, scaleText: false});
            square.addContent(div);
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
                let div = CellContent.getOutskirtShape(square, dir, Style.shape.arrowThin, Style.color.black, {rotation, sizeMultiplier: 0.35, shapeMultiplier: 0.8});
                square.addContent(div);
            },
        },

        // one dashed line along the cells (a straight region), from the first cell's edge to the last one's
        straightDashed: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (region.length < 2) {
                    return;
                }
                let stepDown = region[1][0] - region[0][0];
                let stepRight = region[1][1] - region[0][1];
                let last = region.length - 1;
                let square = frame.squares[region[0][0]][region[0][1]];
                square.addContent(CellContent.getPolyline(square, [[-stepDown / 2, -stepRight / 2], [last * stepDown + stepDown / 2, last * stepRight + stepRight / 2]],
                    {color: Style.color.darkgray, style: Style.line.style.dashed}));
            },
        },
        diagonal: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                Display.line.straightDashed.display(frame, region, null, null);
            }
        },
        // one line through the cells' centers
        sequence: {
            display(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
                if (region.length < 2) {
                    return;
                }
                let square = frame.squares[region[0][0]][region[0][1]];
                square.addContent(CellContent.getPolyline(square, GraphicUtils.relativeCells(region, region[0]),
                    {width: Style.line.width.normal, color: Style.color.black, style: Style.line.style.solid, opacity: 0.6}));
            },
        },
    }

    public static orthogonal = {
        displayLineNormal(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            let square = frame.squares[region[0][0]][region[0][1]];
            let dLength = region[1][0] - region[0][0];
            let rLength = region[1][1] - region[0][1];
            let div = CellContent.getLine(square, {lengthDown: dLength, lengthRight: rLength, moveDown: 0, moveRight: 0},
                {type: Style.line.type.angular, width: Style.line.width.strong, color: Style.color.black, style: Style.line.style.solid, opacity: 0.4});
            square.addContent(div);
        },
        displayNumber(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            if (hintValues === null || region.length < 2) {
                return;
            }
            let square = frame.squares[region[0][0]][region[0][1]];
            let dir = GraphicUtils.getDirForTwoPositions(region[0], region[1]);

            let div = CellContent.getBorderShape(square, dir, Style.shape.circle, Style.color.white, {borderColor: Style.color.black, shapeMultiplier: 1.6});
            square.addContent(div);
            div = CellContent.getBorderText(square, dir, hintValues.length > 1 ? "?" : hintValues[0], {bgColor: Style.color.transparent});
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
                let div = CellContent.getBorderShape(square, dir, Style.shape.circle, color, {borderColor: Style.color.black});
                square.addContent(div);
            }
        },

    }
}