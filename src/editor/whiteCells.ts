import type { DrawnGrid } from "../engine/engine.js";
import { Layer, Paint, Scene, SceneItem } from "../rendering/scene.js";
import type { PuzzleFile } from "../storage/puzzleFile.js";

// The engine draws the whole grid on a white rectangle; the editor's board and a transparent picture keep it white only
// under the cells, so that the places without cells show what is behind them.

// the cells of a drawn grid as white rectangles, one for each run of cells in a row (a bit bigger, so that no seam
// shows between them; the grid's lines cover that)
function cellRows(file: PuzzleFile, grid: DrawnGrid): {x: number, y: number, width: number, height: number}[] {
    const rows: {x: number, y: number, width: number, height: number}[] = [];
    const {width} = file.definition;
    const size = grid.cellSize;
    for (let y = grid.from.y; y <= grid.to.y; y++) {
        let start: number | null = null;
        for (let x = grid.from.x; x <= grid.to.x + 1; x++) {
            const isCell = x <= grid.to.x && (file.definition.cells[y * width + x] ?? null) !== null;
            if (isCell && start === null) {
                start = x;
            } else if ( !isCell && start !== null) {
                rows.push({x: grid.left + (start - grid.from.x) * size - 0.5, y: grid.top + (y - grid.from.y) * size - 0.5,
                    width: (x - start) * size + 1, height: size + 1});
                start = null;
            }
        }
    }
    return rows;
}

// the scene with the grid's white rectangle replaced by the cells' (the file and grid it was drawn of); places: how to
// paint the whole drawn grid under them (the editor's board: so that its edge shows), or nothing
export function whiteCellsOnly(scene: Scene, file: PuzzleFile, grid: DrawnGrid, places: Paint | null = null): Scene {
    const isGridBackground = (item: SceneItem) => item.owner.kind === "grid" && item.layer === Layer.background && item.primitive.kind === "rect";
    const white: SceneItem[] = cellRows(file, grid).map(cell => ({
        primitive: {kind: "rect" as const, ...cell, paint: {fill: "#ffffff"}},
        owner: {kind: "grid" as const},
        layer: Layer.background,
    }));
    const under: SceneItem[] = places === null ? [] : [{
        primitive: {kind: "rect", x: grid.left, y: grid.top, width: (grid.to.x - grid.from.x + 1) * grid.cellSize,
            height: (grid.to.y - grid.from.y + 1) * grid.cellSize, paint: places},
        owner: {kind: "grid"},
        layer: Layer.background,
    }];
    return {...scene, items: [...under, ...white, ...scene.items.filter(item => !isGridBackground(item))]};
}
