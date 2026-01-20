/**
 * Attractor/Repulsor Management
 * Handles creation, manipulation, and influence calculation for attractors
 */

class AttractorManager {
    constructor() {
        this.attractors = [];
        this.nextId = 1;
        this.selectedId = null;
    }

    // Create a new attractor or repulsor
    create(x, y, type = 'attractor') {
        const attractor = {
            id: this.nextId++,
            x: x,
            y: y,
            type: type, // 'attractor' or 'repulsor'
            strength: 100,
            radius: 150,
            selected: false
        };
        this.attractors.push(attractor);
        return attractor;
    }

    // Get attractor by ID
    getById(id) {
        return this.attractors.find(a => a.id === id);
    }

    // Get attractor at position (for click detection)
    getAtPosition(x, y, tolerance = 15) {
        for (let i = this.attractors.length - 1; i >= 0; i--) {
            const a = this.attractors[i];
            const dist = Math.sqrt((x - a.x) ** 2 + (y - a.y) ** 2);
            if (dist <= tolerance) {
                return a;
            }
        }
        return null;
    }

    // Select an attractor
    select(id) {
        this.attractors.forEach(a => a.selected = false);
        const attractor = this.getById(id);
        if (attractor) {
            attractor.selected = true;
            this.selectedId = id;
        }
    }

    // Deselect all
    deselectAll() {
        this.attractors.forEach(a => a.selected = false);
        this.selectedId = null;
    }

    // Get selected attractor
    getSelected() {
        return this.attractors.find(a => a.selected);
    }

    // Update attractor properties
    update(id, properties) {
        const attractor = this.getById(id);
        if (attractor) {
            Object.assign(attractor, properties);
        }
    }

    // Move attractor to new position
    move(id, x, y) {
        const attractor = this.getById(id);
        if (attractor) {
            attractor.x = x;
            attractor.y = y;
        }
    }

    // Delete attractor by ID
    delete(id) {
        const index = this.attractors.findIndex(a => a.id === id);
        if (index !== -1) {
            this.attractors.splice(index, 1);
            if (this.selectedId === id) {
                this.selectedId = null;
            }
        }
    }

    // Delete selected attractor
    deleteSelected() {
        if (this.selectedId) {
            this.delete(this.selectedId);
        }
    }

    // Clear all attractors
    clear() {
        this.attractors = [];
        this.selectedId = null;
    }

    // Get all attractors
    getAll() {
        return this.attractors;
    }

    // Calculate influence of all attractors on a point
    calculateInfluence(x, y) {
        let totalInfluenceX = 0;
        let totalInfluenceY = 0;

        for (const attractor of this.attractors) {
            const dx = attractor.x - x;
            const dy = attractor.y - y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Only apply influence within radius
            if (distance < attractor.radius && distance > 0) {
                // Normalize direction
                const dirX = dx / distance;
                const dirY = dy / distance;

                // Calculate falloff (inverse square with smoothing)
                const falloff = 1 - (distance / attractor.radius);
                const influence = attractor.strength * falloff * falloff;

                // Repulsors push away (negative), attractors pull in (positive)
                const sign = attractor.type === 'repulsor' ? -1 : 1;

                totalInfluenceX += dirX * influence * sign;
                totalInfluenceY += dirY * influence * sign;
            }
        }

        return { x: totalInfluenceX, y: totalInfluenceY };
    }
}
