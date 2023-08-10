class Rule {

    // CLUE WITH HINT
    public static IMPOSSIBLE = -1; // no possible solution
    public static VERIFY = 0; // is already solved
    public static GET_HINT = 1; // binaries are all known and there are no hint restrictions
    public static SOLVE_HINT = 2; // binaries are all known, and we have multiple hint values
    public static SOLVE_BINARIES = 3; // we know the hint and want to solve binaries
    public static SOLVE_ALL = 4; // we know some binaries and have multiple hint values


    // without 0, 1, 4, 9, 100, 361, 400, 441, 484, 576, 676, 784, 841, 900, 961, 1089, 1156, 1296, 1369, 1444,
    // 1600, 1681, 1764, 1849, 1936, 2209, 2304, 2401, 2500, 2601, 2704, 2809, 3025, 3136,
    public static NUMBER_SQUARES_3232: number[] = [
        16, 25, 36, 49, 64, 81, 121, 144, 169, 196, 225, 256, 289, 324, 529, 625, 729, 1024, 1225, 1521, 2025, 2116, 2916
    ];

    // without those that do repeat + 11
    public static PRIMES_3232: number[] = [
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
    public static PRIMES_3232_DIGITS_REPEAT: number[] = [
        11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,
        163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,
        317,331,419,421,431,521,523,613,617,619,631,719,727,811,821,823,827,829,911,919,929,1013,1019,1021,1031,1117,
        1123,1129,1213,1217,1223,1229,1231,1319,1321,1327,1423,1427,1429,1511,1523,1531,1613,1619,1621,1627,1721,1723,
        1811,1823,1831,1913,1931,2011,2017,2027,2029,2111,2113,2129,2131,2213,2221,2311,2411,2417,2423,2521,2531,2617,
        2621,2711,2713,2719,2729,2731,2819,2917,2927,3011,3019,3023,3119,3121,3217,3221,3229
    ];

    public static ROMAN_INTERSECTION_3232: number[][] = [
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
        "skyscraperFirstHidden", "outsideSum", "outsideSumOfTwo", "outsideSumOfThree", "xSum", "evenOddSum", "starProduct",
        "xPositionValue", "nextToSmallest", "nextToBiggest", "outside",
        "firstSeenEvenFirstOdd", "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenSecondOdd",
        "secondSeenSameParity", "firstSeenOtherParity", "secondSeenOtherParity",
        "smallestGiven", "biggestGiven",
        "greaterThanConsecutive", "greaterThanOrEqual", "kropki", "kropkiSquared",
        "sum", "sumOrDifference", "sumThenDifference", "product", "quotient",
        "makodoku5", "makodoku6", "makodoku9", "quadruple", "groupSum",
        "palindrome", "arithmeticSequence", "geometricSequence", "consecutiveLine", "thermometer", "thermometerUnoriented", "upAndDown",
        "skyscraperArrow", "sumArrow", "countTheEvenOnes", "countTheOddOnes", "countDifferentOnes",
        "countNeighbors", "differencePyramid", "sumOrDifferencePyramid", "sumThenDifferencePyramid",
        "clone", "killer", "killerRepeat", "renban", "offset"
    ];

    public static INSIDE_RULES = [
        "evenOrOdd", "evenAndOdd", "even", "odd", "smallestGiven", "biggestGiven",
        "antiferz", "antiking", "antiknight", "anticamel", "antignu", "antielephant",
        "antikangaroo", "antigiraffe", "antizebra", "antibison", "antiantelope", "antiwizard",
        "nonconsecutive", "consecutive", "greaterThanConsecutive", "greaterThanOrEqual",
        "kropki", "fadedKropki", "twoThreeKropki", "doubleKropki", "kropkiSquared", "romanIntersection", "XV", "XVIXV",
        "sum", "difference", "sumOrDifference", "sumThenDifference", "plusMinusLine", "product", "quotient",
        "square", "prime", "squarePrime", "makodoku5", "makodoku6", "makodoku9",
        "quadruple", "quadro", "fullOrHalf", "groupSum", "clockface",
        "diagonal", "palindrome", "arithmeticSequence", "geometricSequence", "consecutiveLine", "thermometer", "thermometerUnoriented", "upAndDown",
        "skyscraperArrow", "sumArrow", "countTheEvenOnes", "countTheOddOnes", "countDifferentOnes",
        "japaneseArrowDiagonal", "japaneseArrowAllDirs", "detection", "countNeighbors",
        "fortress", "differencePyramid", "sumOrDifferencePyramid", "sumThenDifferencePyramid",
        "extraRegion", "clone", "killer", "killerRepeat", "renban", "offset"
    ];
    public static OUTSIDE_RULES = [
        "skyscraper", "skyscraperVisible", "skyscraperFirstHidden", "xSkyscraperVisible",
        "outsideSum", "outsideSumOfTwo", "outsideSumOfThree", "xSum", "evenOddSum", "sandwich", "littleKiller", "starProduct",
        "rossini", "xPositionValue", "nextToSmallest", "nextToBiggest", "outside",
        "firstSeenEven", "secondSeenEven", "firstSeenOdd", "secondSeenOdd", "firstSeenEvenOrFirstOdd", "secondSeenEvenOrSecondOdd",
        "firstSeenEvenFirstOdd", "firstSeenEvenSecondOdd", "secondSeenEvenFirstOdd", "secondSeenEvenSecondOdd",
        "secondSeenSameParity", "firstSeenOtherParity", "secondSeenOtherParity"
    ];
    public static BASIC_RULES = Rule.INSIDE_RULES.concat(Rule.OUTSIDE_RULES);
    
    private static CZECH_RULE_NAMES: {en: string, cz: string}[] = [
        {en: "skyscraper", cz: "mrakodrapy"}, {en: "skyscraperVisible", cz: "viditelné mrakodrapy"},
        {en: "skyscraperFirstHidden", cz: "první skryté mrakodrapy"}, {en: "xSkyscraperVisible", cz: "X viditelné mrakodrapy"},
        {en: "outsideSum", cz: "vnější součty"}, {en: "outsideSumOfTwo", cz: "vnější dvojsoučty"},
        {en: "outsideSumOfThree", cz: "vnější trojsoučty"}, {en: "xSum", cz: "X sumy"}, {en: "evenOddSum", cz: "vnější sudé/liché součty"},
        {en: "sandwich", cz: "sendvič"}, {en: "littleKiller", cz: "zabijáček"}, {en: "starProduct", cz: "hvězdné součiny"},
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
        {en: "evenOrOdd", cz: "sudoliché"}, {en: "evenAndOdd", cz: "sudé a liché"}, {en: "even", cz: "sudé"}, {en: "odd", cz: "liché"},
        {en: "smallestGiven", cz: "nejmenší na pozici"}, {en: "biggestGiven", cz: "největší na pozici"},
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
        {en: "diagonal", cz: "diagonální"}, {en: "palindrome", cz: "palindromy"},
        {en: "arithmeticSequence", cz: "aritmetické posloupnosti"}, {en: "geometricSequence", cz: "geometrické posloupnosti"},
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


    public static getSolveType(binaries: number[], hint: number[] | null): number {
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
    public static clue = {
        // BRUTEFORCE

        getExtraBitCount(binaries: number[], fullBinary: number, digitsRepeat: boolean): number {
            let extraBitCount = BinaryUtils.countExtraBits32(binaries);
            if ( !digitsRepeat) {
                let previousBitCount = null;
                while (previousBitCount !== extraBitCount) {
                    RegionRule.normal.solveNakedSingle(binaries, fullBinary);
                    previousBitCount = extraBitCount;
                    extraBitCount = BinaryUtils.countExtraBits32(binaries);
                }
            }
            return extraBitCount;
        },

        // rule MUST have .getHint(binaries: number[]): number {}; and .assessHintLimit(binaries: number[], hintValue: number): boolean {}; functions
        solveBruteforceCommon(rule: any, binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean): number[] {
            let copy = ArrayUtils.deepcopy(binaries);

            let extraBitCount = Rule.clue.getExtraBitCount(copy, fullBinary, digitsRepeat);

            if (extraBitCount === -1) {
                return [0]
            } else if (extraBitCount === 0) {
                if (rule.getHint(copy) === hintValue) {
                    return copy;
                } else {
                    return [0];
                }
            } else {
                if ( !rule.assessHintLimit(copy, hintValue)) {
                    return [0];
                }

                let choice = BinaryUtils.getBinaryIdWithLeastValues(copy);
                let before = copy[choice];
                let bitCount = BinaryUtils.countBits32(copy[choice]);
                for (let i = 0; bitCount > 0; i++) {
                    if ((copy[choice] & 1 << i) !== 0) {
                        copy[choice] = 1 << i;

                        let solution = Rule.clue.solveBruteforceCommon(rule, copy, fullBinary, hintValue, digitsRepeat);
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

        solveBinariesWithBruteforceCommon(rule: any, binaries: number[], fullBinary: number, hintValue: number, digitsRepeat: boolean, possible: number[] | null): void {
            if (possible === null || possible.length === 0) {
                possible = ArrayUtils.createArray1d(binaries.length, 0); // bits we confirmed are possible
            } else {
                // check if the hint has any solution
                let solution = Rule.clue.solveBruteforceCommon(rule, binaries, fullBinary, hintValue, digitsRepeat);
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
                        let solution = Rule.clue.solveBruteforceCommon(rule, copy, fullBinary, hintValue, digitsRepeat);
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

        solveAllWithBruteforceCommon(rule: any, binaries: number[], fullBinary: number, hint: number[], digitsRepeat: boolean): number[] | null {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            let commonPossibleBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);

                // get all possible binaries for a hint;
                Rule.clue.solveBinariesWithBruteforceCommon(rule, copy, fullBinary, hint[i], digitsRepeat, commonPossibleBinaries);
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

        // NO BRUTEFORCE

        // rule MUST have .solveBinaries(binaries: number[], fullBinary: number, hintValue: number, parameters: any[]): void {}; function
        solveAllCommon(rule: any, binaries: number[], fullBinary: number, hint: number[], parameters: any[]): number[] | null {
            let newBinaries = ArrayUtils.createArray1d(binaries.length, 0);
            let newHint = [];
            for (let i = 0; i < hint.length; i++) {
                let copy = ArrayUtils.deepcopy(binaries);

                rule.solveBinaries(copy, fullBinary, hint[i], parameters);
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
    }
}