/**
 * Perlin Noise Implementation
 * Based on Ken Perlin's improved noise reference
 */

class PerlinNoise {
    constructor(seed = 0) {
        this.setSeed(seed);
    }
    
    setSeed(seed) {
        this.seed = seed;
        this.permutation = this.generatePermutation(seed);
        this.p = new Array(512);
        for (let i = 0; i < 512; i++) {
            this.p[i] = this.permutation[i % 256];
        }
    }
    
    generatePermutation(seed) {
        const perm = Array.from({ length: 256 }, (_, i) => i);
        
        // Seeded shuffle using a simple LCG
        let random = seed;
        const lcg = () => {
            random = (random * 1664525 + 1013904223) % 4294967296;
            return random / 4294967296;
        };
        
        for (let i = 255; i > 0; i--) {
            const j = Math.floor(lcg() * (i + 1));
            [perm[i], perm[j]] = [perm[j], perm[i]];
        }
        
        return perm;
    }
    
    fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }
    
    lerp(t, a, b) {
        return a + t * (b - a);
    }
    
    grad(hash, x, y) {
        const h = hash & 15;
        const u = h < 8 ? x : y;
        const v = h < 4 ? y : h === 12 || h === 14 ? x : 0;
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }
    
    noise(x, y) {
        // Find unit grid cell containing point
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;
        
        // Get relative xy coordinates within cell
        x -= Math.floor(x);
        y -= Math.floor(y);
        
        // Compute fade curves
        const u = this.fade(x);
        const v = this.fade(y);
        
        // Hash coordinates of 4 corners
        const a = this.p[X] + Y;
        const aa = this.p[a];
        const ab = this.p[a + 1];
        const b = this.p[X + 1] + Y;
        const ba = this.p[b];
        const bb = this.p[b + 1];
        
        // Blend results from 4 corners
        return this.lerp(v,
            this.lerp(u, this.grad(this.p[aa], x, y), this.grad(this.p[ba], x - 1, y)),
            this.lerp(u, this.grad(this.p[ab], x, y - 1), this.grad(this.p[bb], x - 1, y - 1))
        );
    }
    
    // Octave-based noise for more detail
    octaveNoise(x, y, octaves = 4, persistence = 0.5) {
        let total = 0;
        let frequency = 1;
        let amplitude = 1;
        let maxValue = 0;
        
        for (let i = 0; i < octaves; i++) {
            total += this.noise(x * frequency, y * frequency) * amplitude;
            maxValue += amplitude;
            amplitude *= persistence;
            frequency *= 2;
        }
        
        return total / maxValue;
    }
}
