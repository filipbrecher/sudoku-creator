import { Estimate } from "../constraints/cell/estimate.js";
import { Parity } from "../constraints/cell/parity.js";
import { CountDifferentOnes } from "../constraints/line/countDifferentOnes.js";
import { CountTheParityOnes } from "../constraints/line/countTheParityOnes.js";
import { Detection } from "../constraints/line/detection.js";
import { FirstSeen } from "../constraints/line/firstSeen.js";
import { JapaneseArrow } from "../constraints/line/japaneseArrow.js";
import { NextToSmallestBiggest } from "../constraints/line/nextToSmallestBiggest.js";
import { Offset } from "../constraints/line/offset.js";
import { Outside } from "../constraints/line/outside.js";
import { OutsideSum } from "../constraints/line/outsideSum.js";
import { Palindrome } from "../constraints/line/palindrome.js";
import { PointToSmallestBiggest } from "../constraints/line/pointToSmallestBiggest.js";
import { Rossini } from "../constraints/line/rossini.js";
import { Sandwich } from "../constraints/line/sandwich.js";
import { XLoopLengths } from "../constraints/line/xLoopLengths.js";
import { XPositionValue } from "../constraints/line/xPositionValue.js";
import { Anti } from "../constraints/pair/anti.js";
import { AntiAnti } from "../constraints/pair/antiAnti.js";
import { Consecutive } from "../constraints/pair/consecutive.js";
import { Difference } from "../constraints/pair/difference.js";
import { Disparity } from "../constraints/pair/disparity.js";
import { GreaterThanConsecutive } from "../constraints/pair/greaterThanConsecutive.js";
import { GreaterThanOrEqual } from "../constraints/pair/greaterThanOrEqual.js";
import { Makodoku } from "../constraints/pair/makodoku.js";
import { Nonconsecutive } from "../constraints/pair/nonconsecutive.js";
import { PlusMinusLine } from "../constraints/pair/plusMinusLine.js";
import { SquarePrime } from "../constraints/pair/squarePrime.js";
import { SumOrDifference } from "../constraints/pair/sumOrDifference.js";
import { SumThenDifference } from "../constraints/pair/sumThenDifference.js";
import { FullOrHalf } from "../constraints/quad/fullOrHalf.js";
import { GroupSum } from "../constraints/quad/groupSum.js";
import { Quadro } from "../constraints/quad/quadro.js";
import { Quadruple } from "../constraints/quad/quadruple.js";
import { Clone } from "../constraints/region/clone.js";
import { CountNeighbors } from "../constraints/region/countNeighbors.js";
import { Killer } from "../constraints/region/killer.js";
import { Mines } from "../constraints/region/mines.js";
import { Normal } from "../constraints/region/normal.js";
import { Renban } from "../constraints/region/renban.js";
import { StarProduct } from "../constraints/region/starProduct.js";
import { Builder } from "../engine/builder.js";
import { Clue } from "../model/clue.js";
import { Hint } from "../model/hint.js";
import { Sudoku } from "../model/sudoku.js";
import { ClueDisplay, ClueOptions, ClueSolve, NormalRegionType, NullFreeHintValues, PerClueOptions } from "../model/types.js";
import { RegionUtils } from "../regions/regionUtils.js";
import { Display } from "../rendering/display.js";
import { Rule } from "../rules/rule.js";
import { ArrayUtils } from "../utils/arrayUtils.js";
import { BinaryUtils } from "../utils/binaryUtils.js";
import { InsideVariantName, OutsideVariantName, VariantName, Variants } from "../variants/index.js";
import { RegionCreator } from "../vendor/region-creator/regionCreator.js";

export class SudokuUtils {

    // BASIC SUDOKU

