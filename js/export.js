/**
 * SVG Export
 * Generates and downloads SVG files from the visualization
 */

class SVGExporter {
    constructor(renderer, attractorManager) {
        this.renderer = renderer;
        this.attractorManager = attractorManager;
    }

    /**
     * Generate SVG string with selected contents
     * @param {Object} options - Export options
     * @param {boolean} options.includeFlowLines - Include flow lines
     * @param {boolean} options.includeGrid - Include starting point grid
     * @param {boolean} options.includeAttractors - Include attractor markers
     * @returns {string} SVG markup
     */
    generateSVG(options = {}) {
        const {
            includeFlowLines = true,
            includeGrid = false,
            includeAttractors = false
        } = options;

        // Get render dimensions (use constrained area if aspect ratio is set)
        const width = this.renderer.renderWidth;
        const height = this.renderer.renderHeight;
        const offsetX = this.renderer.offsetX;
        const offsetY = this.renderer.offsetY;

        // SVG header with viewBox matching render area
        let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${offsetX} ${offsetY} ${width} ${height}">
    <desc>Flow Field Visualization - Generated with Flow Field Tool</desc>
    <rect x="${offsetX}" y="${offsetY}" width="${width}" height="${height}" fill="${this.renderer.backgroundColor}"/>
`;

        // Generate flow lines
        if (includeFlowLines) {
            svg += this.generateFlowLines();
        }

        // Generate grid points
        if (includeGrid) {
            svg += this.generateGridPoints();
        }

        // Generate attractors
        if (includeAttractors && this.attractorManager) {
            svg += this.generateAttractors();
        }

        svg += '</svg>';
        return svg;
    }

    /**
     * Generate SVG paths for flow lines
     * @returns {string} SVG path elements
     */
    generateFlowLines() {
        let svg = '    <!-- Flow Lines -->\n';
        svg += `    <g id="flowLines" stroke="${this.renderer.lineColor}" stroke-width="${this.renderer.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" fill="none">\n`;

        const startingPoints = this.renderer.generateGrid();

        startingPoints.forEach((point, index) => {
            const linePoints = this.renderer.traceLine(point.x, point.y);

            if (linePoints.length < 2) return;

            // Build path data
            let pathData = `M ${linePoints[0].x.toFixed(2)} ${linePoints[0].y.toFixed(2)}`;

            for (let i = 1; i < linePoints.length; i++) {
                pathData += ` L ${linePoints[i].x.toFixed(2)} ${linePoints[i].y.toFixed(2)}`;
            }

            svg += `        <path id="line-${index}" d="${pathData}"/>\n`;
        });

        svg += '    </g>\n';
        return svg;
    }

    /**
     * Generate SVG elements for grid starting points
     * @returns {string} SVG circle elements
     */
    generateGridPoints() {
        let svg = '    <!-- Grid Points -->\n';
        svg += `    <g id="gridPoints" fill="${this.renderer.lineColor}">\n`;

        const startingPoints = this.renderer.generateGrid();

        startingPoints.forEach((point, index) => {
            svg += `        <circle id="grid-${index}" cx="${point.x.toFixed(2)}" cy="${point.y.toFixed(2)}" r="1.5"/>\n`;
        });

        svg += '    </g>\n';
        return svg;
    }

    /**
     * Generate SVG elements for attractors
     * @returns {string} SVG attractor markers
     */
    generateAttractors() {
        if (!this.attractorManager) return '';

        let svg = '    <!-- Attractors -->\n';
        svg += '    <g id="attractors">\n';

        const attractors = this.attractorManager.getAll();

        attractors.forEach((attractor, index) => {
            const color = attractor.type === 'attractor' ? '#4a9eff' : '#ff6b6b';
            const symbol = attractor.type === 'attractor' ? '+' : '−';

            // Influence radius circle (dashed)
            svg += `        <circle cx="${attractor.x.toFixed(2)}" cy="${attractor.y.toFixed(2)}" r="${attractor.radius}"
                fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="4,4" opacity="0.3"/>\n`;

            // Attractor marker
            svg += `        <circle cx="${attractor.x.toFixed(2)}" cy="${attractor.y.toFixed(2)}" r="8" fill="${color}"/>\n`;
            svg += `        <circle cx="${attractor.x.toFixed(2)}" cy="${attractor.y.toFixed(2)}" r="3" fill="#BACCD5"/>\n`;

            // Type indicator text
            svg += `        <text x="${attractor.x.toFixed(2)}" y="${(attractor.y + 20).toFixed(2)}"
                text-anchor="middle" font-family="Courier New" font-size="10" font-weight="bold" fill="#BACCD5">${symbol}</text>\n`;
        });

        svg += '    </g>\n';
        return svg;
    }

    /**
     * Download SVG file
     * @param {Object} options - Export options
     * @param {string} filename - Filename (without extension)
     */
    downloadSVG(options = {}, filename = null) {
        const svg = this.generateSVG(options);

        // Generate filename with timestamp and seed
        if (!filename) {
            const seed = this.renderer.vectorField.noise.seed || 12345;
            const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
            filename = `flowfield-${seed}-${timestamp}`;
        }

        // Create blob and download
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.svg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Clean up
        URL.revokeObjectURL(url);
    }
}
