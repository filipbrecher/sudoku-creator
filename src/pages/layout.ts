// Where everything goes on the pages (as the puzzle-sheets tool lays them out). Everything is in mm from the
// top-left corner of a page.
//
// A page has rows; the things in a row (puzzles and pictures) are as high as they can be while the row fills the page
// width, unless the row was lowered by hand (then they move apart). If the rows don't fit on the page, they all get
// lower by the same factor until they do.

export const PAGE_WIDTH = 210; // A4, mm
export const PAGE_HEIGHT = 297;
export const MM_PER_PT = 25.4 / 72;

export type PageSettings = {
    margin: number; // left and right
    marginV: number; // top and bottom
    gapAcross: number;
    gapDown: number;
    titlePosition: "top" | "left"; // above and centred, or left of it at the top
    titleSize: number; // pt
    numbered: boolean; // every title is the numbered one
    numberText: string; // # becomes the number
    pageTitle: boolean;
    pageTitleText: string; // # becomes "page/pages"
    pageTitleSize: number; // pt
};

export type Placement = {id: number, source: number, title: string, state: "task" | "solution" | "solutionWithTaskClues"};
export type Row = {items: Placement[], userHeight: number | null};
export type Page = {rows: Row[]};

// how text is measured and how high it reaches (in font sizes)
export type TextMetrics = {width(text: string, pt: number, bold: boolean): number, cap: number, descent: number};

export type ItemLayout = {
    placement: Placement;
    aspect: number; // width / height
    title: string;
    titleWidth: number;
    titleSpace: number; // across, left of it
    x0: number; x1: number; // the item with its title
    ix: number; iy: number; iw: number; ih: number; // the puzzle or picture
    tx: number; tb: number; // the title's start and baseline
};
export type RowLayout = {row: Row, items: ItemLayout[], band: number, sumAspect: number, sumTitles: number, ideal: number, minHeight: number,
    base: number, height: number, y: number};
export type PageLayout = {index: number, width: number, top: number, rows: RowLayout[], shrink: number, overflow: boolean,
    header: {text: string, x: number, baseline: number, pt: number, ruleY: number} | null};

