import React, { useRef, useMemo, useEffect, Suspense } from 'react';
import { Canvas, useFrame, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Stars, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { vector3ToLatLong, latLongToVector3, EARTH_RADIUS, MAJOR_CITIES } from '../utils/geo';
import { SearchResult, MapLayer, LanguageCode } from '../types';

interface GlobeProps {
  onGlobeClick: (lat: number, lng: number) => void;
  searchResult: SearchResult | null;
  isAnalyzing: boolean;
  isPaused: boolean;
  activeLayers: MapLayer[];
  language: LanguageCode;
}

// --- Layer Components ---

// 1. Heatmap Overlay (Updated for Neon/Vivid Look)
const HeatmapOverlay: React.FC<{ data: SearchResult }> = ({ data }) => {
  const canvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  const textureRef = useRef<THREE.CanvasTexture>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      data.locations.forEach(loc => {
        const u = (loc.lng + 180) / 360;
        const v = (loc.lat + 90) / 180;
        
        const x = u * canvas.width;
        const y = (1 - v) * canvas.height;
        
        const radius = 35;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        // More vivid colors: Neon Pink/Cyan/Yellow
        gradient.addColorStop(0, 'rgba(255, 0, 255, 0.9)'); 
        gradient.addColorStop(0.4, 'rgba(0, 255, 255, 0.6)');
        gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    if (textureRef.current) textureRef.current.needsUpdate = true;
  }, [data]);

  return (
    <mesh scale={[1.02, 1.02, 1.02]}>
      <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
      <meshBasicMaterial 
        transparent 
        opacity={0.8} 
        blending={THREE.AdditiveBlending} 
        side={THREE.DoubleSide} 
        depthWrite={false}
      >
        <canvasTexture ref={textureRef} args={[canvasRef.current]} attach="map" />
      </meshBasicMaterial>
    </mesh>
  );
};

// 2. Temperature Gradient Layer
const TemperatureLayer = () => {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, 'rgba(0, 0, 255, 0.5)'); // Pole (Cold)
      grad.addColorStop(0.2, 'rgba(0, 255, 255, 0.3)');
      grad.addColorStop(0.5, 'rgba(255, 0, 0, 0.5)'); // Equator (Hot)
      grad.addColorStop(0.8, 'rgba(0, 255, 255, 0.3)');
      grad.addColorStop(1, 'rgba(0, 0, 255, 0.5)'); // Pole (Cold)
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
    }
    return c;
  }, []);

  return (
    <mesh scale={[1.01, 1.01, 1.01]}>
      <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
      <meshBasicMaterial transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false}>
        <canvasTexture attach="map" args={[canvas]} />
      </meshBasicMaterial>
    </mesh>
  );
};

// 3. Pressure (Isobars) Layer
const PressureLayer = () => {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 2;
      // Draw random concentric circles to simulate pressure systems
      for(let i=0; i<20; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 512;
        for(let r=10; r<100; r+=15) {
           ctx.beginPath();
           ctx.ellipse(x, y, r, r * 0.8, Math.random() * Math.PI, 0, Math.PI * 2);
           ctx.stroke();
        }
      }
    }
    return c;
  }, []);

  return (
    <mesh scale={[1.015, 1.015, 1.015]}>
      <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
      <meshBasicMaterial transparent opacity={0.6} depthWrite={false} side={THREE.DoubleSide}>
        <canvasTexture attach="map" args={[canvas]} />
      </meshBasicMaterial>
    </mesh>
  );
};

