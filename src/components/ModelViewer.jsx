import React, { useRef, useEffect, Suspense, useCallback, Component } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  useGLTF, useAnimations, OrbitControls,
  Environment, Grid, Bounds, useBounds
} from '@react-three/drei';
import { XR, createXRStore } from '@react-three/xr';
import * as THREE from 'three';
import useStore from '../store.js';

export const xrStore = createXRStore();

// ─────────────────────────────────────────────────────────────────────────────
// DEMO PROCEDURAL
// ─────────────────────────────────────────────────────────────────────────────
function DemoGear({ radius, height, color, teeth, position }) {
  const ref     = useRef();
  const ratio   = radius / 1.0;
  const playing = useStore((s) => s.playing);

  useFrame((_, dt) => {
    if (ref.current && playing) ref.current.rotation.y += (1.5 / ratio) * dt;
  });

  const toothW = (radius * Math.PI * 2) / teeth * 0.4;
  const toothD = radius * 0.2;
  const bodyR  = radius * 0.84;

  return (
    <group ref={ref} position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[bodyR, bodyR, height, 32]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
      </mesh>
      {Array.from({ length: teeth }).map((_, i) => {
        const a = (i / teeth) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}
            rotation={[0, a, 0]} castShadow>
            <boxGeometry args={[toothW, height * 1.05, toothD]} />
            <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
          </mesh>
        );
      })}
      <mesh>
        <cylinderGeometry args={[0.12, 0.12, height * 1.4, 12]} />
        <meshStandardMaterial color="#222" metalness={0.7} roughness={0.2} />
      </mesh>
    </group>
  );
}

function DemoModel() {
  return (
    <group position={[0, 0, -1.5]}>
      <mesh receiveShadow position={[0, -0.5, 0]}>
        <boxGeometry args={[5, 0.15, 3]} />
        <meshStandardMaterial color="#d4d4d4" roughness={0.5} />
      </mesh>
      <DemoGear radius={1.1} height={0.3} color="#4a9eff" teeth={22} position={[0,    0, 0]} />
      <DemoGear radius={0.7} height={0.3} color="#ff6b6b" teeth={14} position={[1.7,  0, 0]} />
      <DemoGear radius={0.45} height={0.3} color="#51cf66" teeth={9}  position={[-1.5, 0, 0]} />
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GLB — todas las animaciones a la vez
// ─────────────────────────────────────────────────────────────────────────────
function GLBModel({ modelConfig }) {
  const { file, scale = 1, position = [0, 0, 0] } = modelConfig;
  const group = useRef();
  const { scene, animations } = useGLTF(`/models/${file}`);
  const { actions, names }    = useAnimations(animations, group);

  const playing        = useStore((s) => s.playing);
  const animationSpeed = useStore((s) => s.animationSpeed);
  const showWireframe  = useStore((s) => s.showWireframe);

  useEffect(() => {
    if (names.length === 0) return;
    names.forEach((name) => {
      const action = actions[name];
      if (!action) return;
      if (playing) {
        if (action.paused) { action.paused = false; }
        else { action.reset().setEffectiveTimeScale(animationSpeed).play(); }
      } else {
        action.paused = true;
      }
    });
  }, [playing]);

  useEffect(() => {
    names.forEach((name) => actions[name]?.setEffectiveTimeScale(animationSpeed));
  }, [animationSpeed]);

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => { m.wireframe = showWireframe; });
      }
    });
  }, [showWireframe, scene]);

  const clonedScene    = React.useMemo(() => scene.clone(true), [scene]);
  const vrSafePosition = position.every(v => v === 0) ? [0, 0, -1.5] : position;

  return (
    <group ref={group} scale={scale} position={vrSafePosition}>
      <primitive object={clonedScene} />
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ERROR BOUNDARY
// ─────────────────────────────────────────────────────────────────────────────
class GLBErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(e) { return { error: e }; }
  render() {
    if (this.state.error) return <this.props.fallback error={this.state.error} />;
    return this.props.children;
  }
}

