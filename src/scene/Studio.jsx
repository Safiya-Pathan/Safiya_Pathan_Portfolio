import React, { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, useProgress } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField, Vignette, ToneMapping, Selection, Outline, SMAA, Noise } from '@react-three/postprocessing';
import { ToneMappingMode, BlendFunction } from 'postprocessing';
import { easing } from 'maath';
import { STOPS, stopIndexForProgress } from '../stops.js';
import { tourProgress } from '../scroll.js';
import { useStudio } from '../store.js';
import { ambient, blendAmbient } from './ambient.js';
import Room from './Room.jsx';
import Desk from './Desk.jsx';
import Plushies from './Plushies.jsx';
import Cat from './Cat.jsx';
import Props from './Props.jsx';
import Walls from './Walls.jsx';

const last = STOPS.length - 1;
const v3 = (a) => new THREE.Vector3(...a);
const STOP_V = STOPS.map((s) => ({ pos: v3(s.pos), target: v3(s.target) }));

// Close-up camera for each panel; the monitor gets a full-screen view.
const FOCUS_V = {
  projects: { pos: v3([0.35, 1.215, -2.02]), target: v3([0.35, 1.215, -3.13]) }
};
function focusView(focus, stopIndex) {
  if (FOCUS_V[focus]) return FOCUS_V[focus];
  const i = Math.max(0, STOPS.findIndex((s) => s.focus === focus));
  const s = STOP_V[i >= 0 ? i : stopIndex];
  // Step a little toward the subject and shift left so the panel on the right doesn't cover it.
  const pos = s.pos.clone().lerp(s.target, 0.18);
  return { pos, target: s.target };
}

// Ease that lingers at each stop and glides between them.
const dwell = (t) => {
  const x = Math.min(1, Math.max(0, (t - 0.14) / 0.72));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

// ?cam=x,y,z,tx,ty,tz pins the camera (for checking a single object up close).
const DEBUG_CAM = new URLSearchParams(location.search).get('cam')?.split(',').map(Number);

function CameraRig() {
  const { camera } = useThree();
  const pos = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  const look = useRef(STOP_V[0].target.clone());
  useEffect(() => {
    camera.position.copy(STOP_V[0].pos);
    camera.lookAt(look.current);
  }, [camera]);

  useFrame((state, dt) => {
    const { focus, reduced, stop, setStop } = useStudio.getState();
    const p = tourProgress();
    const idx = stopIndexForProgress(p);
    if (idx !== stop) setStop(idx);

    if (DEBUG_CAM) {
      pos.current.set(DEBUG_CAM[0], DEBUG_CAM[1], DEBUG_CAM[2]);
      target.current.set(DEBUG_CAM[3], DEBUG_CAM[4], DEBUG_CAM[5]);
    } else if (focus) {
      const f = focusView(focus, idx);
      pos.current.copy(f.pos);
      target.current.copy(f.target);
    } else {
      const seg = p * last;
      const i = Math.min(last - 1, Math.floor(seg));
      const e = dwell(seg - i);
      pos.current.lerpVectors(STOP_V[i].pos, STOP_V[i + 1].pos, e);
      target.current.lerpVectors(STOP_V[i].target, STOP_V[i + 1].target, e);
      // a little look-around with the pointer
      pos.current.x += state.pointer.x * 0.14;
      pos.current.y += state.pointer.y * 0.07;
      // tall phone screens: step back from the subject so the room isn't cropped to a sliver
      const aspect = state.size.width / state.size.height;
      if (aspect < 1.2) {
        const k = Math.min(1.45, 1 + (1.2 - aspect) * 0.6);
        pos.current.sub(target.current).multiplyScalar(k).add(target.current);
        pos.current.z = Math.min(pos.current.z, 4.55); // stay inside the room
      }
    }

    // keep roughly the same side-to-side view on narrow screens by widening the lens
    const aspect = state.size.width / state.size.height;
    const fov = THREE.MathUtils.clamp((2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(31)) / aspect) * 180) / Math.PI, 40, 72);
    if (Math.abs(camera.fov - fov) > 0.1) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    if (reduced) {
      camera.position.copy(pos.current);
      look.current.copy(target.current);
    } else {
      const smooth = focus ? 0.55 : 0.4;
      easing.damp3(camera.position, pos.current, smooth, dt);
      easing.damp3(look.current, target.current, smooth, dt);
    }
    camera.lookAt(look.current);
    ambient.look.copy(look.current);
  });
  return null;
}

