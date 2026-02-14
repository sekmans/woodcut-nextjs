// @ts-nocheck - R3F JSX types incompatibility with strict TypeScript
'use client';

import { Suspense, useState, useMemo, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { useWizardStore } from '@/lib/store/wizardStore';
import { CabinModel } from './CabinModel';
import { RotateCcw, AlertTriangle } from 'lucide-react';

// WebGL desteğini kontrol et
function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return gl !== null;
  } catch {
    return false;
  }
}

export function CabinPreview3D() {
  // Tüm hook'lar en başta - React kuralı
  const [webGLSupported, setWebGLSupported] = useState<boolean | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const cabin = useWizardStore((state) => state.cabin);

  const modelKey = useMemo(() => {
    return `${cabin.doors.length}-${cabin.windows.length}-${cabin.rooms.length}-${cabin.roofType}-${cabin.roofAngle}`;
  }, [cabin.doors.length, cabin.windows.length, cabin.rooms.length, cabin.roofType, cabin.roofAngle]);

  useEffect(() => {
    setWebGLSupported(checkWebGLSupport());
  }, []);

  // Loading state
  if (webGLSupported === null) {
    return (
      <div className="w-full h-[280px] sm:h-[350px] md:h-[400px] lg:h-[450px] rounded-xl bg-gradient-to-b from-sky-200 to-sky-100 flex items-center justify-center">
        <div className="text-timber-600 animate-pulse">3D Model yükleniyor...</div>
      </div>
    );
  }

  // WebGL desteklenmiyor
  if (!webGLSupported) {
    return (
      <div className="w-full h-[280px] sm:h-[350px] md:h-[400px] lg:h-[450px] rounded-xl bg-gradient-to-b from-amber-50 to-amber-100 flex items-center justify-center">
        <div className="text-center p-6">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h3 className="font-semibold text-timber-900 mb-2">3D Önizleme Kullanılamıyor</h3>
          <p className="text-sm text-timber-600 max-w-xs">
            Tarayıcınız WebGL desteklemiyor veya donanım hızlandırma devre dışı.
            Lütfen tarayıcı ayarlarınızı kontrol edin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[280px] sm:h-[350px] md:h-[400px] lg:h-[450px] rounded-xl overflow-hidden bg-gradient-to-b from-sky-200 to-sky-100">
      {/* Controls overlay */}
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-2 rounded-lg transition-colors ${
            autoRotate
              ? 'bg-accent-orange text-white'
              : 'bg-white/80 text-timber-700 hover:bg-white'
          }`}
          title={autoRotate ? 'Döndürmeyi durdur' : 'Otomatik döndür'}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* 3D Canvas */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [15, 10, 15], fov: 50 }}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[10, 15, 10]}
            intensity={1}
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          <directionalLight position={[-10, 10, -10]} intensity={0.3} />

          {/* Cabin Model - key forces re-render when state changes */}
          <CabinModel key={modelKey} cabin={cabin} />

          {/* Ground */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.01, 0]}
            receiveShadow
          >
            <planeGeometry args={[50, 50]} />
            <meshStandardMaterial color="#4ade80" />
          </mesh>

          {/* Shadows */}
          <ContactShadows
            position={[0, -0.02, 0]}
            opacity={0.4}
            scale={30}
            blur={2}
            far={10}
          />

          {/* Environment */}
          <Environment preset="sunset" />

          {/* Camera Controls */}
          <OrbitControls
            autoRotate={autoRotate}
            autoRotateSpeed={0.5}
            enablePan={false}
            enableZoom={true}
            enableDamping={true}
            dampingFactor={0.05}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2.2}
            minDistance={10}
            maxDistance={40}
          />
        </Suspense>
      </Canvas>

      {/* Instructions */}
      <div className="absolute bottom-3 left-3 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-timber-600">
        <span className="font-medium">Kontroller:</span> Döndürmek için sürükle, yakınlaştırmak için kaydır
      </div>
    </div>
  );
}
