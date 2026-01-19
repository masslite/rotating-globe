/**
 * Renderer for the bar-based globe visualization.
 * Draws vertical bars with gaps where continents are visible.
 */

/**
 * Draw a rounded rectangle
 */
function roundRect(ctx, x, y, width, height, radius) {
    if (height <= 0) return;

    const r = Math.min(radius, width / 2, height / 2);

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
}

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Rendering parameters
        this.barWidth = 8;
        this.barSpacing = 4;
        this.barRounding = 4;
        this.barColor = '#6366f1';
        this.bgColor = '#ffffff';

        // Minimum bar segment height to render
        this.minSegmentHeight = 2;
    }

    /**
     * Set rendering parameters
     */
    setParams({ barWidth, barSpacing, barRounding, barColor, bgColor }) {
        if (barWidth !== undefined) this.barWidth = barWidth;
        if (barSpacing !== undefined) this.barSpacing = barSpacing;
        if (barRounding !== undefined) this.barRounding = barRounding;
        if (barColor !== undefined) this.barColor = barColor;
        if (bgColor !== undefined) this.bgColor = bgColor;
    }

    /**
     * Clear the canvas with the background color
     */
    clear() {
        this.ctx.fillStyle = this.bgColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Render the globe visualization with vertical bars.
     * Bars are drawn where there's NO land (ocean/space), creating
     * negative space where continents appear.
     *
     * @param {Globe} globe - The globe instance with current state
     */
    render(globe) {
        this.clear();
        this.ctx.fillStyle = this.barColor;

        const step = this.barWidth + this.barSpacing;
        const startX = (this.canvas.width % step) / 2;  // Center the bars

        for (let x = startX; x < this.canvas.width; x += step) {
            this.renderColumn(globe, x);
        }
    }

    /**
     * Render a single column of bars.
     * The column is at position x and has width barWidth.
     * We sample the middle of the bar to determine land coverage.
     *
     * @param {Globe} globe
     * @param {number} x - Left edge of the bar
     */
    renderColumn(globe, x) {
        const centerX = x + this.barWidth / 2;
        const bounds = globe.getSphereYBounds(centerX);

        if (!bounds) return;  // Bar is outside globe bounds

        // Get land segments in this column
        const landSegments = globe.sampleColumnForLand(centerX, 1);

        // Calculate bar segments (inverse of land segments)
        const barSegments = this.invertSegments(landSegments, bounds.top, bounds.bottom);

        // Draw each bar segment
        for (const segment of barSegments) {
            const height = segment.end - segment.start;
            if (height >= this.minSegmentHeight) {
                roundRect(
                    this.ctx,
                    x,
                    segment.start,
                    this.barWidth,
                    height,
                    this.barRounding
                );
            }
        }
    }

    /**
     * Invert segments: given land segments, return the gaps (bar segments).
     * @param {Array<{start: number, end: number}>} landSegments
     * @param {number} top - Top of the column
     * @param {number} bottom - Bottom of the column
     * @returns {Array<{start: number, end: number}>}
     */
    invertSegments(landSegments, top, bottom) {
        if (landSegments.length === 0) {
            return [{ start: top, end: bottom }];
        }

        const barSegments = [];
        let currentStart = top;

        for (const land of landSegments) {
            if (land.start > currentStart) {
                barSegments.push({ start: currentStart, end: land.start });
            }
            currentStart = land.end;
        }

        if (currentStart < bottom) {
            barSegments.push({ start: currentStart, end: bottom });
        }

        return barSegments;
    }

    /**
     * Resize the canvas and return new dimensions
     */
    resize(width, height) {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = width * dpr;
        this.canvas.height = height * dpr;
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;
        this.ctx.scale(dpr, dpr);

        return { width, height };
    }

    /**
     * Get a data URL of the current canvas state
     */
    toDataURL(type = 'image/png') {
        return this.canvas.toDataURL(type);
    }

    /**
     * Get the canvas for video recording
     */
    getCanvas() {
        return this.canvas;
    }
}
