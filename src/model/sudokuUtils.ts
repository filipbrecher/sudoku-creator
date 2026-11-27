import { Normal } from "../constraints/region/normal.js";
import { Builder } from "../engine/builder.js";
import { Levels } from "../engine/levels.js";
import { SudokuError } from "../errors.js";
import { Log } from "../log.js";
import { Directions } from "../regions/directions.js";
import { ScatteredRegions } from "../regions/scattered.js";
import { Shapes } from "../regions/shapes.js";
import { Display } from "../rendering/display.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { VariantName, Variants } from "../variants/index.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";
import { Clue } from "./clue.js";
import { Hint } from "./hint.js";
import { Sudoku } from "./sudoku.js";
import { ClueDisplay, ClueOptions, ClueSolve, NormalRegionType, NullFreeHintValues, PerClueOptions } from "./types.js";

// Helpers that add common parts to a sudoku: sudoku grids with rows, columns and regions (also irregular and
// scattered ones), clues that may need to work where digits repeat, anti pairs, and the render margins of the clues.
export class SudokuUtils {

    // BASIC SUDOKU

    public static addNonRegionSudoku(
        sudoku: Sudoku,
        fullBinary: number,
        from: number | [y: number, x: number],
        height: number,
        width: number,
        levels: Levels | null = null,
        binRemovePties: number | null = null,
    ): number[][] {
        if (levels === null) {
            levels = {normal: "triples"}; // the default of rows, columns and boxes
        }
        let area = Shapes.getRectangle(from, sudoku.width, height, width);
        sudoku.updateBoardPreset("fullBinary", area, fullBinary);
        if (binRemovePties !== null) {
            sudoku.updateRemovePriority(area, binRemovePties);
        }
        sudoku.addCustomDisplay(Display.border.displayArea, area);
        let gridlines = Shapes.getGridlinesForArea(area, sudoku.width, Directions.RIGHT | Directions.DOWN);
        sudoku.addClues(gridlines, {
            solve: Normal.solve,
            levels,
            display: Display.none,
            isDefault: true,
            isForced: true,
        })

        return gridlines;
    }

    public static addRegionSudoku(
        sudoku: Sudoku,
        fullBinary: number,
        from: number | [y: number, x: number],
        height: number,
        width: number,
        subHeight: number,
        subWidth: number,
        levels: Levels | null = null,
        binRemovePties: number | null = null,
    ): number[][] {
        if (levels === null) {
            levels = {normal: "triples"}; // the default of rows, columns and boxes
        }
        let gridlines = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width, levels, binRemovePties);

        let area = Shapes.getRectangle(from, sudoku.width, height, width);
        let regions = Shapes.getRegionsForRectangle(area, subHeight, subWidth);
        sudoku.addClues(regions, {
            solve: Normal.solve,
            levels,
            display: Normal.display,
            isDefault: true,
            isForced: true,
        })

