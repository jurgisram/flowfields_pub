/**
 * Flow Field Visualization - UI Controller
 * Manages the control panel and user interactions
 */

class UIController {
    constructor(state, onStateChange, attractorManager, renderer, svgExporter) {
        this.state = state;
        this.onStateChange = onStateChange;
        this.attractorManager = attractorManager;
        this.renderer = renderer;
        this.svgExporter = svgExporter;
        this.debounceTimer = null;
        this.debounceDelay = 100; // ms

        // Panel drag state
        this.isPanelDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.panelStartX = 0;
        this.panelStartY = 0;

        // Attractor drag state
        this.isAttractorDragging = false;
        this.draggedAttractorId = null;

        this.initElements();
        this.attachEventListeners();

        // Sync UI with state to override any browser-cached form values
        this.syncWithState();
    }

    initElements() {
        // Panel controls
        this.panel = document.getElementById('controlPanel');
        this.togglePanelBtn = document.getElementById('togglePanel');
        this.panelContent = document.getElementById('panelContent');
        this.panelHeader = document.querySelector('.panel-header');

        // Section controls
        this.sectionToggles = document.querySelectorAll('.section-toggle');

        // Noise controls
        this.noiseScale = document.getElementById('noiseScale');
        this.noiseScaleValue = document.getElementById('noiseScaleValue');
        this.noiseOctaves = document.getElementById('noiseOctaves');
        this.noiseOctavesValue = document.getElementById('noiseOctavesValue');
        this.noiseSeed = document.getElementById('noiseSeed');
        this.randomizeSeedBtn = document.getElementById('randomizeSeed');
        this.minAngle = document.getElementById('minAngle');
        this.minAngleValue = document.getElementById('minAngleValue');
        this.maxAngle = document.getElementById('maxAngle');
        this.maxAngleValue = document.getElementById('maxAngleValue');

        // Line controls
        this.gridRows = document.getElementById('gridRows');
        this.gridRowsValue = document.getElementById('gridRowsValue');
        this.gridCols = document.getElementById('gridCols');
        this.gridColsValue = document.getElementById('gridColsValue');
        this.lineLength = document.getElementById('lineLength');
        this.lineLengthValue = document.getElementById('lineLengthValue');
        this.strokeWidth = document.getElementById('strokeWidth');
        this.strokeWidthValue = document.getElementById('strokeWidthValue');
        this.gridAlignment = document.getElementById('gridAlignment');
        this.gridRandomness = document.getElementById('gridRandomness');
        this.gridRandomnessValue = document.getElementById('gridRandomnessValue');

        // Canvas controls
        this.aspectRatio = document.getElementById('aspectRatio');
        this.customRatioGroup = document.getElementById('customRatioGroup');
        this.customWidth = document.getElementById('customWidth');
        this.customHeight = document.getElementById('customHeight');

        // Attractor controls
        this.canvas = document.getElementById('flowCanvas');
        this.showInfluence = document.getElementById('showInfluence');
        this.clearAttractors = document.getElementById('clearAttractors');
        this.attractorList = document.getElementById('attractorList');

        // Export controls
        this.exportFlowLines = document.getElementById('exportFlowLines');
        this.exportGrid = document.getElementById('exportGrid');
        this.exportAttractors = document.getElementById('exportAttractors');
        this.downloadSVG = document.getElementById('downloadSVG');
    }