export function layoutPages(pages: Page[], settings: PageSettings, text: TextMetrics, aspectOf: (placement: Placement) => number): PageLayout[] {
    const width = PAGE_WIDTH - 2 * settings.margin;
    const titleSize = settings.titleSize * MM_PER_PT;
    let number = 0;
    return pages.map((page, index) => {
        let top = settings.marginV;
        let header: PageLayout["header"] = null;
        if (settings.pageTitle) {
            const size = settings.pageTitleSize * MM_PER_PT;
            const baseline = settings.marginV + text.cap * size;
            const ruleY = baseline + text.descent * size + 1.2;
            header = {text: settings.pageTitleText.replace(/#/g, `${index + 1}/${pages.length}`), x: settings.margin, baseline, pt: settings.pageTitleSize, ruleY};
            top = ruleY + Math.max(settings.gapDown, 2.5);
        }
        const available = PAGE_HEIGHT - settings.marginV - top;

        const rows: RowLayout[] = page.rows.map(row => {
            const items = row.items.map(placement => {
                number++;
                let title = settings.numbered ? settings.numberText.replace(/#/g, String(number)) : placement.title;
                if (title.trim() === "") {
                    title = "";
                }
                const titleWidth = title === "" ? 0 : text.width(title, settings.titleSize, false);
                return <ItemLayout>{placement, aspect: aspectOf(placement), title, titleWidth,
                    titleSpace: settings.titlePosition === "left" && title !== "" ? titleWidth + 0.45 * titleSize : 0};
            });
            const band = settings.titlePosition === "top" && items.some(item => item.title !== "") ? (text.cap + text.descent) * titleSize + Math.max(1, 0.3 * titleSize) : 0;
            const sumAspect = items.reduce((sum, item) => sum + item.aspect, 0);
            const sumTitles = items.reduce((sum, item) => sum + item.titleSpace, 0);
            const ideal = Math.max(1, (width - (items.length - 1) * settings.gapAcross - sumTitles) / sumAspect) + band;
            const minHeight = band + 1;
            const base = row.userHeight === null ? ideal : Math.max(minHeight, Math.min(ideal, row.userHeight));
            return {row, items, band, sumAspect, sumTitles, ideal, minHeight, base, height: 0, y: 0};
        });

        // shrink to fit: find the factor so that the rows (each at most its own height) and the gaps fill the page
        const target = available - Math.max(0, rows.length - 1) * settings.gapDown;
        const total = (factor: number) => rows.reduce((sum, row) => sum + Math.max(row.minHeight, Math.min(row.base, row.ideal * factor)), 0);
        let shrink = 1;
        let overflow = false;
        if (rows.length > 0 && total(1) > target + 1e-9) {
            let low = 0;
            let high = 1;
            for (let k = 0; k < 50; k++) {
                const middle = (low + high) / 2;
                if (total(middle) > target) {
                    high = middle;
                } else {
                    low = middle;
                }
            }
            shrink = low;
            overflow = total(0) > target + 1e-6;
        }

        let y = top;
        for (const row of rows) {
            row.height = Math.max(row.minHeight, Math.min(row.base, row.ideal * shrink));
            row.y = y;
            const count = row.items.length;
            const itemHeight = row.height - row.band;
            const free = Math.max(0, width - row.sumTitles - itemHeight * row.sumAspect - (count - 1) * settings.gapAcross);
            const gap = count > 1 ? settings.gapAcross + free / (count - 1) : 0;
            let x = settings.margin + (count === 1 ? free / 2 : 0);
            for (const item of row.items) {
                item.x0 = x;
                item.ix = x + item.titleSpace;
                item.iy = y + row.band;
                item.iw = itemHeight * item.aspect;
                item.ih = itemHeight;
                item.x1 = item.ix + item.iw;
                if (item.title !== "") {
                    if (settings.titlePosition === "top") {
                        item.tx = item.ix + item.iw / 2 - item.titleWidth / 2;
                        item.tb = y + text.cap * titleSize;
                    } else {
                        item.tx = x;
                        item.tb = item.iy + text.cap * titleSize;
                    }
                }
                x = item.x1 + gap;
            }
            y += row.height + settings.gapDown;
        }
        return {index, width, top, rows, shrink, overflow, header};
    });
}

// where a drop at (x, y) on a page goes: a new row at a place, or into a row at an index
export type DropTarget =
    | {page: number, kind: "new", at: number, y: number}
    | {page: number, kind: "into", row: number, index: number, x: number, y: number, height: number};

export function dropTarget(layout: PageLayout, settings: PageSettings, x: number, y: number): DropTarget {
    const rows = layout.rows;
    const page = layout.index;
    if (rows.length === 0) {
        return {page, kind: "new", at: 0, y: layout.top};
    }
    for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        const edge = Math.min(row.height * 0.25, 8);
        if (y < row.y + edge) {
            return {page, kind: "new", at: r, y: r > 0 ? (rows[r - 1].y + rows[r - 1].height + row.y) / 2 : row.y - Math.min(settings.gapDown / 2, 2)};
        }
        if (y <= row.y + row.height - edge) {
            const items = row.items;
            let index = items.findIndex(item => x < (item.x0 + item.x1) / 2);
            if (index < 0) {
                index = items.length;
            }
            const at = index === 0 ? items[0].x0 - 1.2 : index === items.length ? items[index - 1].x1 + 1.2 : (items[index - 1].x1 + items[index].x0) / 2;
            return {page, kind: "into", row: r, index, x: at, y: row.y, height: row.height};
        }
    }
    const last = rows[rows.length - 1];
    return {page, kind: "new", at: rows.length, y: last.y + last.height + Math.min(settings.gapDown / 2, 3)};
}

// puts placements at a drop target; moving: the placement being moved (from wherever it is)
export function applyDrop(pages: Page[], target: DropTarget, placements: Placement[], moving: Placement | null): void {
    const page = pages[target.page];
    const from = moving === null ? null : locate(pages, moving);
    if (target.kind === "into") {
        const row = page.rows[target.row];
        if (from !== null && from.row === row) {
            const old = row.items.indexOf(moving!);
            row.items.splice(old, 1);
            row.items.splice(target.index > old ? target.index - 1 : target.index, 0, moving!);
            return;
        }
        row.items.splice(target.index, 0, ...placements);
    } else {
        page.rows.splice(target.at, 0, {items: [...placements], userHeight: null});
    }
    if (from !== null) {
        from.row.items.splice(from.row.items.indexOf(moving!), 1);
        if (from.row.items.length === 0) {
            from.page.rows.splice(from.page.rows.indexOf(from.row), 1);
        }
    }
}

export function locate(pages: Page[], placement: Placement): {page: Page, row: Row} | null {
    for (const page of pages) {
        for (const row of page.rows) {
            if (row.items.indexOf(placement) !== -1) {
                return {page, row};
            }
        }
    }
    return null;
}

export function removePlacement(pages: Page[], placement: Placement): void {
    const where = locate(pages, placement);
    if (where === null) {
        return;
    }
    where.row.items.splice(where.row.items.indexOf(placement), 1);
    if (where.row.items.length === 0) {
        where.page.rows.splice(where.page.rows.indexOf(where.row), 1);
    }
}
