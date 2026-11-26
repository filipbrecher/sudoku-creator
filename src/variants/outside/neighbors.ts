import { Neighbors } from "../../constraints/line/neighbors.js";
import { RegionUtils } from "../../regions/regionUtils.js";
import { OutsideVariant } from "../variant.js";
import { neighborsVariant } from "./childSudoku.js";

export const NeighborsVariants = {
    neighbors: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        directions: RegionUtils.RIGHT | RegionUtils.DOWN | RegionUtils.DOWN_RIGHT,
        add: neighborsVariant(Neighbors.neighbors),
    },

    neighbors2: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        add: neighborsVariant(Neighbors.neighbors2),
    },

    neighbors3: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        add: neighborsVariant(Neighbors.neighbors3),
    },

    neighbors4: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        directions: RegionUtils.RIGHT | RegionUtils.DOWN | RegionUtils.DOWN_RIGHT,
        add: neighborsVariant(Neighbors.neighbors4),
    },

    neighbors5: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        directions: RegionUtils.RIGHT | RegionUtils.DOWN | RegionUtils.DOWN_RIGHT,
        add: neighborsVariant(Neighbors.neighbors5),
    },
} satisfies Record<string, OutsideVariant>;
