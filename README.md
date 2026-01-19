# Rotating Globe Bars

An interactive visualization of a rotating Earth represented by vertical bars, where continents appear as negative space.

## Features

- **Rotating globe** with Earth's continents displayed as gaps in vertical bars
- **Tunable parameters:**
  - Bar width
  - Bar spacing
  - Corner radius (rounded rectangles)
  - Rotation speed
  - Globe tilt angle
  - Bar color
- **Toggle options:**
  - Show/hide ocean bars
  - Invert land/ocean display
- **Video recording** built-in (exports to WebM)
- **Programmatic API** for generating frames

## Usage

### Interactive Mode

Open `index.html` in a web browser. Use the controls on the right to adjust:

- **Bar Width**: Width of each vertical bar (2-30px)
- **Bar Spacing**: Gap between bars (1-20px)
- **Corner Radius**: Rounding of bar corners (0-15px)
- **Rotation Speed**: How fast the globe rotates
- **Globe Tilt**: Axial tilt like Earth's 23° tilt
- **Bar Color**: Color picker for the bars

### Recording Video

1. Click "Record Video" to start recording
2. Let the globe rotate for desired duration
3. Click "Stop Recording" to save as WebM file

### Programmatic API

For generating frames programmatically (useful for creating high-quality videos):

```javascript
// Access the API
const api = window.GlobeAPI;

// Set configuration
api.setConfig({
    barWidth: 10,
    barSpacing: 5,
    cornerRadius: 4,
    barColor: '#7c6cff'
});

// Generate frames for one full rotation
const frames = await api.generateFrames(360, (index, total) => {
    console.log(`Frame ${index + 1}/${total}`);
});

// Each frame is a data URL (PNG)
// Use with ffmpeg or similar to create video
```

### Creating High-Quality Video with FFmpeg

1. Generate frames using the API
2. Save each frame as PNG
3. Use ffmpeg to create video:

```bash
ffmpeg -framerate 30 -i frame_%04d.png -c:v libx264 -pix_fmt yuv420p output.mp4
```

## Architecture

The code is structured to separate concerns:

- **Continent data**: Simplified polygon coordinates for major landmasses
- **Geometry functions**: 3D sphere math, rotation, and projection
- **Rendering**: Canvas 2D drawing with configurable bars
- **Animation loop**: RequestAnimationFrame-based smooth animation
- **Controls**: Event handlers for UI interaction
- **Recording**: MediaRecorder API for video capture

## Files

- `index.html` - Main page with canvas and control panel
- `globe.js` - All visualization logic and API

## Browser Compatibility

Works in modern browsers (Chrome, Firefox, Safari, Edge) that support:
- Canvas 2D API
- MediaRecorder API (for video recording)
- ES6+ JavaScript
