# Flow Field Visualization Tool

A minimal, browser-based visualization tool for generating flow fields based on Perlin noise.

## Current Status: Milestone 5 ✓

### Milestone 1 ✓ - Foundation
- ✓ Project structure setup (HTML, CSS, JS files)
- ✓ Inline Perlin noise implementation with seeded randomization
- ✓ Canvas fills viewport with correct background color (`#BACCD5`)
- ✓ Vector field calculation from Perlin noise
- ✓ Flow lines drawn from grid-based starting points
- ✓ Basic line parameters

### Milestone 2 ✓ - Control Panel UI
- ✓ Floating control panel with semi-transparent dark theme
- ✓ Draggable panel positioning
- ✓ Collapsible main panel (minimize/expand)
- ✓ Collapsible sections (Noise Parameters, Line Parameters, Canvas Parameters)
- ✓ Real-time parameter adjustment with sliders
- ✓ Noise controls: scale, octaves, seed
- ✓ Line controls: grid rows/columns, length, stroke width
- ✓ Randomize seed button
- ✓ Debounced re-rendering for smooth interaction
- ✓ Clean blueprint aesthetic matching the visualization

**Deliverable:** Interactive flow field with adjustable parameters via UI

### Milestone 3 ✓ - Aspect Ratio & Canvas Control
- ✓ Aspect ratio dropdown with presets (16:9, 4:3, 1:1, 21:9, 3:2, etc.)
- ✓ Portrait and landscape orientations for each ratio
- ✓ Custom aspect ratio input (width:height)
- ✓ Automatic dimension calculation fitting viewport
- ✓ Subtle frame/border rendered when aspect ratio is constrained
- ✓ Flow field respects constrained render area
- ✓ Grid positioning within constrained area
- ✓ Graceful window resize handling with aspect ratio preservation

**Deliverable:** Full aspect ratio control with visual feedback

### Milestone 4 ✓ - Attractors & Repulsors
- ✓ Left-click canvas to place attractors (pull flow toward them)
- ✓ Right-click canvas to place repulsors (push flow away)
- ✓ Visual distinction between attractors (blue) and repulsors (red)
- ✓ Drag attractors/repulsors to reposition
- ✓ Click to select with visual selection ring
- ✓ Double-click or backspace/delete key to remove
- ✓ Attractor influence integrated into vector field calculation
- ✓ Toggleable influence radius visualization (dashed circles)
- ✓ Dynamic attractor list in control panel
- ✓ Editable strength and radius properties per attractor
- ✓ Clear all button to remove all attractors
- ✓ Real-time flow field updates as attractors are manipulated

**Deliverable:** Full interactive attractor/repulsor system influencing flow field

### Milestone 5 ✓ - SVG Export
- ✓ SVG generation for flow lines as path elements
- ✓ SVG generation for grid points (optional)
- ✓ SVG generation for attractor markers (optional)
- ✓ Export options UI with checkboxes to select contents
- ✓ Download functionality with automatic filename generation
- ✓ Proper viewBox and dimensions matching render area
- ✓ Clean SVG output compatible with vector editing tools
- ✓ Filename format: flowfield-{seed}-{timestamp}.svg
- ✓ Respects constrained aspect ratio dimensions

**Deliverable:** Working SVG export with selectable contents

## How to Run

Simply open `index.html` in a web browser. No build tools or dependencies required.

For development with a local server:
```bash
python3 -m http.server 8000
# Then open http://localhost:8000
```

## Project Structure

```
/flowfield
├── index.html          # Main HTML file with control panel
├── css/
│   └── styles.css      # Complete styling including control panel
├── js/
│   ├── main.js         # Entry point and state management
│   ├── noise.js        # Perlin noise implementation
│   ├── vectorField.js  # Vector field calculation with attractor influence
│   ├── attractors.js   # Attractor/repulsor management
│   ├── renderer.js     # Canvas drawing logic
│   ├── export.js       # SVG generation and download
│   └── ui.js           # Control panel logic and canvas interactions
├── README.md
└── PROJECT.md          # Complete technical documentation
```

