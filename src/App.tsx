import React, { useEffect, useCallback } from 'react';
import Viewer3D from './components/Viewer3D';
import { useStore } from './store';
import { countSlats, generateSlatData, validateDepth } from './geometryUtils';
import './index.css';

const tabs = ['Dimensiones', 'Curvatura', 'Materiales', 'Exportar'];

function NumberInput({ label, value, onChange, min, max, step = 1, unit }: any) {
  return (
    <div className="flex items-center justify-between py-1">
      <label className="text-xs text-gray-400">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          min={min}
          max={max}
          step={step}
          className="w-20 text-right"
        />
        <span className="text-xs text-gray-500 w-6">{unit}</span>
      </div>
    </div>
  );
}

function Slider({ label, value, onChange, min, max, step = 1, unit }: any) {
  return (
    <div className="py-2">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-cyan-400">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </div>
  );
}

function DimensionsTab() {
  const { config, setConfig } = useStore();
  const slatCount = countSlats(config);
  const isValid = validateDepth(config);

  return (
    <div className="space-y-4 p-4">
      <h3 className="text-sm font-semibold text-cyan-400 mb-3">Dimensiones del Muro</h3>
      <NumberInput label="Ancho" value={config.width} onChange={(v: number) => setConfig({ width: v })} min={100} max={5000} unit="mm" />
      <NumberInput label="Alto" value={config.height} onChange={(v: number) => setConfig({ height: v })} min={100} max={3000} unit="mm" />
      <NumberInput label="Prof. Minima" value={config.minDepth} onChange={(v: number) => setConfig({ minDepth: v })} min={0} max={50} unit="mm" />
      <NumberInput label="Prof. Maxima" value={config.maxDepth} onChange={(v: number) => setConfig({ maxDepth: v })} min={0} max={50} unit="mm" />
      
      {!isValid && (
        <div className="bg-red-900/50 border border-red-500 rounded p-2 text-xs text-red-300">
          Advertencia: La profundidad maxima ({config.maxDepth}mm) excede el margen estructural seguro ({config.slatThickness - 3}mm)
        </div>
      )}

      <h3 className="text-sm font-semibold text-cyan-400 mb-3 mt-6">Listones</h3>
      <NumberInput label="Ancho Liston" value={config.slatWidth} onChange={(v: number) => setConfig({ slatWidth: v })} min={20} max={200} unit="mm" />
      <NumberInput label="Espesor" value={config.slatThickness} onChange={(v: number) => setConfig({ slatThickness: v })} min={10} max={50} unit="mm" />
      <NumberInput label="Separacion" value={config.gap} onChange={(v: number) => setConfig({ gap: v })} min={0} max={50} unit="mm" />
      <NumberInput label="Bisel" value={config.bevelAngle} onChange={(v: number) => setConfig({ bevelAngle: v })} min={0} max={90} unit="deg" />
      
      <div className="flex items-center justify-between py-2">
        <label className="text-xs text-gray-400">Orientacion</label>
        <select
          value={config.orientation}
          onChange={(e) => setConfig({ orientation: e.target.value as 'vertical' | 'horizontal' })}
          className="px-2 py-1 text-xs"
        >
          <option value="vertical">Vertical</option>
          <option value="horizontal">Horizontal</option>
        </select>
      </div>

      <div className="bg-zinc-800 rounded p-3 mt-4">
        <div className="text-xs text-gray-400">Total Listones</div>
        <div className="text-2xl font-bold text-cyan-400">{slatCount}</div>
      </div>
    </div>
  );
}

