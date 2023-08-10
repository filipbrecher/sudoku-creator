class Solve {
    public static doNothing(flags: number, binaries: number[], maxBinary: number, hint: number[] | null = null): null {
        return null;
    }

    public static region = {
        normal: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                RegionRule.normal.solve(flags, binaries, fullBinary);
            },
        },
        clone: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                RegionRule.clone.solve(binaries);
            },
        },
        killer: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.killer.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.killer.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        starProduct: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.starProduct.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.starProduct.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        renban: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                RegionRule.renban.solve(binaries);
            },
        },
        countNeighbors: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.japaneseArrow.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.japaneseArrow.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        offset: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                RegionRule.offset.solve(binaries, fullBinary);
            },
        },
    }

    public static line = {
        skyscraper: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.skyscraper.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.skyscraper.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        skyscraperVisible: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.skyscraperVisible.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.skyscraperVisible.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        skyscraperFirstHidden: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.skyscraperFirstHidden.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.skyscraperFirstHidden.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        xSkyscraperVisible: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.xSkyscraperVisible.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.xSkyscraperVisible.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        outsideSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.killer.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.killer.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        xSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.xSum.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.xSum.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        evenOddSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.evenOddSum.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.evenOddSum.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        sandwich: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.sandwich.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.sandwich.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        rossini: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.rossini.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.rossini.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        xPositionValue: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.xPositionValue.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.xPositionValue.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        nextToSmallest: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.nextToSmallBig.solve(binaries, fullBinary, hint, solveType, false, true);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.nextToSmallBig.solve(binaries, fullBinary, hint, solveType, true, true);
            },
        },
        nextToBiggest: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.nextToSmallBig.solve(binaries, fullBinary, hint, solveType, false, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.nextToSmallBig.solve(binaries, fullBinary, hint, solveType, true, false);
            },
        },
        outside: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.outside.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.outside.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        firstSeenEven: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1], [2]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1], [2]);
            },
        },
        secondSeenEven: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [2]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [2]);
            },
        },
        firstSeenOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1], [1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1], [1]);
            },
        },
        secondSeenOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [1]);
            },
        },
        firstSeenEvenOrFirstOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1], [0]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1], [0]);
            },
        },
        secondSeenEvenOrSecondOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [0]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [0]);
            },
        },
        firstSeenEvenFirstOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1, 1], [2, 1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1, 1], [2, 1]);
            },
        },
        firstSeenEvenSecondOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1, 2], [2, 1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1, 2], [2, 1]);
            },
        },
        secondSeenEvenFirstOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2, 1], [2, 1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2, 1], [2, 1]);
            },
        },
        secondSeenEvenSecondOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2, 2], [2, 1]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2, 2], [2, 1]);
            },
        },
        secondSeenSameParity: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [3]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [3]);
            },
        },
        firstSeenOtherParity: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1], [4]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1], [4]);
            },
        },
        secondSeenOtherParity: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [4]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [4]);
            },
        },

        palindrome: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.palindrome.solve(binaries);
            },
        },
        arithmeticSequence: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.arithmeticSequence.solve(binaries, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.arithmeticSequence.solve(binaries, true);
            },
        },
        geometricSequence: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.geometricSequence.solve(binaries, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.geometricSequence.solve(binaries, true);
            },
        },
        thermometer: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.thermometer.solve(binaries);
            },
        },
        upAndDown: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.upAndDown.solve(binaries);
            },
        },
        thermometerUnoriented: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                LineRule.thermometerUnoriented.solve(binaries);
            },
        },
        skyscraperArrow: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.skyscraper.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.skyscraper.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        sumArrow: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.killer.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.killer.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        countTheEvenOnes: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.countTheParityOnes.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        countTheOddOnes: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.countTheParityOnes.solve(binaries, fullBinary, hint, solveType, false);
            },
        },
        countDifferentOnes: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.countDifferentOnes.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.countDifferentOnes.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        japaneseArrow: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.japaneseArrow.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.japaneseArrow.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        detection: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.detection.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return LineRule.detection.solve(binaries, hint, solveType, true);
            },
        },
    }

    public static quad = {
        quadruple: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return QuadRule.quadruple.solve(binaries, hint, solveType);
            },
        },
        quadro: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                QuadRule.quadro.solve(binaries);
            },
        },
        fullOrHalf: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return QuadRule.fullOrHalf.solve(binaries, hint, solveType);
            },
        },
        groupSum: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.killer.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return RegionRule.killer.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        clockface: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return QuadRule.clockface.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return QuadRule.clockface.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
    }

    public static pair = {
        anti: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                PairRule.anti.solve(binaries);
            },
        },
        nonconsecutive: {
            solve(flags: number, binaries: number[], fullBinary: number): void {
                PairRule.nonconsecutive.solve(binaries, false);
            },
            // recommended with bruteforce
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number): void {
                PairRule.nonconsecutive.solve(binaries, true);
            },
        },
        consecutive: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.consecutive.solve(binaries, fullBinary, hint, solveType, false);
            },
            // recommended with bruteforce
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.consecutive.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        greaterThanConsecutive: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.greaterThanConsecutive.solve(binaries, fullBinary, hint, solveType, false);
            },
            // recommended with bruteforce
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.greaterThanConsecutive.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        greaterThanOrEqual: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.greaterThanOrEqual.solve(binaries, hint, solveType);
            },
        },
        kropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.kropki.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.kropki.solve(binaries, hint, solveType, true);
            },
        },
        fadedKropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.fadedKropki.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.fadedKropki.solve(binaries, hint, solveType, true);
            },
        },
        twoThreeKropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.twoThreeKropki.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.twoThreeKropki.solve(binaries, hint, solveType, true);
            },
        },
        doubleKropki: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.doubleKropki.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.doubleKropki.solve(binaries, hint, solveType, true);
            },
        },
        kropkiSquared: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.kropkiSquared.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.kropkiSquared.solve(binaries, hint, solveType, true);
            },
        },
        romanIntersection: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.romanIntersection.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.romanIntersection.solve(binaries, hint, solveType, true);
            },
        },
        XV: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.romanSum.solve(binaries, hint, solveType, false, [5, 10]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.romanSum.solve(binaries, hint, solveType, true, [5, 10]);
            },
        },
        XVIXV: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.romanSum.solve(binaries, hint, solveType, false, [6, 10, 15]);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.romanSum.solve(binaries, hint, solveType, true, [6, 10, 15]);
            },
        },
        sum: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.sum.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.sum.solve(binaries, hint, solveType, true);
            },
        },
        difference: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.difference.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.difference.solve(binaries, hint, solveType, true);
            },
        },
        sumOrDifference: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.sumOrDifference.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.sumOrDifference.solve(binaries, hint, solveType, true);
            },
        },
        sumThenDifference: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.sumThenDifference.solve(binaries, fullBinary, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.sumThenDifference.solve(binaries, fullBinary, hint, solveType, true);
            },
        },
        plusLine: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.plusMinusLine.solve(binaries, hint, solveType, false, true);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.plusMinusLine.solve(binaries, hint, solveType, true, true);
            },
        },
        minusLine: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.plusMinusLine.solve(binaries, hint, solveType, false, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.plusMinusLine.solve(binaries, hint, solveType, true, false);
            },
        },
        product: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.product.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.product.solve(binaries, hint, solveType, true);
            },
        },
        quotient: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.quotient.solve(binaries, hint, solveType, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.quotient.solve(binaries, hint, solveType, true);
            },
        },
        square: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.squarePrime.solve(binaries, hint, solveType, true, false, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.squarePrime.solve(binaries, hint, solveType, true, false, true);
            },
        },
        prime: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.squarePrime.solve(binaries, hint, solveType, false, true, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.squarePrime.solve(binaries, hint, solveType, false, true, true);
            },
        },
        squarePrime: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.squarePrime.solve(binaries, hint, solveType, true, true, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.squarePrime.solve(binaries, hint, solveType, true, true, true);
            },
        },
        makodoku5: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.makodoku.solve(binaries, hint, solveType, 5, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.makodoku.solve(binaries, hint, solveType, 5, true);
            },
        },
        makodoku6: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.makodoku.solve(binaries, hint, solveType, 6, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.makodoku.solve(binaries, hint, solveType, 6, true);
            },
        },
        makodoku9: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.makodoku.solve(binaries, hint, solveType, 9, false);
            },
            solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return PairRule.makodoku.solve(binaries, hint, solveType, 9, true);
            },
        },
    }

    public static single = {
        evenOdd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return SingleRule.evenOdd.solve(binaries, hint, solveType, true, true);
            }
        },
        even: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return SingleRule.evenOdd.solve(binaries, hint, solveType, true, false);
            }
        },
        odd: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return SingleRule.evenOdd.solve(binaries, hint, solveType, false, true);
            }
        },
        smallestGiven: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return SingleRule.smallestbiggestGiven.solve(binaries, fullBinary, hint, solveType, false);
            }
        },
        biggestGiven: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return SingleRule.smallestbiggestGiven.solve(binaries, fullBinary, hint, solveType, true);
            }
        },
        smallestGivenVariation: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return SingleRule.smallestbiggestGivenVariation.solve(binaries, fullBinary, hint, solveType, false);
            }
        },
        biggestGivenVariation: {
            solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                return SingleRule.smallestbiggestGivenVariation.solve(binaries, fullBinary, hint, solveType, true);
            }
        },
    }
}