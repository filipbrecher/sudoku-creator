class Rule {

    // CLUE WITH HINT
    public static IMPOSSIBLE = -1; // no possible solution
    private static VERIFY = 0; // is already solved
    private static GET_HINT = 1; // binaries are all known and there are no hint restrictions
    private static SOLVE_HINT = 2; // binaries are all known, and we have multiple hint values
    private static SOLVE_BINARIES = 3; // we know the hint and want to solve binaries
    private static SOLVE_ALL = 4; // we know some binaries and have multiple hint values


    // without 0, 1, 4, 9, 100, 361, 400, 441, 484, 576, 676, 784, 841, 900, 961, 1089, 1156, 1296, 1369, 1444,
    // 1600, 1681, 1764, 1849, 1936, 2209, 2304, 2401, 2500, 2601, 2704, 2809, 3025, 3136,
    private static NUMBER_SQUARES_3232: number[] = [
        16, 25, 36, 49, 64, 81, 121, 144, 169, 196, 225, 256, 289, 324, 529, 625, 729, 1024, 1225, 1521, 2025, 2116, 2916
    ];

    // without those that do repeat + 11
    private static PRIMES_3232: number[] = [
        13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,
        163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,
        317,331,419,421,431,521,523,613,617,619,631,719,727,811,821,823,827,829,911,919,929,1013,1019,1021,1031,1117,
        1123,1129,1213,1217,1223,1229,1231,1319,1321,1327,1423,1427,1429,1511,1523,1531,1613,1619,1621,1627,1721,1723,
        1811,1823,1831,1913,1931,2011,2017,2027,2029,2111,2113,2129,2131,2213,2221,2311,2411,2417,2423,2521,2531,2617,
        2621,2711,2713,2719,2729,2731,2819,2917,2927,3011,3019,3023,3119,3121,3217,3221,3229
    ];
    // without 2,3,5,7,337-409,433-509,541-607,641-709,733-809,839-907,937-1009,1033-1109,1151-1201,1237-1307,1361-1409,
    // 1433-1499,1543-1609,1637-1709,1733-1801,1847-1907,1933-2003,2039-2099,2137-2207,2237-2309,2333-2399,2437-2503,
    // 2539-2609,2633-2707,2741-2803,2833-2909,2939-3001,3037-3109,3137-3209,
    private static PRIMES_3232_DIGITS_REPEAT: number[] = [
        11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,
        163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,
        317,331,419,421,431,521,523,613,617,619,631,719,727,811,821,823,827,829,911,919,929,1013,1019,1021,1031,1117,
        1123,1129,1213,1217,1223,1229,1231,1319,1321,1327,1423,1427,1429,1511,1523,1531,1613,1619,1621,1627,1721,1723,
        1811,1823,1831,1913,1931,2011,2017,2027,2029,2111,2113,2129,2131,2213,2221,2311,2411,2417,2423,2521,2531,2617,
        2621,2711,2713,2719,2729,2731,2819,2917,2927,3011,3019,3023,3119,3121,3217,3221,3229
    ];

    private static ROMAN_INTERSECTION_3232: number[][] = [
        [1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1],
        [1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1, 2],
        [1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2, 3, 1, 0, 1, 2],
        [1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1],
        [0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0],
        [1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1, 1, 6, 5, 6, 6, 6, 1, 0, 1, 1],
        [1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2, 2, 6, 5, 6, 7, 7, 1, 0, 1, 2],
        [1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2, 3, 6, 5, 6, 7, 8, 1, 0, 1, 2],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11],
        [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 11, 10, 11, 11],
        [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 11, 10, 11, 12],
        [1, 2, 3, 1, 0, 1, 2, 3, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 11, 10, 11, 12],
        [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11],
        [0, 0, 0, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 10, 10, 10, 10],
        [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 11, 10, 11, 11],
        [1, 2, 2, 6, 5, 6, 7, 7, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 11, 10, 11, 12],
        [1, 2, 3, 6, 5, 6, 7, 8, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 11, 10, 11, 12],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 21, 20, 21, 21],
        [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 21, 20, 21, 21],
        [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 21, 20, 21, 22, 22, 21, 20, 21, 22, 22, 21, 20, 21, 22],
        [1, 2, 3, 1, 0, 1, 2, 3, 11, 10, 11, 12, 13, 11, 10, 11, 12, 13, 21, 20, 21, 22, 23, 21, 20, 21, 22, 23, 21, 20, 21, 22],
        [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 21, 20, 21, 21, 21, 26, 25, 26, 26, 26, 21, 20, 21, 21],
        [0, 0, 0, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 15, 15, 15, 15, 15, 20, 20, 20, 20, 20, 25, 25, 25, 25, 25, 20, 20, 20, 20],
        [1, 1, 1, 6, 5, 6, 6, 6, 11, 10, 11, 11, 11, 16, 15, 16, 16, 16, 21, 20, 21, 21, 21, 26, 25, 26, 26, 26, 21, 20, 21, 21],
        [1, 2, 2, 6, 5, 6, 7, 7, 11, 10, 11, 12, 12, 16, 15, 16, 17, 17, 21, 20, 21, 22, 22, 26, 25, 26, 27, 27, 21, 20, 21, 22],
        [1, 2, 3, 6, 5, 6, 7, 8, 11, 10, 11, 12, 13, 16, 15, 16, 17, 18, 21, 20, 21, 22, 23, 26, 25, 26, 27, 28, 21, 20, 21, 22],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 31, 30, 31, 31],
        [0, 0, 0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 30, 30, 30, 30],
        [1, 1, 1, 1, 0, 1, 1, 1, 11, 10, 11, 11, 11, 11, 10, 11, 11, 11, 21, 20, 21, 21, 21, 21, 20, 21, 21, 21, 31, 30, 31, 31],
        [1, 2, 2, 1, 0, 1, 2, 2, 11, 10, 11, 12, 12, 11, 10, 11, 12, 12, 21, 20, 21, 22, 22, 21, 20, 21, 22, 22, 31, 30, 31, 32]
    ];

    // "groupSum" only when digits do not repeat
    public static HAVE_NO_TASK_IN_BINARIES: BasicRuleType[] = [
        "outsideSum", "outsideSumOfTwo", "outsideSumOfThree", "xSum", "starProduct",
        "xPositionValue", "nextToSmallest", "nextToBiggest", "outside",
        "firstSeenEvenFirstOdd", "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenSecondOdd",
        "secondSeenSameParity", "firstSeenOtherParity", "secondSeenOtherParity",
        "greaterThanConsecutive", "greaterThanOrEqual", "kropki", "kropkiSquared",
        "sum", "sumOrDifference", "sumThenDifference", "product", "quotient",
        "makodoku5", "makodoku6", "makodoku9", "quadruple", "groupSum",
        "palindrome", "sequence", "consecutiveLine", "thermometer", "thermometerUnoriented", "upAndDown",
        "skyscraperArrow", "sumArrow", "countTheEvenOnes", "countTheOddOnes", "countDifferentOnes",
        "countNeighbors", "differencePyramid", "sumOrDifferencePyramid", "sumThenDifferencePyramid",
        "clone", "killer", "killerRepeat", "renban"
    ];

    public static INSIDE_RULES = [
        "evenOrOdd", "evenAndOdd", "even", "odd",
        "antiferz", "antiking", "antiknight", "anticamel", "antignu", "antielephant",
        "antikangaroo", "antigiraffe", "antizebra", "antibison", "antiantelope", "antiwizard",
        "nonconsecutive", "consecutive", "greaterThanConsecutive", "greaterThanOrEqual",
        "kropki", "fadedKropki", "twoThreeKropki", "doubleKropki", "kropkiSquared", "romanIntersection", "XV", "XVIXV",
        "sum", "difference", "sumOrDifference", "sumThenDifference", "plusMinusLine", "product", "quotient",
        "square", "prime", "squarePrime", "makodoku5", "makodoku6", "makodoku9",
        "quadruple", "quadro", "fullOrHalf", "groupSum", "clockface",
        "diagonal", "palindrome", "sequence", "consecutiveLine", "thermometer", "thermometerUnoriented", "upAndDown",
        "skyscraperArrow", "sumArrow", "countTheEvenOnes", "countTheOddOnes", "countDifferentOnes",
        "japaneseArrowDiagonal", "japaneseArrowAllDirs", "detection", "countNeighbors",
        "fortress", "differencePyramid", "sumOrDifferencePyramid", "sumThenDifferencePyramid",
        "extraRegion", "clone", "killer", "killerRepeat", "renban", "offset"
    ];
    public static OUTSIDE_RULES = [
        "skyscraper", "skyscraperVisible", "xSkyscraperVisible",
        "outsideSum", "outsideSumOfTwo", "outsideSumOfThree", "xSum", "littleKiller", "starProduct",
        "rossini", "xPositionValue", "nextToSmallest", "nextToBiggest", "outside",
        "firstSeenEven", "secondSeenEven", "firstSeenOdd", "secondSeenOdd", "firstSeenEvenOrFirstOdd", "secondSeenEvenOrSecondOdd",
        "firstSeenEvenFirstOdd", "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenSecondOdd",
        "secondSeenSameParity", "firstSeenOtherParity", "secondSeenOtherParity"
    ];
    public static BASIC_RULES = Rule.INSIDE_RULES.concat(Rule.OUTSIDE_RULES);
    private static CZECH_RULE_NAMES: {en: string, cz: string}[] = [
        {en: "skyscraper", cz: "mrakodrapy"}, {en: "skyscraperVisible", cz: "viditelné mrakodrapy"},
        {en: "xSkyscraperVisible", cz: "X viditelné mrakodrapy"}, {en: "outsideSum", cz: "vnější součty"},
        {en: "outsideSumOfTwo", cz: "vnější dvojsoučty"}, {en: "outsideSumOfThree", cz: "vnější trojsoučty"},
        {en: "xSum", cz: "X sumy"}, {en: "littleKiller", cz: "zabijáček"}, {en: "starProduct", cz: "hvězdné součiny"},
        {en: "rossini", cz: "rossini"}, {en: "xPositionValue", cz: "číslo na pozici X"},
        {en: "nextToSmallest", cz: "vedle nejmenšího"}, {en: "nextToBiggest", cz: "vedle největšího"},
        {en: "outside", cz: "outside"},
        {en: "firstSeenEven", cz: "první sudé"}, {en: "secondSeenEven", cz: "druhé sudé"},
        {en: "firstSeenOdd", cz: "první liché"}, {en: "secondSeenOdd", cz: "druhé liché"},
        {en: "firstSeenEvenOrFirstOdd", cz: "první liché nebo sudé"}, {en: "secondSeenEvenOrSecondOdd", cz: "druhé liché nebo sudé"},
        {en: "firstSeenEvenFirstOdd", cz: "první sudé a první liché"}, {en: "firstSeenEvenSecondOdd", cz: "první sudé a druhé liché"},
        {en: "secondSeenEvenFirstOdd", cz: "druhé sudé a první liché"}, {en: "secondSeenEvenSecondOdd", cz: "druhé sudé a druhé liché"},
        {en: "secondSeenSameParity", cz: "druhé stejné parity"}, {en: "firstSeenOtherParity", cz: "první opačné parity"},
        {en: "secondSeenOtherParity", cz: "druhé opačné parity"},
        {en: "evenOrOdd", cz: "sudoliché"}, {en: "evenAndOdd", cz: "sudé a liché"},
        {en: "even", cz: "sudé"}, {en: "odd", cz: "liché"},
        {en: "antiferz", cz: "antiferz"}, {en: "antiking", cz: "antiking"}, {en: "antiknight", cz: "antiknight"},
        {en: "anticamel", cz: "anticamel"}, {en: "antignu", cz: "antignu"}, {en: "antielephant", cz: "antielephant"},
        {en: "antikangaroo", cz: "antikangaroo"}, {en: "antigiraffe", cz: "antigiraffe"}, {en: "antizebra", cz: "antizebra"},
        {en: "antibison", cz: "antibison"}, {en: "antiantelope", cz: "antiantelope"}, {en: "antiwizard", cz: "antiwizard"},
        {en: "nonconsecutive", cz: "nesousledné"}, {en: "consecutive", cz: "sousledné"},
        {en: "greaterThanConsecutive", cz: "sousledné zobáčky"}, {en: "greaterThanOrEqual", cz: "(ne)rovnosti"},
        {en: "kropki", cz: "kropki"}, {en: "fadedKropki", cz: "vybledlé kropki"},
        {en: "twoThreeKropki", cz: "2+3* kropki"}, {en: "doubleKropki", cz: "dvojnásobné kropki"},
        {en: "kropkiSquared", cz: "kropki na druhou"}, {en: "romanIntersection", cz: "římské průniky"},
        {en: "XV", cz: "XV"}, {en: "XVIXV", cz: "X+VI+XV"}, {en: "sum", cz: "součty"}, {en: "difference", cz: "rozdíly"},
        {en: "sumOrDifference", cz: "součty nebo rozdíly"}, {en: "sumThenDifference", cz: "součty potom rozdíly"},
        {en: "plusMinusLine", cz: "plus/mínus čáry"}, {en: "product", cz: "součiny"},
        {en: "quotient", cz: "podíly"}, {en: "square", cz: "druhé mocniny"}, {en: "prime", cz: "prvočísla"},
        {en: "squarePrime", cz: "druhé mocniny a prvočísla"},
        {en: "makodoku5", cz: "makodoku5"}, {en: "makodoku6", cz: "makodoku6"}, {en: "makodoku9", cz: "makodoku9"},
        {en: "quadruple", cz: "čtveřice"}, {en: "quadro", cz: "quadro"}, {en: "fullOrHalf", cz: "full or half"},
        {en: "groupSum", cz: "2x2 součty"}, {en: "clockface", cz: "ciferníky"},
        {en: "diagonal", cz: "diagonální"}, {en: "palindrome", cz: "palindromy"}, {en: "sequence", cz: "aritmetické posloupnosti"},
        {en: "consecutiveLine", cz: "sousledné na čáře"}, {en: "thermometer", cz: "teploměry"},
        {en: "thermometerUnoriented", cz: "bezbaněčné teploměry"}, {en: "upAndDown", cz: "nahoru a dolů"},
        {en: "skyscraperArrow", cz: "mrakodrapové šipky"}, {en: "sumArrow", cz: "součtové šipky"},
        {en: "countTheEvenOnes", cz: "počet sudých"}, {en: "countTheOddOnes", cz: "počet lichých"},
        {en: "countDifferentOnes", cz: "počet různých"}, {en: "japaneseArrowDiagonal", cz: "japonské šipky diagonální"},
        {en: "japaneseArrowAllDirs", cz: "japonské šipky"}, {en: "detection", cz: "detekce"},
        {en: "countNeighbors", cz: "počet různých sousedů"}, {en: "fortress", cz: "pevnosti"},
        {en: "differencePyramid", cz: "rozdílová pyramida"}, {en: "sumOrDifferencePyramid", cz: "pyramida součtů nebo rozdílů"},
        {en: "sumThenDifferencePyramid", cz: "pyramida součtů potom rozdílů"}, {en: "extraRegion", cz: "extra regiony"},
        {en: "clone", cz: "klony"}, {en: "killer", cz: "killer"}, {en: "killerRepeat", cz: "killer repeat"},
        {en: "renban", cz: "renban"}, {en: "offset", cz: "odsazení"},
    ];

    public static getCzechName(ruleName: string): string {
        if (Rule.BASIC_RULES.indexOf(ruleName) === -1) {
            return ruleName;
        } else {
            for (let i = 0; i < Rule.CZECH_RULE_NAMES.length; i++) {
                if (Rule.CZECH_RULE_NAMES[i].en === ruleName) {
                    return Rule.CZECH_RULE_NAMES[i].cz;
                }
            }
        }
        throw "Translation doesn't exist for this basic rule: " + ruleName;
    }


    public static solve = {
        doNothing(flags: number, binaries: number[], maxBinary: number, hint: number[] | null = null): null {
            return null;
        },

        region: {
            normal: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.region.normal.solve(flags, binaries, fullBinary);
                },
            },
            clone: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.region.clone.solve(binaries);
                },
            },
            killer: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.killer.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.killer.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            starProduct: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.starProduct.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.starProduct.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            renban: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.region.renban.solve(binaries);
                },
            },
            countNeighbors: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.japaneseArrow.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.japaneseArrow.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            offset: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.region.offset.solve(binaries);
                },
            },
        },

        line: {
            skyscraper: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.skyscraper.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.skyscraper.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            skyscraperVisible: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.skyscraperVisible.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.skyscraperVisible.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            xSkyscraperVisible: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.xSkyscraperVisible.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.xSkyscraperVisible.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            outsideSum: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.killer.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.killer.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            xSum: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.xSum.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.xSum.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            rossini: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.rossini.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.rossini.solve(binaries, hint, solveType, true);
                },
            },
            xPositionValue: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.xPositionValue.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.xPositionValue.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            nextToSmallest: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.nextToSmallBig.solve(binaries, fullBinary, hint, solveType, false, true);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.nextToSmallBig.solve(binaries, fullBinary, hint, solveType, true, true);
                },
            },
            nextToBiggest: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.nextToSmallBig.solve(binaries, fullBinary, hint, solveType, false, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.nextToSmallBig.solve(binaries, fullBinary, hint, solveType, true, false);
                },
            },
            outside: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.outside.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.outside.solve(binaries, hint, solveType, true);
                },
            },
            firstSeenEven: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1], [2]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1], [2]);
                },
            },
            secondSeenEven: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [2]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [2]);
                },
            },
            firstSeenOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1], [1]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1], [1]);
                },
            },
            secondSeenOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [1]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [1]);
                },
            },
            firstSeenEvenOrFirstOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1], [0]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1], [0]);
                },
            },
            secondSeenEvenOrSecondOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [0]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [0]);
                },
            },
            firstSeenEvenFirstOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1, 1], [2, 1]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1, 1], [2, 1]);
                },
            },
            firstSeenEvenSecondOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1, 2], [2, 1]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1, 2], [2, 1]);
                },
            },
            secondSeenEvenFirstOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2, 1], [2, 1]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2, 1], [2, 1]);
                },
            },
            secondSeenEvenSecondOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2, 2], [2, 1]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2, 2], [2, 1]);
                },
            },
            secondSeenSameParity: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [3]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [3]);
                },
            },
            firstSeenOtherParity: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [1], [4]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [1], [4]);
                },
            },
            secondSeenOtherParity: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, false, [2], [4]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.firstSeenVariant.solve(binaries, fullBinary, hint, solveType, true, [2], [4]);
                },
            },

            palindrome: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.line.palindrome.solve(binaries);
                },
            },
            sequence: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.line.sequence.solve(binaries);
                },
            },
            thermometer: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.line.thermometer.solve(binaries);
                },
            },
            upAndDown: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.line.upAndDown.solve(binaries);
                },
            },
            thermometerUnoriented: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.line.thermometerUnoriented.solve(binaries);
                },
            },
            skyscraperArrow: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.skyscraper.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.skyscraper.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            sumArrow: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.killer.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.killer.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            countTheEvenOnes: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.countTheParityOnes.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            countTheOddOnes: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.countTheParityOnes.solve(binaries, fullBinary, hint, solveType, false);
                },
            },
            countDifferentOnes: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.countDifferentOnes.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.countDifferentOnes.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            japaneseArrow: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.japaneseArrow.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.japaneseArrow.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            detection: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.detection.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.line.detection.solve(binaries, hint, solveType, true);
                },
            },
        },

        single: {
            evenOdd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.single.evenOdd.solve(binaries, hint, solveType, true, true);
                }
            },
            even: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.single.evenOdd.solve(binaries, hint, solveType, true, false);
                }
            },
            odd: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.single.evenOdd.solve(binaries, hint, solveType, false, true);
                }
            },
        },

        pair: {
            anti: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.pair.anti.solve(binaries);
                },
            },
            nonconsecutive: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.pair.nonconsecutive.solve(binaries, false);
                },
                // recommended with bruteforce
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.pair.nonconsecutive.solve(binaries, true);
                },
            },
            consecutive: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.consecutive.solve(binaries, fullBinary, hint, solveType, false);
                },
                // recommended with bruteforce
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.consecutive.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            greaterThanConsecutive: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.greaterThanConsecutive.solve(binaries, fullBinary, hint, solveType, false);
                },
                // recommended with bruteforce
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.greaterThanConsecutive.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            greaterThanOrEqual: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.greaterThanOrEqual.solve(binaries, hint, solveType);
                },
            },
            kropki: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.kropki.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.kropki.solve(binaries, hint, solveType, true);
                },
            },
            fadedKropki: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.fadedKropki.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.fadedKropki.solve(binaries, hint, solveType, true);
                },
            },
            twoThreeKropki: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.twoThreeKropki.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.twoThreeKropki.solve(binaries, hint, solveType, true);
                },
            },
            doubleKropki: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.doubleKropki.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.doubleKropki.solve(binaries, hint, solveType, true);
                },
            },
            kropkiSquared: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.kropkiSquared.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.kropkiSquared.solve(binaries, hint, solveType, true);
                },
            },
            romanIntersection: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.romanIntersection.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.romanIntersection.solve(binaries, hint, solveType, true);
                },
            },
            XV: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.romanSum.solve(binaries, hint, solveType, false, [5, 10]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.romanSum.solve(binaries, hint, solveType, true, [5, 10]);
                },
            },
            XVIXV: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.romanSum.solve(binaries, hint, solveType, false, [6, 10, 15]);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.romanSum.solve(binaries, hint, solveType, true, [6, 10, 15]);
                },
            },
            sum: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.sum.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.sum.solve(binaries, hint, solveType, true);
                },
            },
            difference: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.difference.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.difference.solve(binaries, hint, solveType, true);
                },
            },
            sumOrDifference: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.sumOrDifference.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.sumOrDifference.solve(binaries, hint, solveType, true);
                },
            },
            sumThenDifference: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.sumThenDifference.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.sumThenDifference.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            plusLine: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.plusMinusLine.solve(binaries, hint, solveType, false, true);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.plusMinusLine.solve(binaries, hint, solveType, true, true);
                },
            },
            minusLine: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.plusMinusLine.solve(binaries, hint, solveType, false, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.plusMinusLine.solve(binaries, hint, solveType, true, false);
                },
            },
            product: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.product.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.product.solve(binaries, hint, solveType, true);
                },
            },
            quotient: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.quotient.solve(binaries, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.quotient.solve(binaries, hint, solveType, true);
                },
            },
            square: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.squarePrime.solve(binaries, hint, solveType, true, false, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.squarePrime.solve(binaries, hint, solveType, true, false, true);
                },
            },
            prime: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.squarePrime.solve(binaries, hint, solveType, false, true, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.squarePrime.solve(binaries, hint, solveType, false, true, true);
                },
            },
            squarePrime: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.squarePrime.solve(binaries, hint, solveType, true, true, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.squarePrime.solve(binaries, hint, solveType, true, true, true);
                },
            },
            makodoku5: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.makodoku.solve(binaries, hint, solveType, 5, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.makodoku.solve(binaries, hint, solveType, 5, true);
                },
            },
            makodoku6: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.makodoku.solve(binaries, hint, solveType, 6, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.makodoku.solve(binaries, hint, solveType, 6, true);
                },
            },
            makodoku9: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.makodoku.solve(binaries, hint, solveType, 9, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.pair.makodoku.solve(binaries, hint, solveType, 9, true);
                },
            },
        },

        quad: {
            quadruple: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.quad.quadruple.solve(binaries, hint, solveType);
                },
            },
            quadro: {
                solve(flags: number, binaries: number[], fullBinary: number): void {
                    Rule.quad.quadro.solve(binaries);
                },
            },
            fullOrHalf: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.quad.fullOrHalf.solve(binaries, hint, solveType);
                },
            },
            groupSum: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.killer.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.region.killer.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
            clockface: {
                solve(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.quad.clockface.solve(binaries, fullBinary, hint, solveType, false);
                },
                solveDigitsRepeat(flags: number, binaries: number[], fullBinary: number, hint: number[] | null, solveType: number): number[] | null {
                    return Rule.quad.clockface.solve(binaries, fullBinary, hint, solveType, true);
                },
            },
        },
    }


    public static getSolveType(binaries: number[], hint: number[] | null): number {
        // todo - only works with N binaries with the possible values of 1-N
        let binariesAreKnown = true;
        for (let i = 0; i < binaries.length; i++) {
            let bitCount = BinaryUtils.countBits32(binaries[i])
            if (bitCount === 0) {
                return Rule.IMPOSSIBLE;
            }
            binariesAreKnown = bitCount === 1 ? binariesAreKnown : false;
        }
        if (hint !== null && hint.length === 0) { // no possible hint
            return Rule.IMPOSSIBLE;
        }

        if (hint === null) { // if hint is null, then binaries must be known (clue is non-default with hints saved in object)
            if ( !binariesAreKnown) {
                throw "UnreachableStateError: Binaries are not all known and hint === null, calling to solve." +
                "By the time we call a non-default clue with a hint saved in the object, all binaries should be solved(solution found).";
            }
            return Rule.GET_HINT;
        } else if (binariesAreKnown) {
            if (hint.length > 1) { // get a hint
                return Rule.SOLVE_HINT;
            }
        } else { // !binariesAreKnown
            if (hint.length === 1) { // we know the hint but no binaries
                return Rule.SOLVE_BINARIES;
            } else { // hint.length > 1 - we know some hints and some binaries
                return Rule.SOLVE_ALL;
            }
        }
        return Rule.VERIFY;
    }

    // with hint, returning null means that no hint values changed
    private static clue = {
        // TODO - try to make common solve and solveAll if possible

        // skyscraper, xSkyscraperVisible, killer
        getExtraBitCount(binaries: number[], fullBinary: number, digitsRepeat: boolean): number {
            let extraBitCount = BinaryUtils.countExtraBits32(binaries);
            if ( !digitsRepeat) {
                let previousBitCount = null;
                while (previousBitCount !== extraBitCount) {
                    Rule.region.normal.solveNakedSingle(binaries, fullBinary);
                    previousBitCount = extraBitCount;
                    extraBitCount = BinaryUtils.countExtraBits32(binaries);
                }
            }
            return extraBitCount;
        },

        // skyscraper, xSkyscraperVisible, killer
        solveBruteforceCommon(
            binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean,
            getHintFunction: GetHintFunction, assessHintLimitFunction: AssessHintLimitFunction
        ): number[] {
            let copy = ArrayUtils.deepcopy(binaries);

            let extraBitCount = Rule.clue.getExtraBitCount(copy, fullBinary, digitsRepeat);

            if (extraBitCount === -1) {
                return [0]
            } else if (extraBitCount === 0) {
                if (getHintFunction(copy) === hintValue) {
                    return copy;
                } else {
                    return [0];
                }
            } else {
                if ( !assessHintLimitFunction(copy, hintValue)) {
                    return [0];
                }

                let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                let before = copy[choice];
                let bitCount = BinaryUtils.countBits32(copy[choice]);
                for (let i = 0; bitCount > 0; i++) {
                    if ((copy[choice] & 1 << i) !== 0) {
                        copy[choice] = 1 << i;

                        let solution = Rule.clue.solveBruteforceCommon(copy, fullBinary, hintValue, digitsRepeat, getHintFunction, assessHintLimitFunction);
                        if (solution[0] !== 0) {
                            return solution;
                        }

                        copy[choice] = before;
                        bitCount -= 1;
                    }
                }
            }

            return [0];
        },
    }

    // region - cells can be in any order and form an area of interconnected cells
    public static region = {
        normal: {
            solveNakedSingle(binaries: number[], fullBinary: number): void {
                let once = 0;
                let onceCount = 0;
                for (let i = 0; i < binaries.length; i++) {
                    if (BinaryUtils.has1Bit32(binaries[i])) {
                        once |= binaries[i];
                        onceCount++;
                    }
                }

                let extraCount = onceCount - BinaryUtils.countBits32(once)
                let extraBinary = binaries.length - BinaryUtils.countBits32(fullBinary)
                if (extraCount !== 0) {
                    if (extraBinary < extraCount) {
                        binaries[0] = 0;
                        return;
                    }
                }
                if (extraBinary > 0 && extraCount !== extraBinary) {
                    return;
                }

                for (let i = 0; i < binaries.length; i++) {
                    if ( !BinaryUtils.has1Bit32(binaries[i])) {
                        binaries[i] &= ~once;
                    }
                }
            },

            solveHiddenSingle(binaries: number[], fullBinary: number): void {
                let once = 0;
                let multiple = 0;
                for (let i = 0; i < binaries.length; i++) {
                    multiple |= once & binaries[i];
                    once |= binaries[i];
                }

                let hidden = once & ~multiple;

                for (let i = 0; i < binaries.length; i++) {
                    let commonHidden = hidden & binaries[i]
                    if (commonHidden !== 0) {
                        if ( !BinaryUtils.has1Bit32(commonHidden)) {
                            binaries[0] = 0;
                            return;
                        }
                        binaries[i] = commonHidden;
                    }
                }

                if ((fullBinary & ~(once)) !== 0) {
                    binaries[0] = 0;
                    return;
                }
            },

            solveNakedDouble(binaries: number[]): void {

                let once = new Set<number>();
                let twice = new Set<number>();
                let multiple = false;
                for (let i = 0; i < binaries.length; i++) {
                    let binary = binaries[i]
                    if (BinaryUtils.countBits32(binary) === 2) {
                        if (twice.has(binary)) {
                            multiple = true;
                        } else if (once.has(binary)) {
                            twice.add(binary);
                        } else {
                            once.add(binary);
                        }
                    }
                }

                if (multiple) {
                    binaries[0] = 0;
                    return;
                }

                twice.forEach(
                    (value: number) => {
                        for (let i = 0; i < binaries.length; i++) {
                            if (value !== binaries[i]) {
                                binaries[i] &= ~value;
                            }
                        }
                    }
                );
            },

            solveHiddenDouble(binaries: number[], fullBinary: number): void {
                let toFullBinary = (1 << binaries.length) - 1;
                BinaryUtils.diagonallyReflectBits32Array1d(binaries, fullBinary, toFullBinary);
                Rule.region.normal.solveNakedDouble(binaries);
                BinaryUtils.diagonallyReflectBits32Array1d(binaries, toFullBinary, fullBinary);
            },

            // assumes that naked single and double have been solved
            solveNakedTriple(binaries: number[]): void {let once = new Set<number>();
                let twice = new Set<number>();
                let thrice = new Set<number>();
                let multiple = false;
                for (let i = 0; i < binaries.length; i++) {
                    let bitCount = BinaryUtils.countBits32(binaries[i]);
                    if (bitCount === 2 || bitCount === 3) {
                        thrice.forEach(
                            (value: number) => {
                                if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                    multiple = true;
                                }
                            }
                        );
                        twice.forEach(
                            (value: number) => {
                                if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                    thrice.add(value);
                                }
                            }
                        );
                        once.forEach(
                            (value: number) => {
                                if (BinaryUtils.countBits32(value | binaries[i]) === 3) {
                                    twice.add(value | binaries[i]);
                                }
                            }
                        );
                        once.add(binaries[i]);
                    }
                }

                if (multiple) {
                    binaries[0] = 0;
                    return;
                }

                thrice.forEach(
                    (value: number) => {
                        for (let i = 0; i < binaries.length; i++) {
                            if (BinaryUtils.countBits32(value | binaries[i]) !== 3) {
                                binaries[i] &= ~value;
                            }
                        }
                    }
                );
            },

            solveHiddenTriple(binaries: number[], fullBinary: number): void {
                let toFullBinary = (1 << binaries.length) - 1;
                BinaryUtils.diagonallyReflectBits32Array1d(binaries, fullBinary, toFullBinary);
                Rule.region.normal.solveNakedTriple(binaries);
                BinaryUtils.diagonallyReflectBits32Array1d(binaries, toFullBinary, fullBinary);
            },

            solve(flags: number, binaries: number[], fullBinary: number): void {
                let _this = Rule.region.normal;

                let binarySize = BinaryUtils.countBits32(fullBinary);
                if ((flags & Solver.flags.NAKED_SINGLE) !== 0) {
                    _this.solveNakedSingle(binaries, fullBinary);
                    return;
                }
                if ((flags & Solver.flags.HIDDEN_SINGLE) !== 0) {
                    if (binarySize <= binaries.length) {
                        _this.solveHiddenSingle(binaries, fullBinary);
                    }
                    return;
                }

                _this.solveNakedSingle(binaries, fullBinary);
                if (binarySize < binaries.length) { // every value must be present at least once
                    _this.solveHiddenSingle(binaries, fullBinary);
                    if ((flags & (Solver.flags.NORMAL_DOUBLE | Solver.flags.NORMAL_TRIPLE)) !== 0) {
                        _this.solveHiddenDouble(binaries, fullBinary);
                    }
                    if ((flags & Solver.flags.NORMAL_TRIPLE) !== 0) {
                        _this.solveHiddenTriple(binaries, fullBinary);
                    }
                } else if (binarySize > binaries.length) { // every value must be present at most once
                    if ((flags & (Solver.flags.NORMAL_DOUBLE | Solver.flags.NORMAL_TRIPLE)) !== 0) {
                        _this.solveNakedDouble(binaries);
                    }
                    if ((flags & Solver.flags.NORMAL_TRIPLE) !== 0) {
                        _this.solveNakedTriple(binaries);
                    }
                } else { // normal case
                    _this.solveHiddenSingle(binaries, fullBinary);
                    if ((flags & (Solver.flags.NORMAL_DOUBLE | Solver.flags.NORMAL_TRIPLE)) !== 0) {
                        _this.solveHiddenDouble(binaries, fullBinary);
                        _this.solveNakedDouble(binaries);
                    }
                    if ((flags & Solver.flags.NORMAL_TRIPLE) !== 0) {
                        _this.solveHiddenTriple(binaries, fullBinary);
                        _this.solveNakedTriple(binaries);
                    }
                }
            },
        },

        // first half of binaries is the first region, second half is the second region, digits are the same on the same positions
        clone: {
            solve(binaries: number[]): void {
                let half = Math.floor(binaries.length / 2);
                for (let i = 0; i < half; i++) {
                    binaries[half + i] &= binaries[i];
                    binaries[i] &= binaries[half + i];
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            }
        },

        killer: {
            getHint(binaries: number[]): number {
                let sum = 0;
                for (let i = 0; i < binaries.length; i++) {
                    sum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                }
                return sum;
            },

            getHintLimit(binaries: number[]): [number, number] {
                let minSum = 0;
                let maxSum = 0;
                for (let i = 0; i < binaries.length; i++) {
                    minSum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
                }
                return [minSum, maxSum];
            },

            assessHintLimit(binaries: number[], hintValue: number): boolean {
                let [minHint, maxHint] = Rule.region.killer.getHintLimit(binaries);
                if (hintValue < minHint || hintValue > maxHint) {
                    return false;
                }
                return true!;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
                if (possible === null) {
                    possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
                } else {
                    // check if the hint has any solution
                    let solution = Rule.clue.solveBruteforceCommon(
                        binaries, fullBinary, hintValue, digitsRepeat, Rule.region.killer.getHint, Rule.region.killer.assessHintLimit
                    );
                    if (solution[0] === 0) {
                        binaries[0] = 0;
                        return;
                    } else {
                        for (let i = 0; i < solution.length; i++) {
                            possible[i] |= solution[i];
                        }
                    }
                }

                let toCheck = ArrayUtils.deepcopy(binaries); // we remove bits to make sure we went through all of them
                for (let i = 0; i < toCheck.length; i++) {
                    while (toCheck[i] !== 0) {
                        let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                        toCheck[i] &= ~nextBit;
                        if ((possible[i] & nextBit) === 0) {
                            let copy = ArrayUtils.deepcopy(binaries);
                            copy[i] = nextBit;
                            let solution = Rule.clue.solveBruteforceCommon(
                                copy, fullBinary, hintValue, digitsRepeat, Rule.region.killer.getHint, Rule.region.killer.assessHintLimit
                            );
                            if (solution[0] === 0) { // unsuccessful
                                binaries[i] &= ~nextBit;
                            } else { // successful
                                for (let j = 0; j < solution.length; j++) {
                                    possible[j] |= solution[j];
                                }
                            }
                        }
                    }
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);

                    // get all possible binaries for a hint;
                    Rule.region.killer.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                // update binaries
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.region.killer;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // first value is not used for solving
        starProduct: {
            getHint(binaries: number[]): number {
                let product = 1;
                for (let i = 0; i < binaries.length; i++) {
                    product *= BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                }
                return product;
            },

            getHintLimit(binaries: number[]): [number, number] {
                let minProduct = 1;
                let maxProduct = 1;
                for (let i = 0; i < binaries.length; i++) {
                    minProduct *= BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    maxProduct *= BinaryUtils.getLastBitShift(binaries[i]) + 1;
                }
                return [minProduct, maxProduct];
            },

            assessHintLimit(binaries: number[], hintValue: number): boolean {
                let [minHint, maxHint] = Rule.region.starProduct.getHintLimit(binaries);
                if (hintValue < minHint || hintValue > maxHint) {
                    return false;
                }
                return true!;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
                if (possible === null) {
                    possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
                } else {
                    // check if the hint has any solution
                    let solution = Rule.clue.solveBruteforceCommon(
                        binaries, fullBinary, hintValue, digitsRepeat, Rule.region.starProduct.getHint, Rule.region.starProduct.assessHintLimit
                    );
                    if (solution[0] === 0) {
                        binaries[0] = 0;
                        return;
                    } else {
                        for (let i = 0; i < solution.length; i++) {
                            possible[i] |= solution[i];
                        }
                    }
                }

                let toCheck = ArrayUtils.deepcopy(binaries); // we remove bits to make sure we went through all of them
                for (let i = 0; i < toCheck.length; i++) {
                    while (toCheck[i] !== 0) {
                        let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                        toCheck[i] &= ~nextBit;
                        if ((possible[i] & nextBit) === 0) {
                            let copy = ArrayUtils.deepcopy(binaries);
                            copy[i] = nextBit;
                            let solution = Rule.clue.solveBruteforceCommon(
                                copy, fullBinary, hintValue, digitsRepeat, Rule.region.starProduct.getHint, Rule.region.starProduct.assessHintLimit
                            );
                            if (solution[0] === 0) { // unsuccessful
                                binaries[i] &= ~nextBit;
                            } else { // successful
                                for (let j = 0; j < solution.length; j++) {
                                    possible[j] |= solution[j];
                                }
                            }
                        }
                    }
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);

                    Rule.region.starProduct.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
                    if (copy[0] !== 0) {
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] = newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.region.starProduct;
                let actualBins = [];
                for (let i = 1; i < binaries.length; i++) {
                    actualBins.push(binaries[i]);
                }
                let updatedHint: number[] | null;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        updatedHint = [_this.getHint(actualBins)];
                        break;
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(actualBins);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        updatedHint = [newHint];
                        break;
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(actualBins, fullBinary, hint![0], digitsRepeat);
                        for (let i = 0; i < actualBins.length; i++) {
                            binaries[i + 1] = actualBins[i];
                        }
                        updatedHint = null;
                        break;
                    case (Rule.SOLVE_ALL):
                        updatedHint = _this.solveAll(actualBins, fullBinary, hint!, digitsRepeat);
                        for (let i = 0; i < actualBins.length; i++) {
                            binaries[i + 1] = actualBins[i];
                        }
                        break;
                    default:
                        updatedHint = null;
                        break;
                }
                return updatedHint;
            },
        },

        renban: {
            solve(binaries: number[]): void {
                let commonBits = 0;
                for (let i = 0; i < binaries.length; i++) {
                    commonBits |= binaries[i];
                }
                let firstBitShift = BinaryUtils.getFirstBitShift(commonBits);
                let lastBitShift = BinaryUtils.getLastBitShift(commonBits);
                let mask = (1 << binaries.length) - 1;
                mask <<= firstBitShift;
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = firstBitShift; i < lastBitShift - binaries.length + 2; i++) {
                    if (BinaryUtils.countBits32(commonBits & mask) === binaries.length) {
                        let copy = ArrayUtils.deepcopy(binaries);
                        for (let j = 0; j < copy.length; j++) {
                            copy[j] &= mask;
                        }
                        let extraBitCount = BinaryUtils.countExtraBits32(copy);
                        let previousBitCount = -2;
                        while (previousBitCount !== extraBitCount) {
                            Rule.region.normal.solveNakedSingle(copy, mask);
                            previousBitCount = extraBitCount;
                            extraBitCount = BinaryUtils.countExtraBits32(copy);
                        }
                        if (extraBitCount !== -1) {
                            for (let j = 0; j < copy.length; j++) {
                                newBinaries[j] |= copy[j];
                            }
                        }
                    }
                    mask <<= 1;
                }

                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
            },
        },

        // region - first number is the number in a grey cell, the second number is the hint, then comes the next row
        // hint - tells at which position is the first number in the next row
        offset: {
            solve(binaries: number[]): void {
                let grey = binaries[0];
                let hint = binaries[1];
                let newGrey = 0;
                let newHint = 0;
                let lastHint = -1;
                let i = 2;
                while (hint !== 0) {
                    let nextPossible = grey & binaries[i];
                    if (nextPossible !== 0) {
                        newGrey |= nextPossible;
                        newHint |= 1 << (i - 2);
                        lastHint = i;
                    }
                    hint >>>= 1;
                    i++;
                }
                binaries[0] = newGrey;
                binaries[1] = newHint;
                if (BinaryUtils.countBits32(newHint) === 1) {
                    binaries[lastHint] = newGrey;
                }
            },
        },
    }

    // region - a line of cells which is considered to be in order (but the order may not matter for some rules), has length bigger than 1
    public static line = {
        // tells you how many skyscrapers are seen, where a skyscraper is visible only if all the preceding skyscrapers are smaller
        skyscraper: {
            getHint(binaries: number[]): number {
                let highest = -1;
                let hint = 0;
                for (let i = 0; i < binaries.length; i++) {
                    if (binaries[i] > highest) {
                        highest = binaries[i];
                        hint += 1;
                    } else if (binaries[i] === 1 << 31) {
                        return hint + 1;
                    }
                }
                return hint;
            },

            // returns the least and most amount of skyscrapers that could be seen
            getHintLimit(binaries: number[]): [number ,number] {
                let forcedSeen = 0;
                let highestViewed = 0;
                let highestForced = 0;

                let possibleSeen = 0;
                let lastLowestPossible = 0;

                // should be compatible with 1 << 31
                for (let i = 0; i < binaries.length; i++) {
                    let lowest = BinaryUtils.getFirstBit(binaries[i]);
                    let highest = BinaryUtils.getLastBit(binaries[i]);
                    let lowestIs31 = lowest === 1 << 31;
                    let highestIs31 = highest === 1 << 31;

                    if (highestViewed !== 1 << 31 && (highest > highestViewed || highestIs31)) {
                        highestViewed = highest;
                    }
                    if (highestForced !== 1 << 31 && (lowest > highestForced || lowestIs31)) {
                        highestForced = highestViewed;
                        forcedSeen++;
                    }

                    if (lastLowestPossible !== 1 << 31 && (lowest > lastLowestPossible || lowestIs31)) {
                        lastLowestPossible = lowest;
                        possibleSeen++;
                    } else if (lastLowestPossible !== 31 && (highest > lastLowestPossible || highestIs31)) {
                        lastLowestPossible <<= 1;
                        possibleSeen++;
                    }

                    if (lowestIs31) {
                        break;
                    }
                }
                return [forcedSeen, possibleSeen];
            },

            assessHintLimit(binaries: number[], hintValue: number): boolean {
                let [minHint, maxHint] = Rule.line.skyscraper.getHintLimit(binaries);
                if (hintValue < minHint || hintValue > maxHint) {
                    return false;
                }
                return true!;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
                if (possible === null) {
                    possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
                } else {
                    // check if the hint has any solution
                    let solution = Rule.clue.solveBruteforceCommon(
                        binaries, fullBinary, hintValue, digitsRepeat, Rule.line.skyscraper.getHint, Rule.line.skyscraper.assessHintLimit
                    );
                    if (solution[0] === 0) {
                        binaries[0] = 0;
                        return;
                    } else {
                        for (let i = 0; i < solution.length; i++) {
                            possible[i] |= solution[i];
                        }
                    }
                }

                let toCheck = ArrayUtils.deepcopy(binaries); // we remove bits to make sure we went through all of them
                for (let i = 0; i < toCheck.length; i++) {
                    while (toCheck[i] !== 0) {
                        let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                        toCheck[i] &= ~nextBit;
                        if ((possible[i] & nextBit) === 0) {
                            let copy = ArrayUtils.deepcopy(binaries);
                            copy[i] = nextBit;
                            let solution = Rule.clue.solveBruteforceCommon(
                                copy, fullBinary, hintValue, digitsRepeat, Rule.line.skyscraper.getHint, Rule.line.skyscraper.assessHintLimit
                            );
                            if (solution[0] === 0) { // unsuccessful
                                binaries[i] &= ~nextBit;
                            } else { // successful
                                for (let j = 0; j < solution.length; j++) {
                                    possible[j] |= solution[j];
                                }
                            }
                        }
                    }
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);

                    // get all possible binaries for a hint;
                    Rule.line.skyscraper.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                // update binaries
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.skyscraper;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // hint tells you that a skyscraper of this height is visible
        skyscraperVisible: {
            getHint(binaries: number[], determinate: boolean): number[] {
                let visible: number[] = [];
                let highest = -1;
                for (let i = 0; i < binaries.length; i++) {
                    if (binaries[i] > highest) {
                        highest = binaries[i];
                        visible.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
                    } else if (binaries[i] === 1 << 31) {
                        visible.push(BinaryUtils.getFirstBitShift(binaries[i]) + 1);
                        break;
                    }
                }
                if (determinate) {
                    return [ArrayUtils.getRandomElement(visible)];
                }
                return visible;
            },

            solveHint(binaries: number[], hintValues: number[]): number[] {
                let possibleHintVals = Rule.line.skyscraperVisible.getHint(binaries, false);
                let commonHint: number[] = [];
                let i = 0;
                let j = 0;
                while (i < possibleHintVals.length && j < hintValues.length) {
                    if (possibleHintVals[i] < hintValues[j]) {
                        i++;
                    } else if (possibleHintVals[i] > hintValues[j]) {
                        j++;
                    } else {
                        commonHint.push(possibleHintVals[i]);
                        i++;
                        j++;
                    }
                }
                return commonHint;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
                let mask = (1 << hintValue) - 1;
                let visibleBit = 1 << (hintValue - 1);
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= mask;
                    if ((binaries[i] & visibleBit) !== 0) {
                        break;
                    }
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
                if (digitsRepeat) {
                    return;
                }
                let lastPossiblePos = BinaryUtils.countBits32(mask & fullBinary);
                for (let i = lastPossiblePos; i < binaries.length; i++) {
                    binaries[i] &= ~visibleBit;
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);

                    Rule.line.skyscraperVisible.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.skyscraperVisible;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return _this.getHint(binaries, true);
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, hint!);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // this rule tells you whether x skyscrapers are seen, where x is the first number, 0 tells you it is not true, 1 tells that it is true
        xSkyscraperVisible: {
            getHint(binaries: number[]): number {
                let highest = -Infinity;
                let skyscraperHint = 0;
                let desirableHint = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                for (let i = 0; i < binaries.length; i++) {
                    let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    if (value > highest) {
                        highest = value;
                        skyscraperHint += 1;
                        if (skyscraperHint > desirableHint) {
                            return 0;
                        }
                    }
                }
                return skyscraperHint === desirableHint ? 1 : 0;
            },

            assessHintLimit(binaries: number[], hintValue: number): boolean {
                let [minHint, maxHint] = Rule.line.skyscraper.getHintLimit(binaries);
                if (hintValue === 0) {
                    if (minHint === maxHint && 1 << (minHint - 1) === binaries[0]) {
                        return false;
                    }
                } else { // hintValue === 1
                    let matches = false;
                    let leftValues = binaries[0];
                    let minHintValue = 1 << (minHint - 1);
                    let maxHintValue = 1 << (maxHint - 1);
                    while (leftValues !== 0) {
                        let nextValue = BinaryUtils.getFirstBit(leftValues);
                        leftValues &= ~nextValue;
                        if (nextValue >= minHintValue && nextValue <= maxHintValue) {
                            matches = true;
                            break;
                        }
                    }
                    if ( !matches) {
                        return false;
                    }
                }
                return true;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
                possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible

                let toCheck = ArrayUtils.deepcopy(binaries); // we remove bits to make sure we went through all of them
                for (let i = 0; i < toCheck.length; i++) {
                    while (toCheck[i] !== 0) {
                        let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                        toCheck[i] &= ~nextBit;
                        // console.log("toCheck", toCheck[i], nextBit);
                        if ((possible[i] & nextBit) === 0) {
                            let copy = ArrayUtils.deepcopy(binaries);
                            copy[i] = nextBit;
                            // console.log("trying", copy);
                            let solution = Rule.clue.solveBruteforceCommon(
                                copy, fullBinary, hintValue, digitsRepeat, Rule.line.xSkyscraperVisible.getHint, Rule.line.xSkyscraperVisible.assessHintLimit
                            );

                            if (solution[0] === 0) { // unsuccessful
                                binaries[i] &= ~nextBit;
                            } else { // successful
                                // console.log("-adding before", possible);
                                for (let j = 0; j < solution.length; j++) {
                                    possible[j] |= solution[j];
                                }
                                // console.log("       after", possible);
                            }
                        }
                    }
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.xSkyscraperVisible;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return null;
                    default:
                        return null;
                }
            },
        },

        // hint is the sum of the first x numbers, where x is the first number
        xSum: {
            getHint(binaries: number[]): number {
                let sum = 0;
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                if (first > binaries.length) {
                    throw "Can't have xSum for binary values that exceed the binaries length.";
                }
                for (let i = 0; i < first; i++) {
                    sum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                }
                return sum;
            },

            getHintLimit(binaries: number[]): [number, number] {
                let minCount = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let maxCount = BinaryUtils.getLastBitShift(binaries[0]) + 1;
                let minSum = minCount;
                let maxSum = maxCount;
                for (let i = 1; i < binaries.length; i++) {
                    if (i < minCount) {
                        minSum += BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                        maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
                    } else if (i < maxCount) {
                        maxSum += BinaryUtils.getLastBitShift(binaries[i]) + 1;
                    } else {
                        break;
                    }
                }
                return [minSum, maxSum];
            },

            assessHintLimit(binaries: number[], hintValue: number): boolean {
                let [minHint, maxHint] = Rule.line.xSum.getHintLimit(binaries);
                if (hintValue < minHint || hintValue > maxHint) {
                    return false;
                }
                return true!;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null = null): void {
                if (possible === null) {
                    possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
                } else {
                    // check if the hint has any solution
                    let solution = Rule.clue.solveBruteforceCommon(
                        binaries, fullBinary, hintValue, digitsRepeat, Rule.line.xSum.getHint, Rule.line.xSum.assessHintLimit
                    );
                    if (solution[0] === 0) {
                        binaries[0] = 0;
                        return;
                    } else {
                        for (let i = 0; i < solution.length; i++) {
                            possible[i] |= solution[i];
                        }
                    }
                }

                let toCheck = ArrayUtils.deepcopy(binaries); // we remove bits to make sure we went through all of them
                for (let i = 0; i < toCheck.length; i++) {
                    while (toCheck[i] !== 0) {
                        let nextBit = BinaryUtils.getFirstBit(toCheck[i]);
                        toCheck[i] &= ~nextBit;
                        if ((possible[i] & nextBit) === 0) {
                            let copy = ArrayUtils.deepcopy(binaries);
                            copy[i] = nextBit;
                            let solution = Rule.clue.solveBruteforceCommon(
                                copy, fullBinary, hintValue, digitsRepeat, Rule.line.xSum.getHint, Rule.line.xSum.assessHintLimit
                            );
                            if (solution[0] === 0) { // unsuccessful
                                binaries[i] &= ~nextBit;
                            } else { // successful
                                for (let j = 0; j < solution.length; j++) {
                                    possible[j] |= solution[j];
                                }
                            }
                        }
                    }
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);

                    // get all possible binaries for a hint;
                    Rule.line.xSum.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                // update binaries
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.xSum;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // first free cells in order from the edge, -1 means the cells go in ascending order, 0 means neither -1 nor 1,
        // 1 means the cells go in descending order
        rossini: {
            getHint(binaries: number[]): number {
                let first = binaries[0];
                let second = binaries[1];
                let third = binaries[2];
                if (((second - 1) & first) !== 0 && ((third - 1) & second) !== 0) {
                    return -1;
                }
                if (((first - 1) & second) !== 0 && ((second - 1) & third) !== 0) {
                    return 1;
                }
                return 0;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 0) {
                    let newBinaries = [0, 0, 0];
                    let middle = binaries[1];
                    let firstBits: [number, number]; let thirdBits: [number, number]; // [smallerBits, biggerBits]
                    while (middle !== 0) {
                        let nextBit = BinaryUtils.getFirstBit(middle);
                        middle &= ~nextBit;

                        firstBits = [0, 0];
                        thirdBits = [0, 0];
                        if (digitsRepeat) {
                            firstBits[0] = ((nextBit << 1) - 1) & binaries[0];
                            thirdBits[0] = ((nextBit << 1) - 1) & binaries[2];
                            firstBits[1] = ~(nextBit - 1) & binaries[0];
                            thirdBits[1] = ~(nextBit - 1) & binaries[2];
                        } else { // !digitsRepeat
                            firstBits[0] = (nextBit - 1) & binaries[0];
                            thirdBits[0] = (nextBit - 1) & binaries[2];
                            firstBits[1] = ((~(nextBit - 1)) << 1) & binaries[0];
                            thirdBits[1] = ((~(nextBit - 1)) << 1) & binaries[2];
                        }

                        let isPossible = false;
                        for (let i = 0; i < 2; i++) { // smaller and bigger
                            let first = firstBits[i];
                            let third = thirdBits[i];
                            let firstBitCount = BinaryUtils.countBits32(first);
                            let thirdBitCount = BinaryUtils.countBits32(third);
                            if (firstBitCount !== 0 && thirdBitCount !== 0) {
                                if (BinaryUtils.countBits32(first | third) !== 1 || digitsRepeat) {
                                    newBinaries[2] |= (firstBitCount === 1 && !digitsRepeat) ? third & ~first : third;
                                    newBinaries[0] |= (thirdBitCount === 1 && !digitsRepeat) ? first & ~third : first;
                                    isPossible = true;
                                }
                            }
                        }
                        if (isPossible) {
                            newBinaries[1] |= nextBit;
                        }
                    }
                    for (let i = 0; i < 3; i++) {
                        binaries[i] = newBinaries[i];
                    }
                } else if (hintValue === -1) {
                    binaries[1] &= BinaryUtils.getLastBit(binaries[2]) - 1;
                    binaries[0] &= BinaryUtils.getLastBit(binaries[1]) - 1;
                    binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[0]) << 1) - 1)
                    binaries[2] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
                } else if (hintValue === 1) {
                    binaries[1] &= BinaryUtils.getLastBit(binaries[0]) - 1;
                    binaries[2] &= BinaryUtils.getLastBit(binaries[1]) - 1;
                    binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[2]) << 1) - 1)
                    binaries[0] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
                }
                if (binaries[1] === 0 || binaries[2] === 0) {
                    binaries[0] = 0;
                }
            },

            solveAll(binaries: number[], hint: number[], digitsRepeat: boolean): number[] {
                if (hint.length === 3) {
                    return hint;
                }
                let newBinaries = [0, 0, 0];
                let newHint: number[] = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.line.rossini.solveBinaries(binaries, hint[i], digitsRepeat);
                    if (copy[0] !== 0) {
                        newHint.push(hint[i]);
                        for (let j = 0; j < 3; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < 3; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.rossini;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):

                        return _this.solveAll(binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // the hint is the value that is at the xth position, where x is the first value
        xPositionValue: {
            getHint(binaries: number[]): number {
                let position = BinaryUtils.getFirstBitShift(binaries[0]);
                if (position >= binaries.length) {
                    throw "xPositionValue rule can't be used with some possible values bigger than the sudoku sizes.";
                }
                return BinaryUtils.getFirstBitShift(binaries[position]) + 1;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
                let hintBit = 1 << (hintValue - 1);
                if ( !digitsRepeat && hintValue !== 1) {
                    binaries[0] &= ~hintBit;
                }
                let first = binaries[0];
                let lastPossiblePosition = -1;
                let possibleCount = 0;
                let allPositions = BinaryUtils.binary32ToShifts(fullBinary);
                for (let i = 0; i < allPositions.length; i++) {
                    let position = allPositions[i];
                    let nextBit = 1 << position;
                    if ((first & nextBit) === 0) {
                        if ( !digitsRepeat) {
                            binaries[position] &= ~hintBit;
                        }
                    } else if ((binaries[position] & hintBit) === 0) {
                        binaries[0] &= ~nextBit;
                    } else {
                        possibleCount++;
                        lastPossiblePosition = position;
                    }
                }
                if (possibleCount === 1) {
                    binaries[lastPossiblePosition] = hintBit;
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.line.xPositionValue.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.xPositionValue;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // the hint tells you two(or one if at the edge) numbers that are next to the middle number
        // saved like this: 1203 = 12, 3 - 0 as a hint is not possible
        nextToSmallBig: {
            getHint(binaries: number[], middleBit: number): number {
                if (binaries.length === 1) {
                    throw "Can't use nextToOne rule on regions with region length of 1";
                }
                let positions = [];
                for (let i = 0; i < binaries.length; i++) {
                    if (binaries[i] === middleBit) {
                        positions.push(i);
                    }
                }
                if (positions.length === 0) {
                    throw "Can't use nextToSmallBig rule with regions that may not contain the middle number.";
                }
                let position = positions.length === 1 ? positions[0] : ArrayUtils.getRandomElement(positions);
                let hintValue = 0;
                let multiplier = 1;
                if (position !== 0) {
                    hintValue += BinaryUtils.getFirstBitShift(binaries[position - 1]) + 1;
                    multiplier *= 100;
                }
                if (position !== binaries.length - 1) {
                    hintValue += (BinaryUtils.getFirstBitShift(binaries[position + 1]) + 1) * multiplier;
                }
                return hintValue;
            },

            solveHint(binaries: number[], middleBit: number, hint: number[]): number[] {
                let possibleHintValues: number[][] = [];
                for (let i = 0; i < binaries.length; i++) {
                    if (binaries[i] === middleBit) {
                        let hintValues = [];
                        if (i !== 0) {
                            hintValues.push(BinaryUtils.getFirstBitShift(binaries[i - 1]) + 1);
                        }
                        if (i !== binaries.length - 1) {
                            hintValues.push(BinaryUtils.getFirstBitShift(binaries[i + 1]) + 1);
                        }
                        ArrayUtils.sortNumbers(hintValues);
                        possibleHintValues.push(hintValues);
                    }
                }
                let possibleHints: number[] = [];
                for (let i = 0; i < hint.length; i++) {
                    let nextHintValue = hint[i];
                    let nextValues = [];
                    while (nextHintValue !== 0) {
                        nextValues.push(nextHintValue % 100);
                        nextHintValue = Math.floor(nextHintValue / 100);
                    }
                    ArrayUtils.sortNumbers(nextValues);

                    let isPossible = false;
                    for (let j = 0; j < possibleHintValues.length; j++) {
                        if (possibleHintValues[j].length !== nextValues.length) {
                            continue;
                        }
                        let couldBePossible = true;
                        for (let k = 0; k < possibleHintValues[j].length; k++) {
                            if (possibleHintValues[j][k] !== nextValues[k]) {
                                couldBePossible = false;
                            }
                        }
                        if (couldBePossible) {
                            isPossible = true;
                            break;
                        }
                    }
                    if (isPossible) {
                        possibleHints.push(hint[i]);
                    }
                }
                return possibleHints;
            },

            solveEdges(binaries: number[], middleBit: number, nextToEdge: number, digitsRepeat: boolean): void {
                let both = middleBit | nextToEdge;
                let isAtStart = false;
                let isAtEnd = false;
                let canBeAtStart = false;
                let canBeAtEnd = false;
                if ((binaries[0] & middleBit) !== 0 && (binaries[1] & nextToEdge) !== 0) {
                    canBeAtStart = true;
                    if ( !digitsRepeat && ((binaries[0] === middleBit) || (binaries[1] === nextToEdge))) {
                        isAtStart = true;
                    }
                }
                let lastId = binaries.length - 1;
                if ((binaries[lastId] & middleBit) !== 0 && (binaries[lastId - 1] & nextToEdge) !== 0) {
                    canBeAtEnd = true;
                    if ( !digitsRepeat && ((binaries[lastId] === middleBit) || (binaries[lastId - 1] === nextToEdge))) {
                        isAtEnd = true;
                    }
                }
                if ((isAtStart && isAtEnd) || ( !canBeAtStart && !canBeAtEnd)) {
                    binaries[0] = 0;
                    return;
                } else if (isAtStart || (canBeAtStart && !canBeAtEnd)) {
                    if ( !digitsRepeat) {
                        binaries[lastId] &= ~both;
                        binaries[lastId - 1] &= ~both;
                    }
                    binaries[0] = middleBit;
                    binaries[1] = nextToEdge;
                    if ( !digitsRepeat) {
                        if (binaries[lastId] === 0 || binaries[lastId - 1] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                } else if (isAtEnd || ( !canBeAtStart && canBeAtEnd)) {
                    if ( !digitsRepeat) {
                        binaries[0] &= ~both;
                        binaries[1] &= ~both;
                    }
                    binaries[lastId] = middleBit;
                    binaries[lastId - 1] = nextToEdge;
                    if ( !digitsRepeat) {
                        if (binaries[0] === 0 || binaries[1] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                }
                if (binaries.length === 3) {
                    binaries[1] &= nextToEdge;
                } else if (binaries.length === 2) {
                    binaries[0] &= both;
                    binaries[1] &= both;
                }
                if ( !digitsRepeat) {
                    for (let i = 2; i < binaries.length - 2; i++) {
                        binaries[i] &= ~both;
                        if (binaries[i] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                }
            },

            solveInMiddle(binaries: number[], middleBit: number, neighbors: number[], digitsRepeat: boolean): void {
                let positions: number[] = [];
                let areReverse: boolean[] = [];
                for (let i = 1; i < binaries.length - 1; i++) {
                    if ((binaries[i] & middleBit) === 0) {
                        continue;
                    }
                    if ((binaries[i - 1] & neighbors[0]) !== 0 && (binaries[i + 1] & neighbors[1]) !== 0) {
                        positions.push(i);
                        areReverse.push(false);
                    }
                    if ((binaries[i + 1] & neighbors[0]) !== 0 && (binaries[i - 1] & neighbors[1]) !== 0) {
                        positions.push(i);
                        areReverse.push(true);
                    }
                }
                let commonBinaries = middleBit | neighbors[0] | neighbors[1];
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < positions.length; i++) {
                    let binariesCopy = ArrayUtils.deepcopy(binaries);
                    let position = positions[i];
                    let toLeft = neighbors[areReverse[i] ? 1 : 0];
                    let toRight = neighbors[areReverse[i] ? 0 : 1];
                    if ( !digitsRepeat) {
                        for (let j = 0; j < binariesCopy.length; j++) {
                            if (j === position + 1 || j === position || j === position - 1) {
                                continue;
                            }
                            binariesCopy[j] &= ~commonBinaries;
                            if (binariesCopy[j] === 0) {
                                binariesCopy[0] = 0;
                                break;
                            }
                        }
                    }
                    if (binariesCopy[0] === 0) {
                        continue;
                    }
                    binariesCopy[position] = middleBit;
                    binariesCopy[position - 1] = toLeft;
                    binariesCopy[position + 1] = toRight;
                    for (let j = 0; j < binariesCopy.length; j++) {
                        newBinaries[j] |= binariesCopy[j];
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] = newBinaries[i];
                }
            },

            solveBinaries(binaries: number[], middleBit: number, hintValue: number, digitsRepeat: boolean): void {
                let binaryValues = [];
                let hintValueCopy = hintValue;
                while (hintValueCopy !== 0) {
                    binaryValues.push(1 << (hintValueCopy % 100 - 1));
                    hintValueCopy = Math.floor(hintValueCopy / 100);
                }
                if (binaryValues.length === 1) { // is at the edge
                    Rule.line.nextToSmallBig.solveEdges(binaries, middleBit, binaryValues[0], digitsRepeat)
                } else { // is in the middle
                    Rule.line.nextToSmallBig.solveInMiddle(binaries, middleBit, binaryValues, digitsRepeat);
                }
            },

            solveAll(binaries: number[], middleBit: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.line.nextToSmallBig.solveBinaries(copy, middleBit, hint[i], digitsRepeat);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean, isSmall: boolean): number[] | null {
                let _this = Rule.line.nextToSmallBig;
                let middleBit = isSmall ? BinaryUtils.getFirstBit(fullBinary) : BinaryUtils.getLastBit(fullBinary);
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, middleBit)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, middleBit, hint!);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, middleBit, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, middleBit, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // the hint tells you the numbers that appear in the region (3 cells), saved like this: 120305 = 12, 3, 5 or 104 = 1, 4
        outside: {
            getHint(binaries: number[], determinate: boolean): number {
                let hint = [];
                for (let i = 0; i < binaries.length; i++) {
                    let next = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    if (hint.indexOf(next) === -1) {
                        hint.push(next);
                    }
                }
                if (determinate) {
                    let hintCount = Math.floor(Math.random() * hint.length) + 1;
                    if (hintCount === 1) {
                        return(ArrayUtils.getRandomElement(hint));
                    } else if (hintCount === 2) {
                        if (hint.length === 2) {
                            return hint[0] * 100 + hint[1];
                        }
                        let ommited = Math.floor(Math.random() * 3);
                        let multiplier = 1;
                        let hintValue = 0;
                        for (let i = 0; i < 3; i++) {
                            if (i !== ommited) {
                                hintValue += hint[i] * multiplier;
                                multiplier *= 100;
                            }
                        }
                        return hintValue;
                    }
                }
                let multiplier = 100;
                let hintValue = hint[0];
                for (let i = 1; i < hint.length; i++) {
                    hintValue += hint[i] * multiplier;
                    multiplier *= 100;
                }
                return hintValue;
            },

            solveHint(binaries: number[], hintValues: number[]): number[] {
                let mask = 0;
                for (let i = 0; i < binaries.length; i++) {
                    mask |= binaries[i];
                }
                let possibleHints: number[] = [];
                for (let i = 0; i < hintValues.length; i++) {
                    let first = Math.floor(hintValues[i] / 10000);
                    let second = Math.floor((hintValues[i] % 10000) / 100);
                    let third = hintValues[i] % 100;
                    if (
                        (first !== 0 && (mask & (1 << (first - 1))) === 0) ||
                        (second !== 0 && (mask & (1 << (second - 1))) === 0) ||
                        ((mask & (1 << (third - 1))) === 0)
                    ) {
                        continue;
                    }
                    possibleHints.push(hintValues[i]);
                }
                return possibleHints;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                let first = Math.floor(hintValue / 10000);
                let second = Math.floor((hintValue % 10000) / 100);
                let third = hintValue % 100;
                let hintBinary = [1 << (third - 1)];
                if (first !== 0) {
                    hintBinary.push(1 << (first - 1));
                }
                if (second !== 0) {
                    hintBinary.push(1 << (second - 1));
                }
                let commonMask = 0;
                for (let i = 0; i < hintBinary.length; i++) {
                    commonMask |= hintBinary[i];
                }
                if (hintBinary.length === 3) {
                    for (let i = 0; i < binaries.length; i++) {
                        binaries[i] &= commonMask;
                    }
                    Rule.region.normal.solve(Solver.flags.BASIC_STRATEGY, binaries, commonMask);
                } else if (hintBinary.length === 2) {
                    let counts = [0, 0];
                    let secondLastPos = [-1, -1];
                    let lastPos = [-1, -1];
                    for (let i = 0; i < binaries.length; i++) {
                        for (let j = 0; j < 2; j++) {
                            if ((binaries[i] & hintBinary[j]) !== 0) {
                                counts[j]++;
                                secondLastPos[j] = lastPos[j];
                                lastPos[j] = i;
                            }
                        }
                    }
                    if (counts[0] === 0 || counts[1] === 0) {
                        binaries[0] = 0;
                        return;
                    } else if (counts[0] === 2 && counts[1] === 2) {
                        if (secondLastPos[0] === secondLastPos[1] && lastPos[0] === lastPos[1]) {
                            binaries[secondLastPos[0]] = commonMask;
                            binaries[lastPos[0]] = commonMask;
                            return;
                        }
                    } else if (counts[0] === 1 && counts[1] === 1) {
                        if (lastPos[0] === lastPos[1]) {
                            binaries[0] = 0;
                            return;
                        } else {
                            binaries[lastPos[0]] = hintBinary[0];
                            binaries[lastPos[1]] = hintBinary[1];
                        }
                    } else if (counts[0] === 1 || counts[1] === 1) {
                        let once = counts[0] === 1 ? 0 : 1;
                        binaries[lastPos[once]] = hintBinary[once];
                        if (counts[0] === 2 || counts[1] === 2) {
                            let twice = counts[0] === 2 ? 0 : 1;
                            if (lastPos[once] === lastPos[twice]) {
                                binaries[secondLastPos[twice]] = hintBinary[twice];
                            } else if (lastPos[once] === secondLastPos[twice]) {
                                binaries[lastPos[twice]] = hintBinary[twice];
                            }
                        }
                    }
                } else {
                    let count = 0;
                    let lastPos = -1;
                    for (let i = 0; i < binaries.length; i++) {
                        if ((binaries[i] & commonMask) !== 0) {
                            count++;
                            lastPos = i;
                        }
                    }
                    if (count === 0) {
                        binaries[0] = 0;
                        return;
                    } else if (count === 1) {
                        binaries[lastPos] = commonMask;
                        return;
                    }
                }
            },

            solveAll(binaries: number[], hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.line.outside.solveBinaries(copy, hint[i], digitsRepeat);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.outside;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, true)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, hint!);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // positions - 1, 2 - first or second of that parity
        // types - 0 even or odd(gets chosen randomly), 1 odd, 2 even, 3 same parity, 4 other parity
        // the order in which you enter positions and types is important, as the program is then able to easily
        // know which number from a hint is even/odd etc.
        // - for this reason you can't have repeating numbers in types!!! - AND type 0,  is incompatible with the other types
        firstSeenVariant: {
            getHint(binaries: number[], positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): number[] {
                if (types[0] === 0) {
                    let hint = [];
                    let position = positions[0];
                    let masks = [BinaryUtils.getOddMask(), BinaryUtils.getEvenMask()];
                    for (let i = 0; i < 2; i++) {
                        let count = 0;
                        for (let j = 0; j < binaries.length; j++) {
                            if ((binaries[j] & masks[i]) !== 0) {
                                count++;
                            }
                            if (count === position) {
                                hint.push(BinaryUtils.getFirstBitShift(binaries[j]) + 1);
                                break;
                            }
                        }
                    }
                    if (hint.length === 0) {
                        binaries[0] = 0;
                    }
                    return hint;
                } else {
                    let values = [];
                    for (let i = 0; i < positions.length; i++) {
                        let position = positions[i];
                        let type = types[i];
                        let mask: number;
                        if (type === 1 || type === 2) {
                            mask = type === 1 ? BinaryUtils.getOddMask() : BinaryUtils.getEvenMask();
                        } else {
                            let thisParityMask = BinaryUtils.getOddBits(binaries[0]) === 0 ? BinaryUtils.getEvenMask() : BinaryUtils.getOddMask();
                            mask = type === 3 ? thisParityMask : ~thisParityMask;
                        }
                        let count = 0;
                        for (let j = 0; j < binaries.length; j++) {
                            if ((binaries[j] & mask) !== 0) {
                                count++;
                            }
                            if (count === position) {
                                values.push(BinaryUtils.getFirstBitShift(binaries[j]) + 1);
                                break;
                            }
                        }
                        if (count !== position) {
                            binaries[0] = 0;
                            return [];
                        }
                    }
                    let multiplier = 1;
                    let hint = 0;
                    for (let i = 0; i < values.length; i++) {
                        hint += values[i] * multiplier;
                        multiplier *= 100;
                    }
                    return [hint];
                }
            },

            solveHint(binaries: number[], hint: number[], positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): number[] {
                if (types[0] === 0) {
                    let newHints = [];
                    let position = positions[0];
                    let masks = [BinaryUtils.getOddMask(), BinaryUtils.getEvenMask()];
                    for (let i = 0; i < 2; i++) {
                        let count = 0;
                        for (let j = 0; j < binaries.length; j++) {
                            if ((binaries[j] & masks[i]) !== 0) {
                                count++;
                            }
                            if (count === position) {
                                let number = BinaryUtils.getFirstBitShift(binaries[j]) + 1;
                                if (hint.indexOf(number) !== -1) {
                                    newHints.push(number);
                                }
                                break;
                            }
                        }
                    }
                    if (newHints.length === 0) {
                        binaries[0] = 0;
                    }
                    return newHints;
                } else {
                    let newHint = Rule.line.firstSeenVariant.getHint(binaries, positions, types);
                    if (newHint.length === 0 || hint!.indexOf(newHint[0]) === -1) {
                        binaries[0] = 0;
                        return [];
                    }
                    return newHint;
                }
            },

            getHintBitsFromHintValue(hintValue: number): number[] {
                let bits = [];
                while (hintValue !== 0) {
                    let nextNumber = hintValue % 100;
                    bits.push(1 << (nextNumber - 1));
                    hintValue = Math.floor(hintValue / 100);
                }
                return bits;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): void {
                let _this = Rule.line.firstSeenVariant;
                let hintBits = _this.getHintBitsFromHintValue(hintValue);
                for (let i = 0; i < hintBits.length; i++) {
                    let position = positions[i];
                    let type = types[i];
                    let hintBit = hintBits[i];
                    let thisParityMask = BinaryUtils.getEvenBits(hintBit) === 0 ? BinaryUtils.getOddMask() : BinaryUtils.getEvenMask();
                    let otherParityMask = ~thisParityMask;
                    let fullThisParity = fullBinary & thisParityMask;
                    let fullOtherParity = fullBinary & otherParityMask;

                    // console.log(ArrayUtils.deepcopy(binaries));
                    if (type === 3) {
                        binaries[0] &= thisParityMask;
                    } else if (type === 4) {
                        binaries[0] &= otherParityMask;
                    }
                    if (binaries[0] === 0) {
                        return;
                    }

                    let presenceFound = false;
                    let positionsLeft = position - 1;
                    let thisParityFound = 0;
                    let readyForPresence = true;
                    for (let j = 0; j < binaries.length; j++) {
                        if (positionsLeft === 0) {
                            if ( !readyForPresence) {
                                break;
                            }
                            let presence = binaries[j] & hintBit;
                            if (presence !== 0) {
                                presenceFound = true;
                            }
                            binaries[j] &= fullOtherParity | presence;
                        } else {
                            if ((binaries[j] & thisParityMask) !== 0) {
                                thisParityFound++;
                                if ( !digitsRepeat && thisParityFound < position) {
                                    binaries[j] &= ~hintBit;
                                }
                                if ((binaries[j] & otherParityMask) === 0) {
                                    positionsLeft--;
                                } else {
                                    readyForPresence = false;
                                }
                            }
                        }
                        if (binaries[j] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                        if (presenceFound) {
                            break;
                        }
                    }
                    if ( !presenceFound && readyForPresence) {
                        binaries[0] = 0;
                        return;
                    }

                    // from the other side
                    if (digitsRepeat) {
                        return;
                    }
                    let fullRestOfThisParity = fullThisParity & ~hintBit;
                    let bitsSurplus = binaries.length - BinaryUtils.countBits32(fullOtherParity) - position;
                    let soFar = 0;
                    let surplusFound = 0;
                    for (let j = binaries.length - 1; j > -1; j--) {
                        if (surplusFound < bitsSurplus) {
                            binaries[j] &= ~hintBit;
                        }
                        soFar |= binaries[j] & fullRestOfThisParity;
                        if (surplusFound < BinaryUtils.countBits32(soFar)) {
                            surplusFound++;
                        }
                    }
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean, positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.line.firstSeenVariant.solveBinaries(copy, fullBinary, hint[i], digitsRepeat, positions, types);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(
                binaries: number[], fullBinary: number, hint: number[] | null, solveType: number,
                digitsRepeat: boolean, positions: (1 | 2)[], types: (0 | 1 | 2 | 3 | 4)[]
            ): number[] | null {
                let _this = Rule.line.firstSeenVariant;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return _this.getHint(binaries, positions, types);
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, hint!, positions, types);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat, positions, types);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat, positions, types);
                    default:
                        return null;
                }
            },
        },


        // the line read forwards and backwards must spell the same
        palindrome: {
            solve(binaries: number[]): void {
                let half = Math.ceil(binaries.length / 2);
                for (let i = 0; i < half; i++) {
                    let common = binaries[i] & binaries[binaries.length - 1 - i];
                    binaries[i] = common;
                    binaries[binaries.length - 1 - i] = common;
                }
            },
        },

        // numbers along the line must form an arithmetic sequence (difference of each adjacent pair is the same across the whole line)
        sequence: {
            solve(binaries: number[]): void {
                if (binaries.length < 3) {
                    return;
                }
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < first.length; i++) {
                    for (let j = 0; j < second.length; j++) {
                        let start = first[i];
                        let difference = second[j] - first[i];
                        let end = start + difference * (binaries.length - 1);
                        if (end > 32 || end < 1) {
                            continue;
                        }
                        let isPossible = true;
                        for (let k = 0; k < binaries.length; k++) {
                            if ((binaries[k] & (1 << (start + difference * k - 1))) === 0) {
                                isPossible = false;
                                break;
                            }
                        }
                        if (isPossible) {
                            for (let k = 0; k < binaries.length; k++) {
                                newBinaries[k] |= 1 << (start + difference * k - 1);
                            }
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] = newBinaries[i];
                }
            },
        },

        // numbers must grow from the bulb to the tip of the thermometer
        thermometer: {
            // first binary is the bulb
            solve(binaries: number[]): void {
                for (let i = 0; i < binaries.length - 1; i++) {
                    binaries[i + 1] &= (~(BinaryUtils.getFirstBit(binaries[i]) - 1)) << 1;
                }
                for (let i = binaries.length - 1; i > 0; i--) {
                    binaries[i - 1] &= BinaryUtils.getLastBit(binaries[i]) - 1;
                }
            },
        },

        // thermometer but we don't know the direction
        thermometerUnoriented : {
            solve(binaries: number[]): void {
                let oppositeBins = [];
                for (let i = 0; i < binaries.length; i++) {
                    oppositeBins.push(binaries[binaries.length - i - 1]);
                }
                let arePossible = [true, true];
                for (let i = 0; i < 2; i++) {
                    let current = i === 0 ? binaries : oppositeBins;
                    for (let j = 0; j < current.length - 1; j++) {
                        current[j + 1] &= (~(BinaryUtils.getFirstBit(current[j]) - 1)) << 1;
                        if (current[j + 1] === 0) {
                            arePossible[i] = false;
                            break;
                        }
                    }
                    for (let j = current.length - 1; j > 0; j--) {
                        current[j - 1] &= BinaryUtils.getLastBit(current[j]) - 1;
                        if (current[j - 1] === 0) {
                            arePossible[i] = false;
                            break;
                        }
                    }
                }

                if ( !arePossible[0] && !arePossible[1]) {
                    binaries[0] = 0;
                    return;
                }
                if ( !arePossible[1]) {
                    return;
                }
                for (let i = 0; i < binaries.length; i++) {
                    if ( !arePossible[0]) {
                        binaries[i] = oppositeBins[binaries.length - 1 - i];
                    } else {
                        binaries[i] |= oppositeBins[binaries.length - 1 - i];
                    }
                }
            },
        },

        // numbers along the line must go up and down repeatedly
        upAndDown: {
            solve(binaries: number[]): void {
                let newBinaries: number[][] = [binaries, ArrayUtils.deepcopy(binaries)];
                for (let i = 0; i < 2; i++) {
                    let dir = i; // 0b0 or 0b1 - 0b0 means next is larger, 0b1 opposite
                    for (let j = 0; j < binaries.length - 1; j++) {
                        if (dir === 0) {
                            newBinaries[i][j] &= BinaryUtils.getLastBit(newBinaries[i][j + 1]) - 1;
                            newBinaries[i][j + 1] &= (~(BinaryUtils.getFirstBit(newBinaries[i][j]) - 1)) << 1;
                        } else {
                            newBinaries[i][j] &= (~(BinaryUtils.getFirstBit(newBinaries[i][j + 1]) - 1)) << 1;
                            newBinaries[i][j + 1] &= BinaryUtils.getLastBit(newBinaries[i][j]) - 1;
                        }
                        if (newBinaries[i][j] === 0 || newBinaries[i][j + 1] === 0) {
                            newBinaries[i][0] = 0;
                            break;
                        }
                        dir ^= 0b1;
                    }
                }
                if (newBinaries[1][0] === 0) {
                    return;
                } else {
                    let firstPossible = newBinaries[0][0] !== 0;
                    for (let i = 0; i < binaries.length; i++) {
                        if ( !firstPossible) {
                            binaries[i] = newBinaries[1][i];
                        } else {
                            binaries[i] |= newBinaries[1][i];
                        }
                    }
                }
            },
        },

        // hint is the count of the particular parity
        countTheParityOnes: {
            getHint(binaries: number[], countEven: boolean): number {
                let count = 0;
                for (let i = 0; i < binaries.length; i++) {
                    let isEven = BinaryUtils.getEvenBits(binaries[i]) !== 0;
                    if (isEven && countEven) {
                        count++;
                    } else if ( !isEven && !countEven) {
                        count++;
                    }
                }
                return count;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, countEven: boolean): void {
                if (binaries.length < hintValue) {
                    binaries[0] = 0;
                    return;
                }
                let onlyCount = 0; // have only that parity
                let parityCount = 0;
                for (let i = 0; i < binaries.length; i++) {
                    let thisParityBits = countEven ? BinaryUtils.getEvenBits(binaries[i]) : BinaryUtils.getOddBits(binaries[i]);
                    if (thisParityBits !== 0) {
                        let otherParityBits = countEven ? BinaryUtils.getOddBits(binaries[i]) : BinaryUtils.getEvenBits(binaries[i]);
                        if (otherParityBits === 0) {
                            onlyCount++;
                        }
                        parityCount++;
                    }
                }
                if (parityCount < hintValue || onlyCount > hintValue) {
                    binaries[0] = 0;
                    return;
                }
                if (
                    (onlyCount === hintValue && parityCount === hintValue) ||
                    (onlyCount < hintValue && parityCount > hintValue)
                ) {
                    return;
                }
                if (onlyCount === hintValue) { // onlyCount === hintValue && parityCount > hintValue
                    for (let i = 0; i < binaries.length; i++) {
                        let otherParityBits = countEven ? BinaryUtils.getOddBits(binaries[i]) : BinaryUtils.getEvenBits(binaries[i]);
                        if (otherParityBits !== 0) {
                            binaries[i] = otherParityBits;
                        }
                    }
                } else { // onlyCount < hintValue && parityCount === hintValue
                    for (let i = 0; i < binaries.length; i++) {
                        let thisParityBits = countEven ? BinaryUtils.getEvenBits(binaries[i]) : BinaryUtils.getOddBits(binaries[i]);
                        if (thisParityBits !== 0) {
                            binaries[i] = thisParityBits;
                        }
                    }
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], countEven: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.line.countTheParityOnes.solveBinaries(copy, fullBinary, hint[i], countEven);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, countEven: boolean): number[] | null {
                let _this = Rule.line.countTheParityOnes;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, countEven)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries, countEven);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], countEven);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, countEven);
                    default:
                        return null;
                }
            },
        },

        // hint is the amount of distinct numbers
        countDifferentOnes: {
            getHint(binaries: number[]): number {
                let common = 0;
                for (let i = 0; i < binaries.length; i++) {
                    common |= binaries[i];
                }
                return BinaryUtils.countBits32(common);
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
                if (digitsRepeat) {
                    if (hintValue > binaries.length) {
                        binaries[0] = 0;
                        return;
                    } else if (hintValue === binaries.length) {
                        Rule.region.normal.solve(Solver.flags.BASIC_STRATEGY, binaries, fullBinary);
                        return;
                    }

                    let multiple = [];
                    let multipleCount = [];
                    let common = 0;
                    let forcedSeen = 0;
                    for (let i = 0; i < binaries.length; i++) {
                        let binary = binaries[i];
                        common |= binary;
                        if (BinaryUtils.countBits32(binary) === 1) {
                            forcedSeen |= binary;
                        } else {
                            let index = multiple.indexOf(binary);
                            if (index === -1) {
                                multiple.push(binary)
                                multipleCount.push(1);
                            } else {
                                multipleCount[index]++;
                            }
                        }
                    }
                    if (BinaryUtils.countBits32(common) < hintValue) {
                        binaries[0] = 0;
                        return;
                    } else if (BinaryUtils.countBits32(common) === hintValue) {
                        Rule.region.normal.solve(Solver.flags.BASIC_STRATEGY, binaries, common);
                        return;
                    }

                    let seenMin = forcedSeen;
                    let minCount = BinaryUtils.countBits32(seenMin);
                    for (let i = 0; i < multiple.length; i++) {
                        if ((multiple[i] & seenMin) === 0) {
                            seenMin |= multiple[i];
                            minCount++;
                        }
                    }
                    if (minCount > hintValue) {
                        binaries[0] = 0;
                        return;
                    } else if (minCount === hintValue) {
                        for (let i = 0; i < binaries.length; i++) {
                            binaries[i] &= seenMin;
                            if (binaries[i] === 0) {
                                binaries[0] = 0;
                                return;
                            }
                        }
                    }
                } else {
                    if (hintValue !== binaries.length) {
                        binaries[0] = 0;
                        return;
                    }
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                let newHint = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.line.countDifferentOnes.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                    if (copy[0] !== 0) { // if the hint is possible
                        newHint.push(hint[i])
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.countDifferentOnes;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // hint - 1 means the first numbers tells you, how many distinct numbers are in the next cells, 0 means this is not true
        japaneseArrow: {
            getHint(binaries: number[]): number {
                let allBits = 0;
                for (let i = 1; i < binaries.length; i++) {
                    allBits |= binaries[i];
                }
                if (binaries[0] === 1 << (BinaryUtils.countBits32(allBits) - 1)) {
                    return 1;
                } else {
                    return 0;
                }
            },

            solveBinaries(firstNumber: number, binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 1) {
                    Rule.line.countDifferentOnes.solveBinaries(binaries, fullBinary, firstNumber, digitsRepeat);
                    return;
                }
                if ( !digitsRepeat) {
                    if (binaries.length === firstNumber) {
                        binaries[0] = 0;
                    }
                    return;
                }

                if (firstNumber > binaries.length) {
                    return;
                }

                let multipleId = [];
                let multipleCount = [];
                let common = 0;
                let forcedSeen = 0;
                for (let i = 0; i < binaries.length; i++) {
                    let binary = binaries[i];
                    common |= binary;
                    if (BinaryUtils.countBits32(binary) === 1) {
                        forcedSeen |= binary;
                    } else {
                        let index = multipleId.indexOf(i);
                        if (index === -1) {
                            multipleId.push(i)
                            multipleCount.push(1);
                        } else {
                            multipleCount[index]++;
                        }
                    }
                }
                let commonCount = BinaryUtils.countBits32(common);
                let forcedSeenCount = BinaryUtils.countBits32(forcedSeen);
                if (firstNumber < forcedSeenCount || firstNumber > commonCount) {
                    return;
                }
                if (firstNumber === forcedSeenCount) {
                    if (common === forcedSeen) {
                        binaries[0] = 0;
                        return;
                    }
                } else if (firstNumber === forcedSeenCount + 1) {
                    if (commonCount === forcedSeenCount + 1) {
                        let extraBit = common & ~forcedSeen;
                        for (let i = 0; i < binaries.length; i++) {
                            binaries[i] &= ~extraBit;
                            if (binaries[i] === 0) {
                                binaries[0] = 0;
                                return;
                            }
                        }
                        return;
                    }
                }

                let lastFound = -1;
                let foundCount = 0;
                for (let i = 0; i < binaries.length; i++) {
                    if ((binaries[i] & ~forcedSeen) !== 0) {
                        if (foundCount === 1) {
                            foundCount++;
                            break;
                        }
                        lastFound = i;
                        foundCount++;
                    }
                }
                if (foundCount === 1) {
                    if (firstNumber === forcedSeenCount) {
                        binaries[lastFound] &= ~forcedSeen;
                    } else if (firstNumber === forcedSeenCount + 1) {
                        binaries[lastFound] &= forcedSeen;
                    }
                    if (binaries[lastFound] === 0) {
                        binaries[0] = 0;
                    }
                    return;
                }

                let seenMin = forcedSeen;
                let minCount = BinaryUtils.countBits32(seenMin);
                let seenOverflow = seenMin;
                let interfereLast = -1;
                let interfereCount = 0;
                for (let i = 0; i < multipleId.length; i++) {
                    let id = multipleId[i]
                    let multiple = binaries[id];
                    let hasCommon = false;
                    if ((multiple & seenOverflow) !== 0 || multipleCount[i] !== 1) {
                        hasCommon = true;
                    } else {
                        for (let j = i + 1; j < multipleId.length; j++) {
                            let nextMultiple = binaries[multipleId[j]];
                            if ((multiple & nextMultiple) !== 0) {
                                hasCommon = true;
                            }
                        }
                    }
                    if (hasCommon) {
                        seenOverflow |= multiple;
                        interfereLast = id;
                        interfereCount += multipleCount[i];
                    } else {
                        seenMin |= multiple;
                        minCount++;
                    }
                }
                if (firstNumber < minCount) {
                    return;
                }
                if (interfereCount === 0 && minCount === firstNumber) {
                    binaries[0] = 0;
                    return;
                } else if (interfereCount === 1) {
                    if (firstNumber === minCount) {
                        binaries[interfereLast] &= ~seenMin;
                    } else if (firstNumber === minCount + 1) {
                        binaries[interfereLast] &= seenMin;
                    }
                    if (binaries[interfereLast] === 0) {
                        binaries[0] = 0;
                    }
                    return;
                } else if (commonCount === BinaryUtils.countBits32(seenMin) + 1 && firstNumber === minCount + 1) {
                    let extraBit = common & ~seenMin;
                    for (let i = 0; i < binaries.length; i++) {
                        binaries[i] &= ~extraBit;
                        if (binaries[i] === 0) {
                            binaries[0] = 0;
                            return;
                        }
                    }
                    return;
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): void {
                let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
                for (let i = 0; i < 32; i++) {
                    if ((binaries[0] & (1 << i)) === 0) {
                        continue;
                    }
                    let copy = [];
                    for (let i = 1; i < binaries.length; i++) {
                        copy.push(binaries[i]);
                    }
                    Rule.line.japaneseArrow.solveBinaries(i + 1, copy, fullBinary, hint[0], digitsRepeat);
                    if (copy[0] !== 0) {
                        newBinaries[0] |= 1 << i;
                        for (let j = 0; j < copy.length; j++) {
                            newBinaries[j + 1] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= newBinaries[i];
                }
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.japaneseArrow;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return null;
                    default:
                        return null;
                }
            },
        },

        // hint - 1 means the first number must appear in at least one more cell of the region, 0 means it must not
        detection: {
            getHint(binaries: number[]): number {
                for (let i = 1; i < binaries.length; i++) {
                    if (binaries[i] === binaries[0]) {
                        return 1;
                    }
                }
                return 0;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 0) {
                    if ( !digitsRepeat) {
                        return;
                    }
                    if (BinaryUtils.countBits32(binaries[0]) === 1) {
                        for (let i = 1; i < binaries.length; i++) {
                            binaries[i] &= ~binaries[0];
                            if (binaries[i] === 0) {
                                binaries[0] = 0;
                                return;
                            }
                        }
                    } else {
                        let forced = 0;
                        for (let i = 1; i < binaries.length; i++) {
                            if (BinaryUtils.countBits32(binaries[i]) === 1) {
                                forced |= binaries[i];
                            }
                        }
                        binaries[0] &= ~forced;
                    }
                } else { // hintValue === 1
                    if ( !digitsRepeat) {
                        binaries[0] = 0;
                        return;
                    }
                    let seenOnce = 0;
                    let seenMultiple = 0;
                    let mask = binaries[0];
                    for (let i = 1; i < binaries.length; i++) {
                        seenMultiple |= binaries[i] & seenOnce;
                        seenOnce |= binaries[i] & mask;
                    }
                    binaries[0] = seenOnce;
                    if (BinaryUtils.countBits32(binaries[0]) === 1 && (binaries[0] & seenMultiple) === 0) {
                        for (let i = 1; i < binaries.length; i++) {
                            if ((binaries[0] & binaries[i]) !== 0) {
                                binaries[i] = binaries[0];
                                return;
                            }
                        }
                    }
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.line.detection;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return null;
                    default:
                        return null;
                }
            },
        },
    }

    // region - one cell
    public static single = {
        // 1 means odd, 2 means even
        evenOdd: {
            getHint(binaries: number[]): number {
                return BinaryUtils.getEvenBits(binaries[0]) === 0 ? 1 : 2;
            },

            solveBinaries(binaries: number[], hintValue: number, solveEven: boolean, solveOdd: boolean): void {
                if (hintValue === 1 && solveOdd) {
                    binaries[0] = BinaryUtils.getOddBits(binaries[0]);
                } else if (hintValue === 2 && solveEven) {
                    binaries[0] = BinaryUtils.getEvenBits(binaries[0]);
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, solveEven: boolean, solveOdd: boolean): number[] | null {
                let _this = Rule.single.evenOdd;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], solveEven, solveOdd);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return null;
                    default:
                        return null;
                }
            },
        },
    }

    // region - always a pair of two cells
    public static pair = {
        // common is for greaterThanOrEqual, kropki, kropkiSquared, sum, difference, product, quotient, etc.
        solveAllCommon(solveBinaries: PairSolveBinaries, binaries: number[], hint: number[], digitsRepeat: boolean): number[] {
            let newBinaries = [0, 0];
            let newHint: number[] = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                solveBinaries(copy, hint[i], digitsRepeat);
                if (copy[0] !== 0) {
                    newHint.push(hint[i]);
                    newBinaries[0] |= copy[0];
                    newBinaries[1] |= copy[1];
                }
            }

            binaries[0] &= newBinaries[0];
            binaries[1] &= newBinaries[1];
            return newHint;
        },

        // no hint - digits aren't the same - antiknight, antiking, etc.
        anti: {
            solve(binaries: number[]): void {
                if (BinaryUtils.countBits32(binaries[0]) === 1) {
                    binaries[1] &= ~binaries[0];
                }
                if (BinaryUtils.countBits32(binaries[1]) === 1) {
                    binaries[0] &= ~binaries[1];
                }
            },
        },

        // no hint
        nonconsecutive: {
            solveOneWay(first: number, second: number, digitsRepeat: boolean): number {
                let bitCount = BinaryUtils.countBits32(first);
                if (bitCount === 1) {
                    let firstBit = BinaryUtils.getFirstBit(first);
                    let mask = firstBit << 1 | firstBit >>> 1;
                    if ( !digitsRepeat) {
                        mask |= firstBit;
                    }
                    second &= ~mask;
                } else if (bitCount === 2) {
                    let firstBit = BinaryUtils.getFirstBit(first);
                    let secondBit = BinaryUtils.getFirstBit(first & ~firstBit);
                    if (firstBit << 1 === secondBit && !digitsRepeat) {
                        second &= ~(firstBit | secondBit);
                    } else if (firstBit << 2 === secondBit) {
                        second &= ~(firstBit << 1);
                    }
                } else if (bitCount === 3 && !digitsRepeat) {
                    if ((first & (first >>> 1) & (first >>> 2)) !== 0) {
                        second &= ~(BinaryUtils.getFirstBit(first) << 1);
                    }
                }
                return second;
            },

            solve(binaries: number[], digitsRepeat: boolean): void {
                let first = binaries[0];
                let second = binaries[1];

                let _this = Rule.pair.nonconsecutive;
                let wasDifferent = true;
                while (wasDifferent) {
                    let oldFirst = first;
                    let oldSecond = second;
                    second = _this.solveOneWay(oldFirst, oldSecond, digitsRepeat);
                    first = _this.solveOneWay(second, oldFirst, digitsRepeat);
                    if (oldFirst === first && oldSecond === second) {
                        wasDifferent = false;
                    }
                }

                binaries[0] = first;
                binaries[1] = second;
            },
        },

        // with hint, 0 means nonconsecutive, 1 means consecutive
        consecutive: {
            getHint(binaries: number[]): number {
                return (binaries[0] << 1 === binaries[1]) || (binaries[1] << 1 === binaries[0]) ? 1 : 0;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 0) {
                    Rule.pair.nonconsecutive.solve(binaries, digitsRepeat);
                } else {
                    binaries[1] &= (binaries[0] << 1) | (binaries[0] >>> 1);
                    binaries[0] &= (binaries[1] << 1) | (binaries[1] >>> 1);
                }
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.consecutive;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return null;
                    default:
                        return null;
                }
            },
        },

        //with hint, -1 means the first one is smaller by exactly one, 0 means nonconsecutive, 1 means the first one is larger by exactly one
        greaterThanConsecutive: {
            getHint(binaries: number[]): number {
                if (binaries[0] === binaries[1] >> 1) {
                    return -1;
                } else if (binaries[0] === binaries[1] << 1) {
                    return 1;
                } else {
                    return 0;
                }
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 0) {
                    Rule.pair.nonconsecutive.solve(binaries, digitsRepeat);
                } else if (hintValue === -1) {
                    binaries[1] &= (binaries[0] << 1);
                    binaries[0] &= (binaries[1] >> 1);
                } else if (hintValue === 1) {
                    binaries[1] &= (binaries[0] >> 1);
                    binaries[0] &= (binaries[1] << 1);
                }
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.greaterThanConsecutive;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint, -1 means first is smaller, 0 is equal and 1 means the first one is larger
        greaterThanOrEqual: {
            getHint(binaries: number[]): number {
                if (binaries[0] === binaries[1]) {
                    return 0;
                } else if (binaries[0] === 1 << 31 || (binaries[0] > binaries[1] && binaries[1] !== 1 << 31)) {
                    return 1;
                } else {
                    return -1;
                }
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean = true): void {
                if (hintValue === 0) {
                    binaries[0] &= binaries[1];
                    binaries[1] = binaries[0];
                    return;
                } else if (hintValue === -1) {
                    binaries[1] &= ~((BinaryUtils.getFirstBit(binaries[0]) << 1) - 1)
                    binaries[0] &= BinaryUtils.getLastBit(binaries[1]) - 1;
                } else if (hintValue === 1) {
                    binaries[0] &= ~((BinaryUtils.getFirstBit(binaries[1]) << 1) - 1)
                    binaries[1] &= BinaryUtils.getLastBit(binaries[0]) - 1;
                }
                if (binaries[1] === 0) {
                    binaries[0] = 0;
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number): number[] | null {
                let _this = Rule.pair.greaterThanOrEqual;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0]);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, true);
                    default:
                        return null;
                }
            },
        },

        // with hint - 0 means nothing, 1 means difference of one, 2 means one is two times bigger
        kropki: {
            getHint(binaries: number[], determinate: boolean): number {
                let hint = 0;
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                hint |= (first === second + 1 || first + 1 === second) ? 1 : 0; // are consecutive
                hint |= (first === second * 2 || first * 2 === second) ? 2 : 0; // are double
                if (determinate) {
                    return BinaryUtils.getRandomBit(hint);
                }
                return hint;
            },

            solveHint(binaries: number[], hintValues: number[]): number[] {
                let hint = Rule.pair.kropki.getHint(binaries, false);
                if (hint < 3) {
                    return hintValues.indexOf(hint) === -1 ? [] : [hint];
                } else if (hint === 3) {
                    let possible = [];
                    if (hintValues.indexOf(1) !== -1) {
                        possible.push(1);
                    }
                    if (hintValues.indexOf(2) !== -1) {
                        possible.push(2);
                    }
                    if (possible.length === 2) {
                        return [BinaryUtils.getRandomBit(3)];
                    }
                    return possible;
                }
                return [];
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 0) {
                    let newFirst = 0;
                    let newSecond = 0;
                    let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                    let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                    for (let i = 0; i < first.length; i++) {
                        for (let j = 0; j < second.length; j++) {
                            if (
                                first[i] === second[j] + 1 || first[i] + 1 === second[j] ||
                                first[i] === second[j] * 2 || first[i] * 2 === second[j] ||
                                ( !digitsRepeat && first[i] === second[j])
                            ) {
                                continue;
                            }
                            newFirst |= 1 << (first[i] - 1);
                            newSecond |= 1 << (second[j] - 1);
                        }
                    }
                    binaries[0] = newFirst;
                    binaries[1] = newSecond;
                } else if (hintValue === 1) {
                    binaries[1] &= (binaries[0] << 1) | (binaries[0] >>> 1);
                    binaries[0] &= (binaries[1] << 1) | (binaries[1] >>> 1);
                } else if (hintValue === 2) {
                    let newFirst = 0;
                    let newSecond = 0;
                    let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                    let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                    for (let i = 0; i < first.length; i++) {
                        if (second.indexOf(first[i] * 2) !== -1) {
                            newSecond |= 1 << (first[i] * 2 - 1);
                        }
                        if (second.indexOf(first[i] / 2) !== -1) {
                            newSecond |= 1 << (first[i] / 2 - 1);
                        }
                    }
                    for (let i = 0; i < second.length; i++) {
                        if (first.indexOf(second[i] * 2) !== -1) {
                            newFirst |= 1 << (second[i] * 2 - 1);
                        }
                        if (first.indexOf(second[i] / 2) !== -1) {
                            newFirst |= 1 << (second[i] / 2 - 1);
                        }
                    }
                    binaries[0] = newFirst;
                    binaries[1] = newSecond;
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.kropki;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, true)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, hint!);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - 0 means nothing, 1 means either difference of one or one is two times bigger
        fadedKropki: {
            getHint(binaries: number[]): number {
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                let hasSymbol = first === second + 1 || first + 1 === second || first === second * 2 || first * 2 === second;
                return hasSymbol ? 1 : 0;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    let one = first[i];
                    for (let j = 0; j < second.length; j++) {
                        let two = second[j];
                        if (one === two && !digitsRepeat) {
                            continue;
                        }
                        let hasSymbol = one === two + 1 || one + 1 === two || one === two * 2 || one * 2 === two;
                        if ((hintValue === 0 && !hasSymbol) || (hintValue === 1 && hasSymbol)) {
                            newFirst |= 1 << (one - 1);
                            newSecond |= 1 << (two - 1);
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.fadedKropki;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - 0 means nothing, 1 means difference of two, 2 means one is three times bigger
        twoThreeKropki: {
            getHint(binaries: number[], determinate: boolean): number {
                let hint = 0;
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                hint |= (first === second + 2 || first + 2 === second) ? 1 : 0; // white
                hint |= (first === second * 3 || first * 3 === second) ? 2 : 0; // black
                if (determinate) {
                    return BinaryUtils.getRandomBit(hint);
                }
                return hint;
            },

            solveHint(binaries: number[], hintValues: number[]): number[] {
                let hint = Rule.pair.twoThreeKropki.getHint(binaries, false);
                if (hint < 3) {
                    return hintValues.indexOf(hint) === -1 ? [] : [hint];
                } else if (hint === 3) {
                    let possible = [];
                    if (hintValues.indexOf(1) !== -1) {
                        possible.push(1);
                    }
                    if (hintValues.indexOf(2) !== -1) {
                        possible.push(2);
                    }
                    if (possible.length === 2) {
                        return [BinaryUtils.getRandomBit(3)];
                    }
                    return possible;
                }
                return [];
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 1) {
                    binaries[1] &= (binaries[0] << 2) | (binaries[0] >>> 2);
                    binaries[0] &= (binaries[1] << 2) | (binaries[1] >>> 2);
                } else {
                    let newFirst = 0;
                    let newSecond = 0;
                    let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                    let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                    for (let i = 0; i < first.length; i++) {
                        let one = first[i];
                        for (let j = 0; j < second.length; j++) {
                            let two = second[j];
                            if (one === two && !digitsRepeat) {
                                continue;
                            }
                            let isValid: boolean;
                            if (hintValue === 0) {
                                isValid = (one !== two + 2 && one + 2 !== two && one !== two * 3 && one * 3 !== two);
                            } else { // hintValue === 2
                                isValid = one === two * 3 || one * 3 === two;
                            }
                            if (isValid) {
                                newFirst |= 1 << (one - 1);
                                newSecond |= 1 << (two - 1);
                            }
                        }
                    }
                    binaries[0] = newFirst;
                    binaries[1] = newSecond;
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.twoThreeKropki;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, true)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, hint!);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - 0 means nothing, 1 means difference of two, 2 means one is four times bigger
        doubleKropki: {
            getHint(binaries: number[]): number {
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                if (first === second + 2 || first + 2 === second) {
                    return 1;
                } else if (first === second * 4 || first * 4 === second) {
                    return 2;
                }
                return 0;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 1) {
                    binaries[1] &= (binaries[0] << 2) | (binaries[0] >>> 2);
                    binaries[0] &= (binaries[1] << 2) | (binaries[1] >>> 2);
                } else {
                    let newFirst = 0;
                    let newSecond = 0;
                    let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                    let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                    for (let i = 0; i < first.length; i++) {
                        let one = first[i];
                        for (let j = 0; j < second.length; j++) {
                            let two = second[j];
                            if (one === two && !digitsRepeat) {
                                continue;
                            }
                            let isValid: boolean;
                            if (hintValue === 0) {
                                isValid = (one !== two + 2 && one + 2 !== two && one !== two * 4 && one * 4 !== two);
                            } else { // hintValue === 2
                                isValid = one === two * 4 || one * 4 === two;
                            }
                            if (isValid) {
                                newFirst |= 1 << (one - 1);
                                newSecond |= 1 << (two - 1);
                            }
                        }
                    }
                    binaries[0] = newFirst;
                    binaries[1] = newSecond;
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.doubleKropki;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - 0 1 2 is the same as in kropki, 4 means one is a square of the other one
        kropkiSquared: {
            getHint(binaries: number[], determinate: boolean): number {
                let hint = 0;
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                hint |= (first === second + 1 || first + 1 === second) ? 1 : 0; // are consecutive
                hint |= (first === second * 2 || first * 2 === second) ? 2 : 0; // are double
                hint |= (first === second ** 2 || first ** 2 === second) ? 4 : 0; // are squares
                if (determinate) {
                    return BinaryUtils.getRandomBit(hint);
                }
                return hint;
            },

            solveHint(binaries: number[], hintValues: number[]): number[] {
                let hint = Rule.pair.kropkiSquared.getHint(binaries, false);
                if (hint < 3 || hint === 4) {
                    return hintValues.indexOf(hint) === -1 ? [] : [hint];
                } else {
                    let possible = [];
                    if ((hint & 1) !== 0 && hintValues.indexOf(1) !== -1) {
                        possible.push(1);
                    }
                    if ((hint & 2) !== 0 && hintValues.indexOf(2) !== -1) {
                        possible.push(2);
                    }
                    if ((hint & 4) !== 0 && hintValues.indexOf(4) !== -1) {
                        possible.push(4);
                    }
                    if (possible.length > 1) {
                        return [ArrayUtils.getRandomElement(possible)];
                    }
                    return possible;
                }
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 0) {
                    let newFirst = 0;
                    let newSecond = 0;
                    let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                    let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                    for (let i = 0; i < first.length; i++) {
                        for (let j = 0; j < second.length; j++) {
                            if (first[i] === second[j] && !digitsRepeat) {
                                continue;
                            }
                            if (
                                first[i] === second[j] + 1 || first[i] + 1 === second[j] ||
                                first[i] === second[j] * 2 || first[i] * 2 === second[j] ||
                                first[i] === second[j] ** 2 || first[i] ** 2 === second[j]
                            ) {
                                continue;
                            }
                            newFirst |= 1 << (first[i] - 1);
                            newSecond |= 1 << (second[j] - 1);
                        }
                    }
                    binaries[0] = newFirst;
                    binaries[1] = newSecond;
                } else if (hintValue === 4) {
                    let newFirst = 0;
                    let newSecond = 0;
                    let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                    let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                    for (let i = 0; i < first.length; i++) {
                        if ( !digitsRepeat && first[i] === 1) {
                            continue;
                        }
                        if (second.indexOf(first[i] ** 2) !== -1) {
                            newSecond |= 1 << (first[i] ** 2 - 1);
                        }
                        if (second.indexOf(first[i] ** (1/2)) !== -1) {
                            newSecond |= 1 << (first[i] ** (1/2) - 1);
                        }
                    }
                    for (let i = 0; i < second.length; i++) {
                        if ( !digitsRepeat && second[i] === 1) {
                            continue;
                        }
                        if (first.indexOf(second[i] ** 2) !== -1) {
                            newFirst |= 1 << (second[i] ** 2 - 1);
                        }
                        if (first.indexOf(second[i] ** (1/2)) !== -1) {
                            newFirst |= 1 << (second[i] ** (1/2) - 1);
                        }
                    }
                    binaries[0] = newFirst;
                    binaries[1] = newSecond;
                } else {
                    Rule.pair.kropki.solveBinaries(binaries, hintValue, digitsRepeat);
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.kropkiSquared;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, true)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, hint!);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        romanIntersection: {
            getHint(binaries: number[]): number {
                let first = BinaryUtils.getFirstBitShift(binaries[0]);
                let second = BinaryUtils.getFirstBitShift(binaries[1]);
                return Rule.ROMAN_INTERSECTION_3232[first][second];
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToShifts(binaries[0]);
                let second = BinaryUtils.binary32ToShifts(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    let one = first[i];
                    for (let j = 0; j < second.length; j++) {
                        let two = second[j];
                        if ( !digitsRepeat && one === two) {
                            continue;
                        }
                        if (Rule.ROMAN_INTERSECTION_3232[one][two] === hintValue) {
                            newFirst |= 1 << one;
                            newSecond |= 1 << two;
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.romanIntersection;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // XV, XVIXV, ...
        romanSum: {
            getHint(binaries: number[], sums: number[]): number {
                let sum = BinaryUtils.getFirstBitShift(binaries[0]) + BinaryUtils.getFirstBitShift(binaries[1]) + 2;
                if (sums.indexOf(sum) === -1) {
                    return 0;
                }
                return sum;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean, sums: number[]): void {
                if (hintValue === 0) {
                    let firstBitCount = BinaryUtils.countBits32(binaries[0]);
                    let secondBitCount = BinaryUtils.countBits32(binaries[0]);
                    let singleId = 0;
                    let multipleId = 0;
                    if (firstBitCount === 0) {
                        multipleId = 1;
                    } else if (secondBitCount === 0) {
                        singleId = 1;
                    } else {
                        return;
                    }
                    let single = BinaryUtils.getFirstBitShift(binaries[singleId]) + 1;
                    let multiple = BinaryUtils.binary32ToNumbers(binaries[multipleId]);
                    let newMultiple = 0;
                    for (let i = 0; i < multiple.length; i++) {
                        let sum = single + multiple[i];
                        if (sums.indexOf(sum) === -1) {
                            if ( !digitsRepeat && single === multiple[i]) {
                                continue;
                            }
                            newMultiple |= 1 << (multiple[i] - 1);
                        }
                    }
                    if (newMultiple === 0) {
                        binaries[0] = 0;
                        return;
                    }
                    binaries[multipleId] = newMultiple;
                } else {
                    let newFirst = 0;
                    let newSecond = 0;
                    for (let i = 0; i < hintValue - 1; i++) {
                        let first = 1 << i;
                        let second = 1 << (hintValue - i - 2);
                        if ((binaries[0] & first) !== 0 && (binaries[1] & second) !== 0) {
                            if ( !digitsRepeat && first === second) {
                                continue;
                            }
                            newFirst |= first;
                            newSecond |= second;
                        }
                    }
                    binaries[0] = newFirst;
                    binaries[1] = newSecond;
                }
            },

            solveAll(binaries: number[], hint: number[], digitsRepeat: boolean, sums: number[]): number[] {
                let newBinaries = [0, 0];
                let newHint: number[] = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.pair.romanSum.solveBinaries(copy, hint[i], digitsRepeat, sums);
                    if (copy[0] !== 0) {
                        newHint.push(hint[i]);
                        newBinaries[0] |= copy[0];
                        newBinaries[1] |= copy[1];
                    }
                }

                binaries[0] &= newBinaries[0];
                binaries[1] &= newBinaries[1];
                return newHint;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean, sums: number[]): number[] | null {
                let _this = Rule.pair.romanSum;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, sums)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries, sums);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat, sums);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, hint!, digitsRepeat, sums);
                    default:
                        return null;
                }
            },
        },

        // with hint - the sum of two numbers
        sum: {
            getHint(binaries: number[]): number {
                return BinaryUtils.getFirstBitShift(binaries[0]) + BinaryUtils.getFirstBitShift(binaries[1]) + 2;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                let newFirst = 0;
                let newSecond = 0;
                for (let i = 0; i < hintValue - 1; i++) {
                    let first = 1 << i;
                    let second = 1 << (hintValue - i - 2);
                    if ((binaries[0] & first) !== 0 && (binaries[1] & second) !== 0) {
                        if ( !digitsRepeat && first === second) {
                            continue;
                        }
                        newFirst |= first;
                        newSecond |= second;
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.sum;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - the difference of two numbers - can be zero if digitsRepeat === true
        difference: {
            getHint(binaries: number[]): number {
                let first = binaries[0];
                let second = binaries[1];
                if (first === second) {
                    return 0;
                }
                while (first !== 0 && second !== 0) {
                    first >>>= 1;
                    second >>>= 1;
                }

                let hasBit = first === 0 ? second : first;
                return BinaryUtils.getFirstBitShift(hasBit) + 1;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if ( !digitsRepeat && hintValue === 0) {
                    binaries[0] = 0;
                    return;
                }
                binaries[1] &= (binaries[0] << hintValue) | (binaries[0] >>> hintValue);
                binaries[0] &= (binaries[1] << hintValue) | (binaries[1] >>> hintValue);
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.difference
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - either the sum or the difference of two numbers
        sumOrDifference: {
            getHint(binaries: number[], determinate: boolean): number[] {
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                let hint = [first + second, first > second ? first - second : second - first];
                if (determinate) {
                    return [ArrayUtils.getRandomElement(hint)];
                }
                return hint;
            },

            solveHint(binaries: number[], hint: number[]): number[] {
                let actualHint = Rule.pair.sumOrDifference.getHint(binaries, false);
                let possibleHints = [];
                for (let i = 0; i < hint.length; i++) {
                    if (actualHint[0] === hint[i] || actualHint[1] === hint[i]) {
                        possibleHints.push(hint[i]);
                    }
                }
                return possibleHints;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    let one = first[i];
                    for (let j = 0; j < second.length; j++) {
                        let two = second[j];
                        if ( !digitsRepeat && one === two) {
                            continue;
                        }
                        if (one + two === hintValue || (one > two ? one - two : two - one) === hintValue) {
                            newFirst |= 1 << (one - 1);
                            newSecond |= 1 << (two - 1);
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.sumOrDifference;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return _this.getHint(binaries, true);
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, hint!);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // if the sum of the numbers is not larger than the largest number in fullBinary, then the hint is the sum, otherwise the hint is their difference
        sumThenDifference: {
            getHint(binaries: number[], fullBinary: number): number {
                let lastBit = BinaryUtils.getLastBit(fullBinary);
                let mask = (lastBit - 1) | lastBit;
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                let sum = first + second;
                if (sum < 33 && (mask & (1 << (sum - 1))) !== 0) {
                    return sum;
                } else {
                    return first > second ? first - second : second - first;
                }
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
                let lastBit = BinaryUtils.getLastBit(fullBinary);
                let mask = (lastBit - 1) | lastBit;
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    let one = first[i];
                    for (let j = 0; j < second.length; j++) {
                        let two = second[j];
                        if ( !digitsRepeat && one === two) {
                            continue;
                        }
                        let sum = one + two;
                        if (sum < 33 && (mask & (1 << (sum - 1))) !== 0) { // do sum
                            if (sum === hintValue) {
                                newFirst |= 1 << (one - 1);
                                newSecond |= 1 << (two - 1);
                            }
                        } else { // do difference
                            if ((one > two ? one - two : two - one) === hintValue) {
                                newFirst |= 1 << (one - 1);
                                newSecond |= 1 << (two - 1);
                            }
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = [0, 0];
                let newHint: number[] = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.pair.sumThenDifference.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                    if (copy[0] !== 0) {
                        newHint.push(hint[i]);
                        newBinaries[0] |= copy[0];
                        newBinaries[1] |= copy[1];
                    }
                }
                binaries[0] &= newBinaries[0];
                binaries[1] &= newBinaries[1];
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.sumThenDifference;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, fullBinary)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries, fullBinary);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - 0 means not true, 1 means true
        plusMinusLine: {
            getHint(binaries: number[], isPlus: boolean): number {
                let result = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let first = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[2]) + 1;
                if (isPlus) {
                    return (first + second) === result ? 1 : 0;
                } else {
                    if (first > second) {
                        return (first - second) === result ? 1 : 0;
                    } else {
                        return (second - first) === result ? 1 : 0;
                    }
                }
            },

            solveBinaries(firstNumber: number, binaries: number[], hintValue: number, digitsRepeat: boolean, isPlus: boolean): void {
                if (hintValue === 0) {
                    if (BinaryUtils.countBits32(binaries[0]) === 1) {
                        let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                        let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                        let newSecond = 0;
                        for (let i = 0; i < second.length; i++) {
                            let isNotTrue = isPlus ? (first + second[i] !== firstNumber) : (first - second[i] !== firstNumber && second[i] - first !== firstNumber);
                            if (isNotTrue) {
                                if ( !digitsRepeat && first === second[i]) {
                                    continue;
                                }
                                newSecond |= 1 << (second[i] - 1);
                            }
                        }
                        if (newSecond === 0) {
                            binaries[0] = 0;
                            return;
                        }
                        binaries[1] = newSecond
                    } else if (BinaryUtils.countBits32(binaries[1]) === 1) {
                        let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                        let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                        let newFirst = 0;
                        for (let i = 0; i < first.length; i++) {
                            let isNotTrue = isPlus ? (second + first[i] !== firstNumber) : (second - first[i] !== firstNumber && first[i] - second !== firstNumber);
                            if (isNotTrue) {
                                if ( !digitsRepeat && second === first[i]) {
                                    continue;
                                }
                                newFirst |= 1 << (first[i] - 1);
                            }
                        }
                        binaries[0] = newFirst
                    }
                } else {
                    if (isPlus) {
                        Rule.pair.sum.solveBinaries(binaries, firstNumber, digitsRepeat);
                    } else {
                        Rule.pair.difference.solveBinaries(binaries, firstNumber, digitsRepeat);
                    }
                }
            },

            solveAll(binaries: number[], hintValue: number, digitsRepeat: boolean, isPlus: boolean): void {
                let newBinaries = [0, 0, 0];
                for (let i = 0; i < 32; i++) {
                    if ((binaries[0] & (1 << i)) === 0) {
                        continue;
                    }
                    let copy = [binaries[1], binaries[2]];
                    Rule.pair.plusMinusLine.solveBinaries(i + 1, copy, hintValue, digitsRepeat, isPlus);
                    if (copy[0] !== 0) {
                        newBinaries[0] |= 1 << i;
                        newBinaries[1] |= copy[0];
                        newBinaries[2] |= copy[1];
                    }
                }
                binaries[0] &= newBinaries[0];
                binaries[1] &= newBinaries[1];
                binaries[2] &= newBinaries[2];
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean, isPlus: boolean): number[] | null {
                let _this = Rule.pair.plusMinusLine;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, isPlus)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries, isPlus);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveAll(binaries, hint![0], digitsRepeat, isPlus);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return null;
                    default:
                        return null;
                }
            },
        },

        // with hint - the product of the two numbers
        product: {
            getHint(binaries: number[]): number {
                return (BinaryUtils.getFirstBitShift(binaries[0]) + 1) * (BinaryUtils.getFirstBitShift(binaries[1]) + 1);
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    if (hintValue % first[i] === 0) {
                        if (hintValue / first[i] > 32) {
                            continue;
                        }
                        for (let j = 0; j < second.length; j++) {
                            if (first[i] * second[j] === hintValue) {
                                if ( !digitsRepeat && first[i] === second[j]) {
                                    continue;
                                }
                                newFirst |= 1 << (first[i] - 1);
                                newSecond |= 1 << (second[j] - 1);
                            }
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.product;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - the simplest form of the fraction first/second but the first is 100x so 17/31 would be saved as 1731
        // the fraction is always smaller or equal to one (smaller/larger)
        quotient: {
            getHint(binaries: number[]): number {
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                let smaller = first > second ? second : first;
                let bigger = first > second ? first : second;
                for (let i = 2; i <= smaller; i++) {
                    if (smaller % i === 0 && bigger % i === 0) {
                        smaller = Math.round(smaller / i);
                        bigger = Math.round(bigger / i);
                        i -= 1;
                    }
                }
                return smaller * 100 + bigger;
            },

            solveBinaries(binaries: number[], hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 101 && !digitsRepeat) {
                    binaries[0] = 0;
                    return;
                }
                let numerator = Math.floor(hintValue / 100);
                let denominator = hintValue % 100;
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    for (let j = 0; j < second.length; j++) {
                        let smaller = first[i] > second[j] ? second[j] : first[i];
                        let bigger = first[i] > second[j] ? first[i] : second[j];
                        if ((smaller / numerator).toFixed(10) === (bigger / denominator).toFixed(10)) {
                            newFirst |= 1 << (first[i] - 1);
                            newSecond |= 1 << (second[j] - 1);
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.quotient;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.pair.solveAllCommon(_this.solveBinaries, binaries, hint!, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - 0 not desired(depending on doSquare and doPrime), 1 square, 2 prime - one of doSquare and doPrime must be true
        squarePrime: {
            getHint(binaries: number[], doSquare: boolean, doPrime: boolean): number {
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                let joined: number;
                if (second < 10) {
                    joined = first * 10 + second;
                } else {
                    joined = first * 100 + second;
                }
                if ( !doSquare) { // doPrime only
                    return ArrayUtils.indexOfNumberSorted(Rule.PRIMES_3232_DIGITS_REPEAT, joined) === -1 ? 0 : 2;
                } else if ( !doPrime) { // doSquare only
                    return ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1 ? 0 : 1;
                } else { /// doSquare && doPrime
                    if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) !== -1) {
                        return 1;
                    } else if (ArrayUtils.indexOfNumberSorted(Rule.PRIMES_3232_DIGITS_REPEAT, joined) !== -1) {
                        return 2;
                    } else {
                        return 0;
                    }
                }
            },

            solveBinaries(binaries: number[], hintValue: number, doSquare: boolean, doPrime: boolean, digitsRepeat: boolean): void {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                for (let i = 0; i < first.length; i++) {
                    for (let j = 0; j < second.length; j++) {
                        let multiplier = second[j] < 10 ? 10 : 100;
                        let joined = first[i] * multiplier + second[j];
                        let isPossible = false;
                        if (hintValue === 0) {
                            if ( !doSquare) { // only doPrime
                                if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) === -1) {
                                    isPossible = true;
                                }
                            } else if ( !doPrime) { // only doSquare
                                if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1) {
                                    isPossible = true;
                                }
                            } else { // doSquare && doPrime
                                if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) === -1 &&
                                    ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) === -1) {
                                    isPossible = true;
                                }
                            }
                        } else if (hintValue === 1) {
                            if (ArrayUtils.indexOfNumberSorted(Rule.NUMBER_SQUARES_3232, joined) !== -1) {
                                isPossible = true;
                            }
                        } else { // hintValue === 2
                            if (ArrayUtils.indexOfNumberSorted((digitsRepeat ? Rule.PRIMES_3232_DIGITS_REPEAT : Rule.PRIMES_3232), joined) !== -1) {
                                isPossible = true;
                            }
                        }
                        if (isPossible) {
                            newFirst |= 1 << (first[i] - 1);
                            newSecond |= 1 << (second[j] - 1);
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solveAll(binaries: number[], hint: number[], doSquare: boolean, doPrime: boolean, digitsRepeat: boolean): number[] {
                let newBinaries = [0, 0];
                let newHint: number[] = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.pair.squarePrime.solveBinaries(copy, hint[i], doSquare, doPrime, digitsRepeat);
                    if (copy[0] !== 0) {
                        newHint.push(hint[i]);
                        newBinaries[0] |= copy[0];
                        newBinaries[1] |= copy[1];
                    }
                }
                binaries[0] &= newBinaries[0];
                binaries[1] &= newBinaries[1];
                return newHint;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, doSquare: boolean, doPrime: boolean, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.squarePrime;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, doSquare, doPrime)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries, doSquare, doPrime);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], doSquare, doPrime, digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, hint!, doSquare, doPrime, digitsRepeat);
                    default:
                        return null;
                }
            },
        },

        // with hint - 0 means the sum and product is more than 9, 1 means the sum is smaller than 10 and the product is bigger than 9,
        // 2 means the product is smaller than 10
        makodoku: {
            getHint(binaries: number[], maxSize: number): number {
                let first = BinaryUtils.getFirstBitShift(binaries[0]) + 1;
                let second = BinaryUtils.getFirstBitShift(binaries[1]) + 1;
                if (first * second <= maxSize) {
                    return 2;
                } else if (first + second <= maxSize) {
                    return 1;
                }
                return 0;
            },

            solveBinaries(binaries: number[], hintValue: number, maxSize: number, digitsRepeat: boolean): void {
                let newFirst = 0;
                let newSecond = 0;
                let first = BinaryUtils.binary32ToNumbers(binaries[0]);
                let second = BinaryUtils.binary32ToNumbers(binaries[1]);
                if (hintValue === 0) {
                    for (let i = 0; i < first.length; i++) {
                        if (first[i] <= maxSize) {
                            for (let j = 0; j < second.length; j++) {
                                if (first[i] + second[j] > maxSize && first[i] * second[j] > maxSize) {
                                    if ( !digitsRepeat && first[i] === second[j]) {
                                        continue;
                                    }
                                    newFirst |= 1 << (first[i] - 1);
                                    newSecond |= 1 << (second[j] - 1);
                                }
                            }
                        } else {
                            newFirst |= 1 << (first[i] - 1);
                            newSecond |= binaries[1];
                        }
                    }
                } else if (hintValue === 1) {
                    for (let i = 0; i < first.length; i++) {
                        if (first[i] <= maxSize) {
                            for (let j = 0; j < second.length; j++) {
                                if (first[i] + second[j] <= maxSize && first[i] * second[j] > maxSize) {
                                    if ( !digitsRepeat && first[i] === second[j]) {
                                        continue;
                                    }
                                    newFirst |= 1 << (first[i] - 1);
                                    newSecond |= 1 << (second[j] - 1);
                                }
                            }
                        }
                    }
                } else { // hintValue === 2;
                    for (let i = 0; i < first.length; i++) {
                        if (first[i] <= maxSize) {
                            for (let j = 0; j < second.length; j++) {
                                if (first[i] * second[j] <= maxSize) {
                                    if ( !digitsRepeat && first[i] === second[j]) {
                                        continue;
                                    }
                                    newFirst |= 1 << (first[i] - 1);
                                    newSecond |= 1 << (second[j] - 1);
                                }
                            }
                        }
                    }
                }
                binaries[0] = newFirst;
                binaries[1] = newSecond;
            },

            solveAll(binaries: number[], hint: number[], maxSize: number, digitsRepeat: boolean): number[] {
                let newBinaries = [0, 0];
                let newHint: number[] = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.pair.makodoku.solveBinaries(copy, hint[i], maxSize, digitsRepeat);
                    if (copy[0] !== 0) {
                        newHint.push(hint[i]);
                        newBinaries[0] |= copy[0];
                        newBinaries[1] |= copy[1];
                    }
                }

                binaries[0] &= newBinaries[0];
                binaries[1] &= newBinaries[1];
                return newHint;
            },

            solve(binaries: number[], hint: number[] | null, solveType: number, maxSize: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.pair.makodoku;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries, maxSize)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries, maxSize);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0], maxSize, digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, hint!, maxSize, digitsRepeat);
                    default:
                        return null;
                }
            },
        },
    }

    // region - always four squares in the order from top left in the clockwise direction
    public static quad = {
        // common is for fullOrHalf
        solveAllCommon(solveBinaries: QuadSolveBinaries, binaries: number[], hint: number[]): number[] {
            let newBinaries = [0, 0, 0, 0];
            let newHint: number[] = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);
                solveBinaries(copy, hint[i]);
                if (copy[0] !== 0) {
                    newHint.push(hint[i]);
                    for (let j = 0; j < 4; j++) {
                        newBinaries[j] |= copy[j];
                    }
                }
            }

            for (let i = 0; i < 4; i++) {
                binaries[i] &= newBinaries[i];
            }
            return newHint;
        },

        // hint - four numbers that appear in the 2x2 region
        quadruple: {
            getHint(binaries: number[]): number {
                let hintValue = 0;
                let multiplier = 1;
                for (let i = 0; i < 4; i++) {
                    hintValue += (BinaryUtils.getFirstBitShift(binaries[i]) + 1) * multiplier;
                    multiplier *= 100;
                }
                return hintValue;
            },

            solveHint(binaries: number[], hint: number[]): number[] {
                let hintValue = 0;
                let multiplier = 1;
                let hintValues = [];
                for (let i = 0; i < 4; i++) {
                    let value = BinaryUtils.getFirstBitShift(binaries[i]) + 1;
                    hintValues.push(value);
                    hintValue += value * multiplier;
                    multiplier *= 100;
                }
                if (hint[0] === hintValue) {
                    return [hintValue];
                }
                ArrayUtils.sortNumbers(hintValues);
                for (let i = 0; i < hint.length; i++) {
                    let nextHint = hint[i];
                    let nextValues = [];
                    for (let j = 0; j < 4; j++) {
                        nextValues.push(nextHint % 100);
                        nextHint = Math.floor(nextHint / 100);
                    }
                    ArrayUtils.sortNumbers(nextValues);
                    let isPossible = true;
                    for (let j = 0; j < 4; j++) {
                        if (hintValues[j] !== nextValues[j]) {
                            isPossible = false;
                            break;
                        }
                    }
                    if (isPossible) {
                        return [hintValue];
                    }
                }
                binaries[0] = 0;
                return [];
            },

            solveBinaries(binaries: number[], hintValue: number): void {
                let hintBefor = hintValue;
                let once = 0;
                let twice = 0;
                let thrice = 0;
                let fourTimes = 0;
                for (let j = 0; j < 4; j++) {
                    let hintBinary = 1 << (hintValue % 100 - 1);
                    hintValue = Math.floor(hintValue / 100);
                    fourTimes |= thrice & hintBinary;
                    thrice |= twice & hintBinary;
                    twice |= once & hintBinary;
                    once |= hintBinary;
                }
                let all = once;
                once &= ~twice;
                twice &= ~thrice;
                thrice &= ~fourTimes;

                for (let i = 0; i < binaries.length; i++) {
                    binaries[i] &= all;
                    if (binaries[i] === 0) {
                        binaries[0] = 0;
                        return;
                    }
                }

                if (fourTimes !== 0) {
                    return;
                } else if (thrice !== 0) {
                    let threeCount = 0;
                    let oneCount = 0;
                    let bothPos = [];
                    for (let i = 0; i < binaries.length; i++) {
                        if (binaries[i] === once) {
                            oneCount++;
                        } else if (binaries[i] === thrice) {
                            threeCount++;
                        } else {
                            bothPos.push(i);
                            oneCount++;
                            threeCount++;
                        }
                    }
                    if (oneCount < 1 || threeCount < 3) {
                        binaries[0] = 0;
                        return;
                    }
                    if (oneCount === 1 || threeCount === 3) {
                        for (let i = 0; i < bothPos.length; i++) {
                            binaries[bothPos[i]] = oneCount === 1 ? once : thrice;
                        }
                    }
                } else if (twice !== 0) {
                    if (once === 0) { // has two times two numbers
                        let first = BinaryUtils.getFirstBit(twice);
                        let second = BinaryUtils.getLastBit(twice);
                        let firstCount = 0;
                        let secondCount = 0;
                        let bothPos = [];
                        for (let i = 0; i < binaries.length; i++) {
                            if (binaries[i] === first) {
                                firstCount++;
                            } else if (binaries[i] === second) {
                                secondCount++;
                            } else {
                                bothPos.push(i);
                                firstCount++;
                                secondCount++;
                            }
                        }
                        if (firstCount < 2 || secondCount < 2) {
                            binaries[0] = 0;
                            return;
                        }
                        if (firstCount === 2 || secondCount === 2) {
                            for (let i = 0; i < bothPos.length; i++) {
                                binaries[bothPos[i]] = firstCount === 2 ? first : second;
                            }
                        }
                    } else { // has exactly one number twice
                        let twiceCount = 0;
                        let twicePos = [];
                        for (let i = 0; i < binaries.length; i++) {
                            if ((binaries[i] & twice) !== 0) {
                                twiceCount++;
                                twicePos.push(i);
                            }
                        }
                        if (twiceCount < 2) {
                            binaries[0] = 0;
                            return;
                        } else if (twiceCount === 2) {
                            for (let i = 0; i < twicePos.length; i++) {
                                binaries[twicePos[i]] = twice;
                            }
                        }
                        let first = BinaryUtils.getFirstBit(once);
                        let second = BinaryUtils.getLastBit(once);
                        let firstCount = 0;
                        let secondCount = 0;
                        let bothPos = [];
                        let lastPos = [-1, -1];
                        for (let i = 0; i < binaries.length; i++) {
                            let onceBits = binaries[i] & once;
                            if (onceBits === first) {
                                firstCount++;
                                lastPos[0] = i;
                            } else if (onceBits === second) {
                                secondCount++;
                                lastPos[1] = i;
                            } else if (onceBits !== 0) {
                                bothPos.push(i);
                                firstCount++;
                                secondCount++;
                            }
                        }
                        if (firstCount < 1 || secondCount < 1) {
                            binaries[0] = 0;
                            return;
                        } else if (firstCount === 1 && secondCount === 1) {
                            if (bothPos.length === 1) {
                                binaries[0] = 0;
                                return;
                            } else {
                                binaries[lastPos[0]] = first;
                                binaries[lastPos[1]] = second;
                            }
                        } else if (firstCount === 1 || secondCount === 1) {
                            if (bothPos.length === 1) {
                                binaries[bothPos[0]] = firstCount === 1 ? first : second;
                                if (firstCount === 2 || secondCount === 2) {
                                    binaries[lastPos[firstCount === 2 ? 0 : 1]] = firstCount === 2 ? first : second;
                                }
                            } else {
                                binaries[lastPos[firstCount === 1 ? 0 : 1]] = firstCount === 1 ? first : second;
                            }
                        } else if (firstCount === 2 && secondCount === 2) {
                            if (bothPos.length === 2) {
                                binaries[bothPos[0]] = once;
                                binaries[bothPos[1]] = once;
                            }
                        }
                    }
                } else { // numbers do not repeat
                    Rule.region.normal.solve(Solver.flags.NORMAL_DOUBLE, binaries, once);
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number): number[] | null {
                let _this = Rule.quad.quadruple;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        return _this.solveHint(binaries, hint!);
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0]);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.quad.solveAllCommon(_this.solveBinaries, binaries, hint!);
                    default:
                        return null;
                }
            },
        },

        // no hint - there is at least one odd and one even number in a 2x2 region
        quadro: {
            solve(binaries: number[]): void {
                let oddCount = 0;
                let evenCount = 0;
                for (let i = 0; i < 4; i++) {
                    if (BinaryUtils.getOddBits(binaries[i]) !== 0) {
                        oddCount++;
                    }
                    if (BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                        evenCount++;
                    }
                }
                if (oddCount !== 1 && evenCount !== 1) {
                    if (oddCount === 0 || evenCount === 0) {
                        binaries[0] = 0;
                    }
                    return;
                }

                for (let i = 0; i < 4; i++) {
                    if (oddCount === 1 && BinaryUtils.getOddBits(binaries[i]) !== 0) {
                        binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                    }
                    if (evenCount === 1 && BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                        binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                    }
                }
            },
        },

        // with hint - 0 means all four numbers are either odd or even, 1 means there is exactly one even or one odd number,
        // 2 means that two numbers are odd and two numbers are even
        fullOrHalf: {
            getHint(binaries: number[]): number {
                let oddCount = 0;
                let evenCount = 0;
                for (let i = 0; i < 4; i++) {
                    if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                        evenCount++;
                    } else {
                        oddCount++;
                    }
                }
                if (oddCount === 2) {
                    return 2;
                } else if (oddCount === 0 || oddCount === 4) {
                    return 0;
                } else {
                    return 1;
                }
            },

            solveBinaries(binaries: number[], hintValue: number): void {
                if (hintValue === 1) {
                    let oddCount = 0;
                    let evenCount = 0;
                    let onlyOdd = 0;
                    let onlyEven = 0;
                    for (let i = 0; i < 4; i++) {
                        if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                            onlyEven++;
                        } else {
                            oddCount++;
                        }
                        if (BinaryUtils.getEvenBits(binaries[i]) === 0) {
                            onlyOdd++;
                        } else {
                            evenCount++;
                        }
                    }
                    if ((oddCount < 3 && evenCount < 3) || oddCount === 0 || evenCount === 0) {
                        binaries[0] = 0;
                        return;
                    }
                    if (oddCount + evenCount === 5) {
                        let noMoreOdd = (onlyOdd === 1 || onlyOdd === 3);
                        for (let i = 0; i < 4; i++) {
                            if (BinaryUtils.getOddBits(binaries[i]) !== 0 && BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                                if (noMoreOdd) {
                                    binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                                } else {
                                    binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                                }
                            }
                        }
                    }
                } else if (hintValue === 0) {
                    let mustBeOdd = false;
                    let mustBeEven = false;
                    for (let i = 0; i < 4; i++) {
                        if (BinaryUtils.getOddBits(binaries[i]) === 0) {
                            mustBeEven = true;
                        } else if (BinaryUtils.getEvenBits(binaries[i]) === 0) {
                            mustBeOdd = true;
                        }
                    }
                    if (mustBeEven || mustBeOdd) {
                        for (let i = 0; i < 4; i++) {
                            if (mustBeOdd) {
                                binaries[i] = BinaryUtils.getOddBits(binaries[i]);
                            }
                            if (mustBeEven) {
                                binaries[i] = BinaryUtils.getEvenBits(binaries[i]);
                            }
                        }
                    }
                } else { // hintValue === 2
                    let oddCount = 0;
                    let evenCount = 0;
                    for (let i = 0; i < 4; i++) {
                        if (BinaryUtils.getOddBits(binaries[i]) !== 0) {
                            oddCount++;
                        }
                        if (BinaryUtils.getEvenBits(binaries[i]) !== 0) {
                            evenCount++;
                        }
                    }
                    if (oddCount < 2 || evenCount < 2) {
                        binaries[0] = 0;
                        return;
                    }
                    if (oddCount === 2) {
                        for (let i = 0; i < 4; i++) {
                            let oddBits = BinaryUtils.getOddBits(binaries[i]);
                            if (oddBits !== 0) {
                                binaries[i] = oddBits;
                            }
                        }
                    } else if (evenCount === 2) {
                        for (let i = 0; i < 4; i++) {
                            let evenBits = BinaryUtils.getEvenBits(binaries[i]);
                            if (evenBits !== 0) {
                                binaries[i] = evenBits;
                            }
                        }
                    }
                }
            },

            solve(binaries: number[], hint: number[] | null, solveType: number): number[] | null {
                let _this = Rule.quad.fullOrHalf;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, hint![0]);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return Rule.quad.solveAllCommon(_this.solveBinaries, binaries, hint!);
                    default:
                        return null;
                }
            },
        },

        // 1 means numbers increase in the clockwise direction, 2 means they increase in the anti-clockwise direction, 0 means neither 1 nor 2
        clockface: {
            getHint(binaries: number[]): number {
                let smallerCount = 0;
                let biggerCount = 0;
                for (let i = 0; i < 4; i++) {
                    let first = binaries[i];
                    let second = binaries[(i + 1) % 4];
                    if ((first & (second - 1)) !== 0) {
                        smallerCount++;
                    } else if ((second & (first - 1)) !== 0) {
                        biggerCount++;
                    } else {
                        return 0;
                    }
                }
                if (smallerCount === 3 && biggerCount === 1) {
                    return 1;
                } else if (smallerCount === 1 && biggerCount === 3) {
                    return 2;
                }
                return 0;
            },

            assessHintLimit(binaries: number[], hintValue: number): boolean {
                return true;
            },

            solveBinaries(binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): void {
                if (hintValue === 0) {
                    Rule.clue.solveBruteforceCommon(binaries, fullBinary, hintValue, digitsRepeat, Rule.quad.clockface.getHint, Rule.quad.clockface.assessHintLimit);
                } else {
                    let newBinaries = [0, 0, 0, 0];
                    for (let i = 0; i < 4; i++) {
                        let copy = ArrayUtils.deepcopy(binaries);
                        let isPossible = true;
                        let increment = hintValue === 1 ? 1 : -1;
                        for (let j = 0; j * increment < 3; j += increment) {
                            let idOne = (i + j + 4) % 4;
                            let idTwo = (idOne + 4 + increment) % 4;
                            copy[idTwo] &= (~(BinaryUtils.getFirstBit(copy[idOne]) - 1)) << 1;
                            if (copy[idTwo] === 0) {
                                isPossible = false;
                                break;
                            }
                        }
                        if ( !isPossible) {
                            continue;
                        }
                        increment = hintValue === 1 ? -1 : 1;
                        for (let j = 0; j < 3; j++) {
                            let idOne = (hintValue === 1 ? (i + 3 - j) : (i + 1 + j)) % 4;
                            let idTwo = (idOne + 4 + increment) % 4;
                            copy[idTwo] &= BinaryUtils.getLastBit(copy[idOne]) - 1;
                            if (copy[idTwo] === 0) {
                                isPossible = false;
                                break;
                            }
                        }
                        if (isPossible) {
                            for (let j = 0; j < copy.length; j++) {
                                newBinaries[j] |= copy[j];
                            }
                        }
                    }
                    for (let i = 0; i < newBinaries.length; i++) {
                        binaries[i] = newBinaries[i];
                    }
                }
            },

            solveAll(binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] {
                let newBinaries = [0, 0, 0, 0];
                let newHint: number[] = [];
                for (let i = 0; i < hint.length; i++) {
                    let copy = ArrayUtils.deepcopy(binaries);
                    Rule.quad.clockface.solveBinaries(copy, fullBinary, hint[i], digitsRepeat);
                    if (copy[0] !== 0) {
                        newHint.push(hint[i]);
                        for (let j = 0; j < 4; j++) {
                            newBinaries[j] |= copy[j];
                        }
                    }
                }
                for (let i = 0; i < 4; i++) {
                    binaries[i] &= newBinaries[i];
                }
                return newHint;
            },

            solve(binaries: number[], fullBinary: number, hint: number[] | null, solveType: number, digitsRepeat: boolean): number[] | null {
                let _this = Rule.quad.clockface;
                switch (solveType) {
                    case (Rule.GET_HINT):
                        return [_this.getHint(binaries)];
                    case (Rule.VERIFY):
                    case (Rule.SOLVE_HINT):
                        let newHint = _this.getHint(binaries);
                        if (hint!.indexOf(newHint) === -1) {
                            binaries[0] = 0;
                            return [];
                        }
                        return [newHint];
                    case (Rule.SOLVE_BINARIES):
                        _this.solveBinaries(binaries, fullBinary, hint![0], digitsRepeat);
                        return null;
                    case (Rule.SOLVE_ALL):
                        return _this.solveAll(binaries, fullBinary, hint!, digitsRepeat);
                    default:
                        return null;
                }
            }
        },
    }

}