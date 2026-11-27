// Sizes, colors, shapes and directions used when drawing.
export class Style {
    public static readonly DEFAULT_CELL_SIZE = 50;

    public static readonly DEFAULT_NAME_FONT_SIZE = 13;

    // basic directions always 0, 1, 2, 3
    public static readonly CENTER = 8;
    public static readonly TOP = 0;
    public static readonly RIGHT = 1;
    public static readonly BOTTOM = 2;
    public static readonly LEFT = 3;
    public static readonly TOP_LEFT = 4;
    public static readonly TOP_RIGHT = 5;
    public static readonly BOTTOM_RIGHT = 6;
    public static readonly BOTTOM_LEFT = 7;
    public static DIRS_8_XY = [
        {y: -1, x: 0},
        {y: 0, x: 1},
        {y: 1, x: 0},
        {y: 0, x: -1},
        {y: -1, x: -1},
        {y: -1, x: 1},
        {y: 1, x: 1},
        {y: 1, x: -1},
    ];
    public static DIRS_8_NAMES = [
        "top",
        "right",
        "bottom",
        "left",
        "top-left",
        "top-right",
        "bottom-right",
        "bottom-left",
        "center",
    ];

    public static SIDE = {
        TOP: 1,
        RIGHT: 2,
        BOTTOM: 4,
        LEFT: 8,
        ALL: 15,
    }

    public static PREVIOUS = null;

    public static color = {
        transparent: "transparent",
        white: "white",
        lightgray: "#e7e7e7",
        lightgrey: "#e7e7e7",
        gray: "lightgray",
        grey: "lightgrey",
        darkgray: "darkgray",
        darkgrey: "darkgrey",
        grayblack: "gray",
        greyblack: "grey",
        // lightgray: "lightgray",
        // lightgrey: "lightgrey",
        // gray: "darkgray",
        // grey: "darkgrey",
        // darkgray: "gray",
        // darkgrey: "grey",
        black: "black",
        yellow: "yellow",
        gold: "gold",
        orange: "orange",
        darkorange: "darkorange",
        orangered: "orangered",
        red: "red",
        darkred: "darkred",
        redpink: "deeppink",
        pink: "#ff33cc",
        magenta: "#cc1acc",
        purple: "#9900cc",
        darkpurple: "#6e0093",
        lightblue: "deepskyblue",
        blue: "#007cff",
        darkblue: "#0039ff",
        cyan: "#33cccc",
        lightgreen: "lawngreen",
        green: "#32b200",
        darkgreen: "green",
        brown: "saddlebrown",
    }

    public static border = {
        width: {
            none: 0,
            normal: 1, // between cells
            stronger: 2,
            strong: 3, // region border
        },
        style: {
            solid: "solid",
            dashed: "dashed",
            dotted: "dotted",
            double: "double"
        },
    }

    public static text = {
        fontWeight: {
            normal: "normal",
            bold: "bold"
        },
    }

    public static line = {
        type: {
            rounded: "rounded",
            angular: "angular", // has ONLY solid style
        },
        width: {
            normal: 1/50,
            stronger: 3/50,
            strong: 5/50,
            wide: 7/50,
            fat: 9/50,
        },
        style: Style.border.style
    };

    public static shape = {
        circle: "circle",
        cross: "cross",
        square: "square",
        squareHollow: "square-hollow",
        heptagon: "heptagon",
        octagon: "octagon",
        octagonSquare: "octagon-square",
        octagonSquareHollow: "octagon-square-hollow",
        star: "star",
        starHollow: "star-hollow",
        triangleUp: "triangle-up",
        triangleUpHollowThick: "triangle-up-hollow-thick",
        triangleUpHollow: "triangle-up-hollow",
        triangleUpHollowThin: "triangle-up-hollow-thin",
        triangleDown: "triangle-down",
        triangleDownHollowThick: "triangle-down-hollow-thick",
        triangleDownHollow: "triangle-down-hollow",
        triangleDownHollowThin: "triangle-down-hollow-thin",
        smallerThanSignThin: "smaller-than-sign-thin",
        smallerThanSign: "smaller-than-sign",
        smallerThanSignThick: "smaller-than-sign-thick",
        biggerThanSignThin: "bigger-than-sign-thin",
        biggerThanSign: "bigger-than-sign",
        biggerThanSignThick: "bigger-than-sign-thick",
        equalSignThin: "equal-sign-thin",
        equalSign: "equal-sign",
        equalSignThick: "equal-sign-thick",
        plusSignThin: "plus-sign-thin",
        plusSign: "plus-sign",
        plusSignThick: "plus-sign-thick",
        multiplicationSignThin: "multiplication-sign-thin",
        multiplicationSign: "multiplication-sign",
        multiplicationSignThick: "multiplication-sign-thick",
        arrowThin: "arrow-thin",
        arrow: "arrow",
        arrowThick: "arrow-thick",

        bWidth: {
            thin: 2/50,
            normal: 4/50,
            stronger: 6/50,
            thick: 8/50,
            fat: 10/50,
        },
    }

    // DEFAULTS

    public static default = {
        border: {
            width: Style.border.width.none,
            style: Style.border.style.solid,
            color: Style.color.black,
        },
        text: {
            fontWeight: Style.text.fontWeight.bold,
            color: Style.color.black,
            bgColor: Style.color.white,
            shadowColor: Style.color.white,
            shadowWidth: 2/50,
        },
        outskirtRegion: {
            bWidth: Style.border.width.normal,
            bStyle: Style.border.style.solid,
            bColor: Style.color.black,
        },
        line: {
            type: Style.line.type.rounded,
            width: Style.line.width.normal,
            color: Style.color.black,
            style: Style.line.style.solid,
            opacity: 1,
        },
        shape: {
            opacity: 1,
            rotation: 0,
            multiplier: 1,
            bWidth: Style.shape.bWidth.normal,
        },
    }

    // CELLCONTENT

    public static cellContent = {
        outskirt: {
            alignItems: ["flex-start", "center", "flex-end", "center", "flex-start", "flex-start", "flex-end", "flex-end", "center"],
            justifyContent: ["center", "flex-end", "center", "flex-start", "flex-start", "flex-end", "flex-end", "flex-start", "center"],
            rightSignMultiplier: [0, 1, 0, -1, -1, 1, 1, -1, 0],
            downSignMultiplier: [-1, 0, 1, 0, -1, -1, 1, 1, 0],
        },
        orthogonal: {
            rotation: [0, 90, 180, 270, 315, 45, 135, 225],
        }
    }

}