class Style {
    public static readonly DEFAULT_CELL_SIZE = 50;

    public static readonly TOP = 0;
    public static readonly RIGHT = 1;
    public static readonly BOTTOM = 2;
    public static readonly LEFT = 3;
    public static DIRS_XY = [
        {y: -1, x: 0},
        {y: 0, x: 1},
        {y: 1, x: 0},
        {y: 0, x: -1}
    ];
    public static DIRS_NAMES = [
        "top",
        "right",
        "bottom",
        "left"
    ];

    public static PREVIOUS = null;

    public static color = {
        white: "white",
        lightgray: "#e7e7e7",
        lightgrey: "#e7e7e7",
        gray: "lightgray",
        grey: "lightgrey",
        darkgray: "darkgray",
        darkgrey: "darkgrey",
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
            normal: 1,
            strong: 3,
            thick: 5
        },
        style: {
            solid: "solid",
            dashed: "dashed",
            dotted: "dotted",
            double: "double"
        },
        color: Style.color
    }

    public static text = {
        fontWeight: {
            normal: "normal",
            bold: "bold",
        },
        decoration: { // binary offset
            underline: 1,
            overline: 2,
            lineThrough: 4,
        },
        decorationDecoding: [
            "underline",
            "overline",
            "line-through"
        ],
        color: Style.color
    }

    // DEFAULTS

    public static default = {
        border: {
            width: Style.border.width.none,
            style: Style.border.style.solid,
            color: Style.border.color.black
        },
    }

}