import { Builder } from "../sudoku/builder.js";
import { Clue } from "../sudoku/data/clue.js";
import { Hint } from "../sudoku/data/hint.js";
import { Sudoku } from "../sudoku/data/sudoku.js";
import { BasicRuleType, ClueDisplay, ClueSolve, InsideRuleType, NormalRegionType, NullFreeHintValues, OutsideRuleType } from "../sudoku/data/types.js";
import { RegionCreator } from "../sudoku/regionCreator/regionCreator.js";
import { Display } from "../sudoku/rendering/display.js";
import { Rule } from "../sudoku/rules/rule.js";
import { Solve } from "../sudoku/rules/solve.js";
import { ArrayUtils } from "./arrayUtils.js";
import { BinaryUtils } from "./binaryUtils.js";
import { RegionUtils } from "./regionUtils.js";

export class SudokuUtils {

    public static REQUIRE_HAS_SOLUTION_RULES: BasicRuleType[] = [
        "disparity", "productInASquare",
        "consecutiveLine", "thermometer", "thermometerUnoriented", "upAndDown",
        "skyscraperArrow", "sumArrow", "meanArrow", "fortress",
        "differencePyramid", "sumOrDifferencePyramid", "sumThenDifferencePyramid", "offset",
        "extraRegion", "clone", "renban",
    ];

    public static REQUIRE_HAS_TASK_RULES: BasicRuleType[] = [
        "starProduct", "palindrome", "arithmeticSequence", "geometricSequence",
        "countTheEvenOnes", "countTheOddOnes", "countDifferentOnes", "killer", "killerRepeat"
    ];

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
        sudoku.addSameCluesDiffRegions(
            Solve.region.normal.solve,
            ruleFlags,
            Display.none,
            true,
            true,
            gridlines
        )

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
        sudoku.addSameCluesDiffRegions(
            Solve.region.normal.solve,
            ruleFlags,
            Display.region.normal.display,
            true,
            true,
            regions
        )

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
                let irregularRegions = SudokuUtils.buildSudokuSolutionWithIrregularRegions(
                    sudoku, regCreator, Math.floor((1.6)**irregularRegionSize),
                    Solve.region.normal.solve,
                    ruleFlags,
                    Display.region.normal.display,
                    true,
                    true,
                );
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

