/**
 * Globe geometry and projection math.
 * Handles 3D sphere calculations and projections.
 */

const DEG_TO_RAD = Math.PI / 180;

/**
 * Convert latitude/longitude to 3D cartesian coordinates on a unit sphere.
 * @param {number} lon - Longitude in degrees (-180 to 180)
 * @param {number} lat - Latitude in degrees (-90 to 90)
 * @returns {{x: number, y: number, z: number}} 3D coordinates
 */
export function latLonToCartesian(lon, lat) {
    const phi = (90 - lat) * DEG_TO_RAD;  // polar angle from north pole
    const theta = (lon + 180) * DEG_TO_RAD;  // azimuthal angle

    return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.cos(phi),
        z: Math.sin(phi) * Math.sin(theta)
    };
}

/**
 * Rotate a point around the Y axis (longitude rotation / spin).
 * @param {{x: number, y: number, z: number}} point
 * @param {number} angle - Angle in radians
 * @returns {{x: number, y: number, z: number}}
 */
export function rotateY(point, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
        x: point.x * cos - point.z * sin,
        y: point.y,
        z: point.x * sin + point.z * cos
    };
}

/**
 * Rotate a point around the X axis (tilt).
 * @param {{x: number, y: number, z: number}} point
 * @param {number} angle - Angle in radians
 * @returns {{x: number, y: number, z: number}}
 */
export function rotateX(point, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
        x: point.x,
        y: point.y * cos - point.z * sin,
        z: point.y * sin + point.z * cos
    };
}

/**
 * Check if a point on the sphere is visible (facing the viewer).
 * We use orthographic projection looking at +Z direction.
 * @param {{x: number, y: number, z: number}} point
 * @returns {boolean}
 */
export function isVisible(point) {
    return point.z > 0;
}

/**
 * Project a 3D point to 2D using orthographic projection.
 * @param {{x: number, y: number, z: number}} point
 * @param {number} radius - Sphere radius in pixels
 * @param {number} centerX - Center X coordinate
 * @param {number} centerY - Center Y coordinate
 * @returns {{x: number, y: number}}
 */
export function projectToScreen(point, radius, centerX, centerY) {
    return {
        x: centerX + point.x * radius,
        y: centerY - point.y * radius  // Flip Y for screen coordinates
    };
}

/**
 * Given a screen X coordinate, find the corresponding longitude at each latitude.
 * This is the inverse projection for determining which parts of the globe
 * fall under each vertical bar.
 *
 * @param {number} screenX - Screen X coordinate
 * @param {number} radius - Sphere radius in pixels
 * @param {number} centerX - Center X coordinate
 * @returns {number|null} - The x coordinate on the unit sphere, or null if outside
 */
export function screenXToSphereX(screenX, radius, centerX) {
    const x = (screenX - centerX) / radius;
    if (x < -1 || x > 1) return null;
    return x;
}

/**
 * Given a screen Y coordinate, find the corresponding sphere Y.
 * @param {number} screenY - Screen Y coordinate
 * @param {number} radius - Sphere radius in pixels
 * @param {number} centerY - Center Y coordinate
 * @returns {number|null} - The y coordinate on the unit sphere, or null if outside
 */
export function screenYToSphereY(screenY, radius, centerY) {
    const y = (centerY - screenY) / radius;  // Flip Y
    if (y < -1 || y > 1) return null;
    return y;
}

/**
 * Check if a point in unit sphere coordinates is inside a polygon.
 * The polygon should be in 2D projected coordinates.
 * Uses ray casting algorithm.
 */
export function pointInPolygon(x, y, polygon) {
    let inside = false;
    const n = polygon.length;

    for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = polygon[i][0], yi = polygon[i][1];
        const xj = polygon[j][0], yj = polygon[j][1];

        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
            inside = !inside;
        }
    }

    return inside;
}

/**
 * Transform a polygon by rotation and project to 2D.
 * @param {Array<[number, number]>} polygon - Array of [lon, lat] coordinates
 * @param {number} rotationY - Y rotation in radians (globe spin)
 * @param {number} rotationX - X rotation in radians (tilt)
 * @returns {Array<{x: number, y: number, visible: boolean}>} Projected points
 */
export function transformPolygon(polygon, rotationY, rotationX) {
    return polygon.map(([lon, lat]) => {
        let point = latLonToCartesian(lon, lat);
        point = rotateY(point, rotationY);
        point = rotateX(point, rotationX);
        return {
            x: point.x,
            y: point.y,
            z: point.z,
            visible: point.z > 0
        };
    });
}

/**
 * Get the visible parts of a polygon (clipped at the horizon).
 * Returns an array of 2D projected polygons that are on the visible side.
 */