        return regions.concat(gridlines);
    }

    public static addNormalRegions(
        sudoku: Sudoku,
        from: number | [y: number, x: number],
        fullBinary: number,
        height: number,
        width: number,
        regionType: NormalRegionType,
        subHeight: number | null = null,
        subWidth: number | null = null,
        irregularRegionSize: number | null = null,
        levels: Levels | null = null,
        binRemovePties: number | null = null,
    ): number[][] {
        let area = Shapes.getRectangle(from, sudoku.width, height, width);

        let normalRegions = [];
        switch (regionType) {
            case "none":
                normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width, levels, binRemovePties);
                break;
            case "region":
                if (subHeight === null || subWidth === null) {
                    throw new SudokuError("InvalidArgument", "SudokuUtils.addNormalRegions", "SubHeight and SubWidth must not be null when creating a region sudoku.");
                }
                normalRegions = SudokuUtils.addRegionSudoku(sudoku, fullBinary, from, height, width, subHeight, subWidth, levels, binRemovePties);
                break;
            case "irregular": {
                if (height === width) {
                    irregularRegionSize = height;
                }
                if (irregularRegionSize === null) {
                    throw new SudokuError("InvalidArgument", "SudokuUtils.addNormalRegions", "IrregularRegionSize must not be null when creating an irregular region sudoku.");
                }
                normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width, levels, binRemovePties);
                let regionCreator = new RegionCreator(area, sudoku.width);
                regionCreator.setRegionConditions(1, 1, true, irregularRegionSize, irregularRegionSize, irregularRegionSize);
                regionCreator.createNewRegionSizes();
                sudoku.updateBuilderTries(5, 1, 5);
                let irregularRegions = SudokuUtils.buildSudokuSolutionWithIrregularRegions(sudoku, regionCreator, Math.floor((1.6)**irregularRegionSize), {
                    solve: Normal.solve,
                    levels,
                    display: Normal.display,
                    isDefault: true,
                    isForced: true,
                });
                if ( !sudoku.hasSolution) {
                    Log.warning("SudokuUtils.addNormalRegions", "irregular region creation was unsuccessful");
                    return normalRegions;
                }
                normalRegions = normalRegions.concat(irregularRegions);
                break;
            }
            case "scattered": {
                if (height === width) {
                    irregularRegionSize = height;
                }
                if (irregularRegionSize === null) {
                    throw new SudokuError("InvalidArgument", "SudokuUtils.addNormalRegions", "IrregularRegionSize must not be null when creating irregular regions for a scattered region sudoku.");
                }
                normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width, levels, binRemovePties);

                let scatteredRegions = SudokuUtils.buildSudokuWithScatteredRegion(sudoku, area, irregularRegionSize, irregularRegionSize, irregularRegionSize, levels);
                if ( !sudoku.hasSolution) {
                    Log.warning("SudokuUtils.addNormalRegions", "scattered region creation was unsuccessful");
                    return normalRegions;
                }
                normalRegions = normalRegions.concat(scatteredRegions);
                break;
            }
            default:
                throw new SudokuError("InvalidArgument", "SudokuUtils.addNormalRegions", "Invalid regionType: " + regionType);
        }

        return normalRegions;
    }

    public static getRenderMargins(sudoku: Sudoku): [number, number, number, number] {
        let displayFunction: ClueDisplay = Display.line.displayIncreaseMargin;
        let margins: [number, number, number, number] = [0, 0, 0, 0];
        for (let i = 0; i < sudoku.task.cluesArePresent.length; i++) {
            if ( !sudoku.task.cluesArePresent[i]) {
                continue;
            }
            let clue = sudoku.clues[i];
            if ( !clue.hasHint) {
                continue;
            }
            if (displayFunction === clue.displayFunction) {
                if (clue.region.length < 2) {
                    throw new SudokuError("InvalidArgument", "SudokuUtils.getRenderMargins", "Some of the clue regions' lengths are smaller than 2.");
                }
                let dirs: number[];
                switch (clue.region[0] - clue.region[1]) {
                    case -sudoku.width: dirs = [0]; break;
                    case 1: dirs = [1]; break;
                    case sudoku.width: dirs = [2]; break;
                    case -1: dirs = [3]; break;
                    case -sudoku.width - 1: dirs = [3, 0]; break;
                    case -sudoku.width + 1: dirs = [0, 1]; break;
                    case sudoku.width + 1: dirs = [1, 2]; break;
                    case sudoku.width - 1: dirs = [2, 3]; break;
                    default:
                        throw new SudokuError("InvalidArgument", "SudokuUtils.getRenderMargins", "A clue has a region whose first two cells are not neighboring (in 8 dirs).");
                }
                let isDiagonal = dirs.length === 2;
                let hint = <Hint>sudoku.task.hints[i];
                let hintValues = <NullFreeHintValues>hint.getHintValues(sudoku.task.board, clue.hintPos);

                let numbers: number[];
                if (typeof hintValues[0] === "string") {
                    numbers = [];
                    let split = hintValues[0].split(" ");
                    for (let i = 0; i < split.length; i++) {
                        numbers.push(parseInt(split[i]));
                    }
                } else {
                    numbers = [];
                    let hintValue = hintValues[0];
                    while (hintValue > 0) {
                        numbers.push(hintValue % 100);
                        hintValue = Math.floor(hintValue / 100);
                    }
                }
                let areBelowTen = true;
                for (let j = 0; j < clue.region.length; j++) {
                    let fullBinary = sudoku.board.fullBinaries[clue.region[j]];
                    if (fullBinary === null) {
                        continue;
                    }
                    let biggestNumber = BinaryUtils.getLastBitShift(fullBinary) + 1;
                    if (biggestNumber > 9) {
                        areBelowTen = false;
                    }
                }

                let hintLength = 0;
                if (areBelowTen) {
                    hintLength = numbers.length;
                } else {
                    for (let j = 0; j < numbers.length; j++) {
                        hintLength += numbers[j] < 10 ? 2 : 3;
                    }
                    hintLength--;
                }
                hintLength -= 2;
                if (isDiagonal) {
                    hintLength /= Math.sqrt(2);
                }
                let oneMargin: number = Math.max(0, hintLength / 3);
                for (let j = 0; j < dirs.length; j++) {
                    if (oneMargin > margins[dirs[j]]) {
                        margins[dirs[j]] = oneMargin;
                    }
                }
            }
        }
        return margins;
    }

    public static getRenderMarginsForVariants(sudoku: Sudoku, variants: VariantName[]): [number, number, number, number] {
        let margins: [number, number, number, number] = [0, 0, 0, 0];
        let hasIncreaseMarginVariant = false;
        for (let i = 0; i < variants.length; i++) {
            if (Variants.increasesMargin(variants[i])) {
                hasIncreaseMarginVariant = true;
            }
        }
        if (hasIncreaseMarginVariant) {
            return SudokuUtils.getRenderMargins(sudoku);
        }
        return margins;
    }

    // IRREGULAR REGIONS

    public static getPossibleIrregularRegionClues(
        sudoku: Sudoku,
        regionCreator: RegionCreator,
        tries: number,
        options: ClueOptions,
        perClue: PerClueOptions = {},
    ): Clue[] | null {
        let regionTriesSoFar = 0;

        while (regionTriesSoFar < tries) {
            let newSudoku = sudoku.deepcopy();
            regionCreator.createNewBoard();
            if ( !regionCreator.hasBoard) {
                regionTriesSoFar++;
                continue;
            }
            let regions = regionCreator.regions;

            newSudoku.addClues(regions, options, perClue);

            Builder.build(newSudoku, Builder.flags.BUILD_ONLY_SOLUTION);

            if (newSudoku.hasSolution) {
                let cluesCount = newSudoku.clues.length;
                return newSudoku.clues.slice(cluesCount - regions.length, cluesCount);
            }
            regionTriesSoFar++;
        }
        return null;
    }

    public static buildSudokuSolutionWithIrregularRegions(
        sudoku: Sudoku,
        regionCreator: RegionCreator,
        tries: number,
        options: ClueOptions,
        perClue: PerClueOptions = {},
    ): number[][] {
        let triesSoFar = 0;

        while (triesSoFar < tries) {
            let newSudoku = sudoku.deepcopy();
            regionCreator.createNewBoard();
            if ( !regionCreator.hasBoard) {
                triesSoFar++;
                continue;
            }
            let regions = regionCreator.regions;

            newSudoku.addClues(regions, options, perClue);

            Builder.build(newSudoku, Builder.flags.BUILD_ONLY_SOLUTION);

            if (newSudoku.hasSolution) {
                sudoku.solution = newSudoku.solution.deepcopy();
                sudoku.hasSolution = true;
                for (let i = newSudoku.clues.length - regions.length; i < newSudoku.clues.length; i++) {
                    sudoku.clues.push(newSudoku.clues[i].deepcopy());
                }
                return regions;
            }
            triesSoFar++;
        }
        return [];
    }

    public static buildSudokuWithScatteredRegion(sudoku: Sudoku, area: number[], scatteredSize: number, minSize: number, maxSize: number, levels: Levels | null): number[][] {
        let triesLeft = Math.floor(1.6**scatteredSize);
        while (triesLeft > 0) {
            triesLeft--;
            let newSudoku = sudoku.deepcopy();

            let scatteredRegion = ScatteredRegions.getScatteredRegionForArea(area, newSudoku.width, scatteredSize);
            if (scatteredRegion === null) {
                continue;
            }
            let newArea: number[] = [];
            for (let i = 0; i < area.length; i++) {
                if (ArrayUtils.indexOfNumberSorted(scatteredRegion, area[i]) === -1) {
                    newArea.push(area[i]);
                }
            }

            let regionCreator = new RegionCreator(newArea, newSudoku.width);
            regionCreator.setRegionConditions(0, 0, true, minSize, minSize, maxSize);
            regionCreator.maxTries = Math.floor(scatteredSize);
            regionCreator.createNewRegionSizes();
            regionCreator.createNewBoard();
            if ( !regionCreator.hasBoard) {
                continue;
            }
            let regions = regionCreator.regions;
            regions.push(scatteredRegion);

            newSudoku.addClues(regions, {
                solve: Normal.solve,
                levels,
                display: Normal.display,
                isDefault: true,
                isForced: true,
            });

            newSudoku.updateBuilderTries(20, 1, 20);
            Builder.build(newSudoku, Builder.flags.BUILD_ONLY_SOLUTION);

            if (newSudoku.hasSolution) {
                sudoku.solution = newSudoku.solution.deepcopy();
                sudoku.hasSolution = true;
                for (let i = newSudoku.clues.length - regions.length; i < newSudoku.clues.length; i++) {
                    sudoku.clues.push(newSudoku.clues[i].deepcopy());
                }
                return regions;
            }
        }
        return [];
    }

    // Adds anti pairs only if both cells of the pair are not in the same normal region, otherwise it makes no sense.
    // Also, if digits can repeat in normal regions, it will add the pairs everywhere.
    public static addAntiPairs(
        sudoku: Sudoku,
        normalRegions: number[][] | null,
        digitsRepeatInNormalRegions: boolean,

        solve: ClueSolve,
        pairs: number[][],
    ): Sudoku {
        if (digitsRepeatInNormalRegions) {
            sudoku.addClues(pairs, {
                solve,
                isDefault: true,
                isForced: true,
            });
        } else if (normalRegions === null) {
            throw new SudokuError("InvalidArgument", "SudokuUtils.addAntiPairs", "Can't add anti pairs where digits don't repeat if we don't know normal regions");
        } else {
            for (let i = 0; i < pairs.length; i++) {
                let pair = pairs[i];

                let isInRegion = false;
                for (let j = 0; j < normalRegions.length; j++) {
                    if (normalRegions[j].length < 2) {
                        continue;
                    }
                    isInRegion = normalRegions[j].indexOf(pair[0]) !== -1 && normalRegions[j].indexOf(pair[1]) !== -1;
                    if (isInRegion) {
                        break;
                    }
                }
                if ( !isInRegion) {
                    sudoku.addClue(pair, {
                        solve,
                        isDefault: true,
                        isForced: true,
                    });
                }
            }
        }
        return sudoku;
    }

    // CONSTRAINT WITH SOLVE AND SOLVE_DIGITS_REPEAT

    // if we want to add clues with a constraint that has two variants where in one the digits do repeat and in the other one
    // they do not, but we want to add clues that can be in two different normal regions.
    // So if we want a constraint that solves for repeating digits, we want to add solve where digits do not repeat in
    // cases where the region is a subregion of a normal region. And the other way around - if we want to add a constraint
    // where the digits can't repeat(and it is not default), we must also add custom clues with a normal constraint with
    // the same region set to isDefault = true;
    // This is mainly useful for: diagonal_orthogonal, killer
    // normal regions should be sorted
    // options and perClue are as in Sudoku.addClues, without solve: each clue gets solve or solveDigitsRepeat
    public static addOptimisedCluesWithRepeatableDigits(
        sudoku: Sudoku,
        normalRegions: number[][], // regions where there is Normal.solve
        digitsRepeatInNormalRegions: boolean, // do digits repeat in normal regions?
        digitsRepeat: boolean, // do digits repeat in regions?
        solve: ClueSolve,
        solveDigitsRepeat: ClueSolve,
        regions: number[][],
        options: Omit<ClueOptions, "solve">,
        perClue: Omit<PerClueOptions, "solve"> = {},
    ): Sudoku {
        if (digitsRepeatInNormalRegions) {
            for (let i = 0; i < regions.length; i++) {
                let isDefault = perClue.isDefault ? perClue.isDefault[i] : options.isDefault;
                if ( !digitsRepeat && !isDefault) {
                    sudoku.addClue(regions[i], {solve: Normal.solve, isDefault: true, isForced: true});
                }
            }
            sudoku.addClues(regions, {...options, solve: digitsRepeat ? solveDigitsRepeat : solve}, perClue);
        } else {
            let sortedNormalRegions = [];
            for (let j = 0; j < normalRegions.length; j++) {
                if (ArrayUtils.isSortedNumerically(normalRegions[j])) {
                    sortedNormalRegions.push(normalRegions[j]);
                } else {
                    sortedNormalRegions.push(ArrayUtils.sortNumbers(ArrayUtils.deepcopy(normalRegions[j])));
                }
            }
            let solves: ClueSolve[] = [];
            for (let i = 0; i < regions.length; i++) {
                let sorted = regions[i];
                if ( !ArrayUtils.isSortedNumerically(regions[i])) {
                    sorted = ArrayUtils.sortNumbers(ArrayUtils.deepcopy(regions[i]));
                }

                let isSubregion = Shapes.isRegionSubregion(sortedNormalRegions, sorted);
                solves.push((digitsRepeat && !isSubregion) ? solveDigitsRepeat : solve);
                let isDefault = perClue.isDefault ? perClue.isDefault[i] : options.isDefault;
                if ( !digitsRepeat && !isSubregion && !isDefault) {
                    sudoku.addClue(regions[i], {solve: Normal.solve, isDefault: true, isForced: true});
                }
            }
            sudoku.addClues(regions, options, {...perClue, solve: solves});
        }
        return sudoku;
    }

}