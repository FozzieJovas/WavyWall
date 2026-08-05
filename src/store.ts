import { create } from 'zustand';
import { WallConfig, WaveLayer, SlatData } from './types';

const defaultWaveLayer: WaveLayer = {
  id: 'layer-1',
  enabled: true,
  type: 'sine_interference',
  blendMode: 'average',
  intensity: 100,
  maxDepth: 10,
  freqX: 0.02,
  freqY: 0.02,
  phaseShift: 0,
  direction: 45,
  centerX: 50,
  centerY: 50,
  rippleFreq: 0.03,
  decay: 0.5,
  noiseScale: 0.05,
  octaves: 4,
  seed: 12345,
  ridgeAngle: 45,
  ridgeSpacing: 100,
  imagePosX: 0,
  imagePosY: 0,
  imageScaleX: 100,
  imageScaleY: 100,
  imageRotation: 0,
  imageFit: 'contain',
  imageTiling: false,
  imageEdgeMode: 'clamp',
  imageContrast: 0,
  imageBrightness: 0,
  imageInverted: false,
};

interface AppState {
  config: WallConfig;
  slatData: SlatData[];
  isCalculating: boolean;
  explosionFactor: number;
  activeTab: number;
  presetView: 'front' | 'iso' | 'top';
  
  // Actions
  setConfig: (updates: Partial<WallConfig>) => void;
  updateWaveLayer: (index: number, updates: Partial<WaveLayer>) => void;
  addWaveLayer: () => void;
  removeWaveLayer: (index: number) => void;
  setSlatData: (data: SlatData[]) => void;
  setIsCalculating: (val: boolean) => void;
  setExplosionFactor: (val: number) => void;
  setActiveTab: (val: number) => void;
  setPresetView: (val: 'front' | 'iso' | 'top') => void;
}

export const useStore = create<AppState>((set) => ({
  config: {
    width: 2400,
    height: 1200,
    minDepth: 0,
    maxDepth: 20,
    slatWidth: 80,
    slatThickness: 19,
    gap: 20,
    bevelAngle: 45,
    orientation: 'vertical',
    samplingResolution: 5,
    hasSubstrate: false,
    substrateThickness: 12,
    hasLED: false,
    ledColor: '#ffffff',
    hasFrame: false,
    enableMultiWave: false,
    waveLayers: [{ ...defaultWaveLayer }],
    woodTone: 'medium',
    woodFinish: 'matte',
    ambientLightIntensity: 0.5,
    directionalLightIntensity: 1.0,
    lightAngle: 45,
  },
  slatData: [],
  isCalculating: false,
  explosionFactor: 0,
  activeTab: 0,
  presetView: 'iso',
  
  setConfig: (updates) => set((state) => ({
    config: { ...state.config, ...updates }
  })),
  
  updateWaveLayer: (index, updates) => set((state) => {
    const newLayers = [...state.config.waveLayers];
    if (newLayers[index]) {
      newLayers[index] = { ...newLayers[index], ...updates };
    }
    return { config: { ...state.config, waveLayers: newLayers } };
  }),
  
  addWaveLayer: () => set((state) => ({
    config: {
      ...state.config,
      waveLayers: [...state.config.waveLayers, { 
        ...defaultWaveLayer, 
        id: `layer-${Date.now()}` 
      }]
    }
  })),
  
  removeWaveLayer: (index) => set((state) => ({
    config: {
      ...state.config,
      waveLayers: state.config.waveLayers.filter((_, i) => i !== index)
    }
  })),
  
  setSlatData: (data) => set({ slatData: data }),
  setIsCalculating: (val) => set({ isCalculating: val }),
  setExplosionFactor: (val) => set({ explosionFactor: val }),
  setActiveTab: (val) => set({ activeTab: val }),
  setPresetView: (val) => set({ presetView: val }),
}));
