/**
 * Flow Field Visualization - Main Entry Point
 * Initializes and orchestrates the application
 */

// Application state
const state = {
    noise: {
        scale: 0.005,
        octaves: 4,
        seed: 12345,
        minAngle: 0,    // degrees (0-360)
        maxAngle: 360   // degrees (0-360)
    },
    lines: {
        gridRows: 40,
        gridCols: 40,
        lineLength: 80,
        stepSize: 2,
        strokeWidth: 0.8,
        gridAlignment: 'center',  // 'center', 'fill', 'edges'
        gridRandomness: 0  // 0-100%
    },
    canvas: {
        aspectRatio: 'free',  // 'free' or ratio string like '16:9'
        customWidth: 16,
        customHeight: 9,
        width: 0,
        height: 0,
        renderWidth: 0,  // Actual render area (constrained)
        renderHeight: 0,
        offsetX: 0,      // Offset for centering constrained canvas
        offsetY: 0
    }
};

// Global instances
let vectorField;
let renderer;
let uiController;
let attractorManager;
let svgExporter;

// Initialize the application
function init() {
    const canvas = document.getElementById('flowCanvas');

    // Create attractor manager
    attractorManager = new AttractorManager();

    // Create vector field
    vectorField = new VectorField(
        state.noise.scale,
        state.noise.octaves,
        state.noise.seed,
        state.noise.minAngle,
        state.noise.maxAngle
    );
    vectorField.setAttractorManager(attractorManager);

    // Create renderer
    renderer = new FlowFieldRenderer(canvas, vectorField);
    renderer.setAttractorManager(attractorManager);

    // Create SVG exporter
    svgExporter = new SVGExporter(renderer, attractorManager);

    // Apply line parameters
    renderer.updateParameters({
        gridRows: state.lines.gridRows,
        gridCols: state.lines.gridCols,
        lineLength: state.lines.lineLength,
        strokeWidth: state.lines.strokeWidth,
        gridAlignment: state.lines.gridAlignment,
        gridRandomness: state.lines.gridRandomness
    });

    // Set up canvas and render
    renderer.resizeCanvas();
    renderer.render();

    // Initialize UI controller
    uiController = new UIController(state, handleStateChange, attractorManager, renderer, svgExporter);

    // Handle window resize
    window.addEventListener('resize', handleResize);
}

// Called when state changes via UI
function handleStateChange() {
    // Update vector field with new noise parameters
    vectorField.updateNoise(
        state.noise.scale,
        state.noise.octaves,
        state.noise.seed,
        state.noise.minAngle,
        state.noise.maxAngle
    );

    // Update renderer with new line parameters
    renderer.updateParameters({
        gridRows: state.lines.gridRows,
        gridCols: state.lines.gridCols,
        lineLength: state.lines.lineLength,
        strokeWidth: state.lines.strokeWidth,
        gridAlignment: state.lines.gridAlignment,
        gridRandomness: state.lines.gridRandomness
    });

    // Update renderer with canvas aspect ratio
    renderer.setAspectRatio(
        state.canvas.aspectRatio,
        state.canvas.customWidth,
        state.canvas.customHeight
    );

    // Recalculate dimensions and re-render
    renderer.resizeCanvas();
    renderer.render();
}

function handleResize() {
    renderer.resizeCanvas();
    renderer.render();
}

// Start the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