function CurvatureTab() {
  const { config, setConfig, updateWaveLayer } = useStore();
  const layer = config.waveLayers[0];

  const waveTypes = [
    { value: 'sine_interference', label: 'Ondas Cruzadas' },
    { value: 'ripple', label: 'Ondas Concentricas' },
    { value: 'organic_noise', label: 'Ruido Organico' },
    { value: 'curved_ridge', label: 'Duna Diagonal' },
  ];

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <label className="text-xs text-gray-400">Multi-capa</label>
        <input
          type="checkbox"
          checked={config.enableMultiWave}
          onChange={(e) => setConfig({ enableMultiWave: e.target.checked })}
        />
      </div>

      <h3 className="text-sm font-semibold text-cyan-400">Capa 1</h3>
      
      <div className="flex items-center justify-between py-1">
        <label className="text-xs text-gray-400">Tipo de Onda</label>
        <select
          value={layer.type}
          onChange={(e) => updateWaveLayer(0, { type: e.target.value as any })}
          className="px-2 py-1 text-xs"
        >
          {waveTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>

      <Slider label="Intensidad" value={layer.intensity} onChange={(v: number) => updateWaveLayer(0, { intensity: v })} min={0} max={200} unit="%" />
      <NumberInput label="Profundidad Max" value={layer.maxDepth} onChange={(v: number) => updateWaveLayer(0, { maxDepth: v })} min={0} max={50} unit="mm" />

      {layer.type === 'sine_interference' && (
        <>
          <NumberInput label="Freq Horizontal" value={layer.freqX || 0.02} onChange={(v: number) => updateWaveLayer(0, { freqX: v })} min={0.001} max={0.1} step={0.001} />
          <NumberInput label="Freq Vertical" value={layer.freqY || 0.02} onChange={(v: number) => updateWaveLayer(0, { freqY: v })} min={0.001} max={0.1} step={0.001} />
        </>
      )}

      {layer.type === 'organic_noise' && (
        <>
          <NumberInput label="Escala" value={layer.noiseScale || 0.05} onChange={(v: number) => updateWaveLayer(0, { noiseScale: v })} min={0.01} max={0.2} step={0.01} />
          <NumberInput label="Octavas" value={layer.octaves || 4} onChange={(v: number) => updateWaveLayer(0, { octaves: v })} min={1} max={8} />
        </>
      )}

      <NumberInput label="Resolucion Muestreo" value={config.samplingResolution} onChange={(v: number) => setConfig({ samplingResolution: v })} min={1} max={20} unit="mm" />
    </div>
  );
}

function MaterialsTab() {
  const { config, setConfig } = useStore();

  return (
    <div className="space-y-4 p-4">
      <h3 className="text-sm font-semibold text-cyan-400">Material</h3>
      
      <div className="flex items-center justify-between py-1">
        <label className="text-xs text-gray-400">Tono</label>
        <select
          value={config.woodTone}
          onChange={(e) => setConfig({ woodTone: e.target.value as any })}
          className="px-2 py-1 text-xs"
        >
          <option value="light">Claro</option>
          <option value="medium">Medio</option>
          <option value="dark">Oscuro</option>
        </select>
      </div>

      <div className="flex items-center justify-between py-1">
        <label className="text-xs text-gray-400">Acabado</label>
        <select
          value={config.woodFinish}
          onChange={(e) => setConfig({ woodFinish: e.target.value as any })}
          className="px-2 py-1 text-xs"
        >
          <option value="matte">Mate</option>
          <option value="lacquered">Lacado</option>
        </select>
      </div>

      <h3 className="text-sm font-semibold text-cyan-400 mt-6">Iluminacion</h3>
      <Slider label="Ambiente" value={config.ambientLightIntensity} onChange={(v: number) => setConfig({ ambientLightIntensity: v })} min={0} max={2} step={0.1} />
      <Slider label="Direccional" value={config.directionalLightIntensity} onChange={(v: number) => setConfig({ directionalLightIntensity: v })} min={0} max={2} step={0.1} />
      <Slider label="Angulo Luz" value={config.lightAngle} onChange={(v: number) => setConfig({ lightAngle: v })} min={0} max={360} unit="deg" />

      <h3 className="text-sm font-semibold text-cyan-400 mt-6">Ensamblaje</h3>
      <div className="flex items-center justify-between py-2">
        <label className="text-xs text-gray-400">Panel Fondo</label>
        <input type="checkbox" checked={config.hasSubstrate} onChange={(e) => setConfig({ hasSubstrate: e.target.checked })} />
      </div>
      {config.hasSubstrate && (
        <NumberInput label="Espesor Panel" value={config.substrateThickness} onChange={(v: number) => setConfig({ substrateThickness: v })} min={5} max={30} unit="mm" />
      )}
      
      <div className="flex items-center justify-between py-2">
        <label className="text-xs text-gray-400">LED Integrado</label>
        <input type="checkbox" checked={config.hasLED} onChange={(e) => setConfig({ hasLED: e.target.checked })} />
      </div>
      
      <div className="flex items-center justify-between py-2">
        <label className="text-xs text-gray-400">Marco</label>
        <input type="checkbox" checked={config.hasFrame} onChange={(e) => setConfig({ hasFrame: e.target.checked })} />
      </div>
    </div>
  );
}