function Lighting() {
  const sun = useRef();
  const fill = useRef();
  const sky = useRef();
  const quality = useStudio((s) => s.quality);
  const first = useRef(true);
  useFrame((s, dt) => {
    const { time, season, reduced } = useStudio.getState();
    // jump straight to the preset on the first frame, then fade over about a second
    blendAmbient(time, season, first.current || reduced ? 1 : Math.min(1, dt * 2.2));
    first.current = false;
    const c = ambient.cur;
    if (sun.current) {
      sun.current.intensity = c.sunI;
      sun.current.color.copy(c.sun);
    }
    if (fill.current) fill.current.intensity = c.amb;
    if (sky.current) sky.current.intensity = c.daylight;
    s.scene.environmentIntensity = 0.55 + c.daylight * 0.45;
  });
  return (
    <>
      <ambientLight ref={fill} intensity={0.18} color="#b6a2d8" />
      {/* daylight from the window side: bright and even by day, off at night */}
      <hemisphereLight ref={sky} args={['#fff6ea', '#d9c7c0', 0]} />
      <directionalLight
        ref={sun}
        position={[-3.6, 4.6, -10]}
        castShadow
        shadow-mapSize={quality === 'high' ? [1536, 1536] : [1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      <Environment resolution={256} frames={1} environmentIntensity={0.55}>
        <Lightformer form="rect" intensity={2.4} color="#ffb48a" position={[-7, 2, -1.6]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#c9b8ff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 8, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#ff6bd6" position={[1.5, 2, -6]} scale={2.2} />
        <Lightformer form="rect" intensity={0.5} color="#ffd9b0" position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
      </Environment>
    </>
  );
}

function Effects() {
  const quality = useStudio((s) => s.quality);
  const dof = useRef();
  useFrame(() => {
    if (dof.current?.target) dof.current.target.copy(ambient.look);
  });
  // ?fx=b,t,v… keeps only the listed effects (debugging); no list = all.
  const only = new URLSearchParams(location.search).get('fx');
  const keep = (k) => !only || only.split(',').includes(k);
  const effects = [
    <Outline key="o" blur edgeStrength={5} visibleEdgeColor={0xffd2a0} hiddenEdgeColor={0x6a4a38} xRay={false} />,
    <Bloom key="b" mipmapBlur luminanceThreshold={1.0} luminanceSmoothing={0.15} intensity={0.75} radius={0.72} />
  ];
  if (quality === 'high') effects.push(<DepthOfField key="d" ref={dof} target={[0.1, 1.25, -2]} focalLength={0.035} bokehScale={2.6} height={540} />);
  effects.push(
    <ToneMapping key="t" mode={ToneMappingMode.ACES_FILMIC} />,
    <Vignette key="v" offset={0.28} darkness={0.55} />,
    <Noise key="n" opacity={0.025} blendFunction={BlendFunction.OVERLAY} />,
    <SMAA key="s" />
  );
  return (
    <EffectComposer multisampling={0} disableNormalPass>
      {effects.filter((e) => keep(e.key))}
    </EffectComposer>
  );
}

function ReadyFlag() {
  // Tell the page when everything inside Suspense has loaded.
  useEffect(() => {
    document.body.classList.add('studio-ready');
    useStudio.getState().setReady();
  }, []);
  return null;
}

export default function Studio() {
  const quality = useStudio((s) => s.quality);
  const setQuality = useStudio((s) => s.setQuality);
  const inSite = useStudio((s) => s.inSite);
  return (
    <Canvas
      shadows
      frameloop={inSite ? 'demand' : 'always'}
      dpr={quality === 'high' ? [1, 1.5] : [1, 1.1]}
      camera={{ fov: 40, near: 0.05, far: 60, position: STOPS[0].pos }}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.NoToneMapping }}
      onPointerMissed={() => useStudio.getState().setHovered(null)}
    >
      <color attach="background" args={['#120d18']} />
      <PerformanceMonitor onDecline={() => setQuality('low')} />
      <Suspense fallback={null}>
        <Selection>
          <Lighting />
          <Room />
          <Desk />
          <Plushies />
          <Cat />
          <Props />
          <Walls />
          <CameraRig />
          {new URLSearchParams(location.search).get('fx') !== '0' && <Effects />}
        </Selection>
        <ReadyFlag />
      </Suspense>
    </Canvas>
  );
}

export { useProgress };
