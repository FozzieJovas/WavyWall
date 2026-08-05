import { WallConfig, WaveLayer, SlatData } from './types';

// Simple seeded random for Perlin noise
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// Simple Perlin-like noise using value noise with interpolation
function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

function perlin2D(x: number, y: number, seed: number): number {
  const rand = seededRandom(seed);
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  
  // Generate pseudo-random gradients based on position and seed
  const getRand = (ix: number, iy: number) => {
    const s = ((ix * 374761393 + iy * 668265263 + seed) % 2147483647) / 2147483647;
    return s * 2 - 1;
  };
  
  const tl = getRand(X, Y);
  const tr = getRand(X + 1, Y);
  const bl = getRand(X, Y + 1);
  const br = getRand(X + 1, Y + 1);
  
  const u = fade(xf);
  const v = fade(yf);
  
  const nx = lerp(tl, tr, u);
  const ny = lerp(bl, br, u);
  
  return lerp(nx, ny, v);
}

function fbm(x: number, y: number, octaves: number, scale: number, seed: number): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = scale;
  let maxAmp = 0;
  
  for (let i = 0; i < octaves; i++) {
    value += perlin2D(x * frequency, y * frequency, seed + i * 1000) * amplitude;
    maxAmp += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  
  return value / maxAmp;
}

export function evaluateWaveAtPoint(
  x: number, 
  y: number, 
  wallWidth: number, 
  wallHeight: number,
  layer: WaveLayer
): number {
  const normalizedX = x / wallWidth;
  const normalizedY = y / wallHeight;
  
  let h = 0;
  
  switch (layer.type) {
    case 'sine_interference': {
      const freqX = layer.freqX || 0.02;
      const freqY = layer.freqY || 0.02;
      const phase = (layer.phaseShift || 0) * Math.PI / 180;
      const dir = (layer.direction || 45) * Math.PI / 180;
      
      // Rotate coordinates
      const rotX = x * Math.cos(dir) - y * Math.sin(dir);
      const rotY = x * Math.sin(dir) + y * Math.cos(dir);
      
      const wave1 = Math.sin(rotX * freqX * 2 * Math.PI + phase);
      const wave2 = Math.sin(rotY * freqY * 2 * Math.PI);
      h = (wave1 + wave2) / 2;
      break;
    }
    
    case 'ripple': {
      const centerX = ((layer.centerX || 50) / 100) * wallWidth;
      const centerY = ((layer.centerY || 50) / 100) * wallHeight;
      const freq = layer.rippleFreq || 0.03;
      const decay = layer.decay || 0.5;
      
      const dx = x - centerX;
      const dy = y - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      const ripple = Math.sin(dist * freq * 2 * Math.PI);
      const envelope = Math.exp(-dist * decay / Math.max(wallWidth, wallHeight));
      h = ripple * envelope;
      break;
    }
    
    case 'organic_noise': {
      const scale = layer.noiseScale || 0.05;
      const octaves = layer.octaves || 4;
      const seed = layer.seed || 12345;
      h = fbm(x, y, octaves, scale, seed);
      break;
    }
    
    case 'curved_ridge': {
      const angle = (layer.ridgeAngle || 45) * Math.PI / 180;
      const spacing = layer.ridgeSpacing || 100;
      
      const rotX = x * Math.cos(angle) - y * Math.sin(angle);
      const ridge = Math.sin((rotX / spacing) * 2 * Math.PI);
      h = ridge;
      break;
    }
    
    case 'grayscale_image': {
      // Image-based height map would be computed in a worker
      // For now, return 0 if no image data
      return 0;
    }
  }
  
  // Normalize to [0, 1] range
  h = (h + 1) / 2;
  h = Math.max(0, Math.min(1, h));
  
  return h;
}

export function blendDepths(depths: number[], blendMode: string): number {
  if (depths.length === 0) return 0;
  if (depths.length === 1) return depths[0];
  
  switch (blendMode) {
    case 'average':
      return depths.reduce((a, b) => a + b, 0) / depths.length;
    case 'add':
      return depths.reduce((a, b) => a + b, 0);
    case 'multiply': {
      // Normalize to [0,1] before multiplying
      const normalized = depths.map(d => Math.max(0, Math.min(1, d)));
      const product = normalized.reduce((a, b) => a * b, 1);
      return product;
    }
    case 'max':
      return Math.max(...depths);
    case 'min':
      return Math.min(...depths);
    default:
      return depths.reduce((a, b) => a + b, 0) / depths.length;
  }
}

export function calculateDepthAtPoint(
  x: number,
  y: number,
  config: WallConfig
): number {
  const layers = config.enableMultiWave ? config.waveLayers : [config.waveLayers[0]];
  const enabledLayers = layers.filter(l => l.enabled);
  
  if (enabledLayers.length === 0) {
    return config.minDepth;
  }
  
  // Calculate depth contribution from each layer
  const layerDepths = enabledLayers.map(layer => {
    const h = evaluateWaveAtPoint(x, y, config.width, config.height, layer);
    const intensity = layer.intensity / 100;
    return h * layer.maxDepth * intensity;
  });
  
  // Blend the depths
  const firstLayer = enabledLayers[0];
  const blendedDepth = blendDepths(layerDepths, firstLayer?.blendMode || 'average');
  
  // Apply global min/max clamp
  const finalDepth = config.minDepth + blendedDepth;
  return Math.max(config.minDepth, Math.min(config.maxDepth, finalDepth));
}

export function generateSlatData(config: WallConfig): SlatData[] {
  const slats: SlatData[] = [];
  const { width, height, slatWidth, gap, orientation, samplingResolution } = config;
  
  const numSlats = Math.floor((width + gap) / (slatWidth + gap));
  
  for (let i = 0; i < numSlats; i++) {
    const points: Array<{ x: number; y: number; depth: number }> = [];
    
    if (orientation === 'vertical') {
      const posX = i * (slatWidth + gap);
      const numPoints = Math.ceil(height / samplingResolution);
      
      for (let j = 0; j <= numPoints; j++) {
        const y = j * samplingResolution;
        if (y <= height) {
          // Sample across the width of the slat for profile
          const centerX = posX + slatWidth / 2;
          const depth = calculateDepthAtPoint(centerX, y, config);
          points.push({ x: 0, y, depth });
        }
      }
      
      slats.push({
        id: i,
        positionX: posX,
        positionY: 0,
        length: height,
        width: slatWidth,
        points,
      });
    } else {
      // Horizontal orientation
      const posY = i * (slatWidth + gap);
      const numPoints = Math.ceil(width / samplingResolution);
      
      for (let j = 0; j <= numPoints; j++) {
        const x = j * samplingResolution;
        if (x <= width) {
          const centerY = posY + slatWidth / 2;
          const depth = calculateDepthAtPoint(x, centerY, config);
          points.push({ x, y: 0, depth });
        }
      }
      
      slats.push({
        id: i,
        positionX: 0,
        positionY: posY,
        length: width,
        width: slatWidth,
        points,
      });
    }
  }
  
  return slats;
}

export function countSlats(config: WallConfig): number {
  const { width, slatWidth, gap } = config;
  return Math.floor((width + gap) / (slatWidth + gap));
}

export function validateDepth(config: WallConfig): boolean {
  // Warn if maxDepth >= slatThickness - 3mm (structural margin)
  return config.maxDepth < config.slatThickness - 3;
}