// 4. Radar Layer (Precipitation blobs)
const RadarLayer = () => {
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  const canvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  const textureRef = useRef<THREE.CanvasTexture>(null);

  useFrame(({ clock }) => {
    const ctx = canvasRef.current.getContext('2d');
    if (ctx && Math.floor(clock.getElapsedTime() * 10) % 5 === 0) { // Update periodically
       const w = 512; const h = 256;
       canvasRef.current.width = w; canvasRef.current.height = h;
       ctx.clearRect(0, 0, w, h);
       // Draw random storm cells
       const time = clock.getElapsedTime();
       for(let i=0; i<15; i++) {
         const x = (Math.sin(time * 0.1 + i) * 0.5 + 0.5) * w;
         const y = (Math.cos(time * 0.2 + i) * 0.4 + 0.5) * h;
         
         const g = ctx.createRadialGradient(x, y, 0, x, y, 30);
         g.addColorStop(0, 'rgba(255,0,0,0.8)');
         g.addColorStop(0.5, 'rgba(255,255,0,0.5)');
         g.addColorStop(1, 'rgba(0,255,0,0)');
         ctx.fillStyle = g;
         ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI*2); ctx.fill();
       }
       if (textureRef.current) textureRef.current.needsUpdate = true;
    }
  });

  return (
    <mesh scale={[1.025, 1.025, 1.025]}>
      <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
      <meshBasicMaterial ref={materialRef} transparent opacity={0.7} depthWrite={false}>
        <canvasTexture ref={textureRef} args={[canvasRef.current]} attach="map" />
      </meshBasicMaterial>
    </mesh>
  );
};

// 5. Particles (Wind/Currents/Storm)
const ParticleLayer: React.FC<{ color: string; count: number; speed: number; radiusOffset: number; flash?: boolean }> = ({ color, count, speed, radiusOffset, flash }) => {
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.sin(phi) * Math.sin(theta);
      const z = Math.cos(phi);
      temp.push(x, y, z);
    }
    return new Float32Array(temp);
  }, [count]);

  const pointsRef = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.getElapsedTime() * speed;
      if (flash) {
         const s = 0.03 + Math.sin(clock.getElapsedTime() * 10) * 0.01;
         pointsRef.current.scale.setScalar(1 + (Math.random() * 0.1));
         if (pointsRef.current.material instanceof THREE.PointsMaterial) {
             pointsRef.current.material.opacity = 0.5 + Math.random() * 0.5;
         }
      }
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={particles.length / 3} array={particles} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={flash ? 0.08 : 0.03} color={color} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
};

// --- Cities ---