## Controls

### Noise Parameters
- **Scale** (0.001 - 0.02): Controls the "zoom level" of the noise - smaller values create larger, smoother patterns
- **Octaves** (1 - 8): Layers of detail - more octaves add finer details
- **Seed**: Randomization seed for reproducibility - use "Randomize" for new patterns

### Line Parameters
- **Grid Rows/Columns** (10 - 100): Number of starting points for flow lines
- **Line Length** (20 - 200): How far each line traces the flow field
- **Stroke Width** (0.1 - 3): Thickness of the lines

### Canvas Parameters
- **Aspect Ratio**: Control canvas dimensions
  - Free (Viewport) - fills entire viewport, no constraints
  - Preset ratios - 16:9, 9:16, 4:3, 3:4, 1:1, 21:9, 3:2, 2:3
  - Custom - enter your own width:height ratio
- Visual frame appears when aspect ratio is constrained
- Flow field automatically adapts to constrained area

### Attractors & Repulsors
- **Left-click** canvas to place attractor (blue - pulls flow inward)
- **Right-click** canvas to place repulsor (red - pushes flow outward)
- **Drag** attractor/repulsor to reposition
- **Click** to select (shows selection ring and parameter values)
- **Double-click** or **Backspace/Delete** key to remove selected
- **Keyboard shortcuts** (when attractor is selected):
  - **[** and **]** - Decrease/increase radius by 10 pixels
  - **O** and **P** - Decrease/increase strength by 10
  - Values update live on canvas and in control panel
- **Show Influence Radius**: Toggle dashed circles showing area of effect (unselected attractors)
- **Clear All**: Remove all attractors and repulsors
- **Attractor List**: Shows all placed attractors with editable properties:
  - **Str** (Strength 1-500): How strongly it affects the flow
  - **Rad** (Radius 50-500): Area of influence

### Export
- **Select contents to include:**
  - **Flow Lines** (checked by default) - The main flow field lines
  - **Grid Points** - Starting point markers as small circles
  - **Attractors/Repulsors** - Attractor markers with influence radius
- **Download SVG** button - Export and download the visualization
- **Filename format:** `flowfield-{seed}-{timestamp}.svg`
- SVG files are scalable and can be edited in vector graphics software
- Exports respect the current aspect ratio and constrained dimensions

### Panel Controls
- **−/+** button: Collapse/expand the entire control panel
- **▼/▶** arrows: Collapse/expand individual sections
- **Drag** the header to reposition the panel anywhere on screen

## Future Features

**Image-Based Flow Field:**
- Upload image to control flow field based on pixel data
- **Visualization modes:**
  - Noise field visualization: Display underlying Perlin noise as grayscale underlay
  - Toggleable opacity control for clarity with flow lines
- **Image mapping approaches:**
  - Brightness → Angle: Map 0-255 brightness to 0-360° flow direction
  - Gradient → Flow (recommended): Use image gradient direction for organic flow following edges/contours
  - Hybrid blend: Mix Perlin noise + image gradient with adjustable weights
- **Image handling:**
  - Match aspect ratio to uploaded picture automatically
  - Aspect ratio handling for images that don't match canvas
  - File upload UI with preview
  - Performance optimization for pixel sampling
- **Integration:**
  - Blend controls for Perlin + Image + Attractors
  - Attractors remain functional on top of image-based flow

**Attractor Enhancements:**
- Falloff or softness control for attractors/repulsors (adjust influence curve)

**Milestone 6:** Polish & Edge Cases
- Performance optimization for high line counts
- Edge case handling
- Mobile/touch consideration
- Final visual polish

## Technical Notes

- **Pure vanilla JavaScript** - no frameworks or build tools
- **Perlin noise** uses classic 2D implementation with seeded permutation table
- **Line tracing** follows vector field in small steps until length is reached
- **Responsive** canvas automatically resizes with viewport
- **Debounced rendering** (100ms) prevents excessive re-calculation during slider interaction
- **State-driven architecture** enables easy extension for future features
