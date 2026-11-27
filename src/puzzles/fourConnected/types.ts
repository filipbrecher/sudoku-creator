import { VariantName } from "../../variants/index.js";

// one of the four sudokus: its region type, variants and position
export type FourConnectedSudoku = {regionType: "none" | "wide" | "tall" | "irregular" | "scattered", variants: VariantName[], y: number, x: number};

// the settings of Puzzles.fourConnected and what it builds on the way
export type FourConnectedData = {
    regionTypes: string[], regionTypeWeights: number[],
    variantCounts: number[], variantCountWeights: number[], similarVariantTolerance: number,
    variants: VariantName[], variantWeights: number[], noVariantsName: string, incompatibleVariants: VariantName[][],
    glues: string[], glueTranslations: string[], glueWeights: number[], checkForConnectionGlues: string[], glue: string,
    removePriorities: {sudokuBinary: number, insideVariant: number, outsideVariant: number, glueBinary: number},
    sizeIncrease: number[],
    areas: number[][],
    glueOrthogonals: [number, number][],
    normalRegions: [number[][], number[][], number[][], number[][]];
};