    attachEventListeners() {
        // Panel toggle
        this.togglePanelBtn.addEventListener('click', () => this.togglePanel());

        // Panel dragging
        this.panelHeader.addEventListener('mousedown', (e) => this.startDrag(e));
        document.addEventListener('mousemove', (e) => this.onDrag(e));
        document.addEventListener('mouseup', () => this.stopDrag());

        // Section toggles
        this.sectionToggles.forEach(toggle => {
            toggle.addEventListener('click', (e) => this.toggleSection(e.target));
        });

        // Noise parameter listeners - Sliders
        this.noiseScale.addEventListener('input', (e) => {
            this.noiseScaleValue.value = e.target.value;
            this.updateNoiseParameter('scale', parseFloat(e.target.value));
        });

        this.noiseOctaves.addEventListener('input', (e) => {
            this.noiseOctavesValue.value = e.target.value;
            this.updateNoiseParameter('octaves', parseInt(e.target.value));
        });

        // Noise parameter listeners - Number Inputs
        this.noiseScaleValue.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
                this.noiseScale.value = value;
                this.updateNoiseParameter('scale', value);
            }
        });

        this.noiseOctavesValue.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
                this.noiseOctaves.value = value;
                this.updateNoiseParameter('octaves', value);
            }
        });

        this.noiseSeed.addEventListener('input', (e) => {
            this.updateNoiseParameter('seed', parseInt(e.target.value) || 0);
        });

        this.randomizeSeedBtn.addEventListener('click', () => this.randomizeSeed());

        // Angle parameter listeners - Sliders
        this.minAngle.addEventListener('input', (e) => {
            this.minAngleValue.value = e.target.value;
            this.updateNoiseParameter('minAngle', parseInt(e.target.value));
        });

        this.maxAngle.addEventListener('input', (e) => {
            this.maxAngleValue.value = e.target.value;
            this.updateNoiseParameter('maxAngle', parseInt(e.target.value));
        });

        // Angle parameter listeners - Number Inputs
        this.minAngleValue.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
                this.minAngle.value = value;
                this.updateNoiseParameter('minAngle', value);
            }
        });

        this.maxAngleValue.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
                this.maxAngle.value = value;
                this.updateNoiseParameter('maxAngle', value);
            }
        });

        // Line parameter listeners - Sliders
        this.gridRows.addEventListener('input', (e) => {
            this.gridRowsValue.value = e.target.value;
            this.updateLineParameter('gridRows', parseInt(e.target.value));
        });

        this.gridCols.addEventListener('input', (e) => {
            this.gridColsValue.value = e.target.value;
            this.updateLineParameter('gridCols', parseInt(e.target.value));
        });

        this.lineLength.addEventListener('input', (e) => {
            this.lineLengthValue.value = e.target.value;
            this.updateLineParameter('lineLength', parseInt(e.target.value));
        });

        this.strokeWidth.addEventListener('input', (e) => {
            this.strokeWidthValue.value = e.target.value;
            this.updateLineParameter('strokeWidth', parseFloat(e.target.value));
        });

        // Line parameter listeners - Number Inputs
        this.gridRowsValue.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
                this.gridRows.value = value;
                this.updateLineParameter('gridRows', value);
            }
        });

        this.gridColsValue.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
                this.gridCols.value = value;
                this.updateLineParameter('gridCols', value);
            }
        });

        this.lineLengthValue.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
                this.lineLength.value = value;
                this.updateLineParameter('lineLength', value);
            }
        });

        this.strokeWidthValue.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
                this.strokeWidth.value = value;
                this.updateLineParameter('strokeWidth', value);
            }
        });

        // Grid alignment listener
        this.gridAlignment.addEventListener('change', (e) => {
            this.updateLineParameter('gridAlignment', e.target.value);
        });

        // Grid randomness listeners - Slider
        this.gridRandomness.addEventListener('input', (e) => {
            this.gridRandomnessValue.value = e.target.value;
            this.updateLineParameter('gridRandomness', parseInt(e.target.value));
        });

        // Grid randomness listeners - Number Input
        this.gridRandomnessValue.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            if (!isNaN(value)) {
                this.gridRandomness.value = value;
                this.updateLineParameter('gridRandomness', value);
            }
        });

        // Canvas parameter listeners
        this.aspectRatio.addEventListener('change', (e) => {
            this.updateCanvasParameter('aspectRatio', e.target.value);
            // Show/hide custom ratio inputs
            if (e.target.value === 'custom') {
                this.customRatioGroup.style.display = 'block';
            } else {
                this.customRatioGroup.style.display = 'none';
            }
        });

        this.customWidth.addEventListener('input', (e) => {
            this.updateCanvasParameter('customWidth', parseInt(e.target.value) || 16);
        });

        this.customHeight.addEventListener('input', (e) => {
            this.updateCanvasParameter('customHeight', parseInt(e.target.value) || 9);
        });

        // Attractor controls
        this.showInfluence.addEventListener('change', (e) => {
            this.renderer.setShowInfluence(e.target.checked);
            this.renderer.render();
        });

        this.clearAttractors.addEventListener('click', () => {
            this.attractorManager.clear();
            this.updateAttractorList();
            this.onStateChange();
        });

        // Canvas interactions for attractors
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        this.canvas.addEventListener('contextmenu', (e) => this.handleCanvasRightClick(e));
        this.canvas.addEventListener('dblclick', (e) => this.handleCanvasDoubleClick(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleCanvasMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleCanvasMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleCanvasMouseUp(e));

        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Export controls
        this.downloadSVG.addEventListener('click', () => this.handleExport());
    }

    togglePanel() {
        this.panel.classList.toggle('collapsed');
        const isCollapsed = this.panel.classList.contains('collapsed');
        this.togglePanelBtn.textContent = isCollapsed ? '+' : '−';
    }

    toggleSection(toggleButton) {
        const sectionId = toggleButton.dataset.section + 'Section';
        const sectionContent = document.getElementById(sectionId);

        if (sectionContent) {
            sectionContent.classList.toggle('collapsed');
            toggleButton.classList.toggle('collapsed');
        }
    }

    updateNoiseParameter(param, value) {
        this.state.noise[param] = value;
        this.debouncedStateChange();
    }

    updateLineParameter(param, value) {
        this.state.lines[param] = value;
        this.debouncedStateChange();
    }

    updateCanvasParameter(param, value) {
        this.state.canvas[param] = value;
        this.debouncedStateChange();
    }

    randomizeSeed() {
        const newSeed = Math.floor(Math.random() * 1000000);
        this.noiseSeed.value = newSeed;
        this.state.noise.seed = newSeed;
        this.onStateChange();
    }

    debouncedStateChange() {
        // Clear existing timer
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }

        // Set new timer
        this.debounceTimer = setTimeout(() => {
            this.onStateChange();
            this.debounceTimer = null;
        }, this.debounceDelay);
    }

    // Sync UI with state (useful for programmatic state changes)
    syncWithState() {
        // Noise parameters
        this.noiseScale.value = this.state.noise.scale;
        this.noiseScaleValue.value = this.state.noise.scale;

        this.noiseOctaves.value = this.state.noise.octaves;
        this.noiseOctavesValue.value = this.state.noise.octaves;

        this.noiseSeed.value = this.state.noise.seed;

        this.minAngle.value = this.state.noise.minAngle;
        this.minAngleValue.value = this.state.noise.minAngle;

        this.maxAngle.value = this.state.noise.maxAngle;
        this.maxAngleValue.value = this.state.noise.maxAngle;

        // Line parameters
        this.gridRows.value = this.state.lines.gridRows;
        this.gridRowsValue.value = this.state.lines.gridRows;

        this.gridCols.value = this.state.lines.gridCols;
        this.gridColsValue.value = this.state.lines.gridCols;

        this.lineLength.value = this.state.lines.lineLength;
        this.lineLengthValue.value = this.state.lines.lineLength;

        this.strokeWidth.value = this.state.lines.strokeWidth;
        this.strokeWidthValue.value = this.state.lines.strokeWidth;

        this.gridAlignment.value = this.state.lines.gridAlignment;

        this.gridRandomness.value = this.state.lines.gridRandomness;
        this.gridRandomnessValue.value = this.state.lines.gridRandomness;

        // Canvas parameters
        this.aspectRatio.value = this.state.canvas.aspectRatio;
        this.customWidth.value = this.state.canvas.customWidth;
        this.customHeight.value = this.state.canvas.customHeight;

        // Show/hide custom ratio inputs based on aspect ratio
        if (this.state.canvas.aspectRatio === 'custom') {
            this.customRatioGroup.style.display = 'block';
        } else {
            this.customRatioGroup.style.display = 'none';
        }
    }

    // Panel drag functionality
    startDrag(e) {
        // Don't drag if clicking on interactive elements
        if (e.target === this.togglePanelBtn) return;
        if (e.target.tagName === 'INPUT') return;
        if (e.target.tagName === 'SELECT') return;
        if (e.target.tagName === 'BUTTON') return;
        if (e.target.tagName === 'LABEL') return;

        this.isPanelDragging = true;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;

        // Get current panel position
        const rect = this.panel.getBoundingClientRect();
        this.panelStartX = rect.left;
        this.panelStartY = rect.top;

        // Change cursor
        this.panelHeader.style.cursor = 'grabbing';
        e.preventDefault();
    }

    onDrag(e) {
        if (!this.isPanelDragging) return;

        const deltaX = e.clientX - this.dragStartX;
        const deltaY = e.clientY - this.dragStartY;

        const newX = this.panelStartX + deltaX;
        const newY = this.panelStartY + deltaY;

        // Set position using transform for better performance
        this.panel.style.left = newX + 'px';
        this.panel.style.top = newY + 'px';
        this.panel.style.right = 'auto';
    }

    stopDrag() {
        if (this.isPanelDragging) {
            this.isPanelDragging = false;
            this.panelHeader.style.cursor = 'move';
        }
    }

    // Canvas interaction handlers
    handleCanvasClick(e) {
        // Ignore if we just finished dragging an attractor
        if (this.isAttractorDragging) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Check if clicking on existing attractor
        const clicked = this.attractorManager.getAtPosition(x, y);
        if (clicked) {
            this.attractorManager.select(clicked.id);
            this.updateAttractorList();
            this.renderer.render();
        } else {
            // Create new attractor (left click)
            this.attractorManager.deselectAll();
            this.attractorManager.create(x, y, 'attractor');
            this.updateAttractorList();
            this.onStateChange();
        }
    }

    handleCanvasRightClick(e) {
        e.preventDefault();

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Create repulsor (right click)
        this.attractorManager.deselectAll();
        this.attractorManager.create(x, y, 'repulsor');
        this.updateAttractorList();
        this.onStateChange();
    }

    handleCanvasDoubleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const clicked = this.attractorManager.getAtPosition(x, y);
        if (clicked) {
            this.attractorManager.delete(clicked.id);
            this.updateAttractorList();
            this.onStateChange();
        }
    }

    handleCanvasMouseDown(e) {
        if (e.button !== 0) return; // Only left mouse button

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const clicked = this.attractorManager.getAtPosition(x, y);
        if (clicked) {
            this.isAttractorDragging = true;
            this.draggedAttractorId = clicked.id;
            this.canvas.style.cursor = 'grabbing';
        }
    }

    handleCanvasMouseMove(e) {
        if (!this.isAttractorDragging) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.attractorManager.move(this.draggedAttractorId, x, y);
        this.updateAttractorList();
        this.renderer.render();
    }

    handleCanvasMouseUp(e) {
        if (this.isAttractorDragging) {
            this.isAttractorDragging = false;
            this.draggedAttractorId = null;
            this.canvas.style.cursor = 'crosshair';
        }
    }

    handleKeyDown(e) {
        const selected = this.attractorManager.getSelected();
        if (!selected) return;

        let updated = false;
        const radiusStep = 10; // pixels
        const strengthStep = 10;

        // Delete selected attractor on Backspace or Delete key
        if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); // Prevent browser back navigation
            this.attractorManager.deleteSelected();
            this.updateAttractorList();
            this.onStateChange();
            return;
        }

        // Radius controls: [ decreases, ] increases
        if (e.key === '[') {
            const newRadius = Math.max(50, selected.radius - radiusStep);
            this.attractorManager.update(selected.id, { radius: newRadius });
            updated = true;
        } else if (e.key === ']') {
            const newRadius = Math.min(500, selected.radius + radiusStep);
            this.attractorManager.update(selected.id, { radius: newRadius });
            updated = true;
        }

        // Strength controls: O decreases, P increases
        if (e.key === 'o' || e.key === 'O') {
            const newStrength = Math.max(1, selected.strength - strengthStep);
            this.attractorManager.update(selected.id, { strength: newStrength });
            updated = true;
        } else if (e.key === 'p' || e.key === 'P') {
            const newStrength = Math.min(500, selected.strength + strengthStep);
            this.attractorManager.update(selected.id, { strength: newStrength });
            updated = true;
        }

        // If any parameter was updated, refresh the display
        if (updated) {
            this.updateAttractorList();
            this.renderer.render();
        }
    }

    // Update attractor list UI
    updateAttractorList() {
        const attractors = this.attractorManager.getAll();

        if (attractors.length === 0) {
            this.attractorList.innerHTML = '<p style="text-align: center; color: rgba(186, 204, 213, 0.5); font-size: 10px; margin: 12px 0;">No attractors</p>';
            return;
        }

        this.attractorList.innerHTML = attractors.map(a => `
            <div class="attractor-item ${a.selected ? 'selected' : ''}" data-id="${a.id}">
                <div class="attractor-item-header">
                    <span class="attractor-type ${a.type}">${a.type}</span>
                    <button class="attractor-delete" data-id="${a.id}">×</button>
                </div>
                <div class="attractor-properties">
                    <div class="attractor-property">
                        <label>Str:</label>
                        <input type="number" class="attractor-strength" data-id="${a.id}" value="${a.strength}" min="1" max="500">
                    </div>
                    <div class="attractor-property">
                        <label>Rad:</label>
                        <input type="number" class="attractor-radius" data-id="${a.id}" value="${a.radius}" min="50" max="500">
                    </div>
                </div>
            </div>
        `).join('');

        // Add event listeners to attractor items
        this.attractorList.querySelectorAll('.attractor-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('attractor-delete') ||
                    e.target.classList.contains('attractor-strength') ||
                    e.target.classList.contains('attractor-radius')) {
                    return;
                }
                const id = parseInt(item.dataset.id);
                this.attractorManager.select(id);
                this.updateAttractorList();
                this.renderer.render();
            });
        });

        // Add event listeners to delete buttons
        this.attractorList.querySelectorAll('.attractor-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                this.attractorManager.delete(id);
                this.updateAttractorList();
                this.onStateChange();
            });
        });

        // Add event listeners to property inputs
        this.attractorList.querySelectorAll('.attractor-strength').forEach(input => {
            input.addEventListener('input', (e) => {
                e.stopPropagation();
                const id = parseInt(input.dataset.id);
                const value = parseInt(input.value) || 100;
                this.attractorManager.update(id, { strength: value });
                this.debouncedStateChange();
            });
        });

        this.attractorList.querySelectorAll('.attractor-radius').forEach(input => {
            input.addEventListener('input', (e) => {
                e.stopPropagation();
                const id = parseInt(input.dataset.id);
                const value = parseInt(input.value) || 150;
                this.attractorManager.update(id, { radius: value });
                this.renderer.render(); // Immediate visual feedback
            });
        });
    }

    // Export functionality
    handleExport() {
        const options = {
            includeFlowLines: this.exportFlowLines.checked,
            includeGrid: this.exportGrid.checked,
            includeAttractors: this.exportAttractors.checked
        };

        this.svgExporter.downloadSVG(options);
    }
}
