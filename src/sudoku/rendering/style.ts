class Style {
    public static readonly DEFAULT_CELL_SIZE = 50;

    public static readonly UP = 0;
    public static readonly RIGHT = 1;
    public static readonly DOWN = 2;
    public static readonly LEFT = 3;
    public static XY_DIRS = [
        {y: -1, x: 0},
        {y: 0, x: 1},
        {y: 1, x: 0},
        {y: 0, x: -1}
    ];

    public static color = {
        white: "white",
        lightgray: "lightgray",
        lightgrey: "lightgrey",
        gray: "darkgray",
        grey: "darkgrey",
        darkgray: "gray",
        darkgrey: "grey",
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
        direction: [
            "up",
            "right",
            "down",
            "left"
        ],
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
        color: Style.color,
    }

    // returns a div to be inserted into masterDiv
}