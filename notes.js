// Homepage illustration: one small rectangle per note in the vault.
// Pointing at (or tapping) a note links it to a few others.
{
    const NOTE_COUNT = 360;
    const SVG_NS = "http://www.w3.org/2000/svg";
    const svg = document.getElementById("note-field");

    let columns = 0;
    let selected = 0;

    function createShape(name, attributes) {
        const shape = document.createElementNS(SVG_NS, name);

        for (const [key, value] of Object.entries(attributes)) {
            shape.setAttribute(key, value);
        }

        return shape;
    }

    // Fewer, larger columns on narrow screens so notes stay visible.
    // Every option divides 360 evenly, so the last row is always full.
    function columnsFor(width) {
        if (width < 520) return 20;
        if (width < 900) return 30;
        return 40;
    }

    const CELL_WIDTH = 30;
    const CELL_HEIGHT = 36;

    function centerOf(index) {
        return {
            x: (index % columns) * CELL_WIDTH + CELL_WIDTH / 2,
            y: Math.floor(index / columns) * CELL_HEIGHT + CELL_HEIGHT / 2,
        };
    }

    // The same note always links to the same others.
    function linkedNotes(index) {
        const rows = NOTE_COUNT / columns;
        const column = index % columns;
        const row = Math.floor(index / columns);

        const offsets = [[7, 3], [13, -2], [-6, 4]];

        return offsets.map(([dx, dy], i) => {
            const c = (column + dx + (index % 3) * (i + 1) + columns) % columns;
            const r = (row + dy + (index % 2) + rows) % rows;
            return r * columns + c;
        });
    }

    function drawNote(index, className, scale) {
        const { x, y } = centerOf(index);
        const group = createShape("g", {
            class: className,
            transform: `translate(${x} ${y}) scale(${scale})`,
        });

        // A page with a folded corner and three lines of text.
        group.append(
            createShape("path", { class: "page", d: "M-10-13H5L10-8V13H-10Z" }),
            createShape("path", { class: "lines", d: "M-6-5H4M-6 1H6M-6 7H2" }),
        );

        return group;
    }

    const links = createShape("g", { class: "note-links" });

    function select(index) {
        selected = index;

        const start = centerOf(index);
        const targets = linkedNotes(index);

        const curves = targets.map((target) => {
            const end = centerOf(target);
            const middle = (start.x + end.x) / 2;

            return createShape("path", {
                class: "link",
                d: `M${start.x} ${start.y}C${middle} ${start.y} ${middle} ${end.y} ${end.x} ${end.y}`,
            });
        });

        links.replaceChildren(
            ...curves,
            ...targets.map((target) => drawNote(target, "note is-linked", 1.7)),
            drawNote(index, "note is-selected", 2.2),
        );
    }

    function draw() {
        const nextColumns = columnsFor(svg.clientWidth);
        if (nextColumns === columns) return;

        columns = nextColumns;
        const rows = NOTE_COUNT / columns;

        svg.setAttribute(
            "viewBox",
            `0 0 ${columns * CELL_WIDTH} ${rows * CELL_HEIGHT}`,
        );

        const notes = Array.from({ length: NOTE_COUNT }, (_, index) =>
            drawNote(index, "note", 1),
        );

        svg.replaceChildren(...notes, links);
        select(Math.floor(rows / 2) * columns + Math.floor(columns * 0.35));
    }

    function selectFromPointer(event) {
        const box = svg.getBoundingClientRect();
        const rows = NOTE_COUNT / columns;
        const column = Math.floor(((event.clientX - box.left) / box.width) * columns);
        const row = Math.floor(((event.clientY - box.top) / box.height) * rows);

        if (column < 0 || column >= columns || row < 0 || row >= rows) return;

        const index = row * columns + column;
        if (index !== selected) select(index);
    }

    svg.addEventListener("pointermove", selectFromPointer);
    svg.addEventListener("pointerdown", selectFromPointer);

    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(svg);
    draw();
}