    public static addNonRegionSudoku(
        sudoku: Sudoku,
        fullBinary: number,
        from: number | [y: number, x: number],
        height: number,
        width: number,
        ruleFlags: number | null = null,
        binRemovePties: number | null = null,
    ): number[][] {
        if (ruleFlags === null) {
            ruleFlags = Rule.flags.DEFAULT_NORMAL_REGION_FLAG;
        }
        let area = RegionUtils.getRectangle(from, sudoku.width, height, width);
        sudoku.updateBoardPreset("fullBinary", area, fullBinary);
        if (binRemovePties !== null) {
            sudoku.updateRemovePriority(area, binRemovePties);
        }
        sudoku.addCustomDisplay(Display.border.displayArea, area);
        let gridlines = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.RIGHT | RegionUtils.DOWN);
        sudoku.addClues(gridlines, {
            solve: Normal.solve,
            ruleFlags,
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
        ruleFlags: number | null = null,
        binRemovePties: number | null = null,
    ): number[][] {
        if (ruleFlags === null) {
            ruleFlags = Rule.flags.DEFAULT_NORMAL_REGION_FLAG;
        }
        let gridlines = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width, ruleFlags, binRemovePties);

        let area = RegionUtils.getRectangle(from, sudoku.width, height, width);
        let regions = RegionUtils.getRegionsForRectangle(area, subHeight, subWidth);
        sudoku.addClues(regions, {
            solve: Normal.solve,
            ruleFlags,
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
        ruleFlags: number | null = null,
        binRemovePties: number | null = null,
    ): number[][] {
        let area = RegionUtils.getRectangle(from, sudoku.width, height, width);

        let normalRegions = [];
        switch (regionType) {
            case "none":
                normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width, ruleFlags, binRemovePties);
                break;
            case "region":
                if (subHeight === null || subWidth === null) {
                    throw "SubHeight and SubWidth must not be null when creating a region sudoku.";
                }
                normalRegions = SudokuUtils.addRegionSudoku(sudoku, fullBinary, from, height, width, subHeight, subWidth, ruleFlags, binRemovePties);
                break;
            case "irregular":
                if (height === width) {
                    irregularRegionSize = height;
                }
                if (irregularRegionSize === null) {
                    throw "IrregularRegionSize must not be null when creating an irregular region sudoku.";
                }
                normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width, ruleFlags, binRemovePties);
                let regCreator = new RegionCreator(area, sudoku.width);
                regCreator.setRegionConditions(1, 1, true, irregularRegionSize, irregularRegionSize, irregularRegionSize);
                regCreator.createNewRegionSizes();
                sudoku.updateBuilderTries(5, 1, 5);
                let irregularRegions = SudokuUtils.buildSudokuSolutionWithIrregularRegions(sudoku, regCreator, Math.floor((1.6)**irregularRegionSize), {
                    solve: Normal.solve,
                    ruleFlags,
                    display: Normal.display,
                    isDefault: true,
                    isForced: true,
                });
                if ( !sudoku.hasSolution) {
                    console.log("  irregular region creation was unsuccessful");
                    return normalRegions;
                }
                normalRegions = normalRegions.concat(irregularRegions);
                break;
            case "scattered":
                if (height === width) {
                    irregularRegionSize = height;
                }
                if (irregularRegionSize === null) {
                    throw "IrregularRegionSize must not be null when creating irregular regions for a scattered region sudoku.";
                }
                normalRegions = SudokuUtils.addNonRegionSudoku(sudoku, fullBinary, from, height, width, ruleFlags, binRemovePties);

                let scatteredRegions = SudokuUtils.buildSudokuWithScatteredRegion(sudoku, area, irregularRegionSize, irregularRegionSize, irregularRegionSize, ruleFlags);
                if ( !sudoku.hasSolution) {
                    console.log("  scattered region creation was unsuccessful");
                    return normalRegions;
                }
                normalRegions = normalRegions.concat(scatteredRegions);
                break;
            default:
                throw "Invalid regionType: " + regionType;
        }

        return normalRegions;
    }

    public static getRenderMargins(sudoku: Sudoku): [number, number, number, number] {
        let displayFunction: ClueDisplay = Display.line.displayIncreaseMarginRule;
        let margins: [number, number, number, number] = [0, 0, 0, 0];
        for (let i = 0; i < sudoku.task.cluesArePresent.length; i++) {
            if ( !sudoku.task.cluesArePresent[i]) {
                continue;
            }
            let clue = sudoku.clues[i];
            if ( !clue.hasHint) {
                continue;
            }
            if (displayFunction === clue._display) {
                if (clue.region.length < 2) {
                    throw "Can't use getRenderMarginsForRule function when some of the clue regions' lengths are smaller than 2.";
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
                        throw "Can't use getRenderMarginsForRule function with Clue that has region which first two cells are not neighboring (in 8 dirs).";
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

    public static getRenderMarginsForRules(sudoku: Sudoku, rules: VariantName[]): [number, number, number, number] {
        let margins: [number, number, number, number] = [0, 0, 0, 0];
        let hasIncreaseMarginRule = false;
        for (let i = 0; i < rules.length; i++) {
            if (Variants.increasesMargin(rules[i])) {
                hasIncreaseMarginRule = true;
            }
        }
        if (hasIncreaseMarginRule) {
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

    public static buildSudokuWithScatteredRegion(sudoku: Sudoku, area: number[], scatteredSize: number, minSize: number, maxSize: number, ruleFlags: number | null): number[][] {
        let triesLeft = Math.floor(1.6**scatteredSize);
        while (triesLeft > 0) {
            triesLeft--;
            let newSudoku = sudoku.deepcopy();

            let scatteredRegion = RegionUtils.getScatteredRegionForArea(area, newSudoku.width, scatteredSize);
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
                ruleFlags,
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

    // Adds anti rules only if both cells of the pair are not in the same normal region, otherwise it makes no sense.
    // Also, if digits can repeat in normal regions, it will add the pairs everywhere.
    public static addAntiRulePairs(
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
            throw "Can't add anti rule pairs where digits don't repeat if we don't know normal regions";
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

    // RULE WITH SOLVE AND SOLVE_DIGITS_REPEAT

    // if we want to add clues with a rule that has two variants where in one the digits do repeat and in the other one
    // they do not, but we want to add clues that can be in two different normal regions.
    // So if we want a rule that solves for repeating digits, we want to add solve where digits do not repeat in
    // cases where the region is a subregion of a normal region. And the other way around - if we want to add a rule
    // where the digits can't repeat(and it is not default), we must also add custom clues with a normal rule with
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

                let isSubregion = RegionUtils.isRegionSubregion(sortedNormalRegions, sorted);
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