    public static addBasicOutsideRule(
        sudoku: Sudoku,
        area: number[],
        height: number,
        width: number,
        normalRegions: number[][],
        rule: OutsideRuleType,
        digitsRepeatInNormalRegions: boolean,
        hasHintPos: boolean | null = null,
        directions: number | null = null,
        noGivensInClueRegions: boolean | null = null,
        areForced: boolean | null = null,
        ruleFlags: number | null = null,
        removePriority: number | null = null,
    ): Sudoku {
        if (hasHintPos === null) {
            hasHintPos = false;
        }
        if (directions === null) {
            directions = RegionUtils.ALL_DIRS_4;
        }
        if (noGivensInClueRegions === null) {
            noGivensInClueRegions = false;
        }
        if (areForced === null) {
            areForced = true;
        }
        if (removePriority === null) {
            removePriority = 2;
        }
        let orthogonals = directions & RegionUtils.ALL_DIRS_4;
        let diagonals = directions & RegionUtils.ALL_DIRS_DIAGONAL;

        let regions = RegionUtils.getGridlinesForArea(area, sudoku.width, RegionUtils.getOppositeDirs(orthogonals));
        let diagonalRegions = RegionUtils.getDiagonalsByDirections(area[0], sudoku.width, height, width, RegionUtils.getOppositeDirs(diagonals));

        let hintPos: number[] | null = null;
        if (hasHintPos) {
            hintPos = RegionUtils.getHintPosForDirectionalRegions(regions);
        }
        let diagonalHintPos: number[] | null = null;
        if (hasHintPos) {
            diagonalHintPos = RegionUtils.getHintPosForDirectionalRegions(diagonalRegions);
        }

        let outsideRegs: number[][];
        let solve: ClueSolve;
        let display: ClueDisplay | null;
        areForced = hasHintPos ? true : areForced;
        let triesLeft: number; let copy: Sudoku;
        let verticalDirs: number; let horizontalDirs: number; let flattenedDirs: number;
        switch (rule) {
            case "skyscraper":
            case "skyscraperVisible":
            case "skyscraperFirstHidden":
            case "xSkyscraperVisible":
                let skyscraperIsDefault = rule !== "xSkyscraperVisible" && hasHintPos;
                hintPos = rule === "xSkyscraperVisible" ? null : hintPos;
                diagonalHintPos = rule === "xSkyscraperVisible" ? null : diagonalHintPos;

                solve = digitsRepeatInNormalRegions ? Solve.line[rule].solveDigitsRepeat : Solve.line[rule].solve;
                display = Display.line[rule].display;
                sudoku.addClues(
                    regions.length,
                    solve,
                    ruleFlags,
                    display,
                    skyscraperIsDefault,
                    areForced,
                    regions,
                    true,
                    hintPos,
                    null,
                    removePriority
                );
                sudoku.addClues(
                    diagonalRegions.length,
                    Solve.line[rule].solveDigitsRepeat,
                    ruleFlags,
                    display,
                    skyscraperIsDefault,
                    areForced,
                    diagonalRegions,
                    true,
                    diagonalHintPos,
                    null,
                    removePriority
                );
                break;
            case "outsideSum":
                // can be funky if rules with Display.region.normal.display repeat digits but digitsRepeatInNormalRegions is false and vice versa
                let outlinedRegions = [];
                for (let i = 0; i < sudoku.clues.length; i++) {
                    if (sudoku.clues[i]._display === Display.region.normal.display) {
                        outlinedRegions.push(sudoku.clues[i].region);
                    }
                }
                outsideRegs = [];
                regions = regions.concat(diagonalRegions);
                for (let i = 0; i < regions.length; i++) {
                    let region = regions[i];
                    let isInRegs = [];
                    for (let j = 0; j < outlinedRegions.length; j++) {
                        if (outlinedRegions[j].indexOf(region[0]) !== -1) {
                            isInRegs.push(j);
                        }
                    }
                    let outsideReg: number[] = [region[0]];
                    for (let j = 1; j < region.length; j++) {
                        let id = region[j];
                        let changedRegions = false;
                        for (let k = 0; k < outlinedRegions.length; k++) {
                            let shouldBeOut = isInRegs.indexOf(k) === -1;
                            let isOut = outlinedRegions[k].indexOf(id) === -1;
                            if (
                                (shouldBeOut && !isOut) ||
                                ( !shouldBeOut && isOut)
                            ) {
                                changedRegions = true;
                                break;
                            }
                        }
                        if (changedRegions) {
                            break;
                        } else {
                            outsideReg.push(id);
                        }
                    }
                    if (outsideReg.length > 1) {
                        outsideRegs.push(outsideReg);
                    }
                }
                regions = outsideRegs;
                let diagonalRegsCount = diagonalRegions.length;
                diagonalRegions = [];
                diagonalHintPos = [];
                for (let i = 0; i < diagonalRegsCount; i++) {
                    diagonalRegions.push(regions.pop()!);
                }
                sudoku.addClues(
                    regions.length,
                    digitsRepeatInNormalRegions ? Solve.line.outsideSum.solveDigitsRepeat : Solve.line.outsideSum.solve,
                    ruleFlags,
                    Display.line.outsideSum.display,
                    false,
                    areForced,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                sudoku.addClues(
                    diagonalRegions.length,
                    Solve.line.outsideSum.solveDigitsRepeat,
                    ruleFlags,
                    Display.line.outsideSum.display,
                    false,
                    areForced,
                    diagonalRegions,
                    true,
                    null,
                    null,
                    removePriority
                );
                break;
            case "outsideSumOfTwo":
            case "outsideSumOfThree":
                let regionLength = rule === "outsideSumOfTwo" ? 2 : 3;
                solve = digitsRepeatInNormalRegions ? Solve.line.outsideSum.solveDigitsRepeat : Solve.line.outsideSum.solve;
                outsideRegs = [];
                for (let i = 0; i < regions.length; i++) {
                    if (regions[i].length >= regionLength) {
                        outsideRegs.push(regions[i].slice(0, regionLength));
                    }
                }
                regions = outsideRegs;
                sudoku.addClues(
                    regions.length,
                    solve,
                    ruleFlags,
                    Display.line.outsideSum.display,
                    hasHintPos,
                    areForced,
                    regions,
                    true,
                    hintPos,
                    null,
                    removePriority
                );
                outsideRegs = [];
                for (let i = 0; i < diagonalRegions.length; i++) {
                    outsideRegs.push(diagonalRegions[i].slice(0, regionLength));
                }
                diagonalRegions = outsideRegs;
                sudoku.addClues(
                    diagonalRegions.length,
                    Solve.line.outsideSum.solveDigitsRepeat,
                    ruleFlags,
                    Display.line.outsideSum.display,
                    hasHintPos,
                    areForced,
                    diagonalRegions,
                    true,
                    diagonalHintPos,
                    null,
                    removePriority
                );
                break;
            case "xSum":
            case "evenOddSum":
            case "evenPlusOddSum":
            case "firstPairOfSameParitySum":
                solve = digitsRepeatInNormalRegions ? Solve.line[rule].solveDigitsRepeat : Solve.line[rule].solve;
                sudoku.addClues(
                    regions.length,
                    solve,
                    ruleFlags,
                    Display.line.outsideSum.display,
                    false,
                    areForced,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                sudoku.addClues(
                    diagonalRegions.length,
                    Solve.line[rule].solveDigitsRepeat,
                    ruleFlags,
                    Display.line.outsideSum.display,
                    false,
                    areForced,
                    diagonalRegions,
                    true,
                    null,
                    null,
                    removePriority
                );
                break;
            case "littleKiller":
                regions = [];
                let littleKillerRegions = RegionUtils.getLittleKillerLinesForRectangle(area[0], sudoku.width, height, width, directions, 2, null, true);
                let singleRegionIds = [];
                for (let i = 0; i < littleKillerRegions.length; i++) {
                    if (littleKillerRegions[i].length === 2) {
                        singleRegionIds.push(i);
                        continue;
                    }
                    littleKillerRegions[i].shift()
                    regions.push(littleKillerRegions[i]);
                }
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.region.killer.solve,
                    Solve.region.killer.solveDigitsRepeat,
                    ruleFlags,
                    Display.line.littleKiller.display,
                    false,
                    areForced,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                let singleRegions: number[][] = [];
                let singleRegionHintPos: number[] = [];
                for (let i = 0; i < singleRegionIds.length; i++) {
                    let id = singleRegionIds[i];
                    singleRegions.push([littleKillerRegions[id][1]]);
                    singleRegionHintPos.push(littleKillerRegions[id][0]);
                }
                sudoku.addClues(
                    singleRegions.length,
                    Solve.region.killer.solve,
                    ruleFlags,
                    Display.line.littleKiller.display,
                    true,
                    areForced,
                    singleRegions,
                    true,
                    singleRegionHintPos,
                    null,
                    removePriority
                );
                sudoku.updateBoardPreset("fullBinary", singleRegionHintPos, ~0);
                sudoku.updateBoardPreset("task", singleRegionHintPos, 1);
                regions = regions.concat(singleRegions);
                break;
            case "starProduct":
                let rowMin = Math.min(height, Math.floor(height / 2));
                let rowMax = Math.min(height, Math.floor(height * 3 / 4));
                let colMin = Math.min(width, Math.floor(width / 2));
                let colMax = Math.min(width, Math.floor(width * 3 / 4));
                let rowCount = Math.floor(Math.random() * (rowMax - rowMin + 1)) + rowMin;
                let columnCount = Math.floor(Math.random() * (colMax - colMin + 1)) + colMin;
                let minStarCount = 2;

                flattenedDirs = RegionUtils.flattenDirs(orthogonals, RegionUtils.RIGHT | RegionUtils.DOWN, false);

                sudoku.updateBuilderTries(5, 2, 10);
                triesLeft = Math.floor(area.length);
                sudoku.hasTask = false;
                copy = sudoku.deepcopy();
                let starRegions: number[][];
                let haveStarIds: number[];
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();

                    [starRegions, haveStarIds] = RegionUtils.getStarProductRegionsForRectangle(area, sudoku.width, rowCount, columnCount, minStarCount, flattenedDirs);
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                        Solve.region.starProduct.solve,
                        Solve.region.starProduct.solveDigitsRepeat,
                        ruleFlags,
                        Display.region.starProduct.displayHint,
                        false,
                        true,
                        starRegions,
                        true,
                        null,
                        null,
                        removePriority
                    );
                    sudoku.addCustomDisplay(
                        Display.region.starProduct.displayStars,
                        haveStarIds
                    );

                    regions = [];
                    for (let i = 0; i < starRegions.length; i++) {
                        let region = [];
                        for (let j = 1; j < starRegions[i].length; j++) {
                            region.push(starRegions[i][j]);
                        }
                        regions.push(region);
                    }
                    if (regions.length > 0) {
                        if (noGivensInClueRegions) {
                            for (let i = 0; i < regions.length; i++) {
                                sudoku.updateBoardPreset("task", regions[i], 0);
                            }
                        }
                        Builder.build(sudoku);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasTask) {
                    console.log("  starProduct region creation was unsuccessful");
                    return copy;
                }
                // DOESN'T WORK WITH DIAGONAL REGIONS
                diagonalRegions = [];
                diagonalHintPos = [];
                break;
            case "rossini":
                if (height < 3 || width < 3) {
                    regions = [];
                    break;
                }
                solve = digitsRepeatInNormalRegions ? Solve.line.rossini.solveDigitsRepeat : Solve.line.rossini.solve;
                outsideRegs = [];
                for (let i = 0; i < regions.length; i++) {
                    outsideRegs.push(regions[i].slice(0, 3));
                }
                regions = outsideRegs;
                sudoku.addClues(
                    regions.length,
                    solve,
                    ruleFlags,
                    Display.line.rossini.display,
                    hasHintPos,
                    true,
                    regions,
                    true,
                    hintPos,
                    null,
                    removePriority
                );
                outsideRegs = [];
                for (let i = 0; i < diagonalRegions.length; i++) {
                    outsideRegs.push(diagonalRegions[i].slice(0, 3));
                }
                diagonalRegions = outsideRegs;
                sudoku.addClues(
                    diagonalRegions.length,
                    Solve.line.rossini.solveDigitsRepeat,
                    ruleFlags,
                    Display.line.rossini.display,
                    hasHintPos,
                    true,
                    diagonalRegions,
                    true,
                    diagonalHintPos,
                    null,
                    removePriority
                );
                break;
            case "xPositionValue":
                solve = digitsRepeatInNormalRegions ? Solve.line.xPositionValue.solveDigitsRepeat : Solve.line.xPositionValue.solve;
                sudoku.addClues(
                    regions.length,
                    solve,
                    ruleFlags,
                    Display.line.xPositionValue.display,
                    hasHintPos,
                    areForced,
                    regions,
                    true,
                    hintPos,
                    null,
                    removePriority
                );
                sudoku.addClues(
                    diagonalRegions.length,
                    Solve.line.xPositionValue.solveDigitsRepeat,
                    ruleFlags,
                    Display.line.xPositionValue.display,
                    hasHintPos,
                    areForced,
                    diagonalRegions,
                    true,
                    diagonalHintPos,
                    null,
                    removePriority
                );
                break;
            case "xLoopLengths":
                if (digitsRepeatInNormalRegions) {
                    throw "xLoopLengths cannot be added in sudoku, where digits can repeat.";
                }
                sudoku.addClues(
                    regions.length,
                    Solve.line.xLoopLengths.solve,
                    ruleFlags,
                    Display.line.xLoopLengths.display,
                    hasHintPos,
                    areForced,
                    regions,
                    true,
                    hintPos);
                // DOESN'T WORK WITH DIAGONAL REGIONS
                diagonalRegions = [];
                diagonalHintPos = [];
                break;
            case "sandwich":
            case "nextToSmallest":
            case "nextToBiggest":
                flattenedDirs = RegionUtils.flattenDirs(orthogonals, RegionUtils.RIGHT | RegionUtils.DOWN, false);
                flattenedDirs = RegionUtils.getOppositeDirs(flattenedDirs);
                regions = RegionUtils.getGridlinesForArea(area, sudoku.width, flattenedDirs & RegionUtils.ALL_DIRS_4);
                hintPos = hintPos === null ? null : RegionUtils.getHintPosForDirectionalRegions(regions);

                solve = digitsRepeatInNormalRegions ? Solve.line[rule].solveDigitsRepeat : Solve.line[rule].solve;
                if (rule === "sandwich") {
                    display = Display.line.sandwich.display;
                } else {
                    display = Display.line.nextToSmallestBiggest.display;
                }

                sudoku.addClues(
                    regions.length,
                    solve,
                    ruleFlags,
                    display,
                    false,
                    areForced,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                // DOESN'T WORK WITH DIAGONAL REGIONS
                diagonalRegions = [];
                diagonalHintPos = [];
                break;
            case "outside":
                solve = digitsRepeatInNormalRegions ? Solve.line.outside.solveDigitsRepeat : Solve.line.outside.solve;
                outsideRegs = [];
                for (let i = 0; i < regions.length; i++) {
                    outsideRegs.push(regions[i].slice(0, 3));
                }
                regions = outsideRegs;
                sudoku.addClues(
                    regions.length,
                    solve,
                    ruleFlags,
                    Display.line.displayIncreaseMarginRule,
                    false,
                    areForced,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );

                outsideRegs = [];
                for (let i = 0; i < diagonalRegions.length; i++) {
                    outsideRegs.push(diagonalRegions[i].slice(0, 3));
                }
                diagonalRegions = outsideRegs;
                sudoku.addClues(
                    diagonalRegions.length,
                    Solve.line.outside.solveDigitsRepeat,
                    ruleFlags,
                    Display.line.displayIncreaseMarginRule,
                    false,
                    areForced,
                    diagonalRegions,
                    true,
                    null,
                    null,
                    removePriority
                );
                break;
            case "firstSeenEven":
            case "secondSeenEven":
            case "firstSeenOdd":
            case "secondSeenOdd":
            case "firstSeenEvenOrFirstOdd":
            case "secondSeenEvenOrSecondOdd":
            case "firstSeenEvenFirstOdd":
            case "firstSeenEvenSecondOdd":
            case "secondSeenEvenFirstOdd":
            case "secondSeenEvenSecondOdd":
            case "secondSeenSameParity":
            case "firstSeenOtherParity":
            case "secondSeenOtherParity":
                if (hasHintPos) {
                    throw `AddBasicOutsideRuleError: ${rule} can't have a hintPos`;
                }
                solve = digitsRepeatInNormalRegions ? Solve.line[rule].solveDigitsRepeat : Solve.line[rule].solve;
                sudoku.addClues(
                    regions.length,
                    solve,
                    ruleFlags,
                    Display.line.firstSeenVariant.display,
                    false,
                    areForced,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                // DOESN'T WORK WITH DIAGONAL REGIONS
                diagonalRegions = [];
                diagonalHintPos = [];
                break;
            case "childSudoku":
            case "neighbors":
            case "neighbors2":
            case "neighbors3":
            case "neighbors4":
            case "neighbors5":
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.line[rule].solve,
                    Solve.line[rule].solveDigitsRepeat,
                    ruleFlags,
                    Display.line.displayIncreaseMarginRule,
                    false,
                    areForced,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.line[rule].solve,
                    Solve.line[rule].solveDigitsRepeat,
                    ruleFlags,
                    Display.line.displayIncreaseMarginRule,
                    false,
                    areForced,
                    diagonalRegions,
                    true,
                    null,
                    null,
                    removePriority
                );
                break;
            default:
                throw "Invalid OutsideRuleType: " + rule;
        }
        if (noGivensInClueRegions) {
            for (let i = 0; i < regions.length; i++) {
                sudoku.updateBoardPreset("task", regions[i], 0);
            }
            for (let i = 0; i < diagonalRegions.length; i++) {
                sudoku.updateBoardPreset("task", diagonalRegions[i], 0);
            }
        }
        return sudoku;
    }

    public static addBasicInsideRule(
        sudoku: Sudoku,
        area: number[],
        height: number,
        width: number,
        normalRegions: number[][],
        rule: InsideRuleType,
        digitsRepeatInNormalRegions: boolean,
        noGivensInClueRegions: boolean,
        ruleFlags: number | null = null,
        removePriority: number | null = null,
    ): Sudoku {
        if (removePriority === null) {
            removePriority = 2;
        }
        let copy: Sudoku;
        let regions: number[][] = [];
        let solve: ClueSolve;
        let solveDigitsRepeat: ClueSolve;
        let display: ClueDisplay | null;
        let turnability: number;
        let min: number; let max: number; let count: number; let fillInPercent: number;
        let triesLeft;
        switch (rule) {
            case "evenOrOdd":
            case "evenAndOdd":
            case "even":
            case "odd":
                let isForced: boolean;
                if (rule === "evenOrOdd") {
                    solve = Solve.single.evenOdd.solve;
                } else if (rule === "evenAndOdd") {
                    solve = Solve.single.evenOdd.solve;
                } else if (rule === "even") {
                    solve = Solve.single.even.solve;
                } else {
                    solve = Solve.single.odd.solve;
                }
                for (let i = 0; i < area.length; i++) {
                    sudoku.addClue(
                        solve,
                        ruleFlags,
                        Display.single[rule].display,
                        false,
                        rule === "evenOrOdd",
                        [area[i]],
                        true,
                        null,
                        null,
                        removePriority
                    );
                }
                regions = [area];
                break;
            case "lowerEstimate":
            case "upperEstimate":
                for (let i = 0; i < area.length; i++) {
                    sudoku.addClue(
                        Solve.single[rule].solve,
                        ruleFlags,
                        Display.single.lowerUpperEstimate.display,
                        false,
                        false,
                        [area[i]],
                        true,
                        null,
                        null,
                        removePriority
                    );
                }
                regions = [area];
                break;
            case "antiferz":
            case "antiking":
            case "antiknight":
            case "anticamel":
            case "antignu":
            case "antielephant":
            case "antikangaroo":
            case "antigiraffe":
            case "antizebra":
            case "antibison":
            case "antiantelope":
            case "antiwizard":
                let variant = rule.slice(4);
                regions = RegionUtils.getPairsForVariantForArea(area, sudoku.width, RegionUtils.PAIR_VARIANTS[variant]);
                SudokuUtils.addAntiRulePairs(
                    sudoku, normalRegions, digitsRepeatInNormalRegions,
                    Solve.pair.anti.solve,
                    regions
                );
                break;
            case "antiAntiknight":
                RegionUtils.ANTI_ANTIKNIGHT_LINES.forEach(line => {
                    regions = RegionUtils.getUnsortedRegionsForArea(area, sudoku.width, line).concat(regions);
                });
                sudoku.addSameCluesDiffRegions(
                    Solve.line.antianti.solve,
                    ruleFlags,
                    null,
                    true,
                    true,
                    regions
                );
                break;
            case "disparity":
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                let outlinedRegions: number[][] = [];
                for (let i = 0; i < sudoku.clues.length; i++) {
                    if (sudoku.clues[i]._display === Display.region.normal.display) {
                        outlinedRegions.push(sudoku.clues[i].region);
                    }
                }

                let disparityRegions: number[][] = [];
                for (let i = 0; i < regions.length; i++) {
                    let region = regions[i];
                    let isInRegs: [number[], number[]] = [[], []];
                    for (let j = 0; j < 2; j++) {
                        for (let k = 0; k < outlinedRegions.length; k++) {
                            if (outlinedRegions[k].indexOf(region[j]) !== -1) {
                                isInRegs[j].push(k);
                            }
                        }
                    }
                    let areAcrossBoldLine = true;
                    if (isInRegs[0].length === isInRegs[1].length) {
                        let areSame = true;
                        for (let j = 0; j < isInRegs[0].length; j++) {
                            if (isInRegs[0][j] !== isInRegs[1][j]) {
                                areSame = false;
                                break;
                            }
                        }
                        if (areSame) {
                            areAcrossBoldLine = false;
                        }
                    }
                    if (areAcrossBoldLine) {
                        disparityRegions.push(region);
                    }
                }

                regions = disparityRegions;
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.disparity.solve,
                    ruleFlags,
                    null,
                    true,
                    true,
                    regions
                );
                sudoku.updateBuilderTries(200, 1, 200);
                Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                if ( !sudoku.hasSolution) {
                    console.log("  disparity pair addition was unsuccessful");
                    return copy;
                }
                break;
            case "nonconsecutive":
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                solve = digitsRepeatInNormalRegions ? Solve.pair.nonconsecutive.solveDigitsRepeat : Solve.pair.nonconsecutive.solve;
                sudoku.addSameCluesDiffRegions(
                    solve,
                    ruleFlags,
                    null,
                    true,
                    true,
                    regions
                );
                break;
            case "consecutive":
            case "greaterThanConsecutive":
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                if (rule === "consecutive") {
                    solve = digitsRepeatInNormalRegions ? Solve.pair.consecutive.solveDigitsRepeat : Solve.pair.consecutive.solve;
                    display = Display.orthogonal.consecutive.display;
                } else {
                    solve = digitsRepeatInNormalRegions ? Solve.pair.greaterThanConsecutive.solveDigitsRepeat : Solve.pair.greaterThanConsecutive.solve;
                    display = Display.orthogonal.greaterThanConsecutive.display;
                }
                sudoku.addSameCluesDiffRegions(
                    solve,
                    ruleFlags,
                    display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "greaterThanOrEqual":
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Solve.pair.greaterThanOrEqual.solve,
                    ruleFlags,
                    Display.orthogonal.greaterThanOrEqual.display,
                    false,
                    false,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                break;
            case "kropki":
            case "antikropki":
            case "fadedKropki":
            case "twoThreeKropki":
            case "doubleKropki":
            case "kropkiSquared":
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                solve = digitsRepeatInNormalRegions ? Solve.pair[rule].solveDigitsRepeat : Solve.pair[rule].solve;
                sudoku.addSameCluesDiffRegions(
                    solve,
                    ruleFlags,
                    Display.orthogonal[rule].display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "XV":
            case "XVIXV":
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                solve = digitsRepeatInNormalRegions ? Solve.pair[rule].solveDigitsRepeat : Solve.pair[rule].solve;
                sudoku.addSameCluesDiffRegions(
                    solve,
                    ruleFlags,
                    Display.orthogonal[rule].display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "romanIntersection":
            case "sum":
            case "difference":
            case "sumOrDifference":
            case "sumThenDifference":
            case "product":
            case "quotient":
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                solve = digitsRepeatInNormalRegions ? Solve.pair[rule].solveDigitsRepeat : Solve.pair[rule].solve;
                sudoku.addSameCluesDiffRegions(
                    solve,
                    ruleFlags,
                    Display.orthogonal[rule].display,
                    false,
                    false,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                break;
            case "plusMinusLine":
                let plusNeighbors = RegionUtils.getNeighborsForIdsOfArea(area, sudoku.width, true, RegionUtils.UP | RegionUtils.DOWN);
                let minusNeighbors = RegionUtils.getNeighborsForIdsOfArea(area, sudoku.width, true, RegionUtils.RIGHT | RegionUtils.LEFT);
                let correctedPlus = [];
                for (let i = 0; i < plusNeighbors.length; i++) {
                    if (plusNeighbors[i].length === 3) {
                        correctedPlus.push(plusNeighbors[i]);
                    }
                }
                let correctedMinus = [];
                for (let i = 0; i < minusNeighbors.length; i++) {
                    if (minusNeighbors[i].length === 3) {
                        correctedMinus.push(minusNeighbors[i]);
                    }
                }
                regions = correctedPlus.concat(correctedMinus);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.pair.plusLine.solve,
                    Solve.pair.plusLine.solveDigitsRepeat,
                    ruleFlags,
                    Display.orthogonal.plusMinusLine.displayPlus,
                    false,
                    true,
                    correctedPlus,
                    true
                );
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.pair.minusLine.solve,
                    Solve.pair.minusLine.solveDigitsRepeat,
                    ruleFlags,
                    Display.orthogonal.plusMinusLine.displayMinus,
                    false,
                    true,
                    correctedMinus,
                    true
                );
                break;
            case "square":
            case "prime":
            case "squarePrime":
                solve = digitsRepeatInNormalRegions ? Solve.pair[rule].solveDigitsRepeat : Solve.pair[rule].solve;
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    solve,
                    ruleFlags,
                    Display.orthogonal.squarePrime.display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "makodoku":
                regions = RegionUtils.getNeighborPairsForArea(area, sudoku.width);
                solve = digitsRepeatInNormalRegions ? Solve.pair.makodoku.solveDigitsRepeat : Solve.pair.makodoku.solve
                sudoku.addSameCluesDiffRegions(
                    solve,
                    ruleFlags,
                    Display.orthogonal.makodoku.display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "quadruple":
                regions = RegionUtils.getQuadsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Solve.quad.quadruple.solve,
                    ruleFlags,
                    Display.quad.quadruple.display,
                    false,
                    false,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                break;
            case "quadro":
                regions = RegionUtils.getQuadsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Solve.quad.quadro.solve,
                    ruleFlags,
                    null,
                    true,
                    true,
                    regions
                );
                break;
            case "fullOrHalf":
                regions = RegionUtils.getQuadsForArea(area, sudoku.width);
                sudoku.addSameCluesDiffRegions(
                    Solve.quad.fullOrHalf.solve,
                    ruleFlags,
                    Display.quad.fullOrHalf.display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "groupSum":
                regions = RegionUtils.getQuadsForArea(area, sudoku.width);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.quad.groupSum.solve,
                    Solve.quad.groupSum.solveDigitsRepeat,
                    ruleFlags,
                    Display.quad.groupSum.display,
                    false,
                    false,
                    regions,
                    true,
                    null,
                    null,
                    removePriority
                );
                break;
            case "quadSum":
            case "clockface":
                regions = RegionUtils.getQuadsForArea(area, sudoku.width);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.quad[rule].solve,
                    Solve.quad[rule].solveDigitsRepeat,
                    ruleFlags,
                    Display.quad[rule].display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "productInASquare":
                min = Math.min((height - 1) * (width - 1), Math.ceil(area.length * 0.05));
                max = Math.min((height - 1) * (width - 1), Math.ceil(area.length * 0.13));
                let minBlackDotsCount = Math.floor(Math.random() * (max - min + 1)) + min;

                regions = RegionUtils.getQuadsForArea(area, sudoku.width);

                sudoku.updateBuilderTries(10, 1, 10);
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    triesLeft--;
                    if (Math.random() < 0.1) {
                        minBlackDotsCount = Math.floor(Math.random() * (max - min + 1)) + min;
                    }

                    let forcedBlackDotRegs: number[][] = [];
                    let defaultRegs: number[][] = [];
                    let blackDotsLeft = minBlackDotsCount;
                    let dotsLeft = regions.length;
                    for (let i = 0; i < regions.length; i++) {
                        if (Math.random() < blackDotsLeft / dotsLeft) {
                            forcedBlackDotRegs.push(regions[i]);
                            blackDotsLeft--;
                        } else {
                            defaultRegs.push(regions[i]);
                        }
                        dotsLeft--;
                    }
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                        Solve.quad[rule].solve,
                        Solve.quad[rule].solveDigitsRepeat,
                        ruleFlags,
                        Display.quad[rule].display,
                        false,
                        true,
                        defaultRegs,
                        true
                    );
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                        Solve.quad[rule].solve,
                        Solve.quad[rule].solveDigitsRepeat,
                        ruleFlags,
                        Display.quad[rule].display,
                        true,
                        true,
                        forcedBlackDotRegs,
                        true,
                        null,
                        [1]
                    );
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                }
                if ( !sudoku.hasSolution) {
                    console.log("  productInASquare blackDot creation was unsuccessful");
                    return copy;
                }
                break;
            case "diagonal":
                if (height === width) {
                    regions = RegionUtils.getDiagonalsByDirections(area[0], sudoku.width, height, width);
                } else {
                    regions = RegionUtils.getDiagonalsByDirections(area[0], sudoku.width, height, width, RegionUtils.ALL_DIRS_DIAGONAL);
                }
                sudoku.addSameCluesDiffRegions(
                    Solve.region.normal.solve,
                    ruleFlags,
                    Display.line.diagonal.display,
                    true,
                    true,
                    regions
                );
                break;
            case "palindrome":
                min = Math.min(4, area.length);
                max = Math.min(Math.floor(3 * Math.sqrt(area.length)), Math.floor(area.length / 4));
                count = Math.floor(Math.random()*Math.ceil(area.length / 25)) + 1;

                sudoku.updateBuilderTries(5, 2, 10);
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
                sudoku.hasTask = false;
                copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    regions = RegionUtils.getPalindromeLinesForArea(area, sudoku.width, normalRegions, min, max, count);
                    for (let i = 0; i < regions.length; i++) {
                        sudoku.addClue(
                            Solve.line.palindrome.solve,
                            ruleFlags,
                            regions[i].length > 8 ? Display.line.palindrome.displayNumbered : Display.line.palindrome.display,
                            true,
                            true,
                            regions[i]
                        );
                    }
                    if (regions.length > 0) {
                        if (noGivensInClueRegions) { // important
                            for (let i = 0; i < regions.length; i++) {
                                sudoku.updateBoardPreset("task", regions[i], 0);
                            }
                        }
                        Builder.build(sudoku);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasTask) {
                    console.log("  palindrome line creation was unsuccessful");
                    return copy;
                }
                break;
            case "arithmeticSequence":
            case "geometricSequence":
                turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
                min = Math.min(3, area.length);
                if (rule === "arithmeticSequence") {
                    max = Math.ceil(Math.sqrt(area.length) * 2/3);
                    count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2.5);
                } else {
                    max = Math.floor(Math.log2(area.length**0.5)) + 1;
                    count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2.5);
                }
                if (min > max) {
                    max = min;
                }
                if (area.length * 2 / 3 < count * min) {
                    count = Math.floor((area.length * 2 / 3) / min);
                }