export function getVisiblePolygonParts(transformedPolygon) {
    // Simple approach: collect sequences of visible points
    const visiblePoints = [];
    let currentSegment = [];

    for (let i = 0; i < transformedPolygon.length; i++) {
        const current = transformedPolygon[i];
        const prev = transformedPolygon[(i - 1 + transformedPolygon.length) % transformedPolygon.length];

        if (current.visible) {
            // If previous wasn't visible, interpolate to horizon
            if (!prev.visible && currentSegment.length === 0) {
                const t = prev.z / (prev.z - current.z);
                const horizonPoint = {
                    x: prev.x + t * (current.x - prev.x),
                    y: prev.y + t * (current.y - prev.y)
                };
                currentSegment.push(horizonPoint);
            }
            currentSegment.push({ x: current.x, y: current.y });
        } else if (!current.visible && prev.visible) {
            // Interpolate to horizon
            const t = prev.z / (prev.z - current.z);
            const horizonPoint = {
                x: prev.x + t * (current.x - prev.x),
                y: prev.y + t * (current.y - prev.y)
            };
            currentSegment.push(horizonPoint);

            if (currentSegment.length > 2) {
                visiblePoints.push([...currentSegment]);
            }
            currentSegment = [];
        }
    }

    // Close the last segment if needed
    if (currentSegment.length > 2) {
        visiblePoints.push(currentSegment);
    }

    return visiblePoints;
}

/**
 * Create a Globe instance that manages state and provides rendering helpers.
 */
export class Globe {
    constructor(radius = 200) {
        this.radius = radius;
        this.rotationY = 0;  // Current rotation angle (radians)
        this.rotationX = 0;  // Tilt angle (radians)
        this.centerX = 0;
        this.centerY = 0;
        this.transformedPolygons = [];
        this.visiblePolygons = [];
    }

    setCenter(x, y) {
        this.centerX = x;
        this.centerY = y;
    }

    setRadius(r) {
        this.radius = r;
    }

    setRotation(y, x) {
        this.rotationY = y;
        this.rotationX = x;
    }

    /**
     * Update transformed polygons based on current rotation.
     * @param {Array<Array<[number, number]>>} polygons - Array of polygon coordinates
     */
    updatePolygons(polygons) {
        this.transformedPolygons = polygons.map(polygon =>
            transformPolygon(polygon, this.rotationY, this.rotationX)
        );

        this.visiblePolygons = this.transformedPolygons.map(tp =>
            getVisiblePolygonParts(tp)
        ).flat();
    }

    /**
     * Check if a screen point is over land.
     * @param {number} screenX
     * @param {number} screenY
     * @returns {boolean}
     */
    isOverLand(screenX, screenY) {
        // Convert screen coordinates to unit sphere coordinates
        const x = (screenX - this.centerX) / this.radius;
        const y = (this.centerY - screenY) / this.radius;

        // Check if within sphere bounds
        if (x * x + y * y > 1) return false;

        // Check each visible polygon
        for (const polygon of this.visiblePolygons) {
            if (polygon.length < 3) continue;
            if (pointInPolygon(x, y, polygon.map(p => [p.x, p.y]))) {
                return true;
            }
        }

        return false;
    }

    /**
     * Get the sphere boundary Y values for a given screen X.
     * @param {number} screenX
     * @returns {{top: number, bottom: number}|null} Screen Y coordinates of sphere edge
     */
    getSphereYBounds(screenX) {
        const x = (screenX - this.centerX) / this.radius;
        if (Math.abs(x) > 1) return null;

        const yExtent = Math.sqrt(1 - x * x);
        return {
            top: this.centerY - yExtent * this.radius,
            bottom: this.centerY + yExtent * this.radius
        };
    }

    /**
     * Sample a vertical column to find land segments.
     * Returns an array of {start, end} pairs representing land regions.
     * @param {number} screenX - The X coordinate to sample
     * @param {number} sampleResolution - Pixels between samples
     * @returns {Array<{start: number, end: number}>}
     */
    sampleColumnForLand(screenX, sampleResolution = 2) {
        const bounds = this.getSphereYBounds(screenX);
        if (!bounds) return [];

        const segments = [];
        let inLand = false;
        let segmentStart = 0;

        for (let y = bounds.top; y <= bounds.bottom; y += sampleResolution) {
            const overLand = this.isOverLand(screenX, y);

            if (overLand && !inLand) {
                // Starting a land segment
                segmentStart = y;
                inLand = true;
            } else if (!overLand && inLand) {
                // Ending a land segment
                segments.push({ start: segmentStart, end: y });
                inLand = false;
            }
        }

        // Close final segment if still in land
        if (inLand) {
            segments.push({ start: segmentStart, end: bounds.bottom });
        }

        return segments;
    }
}
