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
    // SIMPLIFIED CONTINENT DATA (lat, lon polygons)
    // ============================================
    const continents = [
        // North America
        {
            name: 'North America',
            polygons: [
                [
                    [70, -170], [72, -130], [70, -100], [65, -90], [60, -85],
                    [55, -80], [50, -65], [45, -65], [40, -75], [35, -80],
                    [30, -85], [28, -95], [30, -105], [25, -110], [30, -120],
                    [35, -120], [40, -125], [45, -125], [50, -130], [55, -135],
                    [60, -145], [65, -160], [70, -170]
                ],
                // Central America
                [
                    [30, -115], [25, -110], [20, -105], [15, -90], [10, -85],
                    [8, -80], [10, -75], [15, -85], [20, -100], [25, -105], [30, -115]
                ],
                // Greenland
                [
                    [82, -35], [80, -20], [75, -20], [70, -25], [65, -40],
                    [60, -45], [65, -55], [70, -55], [75, -60], [80, -55], [82, -35]
                ]
            ]
        },
        // South America
        {
            name: 'South America',
            polygons: [
                [
                    [10, -75], [5, -75], [0, -80], [-5, -80], [-10, -75],
                    [-15, -75], [-20, -65], [-25, -65], [-30, -55], [-35, -55],
                    [-40, -65], [-45, -70], [-50, -70], [-55, -65], [-55, -70],
                    [-50, -75], [-45, -75], [-40, -70], [-35, -60], [-30, -50],
                    [-25, -45], [-20, -40], [-15, -40], [-10, -35], [-5, -35],
                    [0, -50], [5, -60], [10, -75]
                ]
            ]
        },
        // Europe
        {
            name: 'Europe',
            polygons: [
                [
                    [70, 25], [65, 10], [60, 5], [55, -5], [50, -5],
                    [45, 0], [40, -5], [38, 0], [35, 0], [38, 10],
                    [40, 15], [45, 15], [50, 20], [55, 25], [60, 30],
                    [65, 30], [70, 25]
                ],
                // British Isles
                [
                    [58, -8], [55, -5], [52, 0], [50, 0], [52, -5],
                    [54, -8], [56, -6], [58, -8]
                ],
                // Scandinavia
                [
                    [70, 25], [68, 15], [65, 10], [62, 5], [60, 10],
                    [62, 15], [65, 20], [68, 25], [70, 30], [70, 25]
                ]
            ]
        },
        // Africa
        {
            name: 'Africa',
            polygons: [
                [
                    [35, -5], [35, 10], [30, 30], [25, 35], [20, 40],
                    [15, 50], [10, 50], [5, 45], [0, 42], [-5, 40],
                    [-10, 40], [-15, 35], [-20, 35], [-25, 30], [-30, 30],
                    [-35, 20], [-35, 18], [-30, 25], [-25, 20], [-20, 15],
                    [-15, 15], [-10, 10], [-5, 10], [0, 5], [5, 0],
                    [10, -15], [15, -15], [20, -15], [25, -15], [30, -5], [35, -5]
                ],
                // Madagascar
                [
                    [-12, 49], [-15, 50], [-20, 47], [-25, 45], [-25, 43],
                    [-20, 44], [-15, 47], [-12, 49]
                ]
            ]
        },
        // Asia
        {
            name: 'Asia',
            polygons: [
                [
                    [75, 70], [72, 100], [70, 140], [65, 160], [60, 165],
                    [55, 160], [50, 145], [45, 140], [40, 130], [35, 130],
                    [30, 120], [25, 120], [20, 110], [15, 100], [10, 100],
                    [5, 105], [0, 100], [-5, 105], [-8, 115], [-8, 120],
                    [-5, 130], [0, 130], [5, 125], [10, 125], [15, 120],
                    [20, 115], [25, 105], [30, 105], [35, 100], [30, 80],
                    [25, 70], [25, 60], [30, 50], [35, 45], [40, 40],
                    [45, 40], [50, 45], [55, 50], [60, 60], [65, 70], [75, 70]
                ],
                // Japan
                [
                    [45, 145], [42, 143], [38, 140], [35, 137], [33, 132],
                    [35, 135], [38, 138], [42, 142], [45, 145]
                ],
                // India
                [
                    [30, 75], [25, 70], [20, 72], [15, 75], [10, 78],
                    [8, 77], [10, 80], [15, 80], [20, 85], [22, 90],
                    [25, 90], [28, 85], [30, 80], [30, 75]
                ],
                // Southeast Asia Peninsula
                [
                    [25, 95], [20, 100], [15, 100], [10, 100], [5, 103],
                    [2, 103], [5, 100], [10, 98], [15, 98], [20, 95], [25, 95]
                ]
            ]
        },
        // Australia
        {
            name: 'Australia',
            polygons: [
                [
                    [-12, 130], [-15, 125], [-20, 115], [-25, 115], [-30, 115],
                    [-35, 118], [-35, 138], [-38, 145], [-35, 150], [-30, 153],
                    [-25, 153], [-20, 148], [-15, 145], [-12, 143], [-12, 135],
                    [-15, 135], [-15, 130], [-12, 130]
                ],
                // New Zealand
                [
                    [-35, 173], [-38, 175], [-42, 175], [-45, 170], [-47, 167],
                    [-45, 168], [-42, 172], [-38, 173], [-35, 173]
                ],
                // Papua New Guinea
                [
                    [-2, 140], [-5, 145], [-8, 148], [-10, 150], [-10, 145],
                    [-6, 140], [-2, 135], [-2, 140]
                ],
                // Indonesia archipelago
                [
                    [-5, 105], [-7, 110], [-8, 115], [-8, 120], [-5, 120],
                    [-2, 115], [-5, 110], [-5, 105]
                ],
                [
                    [-2, 125], [-2, 135], [-5, 135], [-5, 130], [-3, 125], [-2, 125]
                ]
            ]
        },
        // Antarctica (simplified)
        {
            name: 'Antarctica',
            polygons: [
                [
                    [-65, -60], [-70, -30], [-70, 0], [-70, 30], [-70, 60],
                    [-70, 90], [-70, 120], [-70, 150], [-70, 180], [-70, -150],
                    [-70, -120], [-70, -90], [-65, -60]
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
            rotationAngle += config.rotationSpeed * 0.001;
            if (rotationAngle > Math.PI * 2) {
                rotationAngle -= Math.PI * 2;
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
