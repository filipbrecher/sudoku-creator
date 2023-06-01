class Rule {

    // can return null, but only if the hints count is bigger than 32
    // can receive hint as null, but that means there is a large amount of possible hints
    // return hintValues or null
    public static clue = {
        skyscraper: {
            solve(binaries: number[], hint: number[] | null): number[] | null {
                return hint;
                // todo
            }

        }
    }

    public static region = {
        normal: {
            solve(binaries: number[]): void {
                return;
                // todo
            }
        },
    }


}