const CityMarkers: React.FC<{ language: LanguageCode }> = ({ language }) => {
  return (
    <group>
      {MAJOR_CITIES.map((city, idx) => {
        const pos = latLongToVector3(city.lat, city.lng, EARTH_RADIUS + 0.005);
        const name = city.names[language] || city.names['en'];
        return (
          <group key={idx} position={pos}>
            <mesh>
              <sphereGeometry args={[0.008, 8, 8]} />
              <meshBasicMaterial color="#06b6d4" />
            </mesh>
            <Html position={[0, 0.02, 0]} center distanceFactor={12} occlude style={{ pointerEvents: 'none' }}>
              <div 
                className="text-white/90 whitespace-nowrap font-sans drop-shadow-md" 
                style={{ 
                  fontSize: '8px', // Smaller font
                  transform: 'scale(0.8)',
                  textShadow: '0 1px 2px rgba(0,0,0,0.8)'
                }}
              >
                {name}
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  );
};

// --- Main Composition ---

const EarthMesh: React.FC<{ 
  onGlobeClick: (lat: number, lng: number) => void; 
  activeLayers: MapLayer[];
  language: LanguageCode;
}> = ({ onGlobeClick, activeLayers, language }) => {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);

  const [colorMap, bumpMap, specularMap, cloudsMap] = useTexture([
    'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
    'https://unpkg.com/three-globe/example/img/earth-topology.png',
    'https://unpkg.com/three-globe/example/img/earth-water.png',
    'https://threejs.org/examples/textures/planets/earth_clouds_1024.png'
  ]);

  useFrame(({ clock }) => {
    if (cloudsRef.current && (activeLayers.includes('clouds') || activeLayers.includes('humidity'))) {
      cloudsRef.current.rotation.y = clock.getElapsedTime() * 0.02;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return;
    e.stopPropagation();
    if (!earthRef.current) return;
    const localPoint = earthRef.current.worldToLocal(e.point.clone());
    const { lat, lng } = vector3ToLatLong(localPoint);
    onGlobeClick(lat, lng);
  };

  return (
    <group>
      {/* Main Earth Sphere */}
      <mesh 
        ref={earthRef} 
        onClick={handleClick}
        onPointerOver={() => { document.body.style.cursor = 'crosshair'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}
      >
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <meshPhongMaterial 
          map={colorMap} 
          bumpMap={bumpMap} 
          bumpScale={0.05} 
          specularMap={specularMap} 
          specular={new THREE.Color('#444')} 
          shininess={15}
        />
      </mesh>

      {/* Dynamic City Markers */}
      <CityMarkers language={language} />

      {/* --- Layers Overlay --- */}
      
      {/* Clouds & Humidity (Shared Texture, varying opacity) */}
      {(activeLayers.includes('clouds') || activeLayers.includes('humidity')) && (
        <mesh ref={cloudsRef} scale={[1.01, 1.01, 1.01]}>
          <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
          <meshPhongMaterial 
            map={cloudsMap} 
            transparent 
            opacity={activeLayers.includes('humidity') ? 0.8 : 0.5} 
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Wind */}
      {activeLayers.includes('wind') && (
        <group scale={[EARTH_RADIUS * 1.05, EARTH_RADIUS * 1.05, EARTH_RADIUS * 1.05]}>
          <ParticleLayer color="#aaccff" count={2500} speed={0.1} radiusOffset={0.05} />
        </group>
      )}

      {/* Ocean Currents */}
      {activeLayers.includes('currents') && (
        <group scale={[EARTH_RADIUS * 1.01, EARTH_RADIUS * 1.01, EARTH_RADIUS * 1.01]}>
           <ParticleLayer color="#00ffff" count={3000} speed={0.02} radiusOffset={0.01} />
        </group>
      )}

      {/* UV Index */}
      {activeLayers.includes('uv') && (
         <mesh scale={[1.03, 1.03, 1.03]}>
            <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
            <meshBasicMaterial color="#ffaa00" transparent opacity={0.2} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
         </mesh>
      )}

      {/* Temperature */}
      {activeLayers.includes('temp') && <TemperatureLayer />}

      {/* Pressure */}
      {activeLayers.includes('pressure') && <PressureLayer />}

      {/* Radar */}
      {activeLayers.includes('radar') && <RadarLayer />}

      {/* Storms */}
      {activeLayers.includes('storm') && (
         <group scale={[EARTH_RADIUS * 1.04, EARTH_RADIUS * 1.04, EARTH_RADIUS * 1.04]}>
            <ParticleLayer color="#ffffaa" count={500} speed={0.05} radiusOffset={0.04} flash={true} />
         </group>
      )}

    </group>
  );
};

const RotatingEarthGroup: React.FC<{
  onGlobeClick: (lat: number, lng: number) => void;
  isAnalyzing: boolean;
  searchResult: SearchResult | null;
  isPaused: boolean;
  activeLayers: MapLayer[];
  language: LanguageCode;
}> = ({ onGlobeClick, isAnalyzing, searchResult, isPaused, activeLayers, language }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current && !isAnalyzing && !searchResult && !isPaused) {
       groupRef.current.rotation.y += 0.0005;
    }
  });

  return (
    <group ref={groupRef}>
       <EarthMesh onGlobeClick={onGlobeClick} activeLayers={activeLayers} language={language} />
       {searchResult && <HeatmapOverlay data={searchResult} />}
    </group>
  )
}

const GlobeLoadingFallback = () => (
  <mesh>
    <sphereGeometry args={[EARTH_RADIUS, 16, 16]} />
    <meshBasicMaterial color="#111" wireframe />
  </mesh>
);

const Globe3D: React.FC<GlobeProps> = ({ onGlobeClick, searchResult, isAnalyzing, isPaused, activeLayers, language }) => {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }}>
        <ambientLight intensity={1.5} color="#ffffff" /> 
        <directionalLight position={[10, 10, 5]} intensity={1.0} color="#fff" />
        <directionalLight position={[-10, 5, -5]} intensity={0.5} color="#ccd" />

        <Stars radius={300} depth={60} count={20000} factor={7} saturation={0} fade speed={1} />

        <Suspense fallback={<GlobeLoadingFallback />}>
          <RotatingEarthGroup 
            onGlobeClick={onGlobeClick} 
            isAnalyzing={isAnalyzing} 
            searchResult={searchResult} 
            isPaused={isPaused}
            activeLayers={activeLayers}
            language={language}
          />
        </Suspense>
        
        <OrbitControls 
          enablePan={false} 
          minDistance={2.5} 
          maxDistance={12} 
          zoomSpeed={0.6}
          rotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};

export default Globe3D;