                sudoku.updateBuilderTries(5, 2, 10);
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 20);
                sudoku.hasTask = false;
                copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
                    if (regions.length > 0) {
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                            Solve.line[rule].solve,
                            Solve.line[rule].solveDigitsRepeat,
                            ruleFlags,
                            Display.line.sequence.display,
                            true,
                            true,
                            regions
                        );
                        Builder.build(sudoku);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasTask) {
                    console.log(`  ${rule} line creation was unsuccessful`);
                    return copy;
                }
                break;
            case "consecutiveLine":
                turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
                min = Math.min(4, area.length);
                max = Math.min(Math.floor(3 * Math.sqrt(area.length)), Math.floor(area.length / 4));
                count = Math.floor(Math.random()*Math.ceil(area.length / 25)) + 1;

                sudoku.updateBuilderTries(5, 1, 5);
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
                    let pairs = [];
                    for (let i = 0; i < regions.length; i++) {
                        for (let j = 0; j < regions[i].length - 1; j++) {
                            pairs.push([regions[i][j], regions[i][j + 1]]);
                        }
                    }
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku, normalRegions, false, true,
                        Solve.pair.consecutive.solve,
                        Solve.pair.consecutive.solveDigitsRepeat,
                        ruleFlags,
                        null,
                        true,
                        true,
                        pairs,
                        true,
                        null,
                        [1]
                    );
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                    triesLeft--;
                }
                if ( !sudoku.hasSolution) {
                    console.log("  consecutiveLine line creation was unsuccessful");
                    return copy;
                }
                for (let i = 0; i < regions.length; i++) {
                    sudoku.addCustomDisplay(Display.line.sequence.display, regions[i]);
                }
                break;
            case "thermometer":
            case "thermometerUnoriented":
            case "upAndDown":
                turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
                min = Math.min(3, area.length);
                max = Math.ceil(area.length**0.25 * 2);
                count = Math.floor(Math.random() * 3) + Math.floor(area.length**0.5 / 2);

                sudoku.updateBuilderTries(5, 2, 10);
                triesLeft = Math.floor((1.6)**(area.length**0.5)) + 10 * area.length;
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    if (Math.random() < 0.1) {
                        count = Math.floor(Math.random() * 3) + Math.floor(area.length**0.5 / 2);
                    }
                    regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
                    if (regions.length > 0) {
                        sudoku.addSameCluesDiffRegions(
                            Solve.line[rule].solve,
                            ruleFlags,
                            Display.line[rule].display,
                            true,
                            true,
                            regions
                        );
                        Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasSolution) {
                    console.log(`  ${rule} line creation was unsuccessful`);
                    return copy;
                }
                break;
            case "skyscraperArrow":
            case "sumArrow":
            case "meanArrow":
                turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
                if (rule === "skyscraperArrow") {
                    min = Math.min(4, area.length);
                } else {
                    min = Math.min(3, area.length);
                }
                max = Math.ceil(area.length**0.25 * 2);
                count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2);

                sudoku.updateBuilderTries(5, 2, 10);
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 100);
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    if (Math.random() < 0.1) {
                        count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2);
                    }
                    regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
                    for (let i = 0; i < regions.length; i++) {
                        let sumRegion = ArrayUtils.deepcopy(regions[i]);
                        let sumPos = sumRegion.shift();
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                            Solve.line[rule].solve,
                            Solve.line[rule].solveDigitsRepeat,
                            ruleFlags,
                            Display.line[rule].display,
                            true,
                            true,
                            [sumRegion],
                            true,
                            sumPos
                        );
                    }
                    if (regions.length > 0) {
                        Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasSolution) {
                    console.log(`  ${rule} line creation was unsuccessful`);
                    return copy;
                }
                break;
            case "countTheEvenOnes":
            case "countTheOddOnes":
            case "countDifferentOnes":
                turnability = RegionUtils.TURNABILITY.all & ~RegionUtils.TURNABILITY._135;
                min = Math.min(3, area.length);
                max = Math.ceil(area.length**0.25 * 2.2);
                count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2);

                sudoku.updateBuilderTries(5, 2, 10);
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 100);
                sudoku.hasTask = false;
                copy = sudoku.deepcopy();
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    if (Math.random() < 0.1) {
                        count = Math.floor(Math.random() * 3) + Math.ceil(area.length**0.5 / 2);
                    }
                    regions = RegionUtils.getLinesForArea(area, sudoku.width, turnability, min, max, count);
                    for (let i = 0; i < regions.length; i++) {
                        let sumRegion = ArrayUtils.deepcopy(regions[i]);
                        let sumPos = sumRegion.shift();
                        if (rule === "countDifferentOnes") {
                            SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                                sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                                Solve.line.countDifferentOnes.solve,
                                Solve.line.countDifferentOnes.solveDigitsRepeat,
                                ruleFlags,
                                Display.line.countDifferentOnes.display,
                                true,
                                true,
                                [sumRegion],
                                true,
                                sumPos
                            );
                        } else {
                            sudoku.addClue(
                                Solve.line[rule].solve,
                                ruleFlags,
                                Display.line.countTheParityOnes.display,
                                true,
                                true,
                                sumRegion,
                                true,
                                sumPos
                            );
                        }
                    }
                    if (regions.length > 0) {
                        if (noGivensInClueRegions) {
                            for (let i = 0; i < regions.length; i++) {
                                sudoku.updateBoardPreset("task", regions[i], 0);
                            }
                        }
                        Builder.build(sudoku);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasTask) {
                    console.log(`  ${rule} line creation was unsuccessful`);
                    return copy;
                }
                break;
            case "japaneseArrowDiagonal":
            case "japaneseArrowAllDirs":
                if (rule === "japaneseArrowDiagonal") {
                    regions = RegionUtils.getRaysForArea(area, sudoku.width, RegionUtils.ALL_DIRS_DIAGONAL);
                } else {
                    regions = RegionUtils.getRaysForArea(area, sudoku.width, RegionUtils.ALL_DIRS_8);
                }
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.line.japaneseArrow.solve,
                    Solve.line.japaneseArrow.solveDigitsRepeat,
                    ruleFlags,
                    Display.line.japaneseArrow.displaySmallArrow,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "detection":
                regions = RegionUtils.getRaysForArea(area, sudoku.width, RegionUtils.ALL_DIRS_DIAGONAL);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.line.detection.solve,
                    Solve.line.detection.solveDigitsRepeat,
                    ruleFlags,
                    Display.line.detection.display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "pointToSmallest":
            case "pointToBiggest":
                regions = RegionUtils.getRaysForArea(area, sudoku.width, RegionUtils.ALL_DIRS_4);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.line[rule].solve,
                    Solve.line[rule].solveDigitsRepeat,
                    ruleFlags,
                    Display.line.pointToSmallestBiggest.display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "countNeighbors":
                let circleNeighbors = RegionUtils.getNeighborsForIdsOfArea(area, sudoku.width, true, RegionUtils.ALL_DIRS_8);
                let crossNeighbors = RegionUtils.getNeighborsForIdsOfArea(area, sudoku.width, true, RegionUtils.ALL_DIRS_DIAGONAL);
                regions = circleNeighbors.concat(crossNeighbors);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.region.countNeighbors.solve,
                    Solve.region.countNeighbors.solveDigitsRepeat,
                    ruleFlags,
                    Display.region.countNeighbors.displayCircle,
                    false,
                    true,
                    circleNeighbors,
                    true
                );
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.region.countNeighbors.solve,
                    Solve.region.countNeighbors.solveDigitsRepeat,
                    ruleFlags,
                    Display.region.countNeighbors.displayCross,
                    false,
                    true,
                    crossNeighbors,
                    true
                );
                break;
            case "mines":
                regions = RegionUtils.getNeighborsForIdsOfArea(area, sudoku.width, true, RegionUtils.ALL_DIRS_8);
                SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                    sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                    Solve.region.mines.solve,
                    Solve.region.mines.solveDigitsRepeat,
                    ruleFlags,
                    Display.region.mines.display,
                    false,
                    true,
                    regions,
                    true
                );
                break;
            case "fortress":
                sudoku.updateBuilderTries(5, 2, 10);
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 2) + 1;
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    triesLeft--;
                    sudoku = copy.deepcopy();
                    let fortressArea: number[] | null;
                    let fortressPairs: [number, number][] | null;
                    [fortressPairs, fortressArea] = RegionUtils.getFortressForArea(area, sudoku.width, 0.4);
                    if (fortressPairs === null || fortressArea === null) {
                        continue;
                    }
                    sudoku.addCustomDisplay(Display.region.normal.displayGreyBackground, fortressArea);
                    sudoku.addSameCluesDiffRegions(
                        Solve.pair.greaterThanOrEqual.solve,
                        ruleFlags,
                        null,
                        true,
                        true,
                        fortressPairs,
                        true,
                        null,
                        [1]
                    );
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                }
                if ( !sudoku.hasSolution) {
                    console.log("  fortress creation was unsuccessful");
                    return copy;
                }
                break;
            case "differencePyramid":
            case "sumOrDifferencePyramid":
            case "sumThenDifferencePyramid":
                if (rule === "differencePyramid") {
                    solve = Solve.pair.difference.solve;
                    solveDigitsRepeat = Solve.pair.difference.solveDigitsRepeat;
                } else if (rule === "sumOrDifferencePyramid") {
                    solve = Solve.pair.sumOrDifference.solve;
                    solveDigitsRepeat = Solve.pair.sumOrDifference.solveDigitsRepeat;
                } else {
                    solve = Solve.pair.sumThenDifference.solve;
                    solveDigitsRepeat = Solve.pair.sumThenDifference.solveDigitsRepeat;
                }
                count = Math.floor(Math.random() * Math.floor(area.length**0.27)) + 1;
                max = Math.max(2, Math.floor(Math.min(height, width) / 2));
                min = count === 1 ? Math.ceil((2 + max) / 2) : 2;

                let pyramidTriples: number[][];
                let pyramidHints: number[] = [];
                sudoku.updateBuilderTries(50, 2, 100);
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    triesLeft--;
                    pyramidTriples = RegionUtils.getPyramidsForArea(area, sudoku.width, min, max, count, RegionUtils.ALL_DIRS_8);
                    pyramidHints = [];
                    for (let i = 0; i < pyramidTriples.length; i++) {
                        pyramidHints.push(pyramidTriples[i].shift()!);
                    }
                    regions = pyramidTriples;
                    SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                        sudoku, normalRegions, digitsRepeatInNormalRegions, true,
                        solve,
                        solveDigitsRepeat,
                        ruleFlags,
                        Display.orthogonal.pyramidPair.display,
                        true,
                        true,
                        regions,
                        true,
                        pyramidHints
                    )
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                }
                if ( !sudoku.hasSolution) {
                    console.log("  pyramid creation was unsuccessful");
                    return copy;
                }
                if (noGivensInClueRegions) {
                    sudoku.updateBoardPreset("task", pyramidHints, 0);
                }
                break;
            case "offset":
                sudoku.updateBuilderTries(30, 1, 30);
                triesLeft = Math.floor((1.8)**(area.length**0.5) * 10);
                fillInPercent = 1 / area.length**0.5;
                if (area.length > 40) {
                    sudoku.updateBuilderTries(50, 1, 50);
                    fillInPercent = 1 / area.length**0.7;
                }
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    regions = RegionUtils.getOffsetRegionsForArea(area, sudoku.width, fillInPercent);
                    sudoku.addSameCluesDiffRegions(
                        Solve.line.offset.solve,
                        ruleFlags,
                        Display.line.offset.display,
                        true,
                        true,
                        regions
                    );
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                    triesLeft--;
                }
                if ( !sudoku.hasSolution) {
                    console.log("  offset region creation was unsuccessful");
                    return copy;
                }
                if (noGivensInClueRegions) {
                    noGivensInClueRegions = false;
                    for (let i = 0; i < regions.length; i++) {
                        sudoku.updateBoardPreset("task", [regions[i][0]], 0);
                    }
                }
                break;
            case "extraRegion":
                min = Math.min(height, width);
                max = Math.max(height, width);
                let minFill = 0.1;
                let maxFill = 1.05;
                fillInPercent = Math.random() * (maxFill - minFill) + minFill;

                sudoku.updateBuilderTries(5, 2, 10);
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    if (Math.random() < 0.02) {
                        fillInPercent = Math.random() * (maxFill - minFill) + minFill;
                    }
                    sudoku = copy.deepcopy();
                    triesLeft--;

                    regions = RegionUtils.getExtraRegionsForArea(area, sudoku.width, normalRegions, min, max, fillInPercent, false);

                    sudoku.addSameCluesDiffRegions(
                        Solve.region.normal.solve,
                        ruleFlags,
                        Display.region.extraRegion.display,
                        true,
                        true,
                        regions
                    )
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                }
                if ( !sudoku.hasSolution) {
                    console.log("  extraRegion region creation was unsuccessful");
                    return copy;
                }
                break;
            case "clone":
                let cloneMaxHeight = Math.floor(height**0.5 + 1);
                let cloneMaxWidth = Math.floor(width**0.5 + 1);
                min = Math.min(2, cloneMaxHeight * cloneMaxWidth);
                max = Math.ceil(cloneMaxHeight * cloneMaxWidth / 2);
                fillInPercent = 0.1;
                let minCloneCount = Math.floor(area.length * fillInPercent / ((min + max) / 2));
                fillInPercent = 0.25;
                let maxCloneCount = Math.floor(area.length * fillInPercent / ((min + max) / 2));
                count = Math.floor(Math.random() * (maxCloneCount - minCloneCount + 1)) + minCloneCount;
                if (count===0) {
                    count = 1;
                }

                sudoku.updateBuilderTries(10, 2, 20);
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 10) + 10 * area.length;
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    triesLeft--;

                    let clonePairs = RegionUtils.getClonePairsForArea(area, sudoku.width, normalRegions, cloneMaxHeight, cloneMaxWidth, min, max, count);
                    regions = [];
                    for (let i = 0; i < clonePairs.length; i++) {
                        regions.push(clonePairs[i][0].concat(clonePairs[i][1]));
                    }

                    sudoku.addSameCluesDiffRegions(
                        Solve.region.clone.solve,
                        ruleFlags,
                        Display.region.clone.display,
                        true,
                        true,
                        regions
                    );
                    Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                }
                if ( !sudoku.hasSolution) {
                    console.log("  clone region creation was unsuccessful");
                    return copy;
                }
                break;
            case "killer":
            case "killerRepeat":
                sudoku.updateBuilderTries(5, 2, 10);
                if (noGivensInClueRegions) {
                    sudoku.updateBuilderTries(5, 1, 5);
                }
                sudoku.hasTask = false;
                copy = sudoku.deepcopy();
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 10);
                while ( !sudoku.hasTask && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    if (noGivensInClueRegions) {
                        sudoku.updateBoardPreset("task", area, 0);
                    }
                    let killerRegions = RegionUtils.getKillerRegionsForArea(area, sudoku.width, Math.min(2, area.length), Math.ceil(area.length**(0.4)));
                    if (killerRegions !== null) {
                        regions = killerRegions;
                        SudokuUtils.addOptimisedCluesWithRepeatableDigits(
                            sudoku, normalRegions, digitsRepeatInNormalRegions, rule === "killerRepeat",
                            Solve.region.killer.solve,
                            Solve.region.killer.solveDigitsRepeat,
                            ruleFlags,
                            Display.region.killer.display,
                            false,
                            true,
                            regions,
                            true
                        );
                        Builder.build(sudoku);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasTask) {
                    console.log("  killer region creation was unsuccessful");
                    return copy;
                }
                break;
            case "renban":
                min = Math.min(3, area.length);
                max = Math.ceil(area.length**(0.4));
                min = Math.min(min, max);
                count = area.length < 30 ? 1 : Math.floor(area.length**0.25);

                sudoku.updateBuilderTries(5, 2, 10);
                triesLeft = Math.floor((1.6)**(area.length**0.5) * 4);
                sudoku.hasSolution = false;
                copy = sudoku.deepcopy();
                while ( !sudoku.hasSolution && triesLeft > 0) {
                    sudoku = copy.deepcopy();
                    let renbanRegions = RegionUtils.getRenbanRegionsForArea(area, sudoku.width, min, max, count, false);
                    if (renbanRegions !== null) {
                        regions = renbanRegions;
                        sudoku.addSameCluesDiffRegions(
                            Solve.region.renban.solve,
                            ruleFlags,
                            Display.region.renban.displayGreyBackground,
                            true,
                            true,
                            regions
                        );
                        Builder.build(sudoku, Builder.flags.BUILD_ONLY_SOLUTION);
                    }
                    triesLeft--;
                }
                if ( !sudoku.hasSolution) {
                    console.log("  renban region creation was unsuccessful");
                    return copy;
                }
                break;
            default:
                throw "Invalid rule type:" + rule;
        }
        if (noGivensInClueRegions) {
            for (let i = 0; i < regions.length; i++) {
                sudoku.updateBoardPreset("task", regions[i], 0);
            }
        }
        return sudoku;
    }

    public static getRenderMargins(sudoku: Sudoku): [number, number, number, number] {
        let displayFunction: ClueDisplay = Rule.INCREASES_MARGIN_DISPLAY_FUNCTION;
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

    public static getRenderMarginsForRules(sudoku: Sudoku, rules: BasicRuleType[]): [number, number, number, number] {
        let margins: [number, number, number, number] = [0, 0, 0, 0];
        let hasIncreaseMarginRule = false;
        for (let i = 0; i < rules.length; i++) {
            if (Rule.INCREASE_MARGIN_RULES.indexOf(rules[i]) !== -1) {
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

        solves: ClueSolve[] | ClueSolve,
        ruleFlagss: (number | null)[] | (number | null),
        displays: (ClueDisplay | null)[] | ClueDisplay | null,
        areDefault: boolean[] | boolean,
        areForced: boolean[] | boolean,
        haveHint: boolean[] | boolean = false,
        hintPoss: (number | null)[] | (number | null) = null,
        defaultHintValuess: (number[] | null)[] | (number[] | null) = null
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

            newSudoku.addClues(
                regions.length,
                solves,
                ruleFlagss,
                displays,
                areDefault,
                areForced,
                regions,
                haveHint,
                hintPoss,
                defaultHintValuess
            );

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

        solves: ClueSolve[] | ClueSolve,
        ruleFlagss: (number | null)[] | (number | null),
        displays: (ClueDisplay | null)[] | ClueDisplay | null,
        areDefault: boolean[] | boolean,
        areForced: boolean[] | boolean,
        haveHint: boolean[] | boolean = false,
        hintPoss: (number | null)[] | (number | null) = null,
        defaultHintValuess: (number[] | null)[] | (number[] | null) = null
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

            newSudoku.addClues(
                regions.length,
                solves,
                ruleFlagss,
                displays,
                areDefault,
                areForced,
                regions,
                haveHint,
                hintPoss,
                defaultHintValuess
            );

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

            newSudoku.addClues(
                regions.length,
                Solve.region.normal.solve,
                ruleFlags,
                Display.region.normal.display,
                true,
                true,
                regions
            );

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
            sudoku.addSameCluesDiffRegions(
                solve,
                null,
                null,
                true,
                true,
                pairs,
                false,
                null,
                null
            );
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
                    sudoku.addClue(
                        solve,
                        null,
                        null,
                        true,
                        true,
                        pair,
                        false,
                        null,
                        null
                    );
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
    public static addOptimisedCluesWithRepeatableDigits(
        sudoku: Sudoku,
        normalRegions: number[][], // regions where there is Solve.region.normal.solve
        digitsRepeatInNormalRegions: boolean, // do digits repeat in normal regions?
        digitsRepeat: boolean, // do digits repeat in regions?
        solve: ClueSolve,
        solveDigitsRepeat: ClueSolve,

        ruleFlagss: (number | null)[] | (number | null),
        displays: (ClueDisplay | null)[] | ClueDisplay | null,
        areDefault: boolean[] | boolean,
        areForced: boolean[] | boolean,
        regions: number[][],
        haveHint: boolean[] | boolean = false,
        hintPoss: (number | null)[] | (number | null) = null,
        defaultHintValuess: (number[] | null)[] | (number[] | null) = null,
        removePriorities: (number | null)[] | (number | null) = null,
    ): Sudoku {
        if (digitsRepeatInNormalRegions) {
            for (let i = 0; i < regions.length; i++) {
                let isDefault = Array.isArray(areDefault) ? areDefault[i] : areDefault;
                if ( !digitsRepeat && !isDefault) {
                    sudoku.addClue(
                        Solve.region.normal.solve,
                        null,
                        null,
                        true,
                        true,
                        regions[i]
                    );
                }
            }
            sudoku.addClues(
                regions.length,
                digitsRepeat ? solveDigitsRepeat : solve,
                ruleFlagss,
                displays,
                areDefault,
                areForced,
                regions,
                haveHint,
                hintPoss,
                defaultHintValuess,
                removePriorities
            );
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
                let isDefault = Array.isArray(areDefault) ? areDefault[i] : areDefault;
                if ( !digitsRepeat && !isSubregion && !isDefault) {
                    sudoku.addClue(
                        Solve.region.normal.solve,
                        null,
                        null,
                        true,
                        true,
                        regions[i]
                    );
                }
            }
            sudoku.addClues(
                regions.length,
                solves,
                ruleFlagss,
                displays,
                areDefault,
                areForced,
                regions,
                haveHint,
                hintPoss,
                defaultHintValuess,
                removePriorities
            );
        }
        return sudoku;
    }

}