function GLBErrorFallback3D() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.3;
  });
  return (
    <group ref={ref} position={[0, 0, -1.5]}>
      <mesh><boxGeometry args={[1.5, 1.5, 1.5]} /><meshStandardMaterial color="#ff4444" wireframe /></mesh>
      <mesh><boxGeometry args={[1.4, 1.4, 1.4]} /><meshStandardMaterial color="#1a0808" /></mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS DE ESCENA
// ─────────────────────────────────────────────────────────────────────────────
function CameraFitter({ resetTrigger }) {
  const bounds = useBounds();
  useEffect(() => { bounds.refresh().fit(); }, [resetTrigger]);
  return null;
}

function Axes() {
  return (
    <group>
      <arrowHelper args={[new THREE.Vector3(1,0,0), new THREE.Vector3(0,0,0), 1, 0xff4444, 0.2, 0.1]} />
      <arrowHelper args={[new THREE.Vector3(0,1,0), new THREE.Vector3(0,0,0), 1, 0x44ff44, 0.2, 0.1]} />
      <arrowHelper args={[new THREE.Vector3(0,0,1), new THREE.Vector3(0,0,0), 1, 0x4444ff, 0.2, 0.1]} />
    </group>
  );
}

function ImmersiveControls() {
  const { camera, gl } = useThree();
  const dragging  = useRef(false);
  const lastPos   = useRef({ x: 0, y: 0 });
  const spherical = useRef({ theta: 0, phi: Math.PI / 2 });

  const getXY  = (e) => ({ x: e.clientX ?? e.touches?.[0]?.clientX ?? 0, y: e.clientY ?? e.touches?.[0]?.clientY ?? 0 });
  const onDown = useCallback((e) => { dragging.current = true; lastPos.current = getXY(e); }, []);
  const onUp   = useCallback(() => { dragging.current = false; }, []);
  const onMove = useCallback((e) => {
    if (!dragging.current) return;
    const { x, y } = getXY(e);
    spherical.current.theta -= (x - lastPos.current.x) * 0.003;
    spherical.current.phi = Math.max(0.15, Math.min(Math.PI - 0.15, spherical.current.phi + (y - lastPos.current.y) * 0.003));
    lastPos.current = { x, y };
  }, []);

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointerup', onUp); el.addEventListener('pointermove', onMove);
    return () => { el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointerup', onUp); el.removeEventListener('pointermove', onMove); };
  }, [gl, onDown, onUp, onMove]);

  useFrame(() => {
    const { theta, phi } = spherical.current;
    camera.position.set(0, 0, 0);
    camera.lookAt(new THREE.Vector3(0.01 * Math.sin(phi) * Math.cos(theta), 0.01 * Math.cos(phi), 0.01 * Math.sin(phi) * Math.sin(theta)));
  });
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTO-ENTER VR — se activa si venimos de la galería con flag _autoEnterVR
// ─────────────────────────────────────────────────────────────────────────────
function AutoEnterVR() {
  const autoEnterVR = useStore((s) => s._autoEnterVR);

  useEffect(() => {
    if (!autoEnterVR) return;
    // Pequeño delay para que el Canvas termine de montar
    const timer = setTimeout(async () => {
      try {
        await xrStore.enterVR();
        useStore.setState({ _autoEnterVR: false });
      } catch (e) {
        console.warn('Auto-enter VR falló:', e);
        useStore.setState({ _autoEnterVR: false });
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [autoEnterVR]);

  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTOR WebXR
// ─────────────────────────────────────────────────────────────────────────────
function VRSupportDetector() {
  const setVrSupported = useStore((s) => s.setVrSupported);
  useEffect(() => {
    navigator.xr?.isSessionSupported('immersive-vr').then(setVrSupported).catch(() => setVrSupported(false));
  }, []);
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// ESCENA
// ─────────────────────────────────────────────────────────────────────────────
function Scene({ modelConfig }) {
  const autoRotate   = useStore((s) => s.autoRotate);
  const showAxes     = useStore((s) => s.showAxes);
  const resetCamera  = useStore((s) => s.resetCamera);
  const immersive360 = useStore((s) => s.immersive360);
  const isDemo       = !modelConfig.file;

  const ModelContent = () => {
    if (isDemo) return <DemoModel />;
    return (
      <GLBErrorBoundary
        fallback={({ error }) => (
          <>
            <GLBErrorFallback3D />
            {useEffect(() => { useStore.setState({ glbError: error.message }); }, []) || null}
          </>
        )}
      >
        <Suspense fallback={null}>
          <GLBModel modelConfig={modelConfig} />
        </Suspense>
      </GLBErrorBoundary>
    );
  };

  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 8, 3]} intensity={1.0} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <pointLight position={[-4, 3, -3]} intensity={0.4} color="#b3d9ff" />
      <pointLight position={[ 4,-2,  4]} intensity={0.3} color="#ffe4b3" />
      <Environment preset={immersive360 ? 'night' : 'studio'} />

      {!immersive360 && (
        <Grid args={[20, 20]} position={[0, -0.01, 0]} cellColor="#444455" sectionColor="#555566" cellSize={0.5} sectionSize={2} fadeDistance={15} infiniteGrid />
      )}

      {showAxes && !immersive360 && <Axes />}

      {immersive360 ? (
        <><ModelContent /><ImmersiveControls /></>
      ) : (
        <Bounds fit clip observe margin={1.4}>
          <ModelContent />
          {!isDemo && <CameraFitter resetTrigger={resetCamera} />}
        </Bounds>
      )}

      {!immersive360 && (
        <OrbitControls autoRotate={autoRotate} autoRotateSpeed={1.5} enableDamping dampingFactor={0.07} minDistance={0.5} maxDistance={50} />
      )}

      <VRSupportDetector />
      <AutoEnterVR />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OVERLAYS HTML
// ─────────────────────────────────────────────────────────────────────────────
function GLBErrorOverlay({ fileName }) {
  const goToGallery = useStore((s) => s.goToGallery);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, pointerEvents: 'none' }}>
      <div style={{ background: 'rgba(13,5,5,0.92)', border: '1px solid rgba(255,80,80,0.4)', borderRadius: 16, padding: '28px 32px', maxWidth: 420, textAlign: 'center', fontFamily: 'system-ui', color: 'white', pointerEvents: 'all', backdropFilter: 'blur(12px)' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 8, color: '#ff8080' }}>Archivo no encontrado</div>
        <div style={{ fontSize: 13, opacity: 0.7, lineHeight: 1.7, marginBottom: 20 }}>
          No se encontró <code style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: 4 }}>public/models/{fileName}</code><br />
          Copiá tu GLB a esa carpeta y recargá.
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={() => window.location.reload()} style={{ background: 'rgba(74,158,255,0.2)', border: '1px solid rgba(74,158,255,0.5)', color: 'white', borderRadius: 8, padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>🔄 Recargar</button>
          <button onClick={goToGallery} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: 'white', borderRadius: 8, padding: '8px 18px', cursor: 'pointer', fontSize: 13 }}>← Galería</button>
        </div>
      </div>
    </div>
  );
}

function LoadingOverlay() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d0d14', zIndex: 5, color: 'white', fontFamily: 'system-ui', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 40 }}>⚙️</div>
      <div style={{ fontSize: 15, opacity: 0.6 }}>Cargando modelo...</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────
export default function ModelViewer({ modelConfig }) {
  const immersive360 = useStore((s) => s.immersive360);
  const glbError     = useStore((s) => s.glbError);

  useEffect(() => { useStore.setState({ glbError: null }); }, [modelConfig.id]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Suspense fallback={<LoadingOverlay />}>
        <Canvas
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          dpr={[1, 1.5]}
          frameloop="always"
          shadows={!immersive360}
          camera={immersive360
            ? { position: [0, 0, 0], fov: 90, near: 0.001, far: 500 }
            : { position: [3, 2, 5], fov: 45, near: 0.01,  far: 200 }
          }
          style={{ background: immersive360 ? '#000008' : '#0d0d14' }}
        >
          <XR store={xrStore}>
            <Scene modelConfig={modelConfig} />
          </XR>
        </Canvas>
      </Suspense>
      {glbError && modelConfig.file && <GLBErrorOverlay fileName={modelConfig.file} />}
    </div>
  );
}
