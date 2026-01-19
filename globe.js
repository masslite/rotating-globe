// Rotating Globe with Vertical Bars
// Easily configurable parameters and video export support

(function() {
    'use strict';

    // ============================================
    // CONFIGURATION
    // ============================================
    const config = {
        barWidth: 12,
        barSpacing: 4,
        cornerRadius: 3,
        rotationSpeed: 15,
        globeTilt: 23,
        barColor: '#7c6cff',
        showOcean: true,
        invertLand: true,  // Continents as negative space by default
        paused: false,
        globeRadius: 200
    };

    // ============================================
    // CONTINENT DATA (lat, lon polygons)
    // More accurate boundaries for recognizable continents
    // ============================================
    const continents = [
        // North America (main landmass)
        {
            name: 'North America',
            polygons: [
                [
                    // Alaska and Canada west coast down to Mexico
                    [70, -141], [71, -156], [66, -164], [64, -165], [60, -164], [57, -157],
                    [55, -160], [54, -165], [52, -170], [52, -175], [54, -178], [58, -178],
                    [62, -167], [65, -168], [68, -162], [70, -162], [71, -156],
                    // Back to Alaska/Yukon
                    [70, -141], [69, -141], [69, -130], [60, -140], [60, -135],
                    [55, -130], [54, -132], [50, -128], [49, -125], [48, -124],
                    [42, -124], [35, -121], [32, -117], [28, -114], [23, -110],
                    [20, -105], [18, -95], [21, -87], [26, -82], [25, -80],
                    [30, -84], [30, -81], [27, -80], [25, -81], [24, -82],
                    // Florida
                    [25, -80], [27, -80], [30, -81], [31, -81],
                    // East coast up
                    [32, -80], [35, -76], [37, -76], [39, -74], [40, -74],
                    [41, -71], [42, -70], [44, -67], [45, -67], [47, -68],
                    [47, -65], [46, -64], [45, -61], [47, -60], [50, -57],
                    [52, -56], [51, -55], [47, -53], [47, -59], [45, -64],
                    // Maritime provinces and up to Labrador
                    [49, -64], [50, -60], [52, -56], [55, -60], [58, -62],
                    [60, -65], [62, -75], [66, -85], [68, -90], [70, -100],
                    [73, -95], [75, -95], [78, -88], [76, -80], [73, -80],
                    [70, -85], [68, -75], [64, -78], [60, -78], [57, -80],
                    [55, -83], [52, -80], [50, -85], [53, -90], [57, -92],
                    [60, -95], [63, -92], [66, -95], [68, -100], [70, -110],
                    [72, -118], [74, -120], [76, -120], [78, -110], [76, -100],
                    [72, -100], [70, -110], [68, -120], [70, -130], [70, -141]
                ],
                // Greenland
                [
                    [83, -35], [83, -25], [81, -18], [78, -18], [76, -22],
                    [73, -22], [70, -25], [68, -30], [65, -38], [62, -42],
                    [60, -44], [60, -48], [62, -50], [66, -52], [68, -54],
                    [72, -55], [76, -62], [78, -68], [80, -66], [81, -56],
                    [82, -45], [83, -35]
                ],
                // Central America
                [
                    [18, -95], [20, -90], [21, -87], [18, -88], [16, -88],
                    [15, -84], [14, -84], [12, -84], [11, -84], [9, -83],
                    [8, -80], [9, -78], [8, -77], [9, -79], [10, -84],
                    [12, -87], [14, -90], [17, -92], [18, -95]
                ]
            ]
        },
        // South America
        {
            name: 'South America',
            polygons: [
                [
                    [12, -72], [11, -75], [7, -77], [4, -77], [1, -79],
                    [-2, -80], [-5, -81], [-6, -77], [-4, -75], [-5, -70],
                    [-10, -68], [-14, -70], [-18, -70], [-22, -70], [-27, -70],
                    [-33, -72], [-40, -73], [-46, -75], [-52, -72], [-55, -68],
                    [-56, -66], [-54, -64], [-52, -68], [-50, -73], [-46, -74],
                    [-42, -65], [-38, -57], [-35, -54], [-32, -52], [-28, -49],
                    [-24, -46], [-20, -40], [-15, -39], [-12, -37], [-8, -35],
                    [-5, -35], [-2, -44], [0, -50], [2, -52], [5, -54],
                    [6, -58], [8, -60], [10, -62], [11, -64], [12, -70], [12, -72]
                ]
            ]
        },
        // Europe
        {
            name: 'Europe',
            polygons: [
                // Main Europe
                [
                    [71, 28], [70, 32], [68, 24], [66, 14], [64, 10],
                    [62, 5], [58, 8], [56, 8], [55, 10], [54, 10],
                    [54, 8], [53, 4], [51, 4], [50, 1], [49, -1],
                    [48, -5], [44, -8], [43, -9], [42, -9], [37, -9],
                    [36, -6], [36, -2], [38, 0], [40, 0], [41, 2],
                    [43, 3], [43, 7], [44, 9], [45, 10], [45, 14],
                    [42, 13], [40, 15], [39, 20], [40, 22], [38, 24],
                    [36, 23], [35, 26], [37, 28], [39, 26], [41, 29],
                    [42, 28], [44, 29], [45, 30], [46, 30], [46, 15],
                    [47, 15], [48, 17], [50, 20], [52, 21], [54, 19],
                    [55, 21], [56, 21], [58, 24], [60, 25], [63, 26],
                    [66, 26], [68, 28], [71, 28]
                ],
                // British Isles
                [
                    [51, -5], [52, -5], [53, -3], [55, -6], [57, -6],
                    [59, -3], [58, -4], [56, -3], [54, 0], [53, 0],
                    [52, 2], [51, 1], [51, -5]
                ],
                // Ireland
                [
                    [52, -10], [54, -10], [55, -8], [54, -6], [52, -6],
                    [51, -9], [52, -10]
                ],
                // Scandinavia
                [
                    [71, 28], [70, 20], [68, 16], [66, 14], [64, 12],
                    [62, 12], [60, 10], [58, 12], [56, 12], [56, 10],
                    [58, 8], [60, 5], [62, 5], [64, 10], [66, 14],
                    [68, 18], [70, 24], [71, 28]
                ],
                // Iceland
                [
                    [66, -23], [66, -18], [65, -14], [64, -14], [64, -18],
                    [65, -22], [66, -23]
                ]
            ]
        },
        // Africa
        {
            name: 'Africa',
            polygons: [
                [
                    [37, 10], [37, 11], [35, 0], [33, -6], [31, -10],
                    [28, -13], [24, -17], [21, -17], [18, -16], [15, -17],
                    [12, -17], [10, -15], [5, -8], [5, -3], [4, 7],
                    [6, 2], [5, 10], [4, 9], [1, 10], [-2, 10],
                    [-5, 12], [-10, 14], [-12, 14], [-15, 12], [-17, 12],
                    [-22, 14], [-25, 15], [-29, 17], [-31, 18], [-34, 18],
                    [-35, 20], [-34, 22], [-33, 26], [-30, 31], [-26, 33],
                    [-22, 35], [-16, 37], [-12, 41], [-10, 40], [-6, 40],
                    [-2, 41], [2, 42], [6, 43], [10, 45], [12, 51],
                    [11, 52], [15, 51], [18, 49], [22, 41], [24, 38],
                    [28, 34], [30, 33], [32, 32], [33, 35], [32, 36],
                    [37, 36], [37, 10]
                ],
                // Madagascar
                [
                    [-12, 49], [-16, 50], [-20, 47], [-24, 47], [-26, 45],
                    [-24, 44], [-20, 44], [-16, 46], [-12, 49]
                ]
            ]
        },
        // Asia (combined Eurasia east of Urals)
        {
            name: 'Asia',
            polygons: [
                // Main Asia landmass
                [
                    // Start from Middle East, go around
                    [32, 35], [35, 36], [37, 36], [40, 44], [42, 45],
                    [45, 50], [47, 52], [50, 55], [55, 60], [60, 60],
                    [65, 65], [70, 70], [73, 80], [75, 90], [77, 100],
                    [77, 110], [76, 120], [73, 130], [72, 140], [70, 150],
                    [68, 160], [66, 170], [65, 175], [62, -178], [60, -170],
                    [64, -168], [66, -169], [68, -165], [70, -170],
                    // Chukotka
                    [70, -175], [68, -175], [66, 180], [65, 175],
                    [62, 165], [60, 163], [57, 157], [55, 156],
                    [52, 158], [50, 155], [48, 154], [46, 152],
                    [45, 150], [44, 145], [46, 143], [49, 140],
                    [52, 141], [54, 138], [53, 137], [50, 137],
                    [48, 135], [45, 137], [43, 135], [40, 132],
                    [38, 128], [36, 126], [34, 127], [32, 130],
                    [28, 122], [24, 120], [22, 114], [21, 110],
                    [18, 108], [16, 108], [12, 109], [10, 106],
                    [8, 104], [6, 103], [3, 104], [1, 104], [-2, 106],
                    [-6, 106], [-8, 110], [-8, 115], [-7, 120],
                    [-5, 120], [-2, 117], [0, 118], [3, 118],
                    [6, 116], [8, 117], [10, 118], [10, 115],
                    [8, 110], [6, 105], [4, 103], [1, 103],
                    [-1, 100], [1, 98], [6, 99], [8, 98],
                    [10, 99], [13, 100], [16, 100], [20, 96],
                    [22, 93], [22, 89], [24, 89], [26, 90],
                    [28, 88], [26, 84], [22, 88], [20, 86],
                    [18, 82], [16, 81], [14, 80], [10, 79],
                    [8, 77], [12, 75], [14, 77], [20, 73],
                    [22, 70], [24, 68], [26, 63], [24, 58],
                    [28, 52], [30, 48], [32, 45], [32, 35]
                ],
                // Japan
                [
                    [46, 143], [45, 145], [44, 146], [42, 145],
                    [40, 140], [38, 139], [36, 138], [34, 135],
                    [33, 131], [34, 130], [35, 133], [36, 136],
                    [38, 137], [40, 139], [42, 140], [44, 141],
                    [46, 143]
                ],
                // Sri Lanka
                [
                    [10, 80], [8, 82], [6, 81], [7, 80], [10, 80]
                ],
                // Taiwan
                [
                    [25, 122], [23, 121], [22, 121], [24, 120], [25, 122]
                ],
                // Philippines
                [
                    [18, 122], [15, 120], [12, 124], [8, 126],
                    [6, 126], [7, 123], [10, 119], [14, 120],
                    [17, 120], [18, 122]
                ]
            ]
        },
        // Australia and Oceania
        {
            name: 'Australia',
            polygons: [
                // Australia
                [
                    [-11, 143], [-12, 142], [-15, 145], [-17, 146],
                    [-20, 149], [-24, 152], [-28, 154], [-32, 152],
                    [-35, 151], [-38, 146], [-39, 144], [-38, 140],
                    [-35, 137], [-35, 135], [-32, 133], [-32, 128],
                    [-34, 123], [-35, 118], [-34, 115], [-30, 115],
                    [-26, 113], [-22, 114], [-20, 118], [-18, 122],
                    [-15, 129], [-14, 130], [-12, 130], [-11, 132],
                    [-12, 136], [-14, 136], [-15, 138], [-14, 141],
                    [-11, 143]
                ],
                // New Zealand North
                [
                    [-35, 174], [-37, 176], [-39, 178], [-41, 176],
                    [-39, 175], [-37, 174], [-35, 174]
                ],
                // New Zealand South
                [
                    [-41, 174], [-44, 172], [-46, 170], [-47, 167],
                    [-45, 167], [-43, 170], [-41, 174]
                ],
                // Papua New Guinea
                [
                    [-2, 141], [-4, 145], [-6, 148], [-8, 148],
                    [-10, 150], [-10, 147], [-8, 143], [-6, 141],
                    [-4, 140], [-2, 141]
                ],
                // Borneo
                [
                    [7, 117], [5, 119], [2, 118], [0, 117],
                    [-2, 117], [-3, 116], [-2, 111], [1, 109],
                    [4, 115], [6, 116], [7, 117]
                ],
                // Sumatra
                [
                    [5, 95], [2, 99], [-1, 102], [-3, 104],
                    [-6, 105], [-6, 103], [-3, 100], [0, 98],
                    [3, 96], [5, 95]
                ],
                // Java
                [
                    [-6, 106], [-7, 110], [-8, 114], [-8, 112],
                    [-7, 108], [-6, 106]
                ],
                // Sulawesi
                [
                    [1, 120], [-1, 122], [-3, 121], [-5, 120],
                    [-6, 122], [-5, 124], [-3, 122], [-1, 121],
                    [1, 121], [1, 120]
                ]
            ]
        },
        // Antarctica
        {
            name: 'Antarctica',
            polygons: [
                [
                    [-65, -60], [-68, -65], [-70, -60], [-72, -40],
                    [-70, -20], [-68, 0], [-70, 20], [-72, 40],
                    [-70, 60], [-68, 80], [-70, 100], [-72, 120],
                    [-70, 140], [-68, 160], [-70, 180], [-70, -160],
                    [-68, -140], [-70, -120], [-72, -100], [-70, -80],
                    [-65, -60]
                ]
            ]
        }
    ];

    // ============================================
    // CANVAS AND RENDERING CONTEXT
    // ============================================
    const canvas = document.getElementById('globeCanvas');
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    let rotationAngle = 0;
    let animationId = null;
    let mediaRecorder = null;
    let recordedChunks = [];

    // ============================================
    // GEOMETRY FUNCTIONS
    // ============================================

    // Convert lat/lon to 3D cartesian coordinates on unit sphere
    function latLonTo3D(lat, lon) {
        const latRad = lat * Math.PI / 180;
        const lonRad = lon * Math.PI / 180;
        return {
            x: Math.cos(latRad) * Math.cos(lonRad),
            y: Math.cos(latRad) * Math.sin(lonRad),
            z: Math.sin(latRad)
        };
    }

    // Rotate point around Y axis (longitude rotation)
    function rotateY(point, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return {
            x: point.x * cos + point.z * sin,
            y: point.y,
            z: -point.x * sin + point.z * cos
        };
    }

    // Rotate point around X axis (tilt)
    function rotateX(point, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return {
            x: point.x,
            y: point.y * cos - point.z * sin,
            z: point.y * sin + point.z * cos
        };
    }

    // Project 3D point to 2D (orthographic projection)
    function project(point) {
        return {
            x: centerX + point.x * config.globeRadius,
            y: centerY - point.z * config.globeRadius,
            visible: point.y <= 0.1 // Front-facing check (allow slight back for smoother edges)
        };
    }

    // Check if a point on the sphere surface is land
    function isPointOnLand(lat, lon, rotation) {
        // Adjust longitude for rotation
        const adjustedLon = ((lon - rotation * 180 / Math.PI) % 360 + 540) % 360 - 180;

        for (const continent of continents) {
            for (const polygon of continent.polygons) {
                if (pointInPolygon([lat, adjustedLon], polygon)) {
                    return true;
                }
            }
        }
        return false;
    }

    // Ray casting algorithm to check if point is in polygon
    function pointInPolygon(point, polygon) {
        const [y, x] = point;
        let inside = false;

        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            const [yi, xi] = polygon[i];
            const [yj, xj] = polygon[j];

            if (((yi > y) !== (yj > y)) &&
                (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
                inside = !inside;
            }
        }

        return inside;
    }

    // Sample the globe at a specific screen X position
    function sampleGlobeColumn(screenX, rotation, tiltRad) {
        const relX = (screenX - centerX) / config.globeRadius;

        // If outside globe bounds, return null
        if (Math.abs(relX) > 1) {
            return null;
        }

        const samples = [];
        const numSamples = 60;

        for (let i = 0; i <= numSamples; i++) {
            const screenY = centerY - config.globeRadius + (2 * config.globeRadius * i / numSamples);
            const relY = (centerY - screenY) / config.globeRadius;

            if (Math.abs(relY) > 1) continue;

            // Calculate the 3D point on the sphere from screen coordinates
            const x = relX;
            const z = relY;
            const ySquared = 1 - x * x - z * z;

            if (ySquared < 0) continue;

            const y = -Math.sqrt(ySquared); // Negative because front of sphere

            // Reverse the transformations to get lat/lon
            // First reverse tilt
            let point = { x, y, z };
            point = rotateX(point, -tiltRad);
            // Then reverse rotation
            point = rotateY(point, -rotation);

            // Convert back to lat/lon
            const lat = Math.asin(Math.max(-1, Math.min(1, point.z))) * 180 / Math.PI;
            const lon = Math.atan2(point.y, point.x) * 180 / Math.PI;

            const isLand = isPointOnLand(lat, lon, 0);

            samples.push({
                screenY,
                isLand,
                lat,
                lon
            });
        }

        return samples;
    }

    // ============================================
    // RENDERING FUNCTIONS
    // ============================================

    function drawRoundedRect(x, y, width, height, radius) {
        radius = Math.min(radius, width / 2, height / 2);

        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
    }

    function render() {
        // Clear canvas
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const tiltRad = config.globeTilt * Math.PI / 180;
        const barStep = config.barWidth + config.barSpacing;

        // Calculate bar positions to center them
        const totalBars = Math.floor(canvas.width / barStep);
        const startX = (canvas.width - totalBars * barStep + config.barSpacing) / 2;

        ctx.fillStyle = config.barColor;

        // Draw bars
        for (let i = 0; i < totalBars; i++) {
            const barX = startX + i * barStep;
            const barCenterX = barX + config.barWidth / 2;

            // Sample the globe at this X position
            const samples = sampleGlobeColumn(barCenterX, rotationAngle, tiltRad);

            if (!samples || samples.length === 0) {
                // Outside globe - draw full height bar if showing ocean
                if (config.showOcean) {
                    const minY = centerY - config.globeRadius;
                    const maxY = centerY + config.globeRadius;

                    // Check if this column is within the globe's horizontal bounds
                    const relX = (barCenterX - centerX) / config.globeRadius;
                    if (Math.abs(relX) <= 1) {
                        // Calculate the vertical extent of the globe at this X
                        const yExtent = Math.sqrt(1 - relX * relX) * config.globeRadius;
                        const topY = centerY - yExtent;
                        const bottomY = centerY + yExtent;

                        // Don't draw anything for outside globe columns
                    }
                }
                continue;
            }

            // Find segments of land and ocean
            const segments = [];
            let currentSegment = null;

            for (const sample of samples) {
                const shouldDraw = config.invertLand ? !sample.isLand : sample.isLand;

                if (!config.showOcean && !sample.isLand && !config.invertLand) {
                    // Skip ocean samples when not showing ocean and not inverted
                    if (currentSegment) {
                        segments.push(currentSegment);
                        currentSegment = null;
                    }
                    continue;
                }

                if (!config.showOcean && sample.isLand && config.invertLand) {
                    // Skip land samples when not showing ocean and inverted
                    if (currentSegment) {
                        segments.push(currentSegment);
                        currentSegment = null;
                    }
                    continue;
                }

                if (shouldDraw || config.showOcean) {
                    if (shouldDraw) {
                        if (!currentSegment) {
                            currentSegment = { startY: sample.screenY, endY: sample.screenY };
                        } else {
                            currentSegment.endY = sample.screenY;
                        }
                    } else {
                        if (currentSegment) {
                            segments.push(currentSegment);
                            currentSegment = null;
                        }
                    }
                }
            }

            if (currentSegment) {
                segments.push(currentSegment);
            }

            // Draw segments
            for (const segment of segments) {
                const height = segment.endY - segment.startY;
                if (height > 1) {
                    drawRoundedRect(
                        barX,
                        segment.startY,
                        config.barWidth,
                        height,
                        config.cornerRadius
                    );
                }
            }
        }
    }

    function animate() {
        if (!config.paused) {
            // Earth rotates west to east (counterclockwise from above North Pole)
            // So continents move left to right when viewing the front
            rotationAngle -= config.rotationSpeed * 0.001;
            if (rotationAngle < 0) {
                rotationAngle += Math.PI * 2;
            }
        }

        render();
        animationId = requestAnimationFrame(animate);
    }

    // ============================================
    // VIDEO RECORDING
    // ============================================

    function startRecording() {
        recordedChunks = [];

        const stream = canvas.captureStream(30);
        mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9',
            videoBitsPerSecond: 5000000
        });

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'rotating-globe.webm';
            a.click();
            URL.revokeObjectURL(url);
            updateStatus('Video saved!');
        };

        mediaRecorder.start();
        updateStatus('Recording... (click again to stop)');
        document.getElementById('recordBtn').classList.add('recording');
        document.getElementById('recordBtn').textContent = 'Stop Recording';
    }

    function stopRecording() {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
            document.getElementById('recordBtn').classList.remove('recording');
            document.getElementById('recordBtn').textContent = 'Record Video';
        }
    }

    function updateStatus(message) {
        document.getElementById('status').textContent = message;
    }

    // ============================================
    // CONTROLS SETUP
    // ============================================

    function setupControls() {
        // Bar Width
        const barWidthInput = document.getElementById('barWidth');
        const barWidthValue = document.getElementById('barWidthValue');
        barWidthInput.addEventListener('input', (e) => {
            config.barWidth = parseInt(e.target.value);
            barWidthValue.textContent = config.barWidth;
        });

        // Bar Spacing
        const barSpacingInput = document.getElementById('barSpacing');
        const barSpacingValue = document.getElementById('barSpacingValue');
        barSpacingInput.addEventListener('input', (e) => {
            config.barSpacing = parseInt(e.target.value);
            barSpacingValue.textContent = config.barSpacing;
        });

        // Corner Radius
        const cornerRadiusInput = document.getElementById('cornerRadius');
        const cornerRadiusValue = document.getElementById('cornerRadiusValue');
        cornerRadiusInput.addEventListener('input', (e) => {
            config.cornerRadius = parseInt(e.target.value);
            cornerRadiusValue.textContent = config.cornerRadius;
        });

        // Rotation Speed
        const rotationSpeedInput = document.getElementById('rotationSpeed');
        const rotationSpeedValue = document.getElementById('rotationSpeedValue');
        rotationSpeedInput.addEventListener('input', (e) => {
            config.rotationSpeed = parseInt(e.target.value);
            rotationSpeedValue.textContent = config.rotationSpeed;
        });

        // Globe Tilt
        const globeTiltInput = document.getElementById('globeTilt');
        const globeTiltValue = document.getElementById('globeTiltValue');
        globeTiltInput.addEventListener('input', (e) => {
            config.globeTilt = parseInt(e.target.value);
            globeTiltValue.textContent = config.globeTilt;
        });

        // Bar Color
        const barColorInput = document.getElementById('barColor');
        barColorInput.addEventListener('input', (e) => {
            config.barColor = e.target.value;
        });

        // Show Ocean
        const showOceanInput = document.getElementById('showOcean');
        showOceanInput.addEventListener('change', (e) => {
            config.showOcean = e.target.checked;
        });

        // Invert Land
        const invertLandInput = document.getElementById('invertLand');
        invertLandInput.addEventListener('change', (e) => {
            config.invertLand = e.target.checked;
        });

        // Pause Button
        const pauseBtn = document.getElementById('pauseBtn');
        pauseBtn.addEventListener('click', () => {
            config.paused = !config.paused;
            pauseBtn.textContent = config.paused ? 'Resume' : 'Pause';
            updateStatus(config.paused ? 'Paused' : 'Running');
        });

        // Reset Button
        const resetBtn = document.getElementById('resetBtn');
        resetBtn.addEventListener('click', () => {
            rotationAngle = 0;
            config.globeTilt = 23;
            globeTiltInput.value = 23;
            globeTiltValue.textContent = '23';
            updateStatus('View reset');
        });

        // Record Button
        const recordBtn = document.getElementById('recordBtn');
        recordBtn.addEventListener('click', () => {
            if (mediaRecorder && mediaRecorder.state === 'recording') {
                stopRecording();
            } else {
                startRecording();
            }
        });
    }

    // ============================================
    // PROGRAMMATIC API FOR VIDEO CREATION
    // ============================================

    // Expose API for programmatic control (useful for video generation)
    window.GlobeAPI = {
        setRotation: (angle) => { rotationAngle = angle; },
        getRotation: () => rotationAngle,
        setConfig: (newConfig) => { Object.assign(config, newConfig); },
        getConfig: () => ({ ...config }),
        render: render,
        pause: () => { config.paused = true; },
        resume: () => { config.paused = false; },
        exportFrame: () => canvas.toDataURL('image/png'),

        // Generate frames for video creation
        generateFrames: async (numFrames, onFrame) => {
            const originalPaused = config.paused;
            config.paused = true;

            const frames = [];
            for (let i = 0; i < numFrames; i++) {
                rotationAngle = (i / numFrames) * Math.PI * 2;
                render();
                const frameData = canvas.toDataURL('image/png');
                frames.push(frameData);
                if (onFrame) onFrame(i, numFrames, frameData);
                await new Promise(r => setTimeout(r, 10));
            }

            config.paused = originalPaused;
            return frames;
        }
    };

    // ============================================
    // INITIALIZATION
    // ============================================

    setupControls();
    animate();
    updateStatus('Running');

})();
