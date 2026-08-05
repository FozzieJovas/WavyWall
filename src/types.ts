export type WaveType = 'sine_interference' | 'ripple' | 'organic_noise' | 'curved_ridge' | 'grayscale_image';
export type BlendMode = 'average' | 'add' | 'multiply' | 'max' | 'min';
export type WoodTone = 'light' | 'medium' | 'dark';
export type WoodFinish = 'matte' | 'lacquered';
export type SlatsOrientation = 'vertical' | 'horizontal';
export type ImageFitMode = 'stretch' | 'contain' | 'cover';
export type ImageEdgeMode = 'clamp' | 'mirror' | 'solid';

export interface WaveLayer {
  id: string;
  enabled: boolean;
  type: WaveType;
  blendMode: BlendMode;
  intensity: number; // 0-200%
  maxDepth: number; // mm
  
  // Sine Interference params
  freqX?: number;
  freqY?: number;
  phaseShift?: number;
  direction?: number;
  
  // Ripple params
  centerX?: number; // % 0-100
  centerY?: number; // % 0-100
  rippleFreq?: number;
  decay?: number;
  
  // Organic Noise params
  noiseScale?: number;
  octaves?: number;
  seed?: number;
  
  // Curved Ridge params
  ridgeAngle?: number; // degrees
  ridgeSpacing?: number; // mm
  
  // Grayscale Image params
  imageSrc?: string;
  imagePosX?: number; // % -100 to 100
  imagePosY?: number; // % -100 to 100
  imageScaleX?: number; // % 20-300
  imageScaleY?: number; // % 20-300
  imageRotation?: number; // degrees 0-360
  imageFit?: ImageFitMode;
  imageTiling?: boolean;
  imageEdgeMode?: ImageEdgeMode;
  imageContrast?: number; // -100 to 100
  imageBrightness?: number; // -100 to 100
  imageInverted?: boolean;
}

export interface WallConfig {
  // Dimensions
  width: number; // mm
  height: number; // mm
  minDepth: number; // mm
  maxDepth: number; // mm
  
  // Slats
  slatWidth: number; // mm
  slatThickness: number; // mm
  gap: number; // mm
  bevelAngle: number; // degrees
  orientation: SlatsOrientation;
  samplingResolution: number; // mm per point (1-20)
  
  // Assembly
  hasSubstrate: boolean;
  substrateThickness: number; // mm
  hasLED: boolean;
  ledColor: string;
  hasFrame: boolean;
  
  // Multi-wave mode
  enableMultiWave: boolean;
  waveLayers: WaveLayer[];
  
  // Material
  woodTone: WoodTone;
  woodFinish: WoodFinish;
  
  // Lighting
  ambientLightIntensity: number;
  directionalLightIntensity: number;
  lightAngle: number; // degrees
}

export interface SlatData {
  id: number;
  positionX: number; // mm
  positionY: number; // mm
  length: number; // mm
  width: number; // mm
  points: Array<{ x: number; y: number; depth: number }>;
}

export interface ExportOptions {
  kerf: number; // mm
}
