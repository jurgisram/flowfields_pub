/**
 * Vector Field Calculation
 * Generates flow vectors based on Perlin noise
 */

class VectorField {
    constructor(noiseScale = 0.01, octaves = 4, seed = 12345, minAngle = 0, maxAngle = 360) {
        this.noise = new PerlinNoise(seed);
        this.noiseScale = noiseScale;
        this.octaves = octaves;
        this.minAngle = minAngle;
        this.maxAngle = maxAngle;
        this.attractorManager = null; // Will be set from main.js
    }

    updateNoise(noiseScale, octaves, seed, minAngle, maxAngle) {
        this.noiseScale = noiseScale;
        this.octaves = octaves;
        if (seed !== undefined) {
            this.noise.setSeed(seed);
        }
        if (minAngle !== undefined) {
            this.minAngle = minAngle;
        }
        if (maxAngle !== undefined) {
            this.maxAngle = maxAngle;
        }
    }
    
    setAttractorManager(attractorManager) {
        this.attractorManager = attractorManager;
    }

    // Get flow vector at a specific point
    getFlowVector(x, y) {
        // Get noise value and convert to angle
        const noiseValue = this.noise.octaveNoise(
            x * this.noiseScale,
            y * this.noiseScale,
            this.octaves
        );

        // Convert angle range from degrees to radians
        const minAngleRad = this.minAngle * Math.PI / 180;
        const maxAngleRad = this.maxAngle * Math.PI / 180;

        // Map noise value (-1 to 1) to angle range (minAngle to maxAngle)
        const normalizedNoise = (noiseValue + 1) / 2; // Map from [-1,1] to [0,1]
        const angle = minAngleRad + normalizedNoise * (maxAngleRad - minAngleRad);

        // Convert angle to unit vector
        let vector = {
            x: Math.cos(angle),
            y: Math.sin(angle)
        };

        // Apply attractor influences if available
        if (this.attractorManager) {
            const influence = this.attractorManager.calculateInfluence(x, y);

            // Blend noise-based vector with attractor influence
            // Scale influence down to blend smoothly with base flow
            vector.x += influence.x * 0.01;
            vector.y += influence.y * 0.01;

            // Normalize to maintain consistent flow speed
            vector = this.normalize(vector);
        }

        return vector;
    }
    
    // Normalize a vector
    normalize(vector) {
        const mag = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
        if (mag === 0) return { x: 0, y: 0 };
        return {
            x: vector.x / mag,
            y: vector.y / mag
        };
    }
}
