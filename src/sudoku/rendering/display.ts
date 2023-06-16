class Display {

    public static none(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
        return;
    }

    public static clue = {
        skyscraper(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            // TODO - if hintPos is not set, it displays the values
        },
    }

    public static region = {
        normal(frame: Frame, region: [number, number][], hintValues: number[] | null, hintPos: [number, number] | null): void {
            // TODO - displays just border
        },
    }

    public static orthogonal = {

    }
}