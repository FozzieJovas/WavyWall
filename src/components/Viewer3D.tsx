import React, { useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store';
import { SlatData } from '../types';

function WoodMaterial({ tone, finish }: { tone: string; finish: string }) {
  const color = tone === 'light' ? '#d4a574' : tone === 'dark' ? '#8b6f47' : '#b8956b';
  const roughness = finish === 'matte' ? 0.8 : 0.3;
  const metalness = finish === 'lacquered' ? 0.2 : 0.1;
  
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      side={THREE.DoubleSide}
    />
  );
}

function SlatMesh({ 
  data, 
  orientation, 
  explosionFactor, 
  woodTone, 
  woodFinish 
}: { 
  data: SlatData; 
  orientation: string; 
  explosionFactor: number;
  woodTone: string;
  woodFinish: string;
}) {
  const geometry = useMemo(() => {
    if (!data.points || data.points.length < 2) return null;
    
    const points = data.points;
    const slatWidth = data.width;
    const halfWidth = slatWidth / 2;
    const vertices: number[] = [];
    const indices: number[] = [];
    let vertexIndex = 0;
    
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      
      vertices.push(-halfWidth, p1.y, -p1.depth);
      vertices.push(halfWidth, p1.y, -p1.depth);
      vertices.push(halfWidth, p2.y, -p2.depth);
      vertices.push(-halfWidth, p2.y, -p2.depth);
      
      const base = vertexIndex;
      indices.push(base, base + 1, base + 2);
      indices.push(base, base + 2, base + 3);
      vertexIndex += 4;
    }
    
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    
    return geom;
  }, [data]);
  
  const explosionOffset = useMemo(() => {
    const factor = explosionFactor / 100;
    if (orientation === 'vertical') {
      return [data.positionX * factor, 0, 0] as [number, number, number];
    }
    return [0, data.positionY * factor, 0] as [number, number, number];
  }, [data, explosionFactor, orientation]);
  
  if (!geometry) return null;
  
  return (
    <group position={explosionOffset}>
      <mesh geometry={geometry}>
        <WoodMaterial tone={woodTone} finish={woodFinish} />
      </mesh>
    </group>
  );
}

function Substrate({ width, height, thickness, hasLED, ledColor }: any) {
  if (!thickness) return null;
  
  return (
    <group>
      <mesh position={[width / 2, height / 2, -thickness / 2 - 0.1]}>
        <boxGeometry args={[width, height, thickness]} />
        <meshStandardMaterial color="#3d3d3d" roughness={0.9} />
      </mesh>
      {hasLED && (
        <mesh position={[width / 2, height / 2, 0.5]}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial color={ledColor || '#ffffff'} transparent opacity={0.3} />
        </mesh>
      )}
    </group>
  );
}

function Frame({ width, height, frameWidth = 50 }: any) {
  return (
    <group>
      <mesh position={[width / 2, height - frameWidth / 2, -5]}>
        <boxGeometry args={[width, frameWidth, 10]} />
        <meshStandardMaterial color="#2d2d2d" />
      </mesh>
      <mesh position={[width / 2, frameWidth / 2, -5]}>
        <boxGeometry args={[width, frameWidth, 10]} />
        <meshStandardMaterial color="#2d2d2d" />
      </mesh>
      <mesh position={[frameWidth / 2, height / 2, -5]}>
        <boxGeometry args={[frameWidth, height, 10]} />
        <meshStandardMaterial color="#2d2d2d" />
      </mesh>
      <mesh position={[width - frameWidth / 2, height / 2, -5]}>
        <boxGeometry args={[frameWidth, height, 10]} />
        <meshStandardMaterial color="#2d2d2d" />
      </mesh>
    </group>
  );
}

function Scene() {
  const { config, slatData, explosionFactor } = useStore();
  
  return (
    <>
      <ambientLight intensity={config.ambientLightIntensity} />
      <directionalLight
        position={[Math.sin(config.lightAngle * Math.PI / 180) * 2000, 1000, Math.cos(config.lightAngle * Math.PI / 180) * 2000]}
        intensity={config.directionalLightIntensity}
      />
      <Environment preset="studio" />
      
      {config.hasSubstrate && (
        <Substrate
          width={config.width}
          height={config.height}
          thickness={config.substrateThickness}
          hasLED={config.hasLED}
          ledColor={config.ledColor}
        />
      )}
      
      {slatData.map((slat) => (
        <SlatMesh
          key={slat.id}
          data={slat}
          orientation={config.orientation}
          explosionFactor={explosionFactor}
          woodTone={config.woodTone}
          woodFinish={config.woodFinish}
        />
      ))}
      
      {config.hasFrame && <Frame width={config.width} height={config.height} />}
      
      <OrbitControls makeDefault />
    </>
  );
}

export default function Viewer3D() {
  const { presetView, setPresetView } = useStore();
  const cameraRef = useRef<any>();
  
  const handlePreset = (view: 'front' | 'iso' | 'top') => {
    setPresetView(view);
    if (cameraRef.current) {
      switch (view) {
        case 'front':
          cameraRef.current.position.set(0, 0, 3000);
          break;
        case 'iso':
          cameraRef.current.position.set(2000, 1500, 2000);
          break;
        case 'top':
          cameraRef.current.position.set(0, 2500, 0);
          break;
      }
      cameraRef.current.lookAt(1200, 600, 0);
    }
  };
  
  return (
    <div className="relative w-full h-full bg-zinc-900">
      <Canvas gl={{ antialias: true }} dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[2000, 1500, 2000]} fov={45} ref={cameraRef} />
        <Scene />
      </Canvas>
      
      <div className="absolute top-4 left-4 flex gap-2">
        {(['front', 'iso', 'top'] as const).map((view) => (
          <button
            key={view}
            onClick={() => handlePreset(view)}
            className={`px-3 py-1.5 text-xs rounded ${
              presetView === view 
                ? 'bg-cyan-500 text-black' 
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            {view === 'front' ? 'Frontal' : view === 'iso' ? 'Isometrica' : 'Superior'}
          </button>
        ))}
      </div>
    </div>
  );
}
