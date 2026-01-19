/**
 * Main entry point for the rotating globe visualization.
 */

import { Globe } from './globe.js';
import { Renderer } from './renderer.js';
import { getAllPolygons } from './geodata.js';

// Configuration
const CANVAS_SIZE = 500;
const GLOBE_RADIUS_RATIO = 0.4;  // Globe radius as ratio of canvas size

// State
let globe;
let renderer;
let polygons;
let isPlaying = true;
let animationId = null;
let lastTime = 0;
let rotationSpeed = 0.3;  // Radians per second

// Video recording state
let mediaRecorder = null;
let recordedChunks = [];
let isRecording = false;

/**
 * Initialize the application
 */
function init() {
    const canvas = document.getElementById('globe-canvas');

    // Initialize renderer
    renderer = new Renderer(canvas);
    const { width, height } = renderer.resize(CANVAS_SIZE, CANVAS_SIZE);

    // Initialize globe
    globe = new Globe(width * GLOBE_RADIUS_RATIO);
    globe.setCenter(width / 2, height / 2);
    globe.setRotation(0, 15 * Math.PI / 180);  // Initial tilt

    // Load geographic data
    polygons = getAllPolygons();

    // Setup controls
    setupControls();

    // Start animation
    lastTime = performance.now();
    animate(lastTime);
}

/**
 * Animation loop
 */
function animate(currentTime) {
    if (isPlaying) {
        const deltaTime = (currentTime - lastTime) / 1000;
        lastTime = currentTime;

        // Update rotation
        globe.rotationY += rotationSpeed * deltaTime;

        // Keep rotation in bounds
        if (globe.rotationY > Math.PI * 2) {
            globe.rotationY -= Math.PI * 2;
        }
    } else {
        lastTime = currentTime;
    }

    // Update globe with current rotation
    globe.updatePolygons(polygons);

    // Render
    renderer.render(globe);

    // Continue animation
    animationId = requestAnimationFrame(animate);
}

/**
 * Setup control panel event listeners
 */
function setupControls() {
    // Bar width
    const barWidthSlider = document.getElementById('bar-width');
    const barWidthValue = document.getElementById('bar-width-value');
    barWidthSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        barWidthValue.textContent = value;
        renderer.setParams({ barWidth: value });
    });

    // Bar spacing
    const barSpacingSlider = document.getElementById('bar-spacing');
    const barSpacingValue = document.getElementById('bar-spacing-value');
    barSpacingSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        barSpacingValue.textContent = value;
        renderer.setParams({ barSpacing: value });
    });

    // Bar rounding
    const barRoundingSlider = document.getElementById('bar-rounding');
    const barRoundingValue = document.getElementById('bar-rounding-value');
    barRoundingSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        barRoundingValue.textContent = value;
        renderer.setParams({ barRounding: value });
    });

    // Rotation speed
    const rotationSpeedSlider = document.getElementById('rotation-speed');
    const rotationSpeedValue = document.getElementById('rotation-speed-value');
    rotationSpeedSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        rotationSpeedValue.textContent = value;
        rotationSpeed = value / 100;  // Convert to radians per second
    });

    // Globe tilt
    const globeTiltSlider = document.getElementById('globe-tilt');
    const globeTiltValue = document.getElementById('globe-tilt-value');
    globeTiltSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        globeTiltValue.textContent = value;
        globe.rotationX = value * Math.PI / 180;
    });

    // Bar color
    const barColorInput = document.getElementById('bar-color');
    barColorInput.addEventListener('input', (e) => {
        renderer.setParams({ barColor: e.target.value });
    });

    // Background color
    const bgColorInput = document.getElementById('bg-color');
    bgColorInput.addEventListener('input', (e) => {
        renderer.setParams({ bgColor: e.target.value });
    });

    // Play/Pause button
    const playPauseBtn = document.getElementById('play-pause');
    playPauseBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        playPauseBtn.textContent = isPlaying ? 'Pause' : 'Play';
    });

    // Reset button
    const resetBtn = document.getElementById('reset');
    resetBtn.addEventListener('click', () => {
        // Reset rotation
        globe.rotationY = 0;

        // Reset all sliders to defaults
        barWidthSlider.value = 8;
        barWidthValue.textContent = '8';
        renderer.setParams({ barWidth: 8 });

        barSpacingSlider.value = 4;
        barSpacingValue.textContent = '4';
        renderer.setParams({ barSpacing: 4 });

        barRoundingSlider.value = 4;
        barRoundingValue.textContent = '4';
        renderer.setParams({ barRounding: 4 });

        rotationSpeedSlider.value = 30;
        rotationSpeedValue.textContent = '30';
        rotationSpeed = 0.3;

        globeTiltSlider.value = 15;
        globeTiltValue.textContent = '15';
        globe.rotationX = 15 * Math.PI / 180;

        barColorInput.value = '#6366f1';
        renderer.setParams({ barColor: '#6366f1' });

        bgColorInput.value = '#ffffff';
        renderer.setParams({ bgColor: '#ffffff' });

        isPlaying = true;
        playPauseBtn.textContent = 'Pause';
    });

    // Export frame button
    const exportFrameBtn = document.getElementById('export-frame');
    exportFrameBtn.addEventListener('click', exportFrame);

    // Export video button
    const exportVideoBtn = document.getElementById('export-video');
    exportVideoBtn.addEventListener('click', toggleVideoExport);
}

/**
 * Export current frame as PNG
 */
function exportFrame() {
    const dataUrl = renderer.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `globe-frame-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();

    showExportStatus('Frame exported!', 'success');
}

/**
 * Toggle video recording
 */
function toggleVideoExport() {
    const btn = document.getElementById('export-video');

    if (!isRecording) {
        startRecording();
        btn.textContent = 'Stop Recording';
        btn.style.background = '#ef4444';
    } else {
        stopRecording();
        btn.textContent = 'Export Video (WebM)';
        btn.style.background = '';
    }
}

/**
 * Start video recording
 */
function startRecording() {
    const canvas = renderer.getCanvas();
    const stream = canvas.captureStream(30);  // 30 FPS

    recordedChunks = [];

    const options = { mimeType: 'video/webm;codecs=vp9' };

    try {
        mediaRecorder = new MediaRecorder(stream, options);
    } catch (e) {
        // Fallback to default codec
        mediaRecorder = new MediaRecorder(stream);
    }

    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };

    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `globe-video-${Date.now()}.webm`;
        link.href = url;
        link.click();

        URL.revokeObjectURL(url);
        showExportStatus('Video exported!', 'success');
    };

    mediaRecorder.start();
    isRecording = true;
    showExportStatus('Recording... Click "Stop Recording" when done.', 'active');
}

/**
 * Stop video recording
 */
function stopRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
    }
}

/**
 * Show export status message
 */
function showExportStatus(message, type) {
    const statusEl = document.getElementById('export-status');
    statusEl.textContent = message;
    statusEl.className = 'export-status ' + type;

    if (type !== 'active') {
        setTimeout(() => {
            statusEl.className = 'export-status';
        }, 3000);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
