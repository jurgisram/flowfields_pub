/**
 * Flow Field Renderer
 * Draws flow lines on canvas
 */

class FlowFieldRenderer {
    constructor(canvas, vectorField) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.vectorField = vectorField;

        // Line parameters
        this.gridRows = 50;
        this.gridCols = 50;
        this.lineLength = 100; // Number of steps to trace
        this.stepSize = 2; // Pixels per step
        this.strokeWidth = 1;
        this.gridAlignment = 'center'; // 'center', 'fill', 'edges'
        this.gridRandomness = 0; // 0-100%
        this.lineColor = '#1a2a33';
        this.backgroundColor = '#BACCD5';
        this.frameColor = 'rgba(26, 42, 51, 0.3)';
        this.frameWidth = 2;

        // Constrained render area
        this.renderWidth = 0;
        this.renderHeight = 0;
        this.offsetX = 0;
        this.offsetY = 0;
        this.isConstrained = false;

        // Attractor visualization
        this.attractorManager = null;
        this.showInfluence = true;
        this.attractorColors = {
            attractor: '#4a9eff',
            repulsor: '#ff6b6b'
        };
    }
    
    updateParameters(params) {
        if (params.gridRows !== undefined) this.gridRows = params.gridRows;
        if (params.gridCols !== undefined) this.gridCols = params.gridCols;
        if (params.lineLength !== undefined) this.lineLength = params.lineLength;
        if (params.strokeWidth !== undefined) this.strokeWidth = params.strokeWidth;
        if (params.gridAlignment !== undefined) this.gridAlignment = params.gridAlignment;
        if (params.gridRandomness !== undefined) this.gridRandomness = params.gridRandomness;
    }
    
    setAspectRatio(aspectRatio, customWidth, customHeight) {
        this.aspectRatio = aspectRatio;
        this.customWidth = customWidth;
        this.customHeight = customHeight;
    }

    setAttractorManager(attractorManager) {
        this.attractorManager = attractorManager;
    }

    setShowInfluence(show) {
        this.showInfluence = show;
    }

    calculateConstrainedDimensions() {
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        // If no aspect ratio constraint, use full viewport
        if (!this.aspectRatio || this.aspectRatio === 'free') {
            this.isConstrained = false;
            this.renderWidth = viewportWidth;
            this.renderHeight = viewportHeight;
            this.offsetX = 0;
            this.offsetY = 0;
            return;
        }

        this.isConstrained = true;

        // Parse aspect ratio
        let ratioW, ratioH;
        if (this.aspectRatio === 'custom') {
            ratioW = this.customWidth || 16;
            ratioH = this.customHeight || 9;
        } else {
            const parts = this.aspectRatio.split(':');
            ratioW = parseInt(parts[0]);
            ratioH = parseInt(parts[1]);
        }

        const targetRatio = ratioW / ratioH;
        const viewportRatio = viewportWidth / viewportHeight;

        // Calculate constrained dimensions that fit within viewport
        if (viewportRatio > targetRatio) {
            // Viewport is wider - constrain by height
            this.renderHeight = viewportHeight;
            this.renderWidth = viewportHeight * targetRatio;
            this.offsetX = (viewportWidth - this.renderWidth) / 2;
            this.offsetY = 0;
        } else {
            // Viewport is taller - constrain by width
            this.renderWidth = viewportWidth;
            this.renderHeight = viewportWidth / targetRatio;
            this.offsetX = 0;
            this.offsetY = (viewportHeight - this.renderHeight) / 2;
        }
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.calculateConstrainedDimensions();
    }
    
    clear() {
        this.ctx.fillStyle = this.backgroundColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    // Trace a single flow line from a starting point
    traceLine(startX, startY) {
        const points = [{ x: startX, y: startY }];
        let x = startX;
        let y = startY;

        // Calculate render bounds
        const minX = this.offsetX;
        const maxX = this.offsetX + this.renderWidth;
        const minY = this.offsetY;
        const maxY = this.offsetY + this.renderHeight;

        for (let i = 0; i < this.lineLength; i++) {
            // Get flow vector at current position
            const vector = this.vectorField.getFlowVector(x, y);

            // Move along the vector
            x += vector.x * this.stepSize;
            y += vector.y * this.stepSize;

            // Stop if we go out of render bounds
            if (x < minX || x > maxX || y < minY || y > maxY) {
                break;
            }

            points.push({ x, y });
        }

        return points;
    }
    
    // Draw a line from array of points
    drawLine(points) {
        if (points.length < 2) return;
        
        this.ctx.beginPath();
        this.ctx.moveTo(points[0].x, points[0].y);
        
        for (let i = 1; i < points.length; i++) {
            this.ctx.lineTo(points[i].x, points[i].y);
        }
        
        this.ctx.strokeStyle = this.lineColor;
        this.ctx.lineWidth = this.strokeWidth;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.stroke();
    }
    
    // Simple seeded random number generator (uses vectorField's noise seed)
    seededRandom(x, y) {
        // Use noise function as source of randomness for reproducibility
        return (this.vectorField.noise.octaveNoise(x * 0.01, y * 0.01, 1) + 1) / 2; // Map from [-1,1] to [0,1]
    }

    // Generate grid of starting points within render area
    generateGrid() {
        const points = [];
        const randomnessFactor = this.gridRandomness / 100;

        if (this.gridAlignment === 'edges') {
            // Distribute points around perimeter
            const totalPoints = this.gridRows * this.gridCols;
            const perimeter = 2 * (this.renderWidth + this.renderHeight);
            const spacing = perimeter / totalPoints;

            for (let i = 0; i < totalPoints; i++) {
                const distance = i * spacing;
                let x, y;

                // Distribute along perimeter
                if (distance < this.renderWidth) {
                    // Top edge
                    x = this.offsetX + distance;
                    y = this.offsetY;
                } else if (distance < this.renderWidth + this.renderHeight) {
                    // Right edge
                    x = this.offsetX + this.renderWidth;
                    y = this.offsetY + (distance - this.renderWidth);
                } else if (distance < 2 * this.renderWidth + this.renderHeight) {
                    // Bottom edge
                    x = this.offsetX + this.renderWidth - (distance - this.renderWidth - this.renderHeight);
                    y = this.offsetY + this.renderHeight;
                } else {
                    // Left edge
                    x = this.offsetX;
                    y = this.offsetY + this.renderHeight - (distance - 2 * this.renderWidth - this.renderHeight);
                }

                // Apply randomness
                if (randomnessFactor > 0) {
                    const randomX = (this.seededRandom(x, y) - 0.5) * this.renderWidth * randomnessFactor;
                    const randomY = (this.seededRandom(y, x) - 0.5) * this.renderHeight * randomnessFactor;
                    x += randomX;
                    y += randomY;
                }

                points.push({ x, y });
            }
        } else if (this.gridAlignment === 'fill') {
            // Edge-aligned grid (no margins)
            const spacingX = this.gridCols > 1 ? this.renderWidth / (this.gridCols - 1) : 0;
            const spacingY = this.gridRows > 1 ? this.renderHeight / (this.gridRows - 1) : 0;

            for (let row = 0; row < this.gridRows; row++) {
                for (let col = 0; col < this.gridCols; col++) {
                    // For single row/col, align to top-left edge, not center
                    let x = this.offsetX + (this.gridCols > 1 ? col * spacingX : 0);
                    let y = this.offsetY + (this.gridRows > 1 ? row * spacingY : 0);

                    // Apply randomness within grid cell
                    if (randomnessFactor > 0) {
                        const cellWidth = this.gridCols > 1 ? spacingX : this.renderWidth;
                        const cellHeight = this.gridRows > 1 ? spacingY : this.renderHeight;
                        const randomX = (this.seededRandom(x, y) - 0.5) * cellWidth * randomnessFactor;
                        const randomY = (this.seededRandom(y, x) - 0.5) * cellHeight * randomnessFactor;
                        x += randomX;
                        y += randomY;
                    }

                    points.push({ x, y });
                }
            }
        } else {
            // Center (default) - evenly distributed with margins
            const spacingX = this.renderWidth / (this.gridCols + 1);
            const spacingY = this.renderHeight / (this.gridRows + 1);

            for (let row = 1; row <= this.gridRows; row++) {
                for (let col = 1; col <= this.gridCols; col++) {
                    let x = this.offsetX + col * spacingX;
                    let y = this.offsetY + row * spacingY;

                    // Apply randomness within grid cell
                    if (randomnessFactor > 0) {
                        const randomX = (this.seededRandom(x, y) - 0.5) * spacingX * randomnessFactor;
                        const randomY = (this.seededRandom(y, x) - 0.5) * spacingY * randomnessFactor;
                        x += randomX;
                        y += randomY;
                    }

                    points.push({ x, y });
                }
            }
        }

        return points;
    }

    // Draw frame around constrained canvas area
    drawFrame() {
        if (!this.isConstrained) return;

        this.ctx.strokeStyle = this.frameColor;
        this.ctx.lineWidth = this.frameWidth;
        this.ctx.strokeRect(
            this.offsetX,
            this.offsetY,
            this.renderWidth,
            this.renderHeight
        );
    }

    // Draw all attractors
    drawAttractors() {
        if (!this.attractorManager) return;

        const attractors = this.attractorManager.getAll();

        attractors.forEach(attractor => {
            const color = this.attractorColors[attractor.type];

            // Draw influence radius if enabled and not selected
            if (this.showInfluence && !attractor.selected) {
                this.ctx.beginPath();
                this.ctx.arc(attractor.x, attractor.y, attractor.radius, 0, Math.PI * 2);
                this.ctx.strokeStyle = color + '80'; // Add alpha (50% opacity)
                this.ctx.lineWidth = 2;
                this.ctx.setLineDash([5, 5]);
                this.ctx.stroke();
                this.ctx.setLineDash([]); // Reset dash
            }

            // Draw solid radius circle when selected
            if (attractor.selected) {
                this.ctx.beginPath();
                this.ctx.arc(attractor.x, attractor.y, attractor.radius, 0, Math.PI * 2);
                this.ctx.strokeStyle = color + 'A0'; // Slightly more opaque
                this.ctx.lineWidth = 1.5;
                this.ctx.stroke();
            }

            // Draw attractor center marker
            this.ctx.beginPath();
            this.ctx.arc(attractor.x, attractor.y, 8, 0, Math.PI * 2);
            this.ctx.fillStyle = color;
            this.ctx.fill();

            // Draw selection ring if selected
            if (attractor.selected) {
                this.ctx.beginPath();
                this.ctx.arc(attractor.x, attractor.y, 12, 0, Math.PI * 2);
                this.ctx.strokeStyle = color;
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
            }

            // Draw inner dot
            this.ctx.beginPath();
            this.ctx.arc(attractor.x, attractor.y, 3, 0, Math.PI * 2);
            this.ctx.fillStyle = '#BACCD5';
            this.ctx.fill();

            // Draw type indicator (+ for attractor, - for repulsor)
            this.ctx.fillStyle = '#BACCD5';
            this.ctx.font = 'bold 10px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            const symbol = attractor.type === 'attractor' ? '+' : '−';
            this.ctx.fillText(symbol, attractor.x, attractor.y + 20);

            // Draw parameter values when selected
            if (attractor.selected) {
                this.ctx.fillStyle = color;
                this.ctx.font = 'bold 11px Courier New';
                this.ctx.textAlign = 'left';
                this.ctx.textBaseline = 'middle';

                // Position text to the right of the attractor
                const textX = attractor.x + 20;
                const textY = attractor.y - 5;

                // Draw strength
                this.ctx.fillText(`Str: ${attractor.strength}`, textX, textY);
                // Draw radius below strength
                this.ctx.fillText(`Rad: ${attractor.radius}`, textX, textY + 14);
            }
        });
    }
    
    // Main render function
    render() {
        this.clear();

        const startingPoints = this.generateGrid();

        startingPoints.forEach(point => {
            const linePoints = this.traceLine(point.x, point.y);
            this.drawLine(linePoints);
        });

        // Draw frame if canvas is constrained
        this.drawFrame();

        // Draw attractors on top
        this.drawAttractors();
    }
}
