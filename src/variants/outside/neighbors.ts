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
        add: neighborsVariant("neighbors"),
    },

    neighbors2: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        add: neighborsVariant("neighbors2"),
    },

    neighbors3: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        add: neighborsVariant("neighbors3"),
    },

    neighbors4: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        directions: RegionUtils.RIGHT | RegionUtils.DOWN | RegionUtils.DOWN_RIGHT,
        add: neighborsVariant("neighbors4"),
    },

    neighbors5: {
        placement: "outside",
        names: {en: "neighbors", cz: "sousedi"},
        canHaveNoGivens: true,
        increasesMargin: true,
        directions: RegionUtils.RIGHT | RegionUtils.DOWN | RegionUtils.DOWN_RIGHT,
        add: neighborsVariant("neighbors5"),
    },
} satisfies Record<string, OutsideVariant>;