function ExportTab() {
  const { slatData, config } = useStore();
  const isValid = validateDepth(config);

  const exportJSON = () => {
    const data = {
      config,
      slats: slatData.map(s => ({
        id: s.id,
        position_x: s.positionX,
        position_y: s.positionY,
        largo: s.length,
        ancho: s.width,
        puntos: s.points
      }))
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wall-design.json';
    a.click();
  };

  const exportCSV = () => {
    let csv = 'id,posicion_x,posicion_y,largo,ancho,x,y,profundidad\n';
    slatData.forEach(slat => {
      slat.points.forEach(p => {
        csv += `${slat.id},${slat.positionX},${slat.positionY},${slat.length},${slat.width},${p.x},${p.y},${p.depth}\n`;
      });
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wall-design.csv';
    a.click();
  };

  return (
    <div className="space-y-4 p-4">
      <h3 className="text-sm font-semibold text-cyan-400">Exportar para CNC</h3>
      
      {!isValid && (
        <div className="bg-red-900/50 border border-red-500 rounded p-2 text-xs text-red-300 mb-4">
          No se puede exportar: La profundidad maxima compromete la integridad estructural
        </div>
      )}

      <button
        onClick={exportJSON}
        disabled={!isValid || slatData.length === 0}
        className="w-full py-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-zinc-700 disabled:text-gray-500 text-black text-sm font-medium rounded"
      >
        Exportar JSON
      </button>

      <button
        onClick={exportCSV}
        disabled={!isValid || slatData.length === 0}
        className="w-full py-2 bg-zinc-700 hover:bg-zinc-600 disabled:bg-zinc-800 disabled:text-gray-500 text-white text-sm font-medium rounded"
      >
        Exportar CSV
      </button>

      <div className="text-xs text-gray-500 mt-4">
        Nota: Para exportacion DXF/OBJ, se requiere procesamiento adicional en servidor.
      </div>
    </div>
  );
}

function App() {
  const { config, setConfig, setSlatData, setIsCalculating, explosionFactor, setExplosionFactor, activeTab, setActiveTab } = useStore();

  // Debounced geometry calculation
  useEffect(() => {
    setIsCalculating(true);
    const timer = setTimeout(() => {
      const slats = generateSlatData(config);
      setSlatData(slats);
      setIsCalculating(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [config]);

  return (
    <div className="flex h-screen bg-zinc-950 text-gray-100">
      {/* Sidebar */}
      <div className="w-80 flex flex-col border-r border-zinc-800">
        <div className="p-4 border-b border-zinc-800">
          <h1 className="text-lg font-bold text-cyan-400">Wood Wall Designer</h1>
          <p className="text-xs text-gray-500">Disenador Parametrico Generativo</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-800">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`flex-1 py-2 text-xs ${activeTab === i ? 'tab-active text-cyan-400' : 'text-gray-400 hover:text-gray-200'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto border-b border-zinc-800">
          {activeTab === 0 && <DimensionsTab />}
          {activeTab === 1 && <CurvatureTab />}
          {activeTab === 2 && <MaterialsTab />}
          {activeTab === 3 && <ExportTab />}
        </div>

        {/* Explosion Slider */}
        <div className="p-4 bg-zinc-900">
          <Slider 
            label="Vista Explosionada" 
            value={explosionFactor} 
            onChange={setExplosionFactor} 
            min={0} 
            max={100} 
            unit="%" 
          />
        </div>
      </div>

      {/* 3D Viewer */}
      <div className="flex-1 relative">
        <Viewer3D />
        {useStore.getState().isCalculating && (
          <div className="absolute top-4 right-4 bg-zinc-800 px-3 py-1.5 rounded text-xs text-cyan-400">
            Calculando...
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
