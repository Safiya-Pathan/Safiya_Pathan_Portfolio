import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import { easing } from 'maath';
import { walnut, vscodeScreen, formalScreen, projectsScreen, keycaps, moonSurface, resumePaper } from './textures.js';
import { projects } from '../content.js';
import { useStudio } from '../store.js';
import { ambient } from './ambient.js';
import Hoverable from './Hoverable.jsx';
import { Drawer } from './Extras.jsx';
import { Plant, Vine, D } from './Room.jsx';

const TOP = 0.76; // desk height
const DESK = { x0: -0.95, x1: 2.45, z0: -3.45, z1: -2.7 };
const dx = (DESK.x0 + DESK.x1) / 2, dz = (DESK.z0 + DESK.z1) / 2;

const metal = <meshStandardMaterial color="#c6c8cf" metalness={1} roughness={0.28} />;
const black = <meshStandardMaterial color="#141118" metalness={0.4} roughness={0.45} />;

function Monitor({ position, rotationY = 0, w, h, map, glow = '#8f7cff', onScreen }) {
  return (
    <group position={position} rotation-y={rotationY}>
      <RoundedBox args={[w + 0.03, h + 0.03, 0.025]} radius={0.008} smoothness={3} castShadow>
        {black}
      </RoundedBox>
      <mesh position={[0, 0, 0.0135]} onClick={onScreen}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} toneMapped={false} color={[1.15, 1.15, 1.15]} />
      </mesh>
      {/* stand */}
      <mesh position={[0, -h / 2 - 0.12, -0.04]} castShadow>
        <boxGeometry args={[0.05, 0.26, 0.02]} />
        {metal}
      </mesh>
      <mesh position={[0, -h / 2 - 0.245, 0.0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.012, 0.16]} />
        {metal}
      </mesh>
    </group>
  );
}

function Fan({ position }) {
  const blades = useRef();
  const ring = useRef();
  useFrame((s, dt) => {
    if (blades.current) blades.current.rotation.z -= dt * 9;
    if (ring.current) ring.current.material.color.setRGB(0.9 + Math.sin(s.clock.elapsedTime * 1.4) * 0.5, 0.35, 2.4 + Math.sin(s.clock.elapsedTime * 1.4) * 0.6);
  });
  return (
    <group position={position}>
      <mesh ref={ring}>
        <torusGeometry args={[0.068, 0.009, 12, 48]} />
        <meshBasicMaterial toneMapped={false} />
      </mesh>
      <group ref={blades}>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} rotation-z={(i / 7) * Math.PI * 2} position={[0, 0, -0.005]}>
            <boxGeometry args={[0.012, 0.115, 0.004]} />
            <meshStandardMaterial color="#2b2240" roughness={0.6} transparent opacity={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PC({ position }) {
  const glow = useRef();
  useFrame((s) => {
    if (glow.current) glow.current.intensity = 1.6 + Math.sin(s.clock.elapsedTime * 1.4) * 0.7;
  });
  const w = 0.26, h = 0.52, d = 0.48;
  return (
    <Hoverable id="pc" position={position}>
      {/* frame */}
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#100d14" metalness={0.6} roughness={0.35} transparent opacity={0.35} />
      </mesh>
      {[[-w / 2, 0], [w / 2, 0]].map(([x], i) => (
        <mesh key={i} position={[x, h / 2, 0]}>
          <boxGeometry args={[0.012, h, d]} />
          <meshStandardMaterial color="#0d0b10" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, h, 0]}>
        <boxGeometry args={[w, 0.012, d]} />
        <meshStandardMaterial color="#0d0b10" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* inner glow and parts */}
      <mesh position={[0, h / 2, -0.05]}>
        <boxGeometry args={[w * 0.7, h * 0.85, 0.02]} />
        <meshStandardMaterial color="#2a1f45" emissive="#6a3cff" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0.02, h * 0.55, 0.0]}>
        <boxGeometry args={[0.16, 0.05, 0.25]} />
        <meshStandardMaterial color="#1c1824" emissive="#b07cff" emissiveIntensity={0.6} />
      </mesh>
      {[0.13, 0.27, 0.41].map((y) => (
        <Fan key={y} position={[0, y, d / 2 + 0.002]} />
      ))}
      <pointLight ref={glow} position={[0, h / 2, d / 2 + 0.15]} color="#8a4dff" intensity={1.6} distance={2.2} decay={2} />
    </Hoverable>
  );
}

function Keyboard({ position }) {
  return (
    <group position={position}>
      <RoundedBox args={[0.46, 0.022, 0.15]} radius={0.006} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color="#1a1620" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.0115, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.44, 0.135]} />
        <meshStandardMaterial map={keycaps()} emissiveMap={keycaps()} emissive="#b07cff" emissiveIntensity={1.4} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.009, 0]}>
        <boxGeometry args={[0.47, 0.003, 0.16]} />
        <meshBasicMaterial color={[1.6, 0.6, 2.6]} toneMapped={false} />
      </mesh>
    </group>
  );
}

// White headset resting on its stand: the band hangs over the hook, cups at the sides.
function Headphones({ position }) {
  const white = <meshPhysicalMaterial color="#f1edf4" roughness={0.4} clearcoat={0.4} />;
  const cushion = <meshStandardMaterial color="#cdbfe0" roughness={0.9} />;
  const hookY = 0.32;
  return (
    <group position={position} rotation-y={0.35}>
      <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.055, 0.06, 0.012, 32]} />
        {black}
      </mesh>
      <mesh position={[0, hookY / 2, 0]} castShadow>
        <cylinderGeometry args={[0.006, 0.006, hookY, 10]} />
        {black}
      </mesh>
      <mesh position={[0, hookY, 0]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.006, 0.006, 0.06, 10]} />
        {black}
      </mesh>
      <group position={[0, hookY - 0.082, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.082, 0.011, 12, 40, Math.PI]} />
          {white}
        </mesh>
        <mesh position={[0, 0.0, 0]} scale={[1, 1, 1]}>
          <torusGeometry args={[0.07, 0.007, 8, 40, Math.PI]} />
          {cushion}
        </mesh>
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.082, -0.03, 0]}>
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.012, 0.04, 0.012]} />
              {white}
            </mesh>
            <mesh rotation-z={Math.PI / 2} scale={[1, 1, 1.2]} castShadow>
              <cylinderGeometry args={[0.044, 0.044, 0.026, 28]} />
              {white}
            </mesh>
            <mesh position={[-sd * 0.015, 0, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 1.2]}>
              <cylinderGeometry args={[0.038, 0.038, 0.012, 28]} />
              {cushion}
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

// Small vinyl figures like the two on the desk in the reference.
function Figure({ position, hair = '#1b1418', outfit = '#3a2c5a' }) {
  return (
    <group position={position} scale={0.9}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.032, 0.08, 16]} />
        <meshStandardMaterial color={outfit} roughness={0.5} />
      </mesh>
      <RoundedBox args={[0.09, 0.08, 0.08]} radius={0.025} position={[0, 0.12, 0]} castShadow>
        <meshStandardMaterial color="#f0c9a8" roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.095, 0.04, 0.085]} radius={0.018} position={[0, 0.158, -0.004]}>
        <meshStandardMaterial color={hair} roughness={0.6} />
      </RoundedBox>
      {[-0.018, 0.018].map((x) => (
        <mesh key={x} position={[x, 0.118, 0.041]}>
          <sphereGeometry args={[0.008, 10, 8]} />
          <meshStandardMaterial color="#0c0a0e" roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function Chair({ position, rotationY }) {
  const white = <meshPhysicalMaterial color="#f2eef3" roughness={0.45} clearcoat={0.3} />;
  const dark = <meshStandardMaterial color="#1e1a22" roughness={0.6} />;
  const lav = <meshPhysicalMaterial color="#8d68c9" roughness={0.6} sheen={1} sheenColor="#d7c2ff" />;
  return (
    <Hoverable id="chair" position={position} rotation-y={rotationY}>
      {/* star base and wheels */}
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation-y={(i / 5) * Math.PI * 2}>
          <mesh position={[0.17, 0.07, 0]} rotation-z={0.12} castShadow>
            <boxGeometry args={[0.34, 0.03, 0.05]} />
            {dark}
          </mesh>
          <mesh position={[0.33, 0.03, 0]}>
            <sphereGeometry args={[0.03, 12, 10]} />
            {dark}
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 0.4, 16]} />
        {metal}
      </mesh>
      <RoundedBox args={[0.52, 0.09, 0.5]} radius={0.04} position={[0, 0.5, 0]} castShadow>
        {dark}
      </RoundedBox>
      <RoundedBox args={[0.56, 0.06, 0.52]} radius={0.025} position={[0, 0.455, 0]}>
        {white}
      </RoundedBox>
      {/* backrest: white shell with black centre */}
      <group position={[0, 0.98, -0.24]} rotation-x={-0.12}>
        <RoundedBox args={[0.56, 0.86, 0.1]} radius={0.06} castShadow>
          {white}
        </RoundedBox>
        <RoundedBox args={[0.34, 0.7, 0.04]} radius={0.04} position={[0, -0.03, 0.05]}>
          {dark}
        </RoundedBox>
        {/* lavender bow on the headrest */}
        <group position={[0, 0.38, -0.07]} rotation-y={Math.PI}>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.09, 0.01, 0]} rotation-z={sd * -0.35} scale={[0.1, 0.06, 0.03]} castShadow>
              <sphereGeometry args={[1, 20, 14]} />
              {lav}
            </mesh>
          ))}
          <mesh scale={[0.035, 0.035, 0.03]}>
            <sphereGeometry args={[1, 16, 12]} />
            {lav}
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={'t' + sd} position={[sd * 0.04, -0.09, 0.01]} rotation-z={sd * 0.35} scale={[0.025, 0.09, 0.012]}>
              <sphereGeometry args={[1, 12, 10]} />
              {lav}
            </mesh>
          ))}
        </group>
      </group>
      {/* armrests */}
      {[-0.3, 0.3].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.6, 0]}>
            <boxGeometry args={[0.03, 0.2, 0.04]} />
            {dark}
          </mesh>
          <RoundedBox args={[0.07, 0.03, 0.26]} radius={0.012} position={[x, 0.71, 0.02]}>
            {dark}
          </RoundedBox>
        </group>
      ))}
    </Hoverable>
  );
}

function Shelf({ x0, x1, y, depth = 0.26 }) {
  const w = x1 - x0;
  return (
    <group position={[(x0 + x1) / 2, y, -D + depth / 2]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, 0.04, depth]} />
        <meshStandardMaterial map={walnut()} color="#b48a6e" roughness={0.45} />
      </mesh>
      {/* warm LED strip under the front edge */}
      <mesh position={[0, -0.022, depth / 2 - 0.02]}>
        <boxGeometry args={[w - 0.04, 0.004, 0.012]} />
        <meshBasicMaterial color={[3.2, 1.8, 0.9]} toneMapped={false} />
      </mesh>
    </group>
  );
}

const BOOK_COLS = ['#2c2140', '#3b2a57', '#1e2742', '#efe6d6', '#5a2b45', '#252030', '#7a5a9c', '#d8c7b0', '#401c33'];

function Books({ x0, y, count, seed = 1 }) {
  const items = useMemo(() => {
    const out = [];
    let x = x0;
    for (let i = 0; i < count; i++) {
      const h = 0.19 + (((i + seed) * 37) % 9) / 90;
      const t = 0.03 + (((i + seed) * 13) % 4) / 120;
      out.push({ x: x + t / 2, h, t, c: BOOK_COLS[(i * 5 + seed) % BOOK_COLS.length], lean: i === count - 1 ? 0.25 : 0 });
      x += t + 0.003;
    }
    return out;
  }, [x0, count, seed]);
  return (
    <Hoverable id="books">
      {items.map((b, i) => (
        <mesh key={i} position={[b.x + (b.lean ? 0.03 : 0), y + b.h / 2, -D + 0.13]} rotation-z={-b.lean} castShadow>
          <boxGeometry args={[b.t, b.h, 0.17]} />
          <meshStandardMaterial color={b.c} roughness={0.7} />
        </mesh>
      ))}
    </Hoverable>
  );
}

function Succulent({ position, color = '#6fa36a' }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.035, 0.08, 20]} />
        <meshPhysicalMaterial color="#e9d9e6" roughness={0.35} clearcoat={0.5} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[Math.cos(i * 0.9) * 0.02, 0.1, Math.sin(i * 0.9) * 0.02]} rotation={[Math.sin(i) * 0.6, i, Math.cos(i) * 0.6]} scale={[0.014, 0.045, 0.014]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function CounterItems() {
  const logo = useTexture('./images/artistry-coded-logo.png');
  logo.colorSpace = THREE.SRGBColorSpace;
  const moon = useRef();
  useFrame(() => {
    if (moon.current) moon.current.intensity = 1.4 * ambient.cur.lamp;
  });
  const y = 0.8; // counter top
  const z = -3.12;
  return (
    <group>
      {/* camera */}
      <Hoverable id="camera" position={[-3.35, y, z + 0.05]} rotation-y={0.35}>
        <RoundedBox args={[0.15, 0.095, 0.07]} radius={0.012} position={[0, 0.05, 0]} castShadow>
          <meshStandardMaterial color="#151217" roughness={0.55} />
        </RoundedBox>
        <mesh position={[0.01, 0.048, 0.06]} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.035, 0.038, 0.07, 32]} />
          <meshStandardMaterial color="#1b181d" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0.01, 0.048, 0.096]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.027, 0.027, 0.002, 32]} />
          <meshPhysicalMaterial color="#2a3550" metalness={0.2} roughness={0.05} clearcoat={1} />
        </mesh>
        <mesh position={[-0.04, 0.105, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.015, 16]} />
          {metal}
        </mesh>
      </Hoverable>

      {/* drawing tablet: Artistry Coded */}
      <Hoverable id="tablet" focus="artistry" position={[-2.45, y, z + 0.08]} rotation-y={-0.12}>
        <RoundedBox args={[0.42, 0.016, 0.29]} radius={0.006} position={[0, 0.008, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1a1720" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0.0175, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.37, 0.25]} />
          <meshBasicMaterial color={[1.05, 0.98, 0.95]} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.0182, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.21, 0.21]} />
          <meshBasicMaterial map={logo} transparent toneMapped={false} />
        </mesh>
        <mesh position={[0.24, 0.012, 0.02]} rotation={[0, 0.4, Math.PI / 2]}>
          <cylinderGeometry args={[0.005, 0.003, 0.17, 8]} />
          <meshStandardMaterial color="#e9e3ee" roughness={0.3} />
        </mesh>
      </Hoverable>

      {/* sketchbook and book stack */}
      <Hoverable id="sketchbook" focus="artistry" position={[-2.92, y, z + 0.12]} rotation-y={0.2}>
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.24, 0.024, 0.18]} />
          <meshStandardMaterial color="#2d2238" roughness={0.8} />
        </mesh>
        <mesh position={[0.01, 0.036, -0.01]} rotation-y={0.12} castShadow>
          <boxGeometry args={[0.22, 0.024, 0.16]} />
          <meshStandardMaterial color="#e8dccb" roughness={0.8} />
        </mesh>
      </Hoverable>

      {/* moon lamp */}
      <Hoverable id="moon" position={[-1.98, y, z]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.04, 24]} />
          <meshStandardMaterial map={walnut()} color="#a87d5f" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <sphereGeometry args={[0.095, 48, 32]} />
          <meshStandardMaterial map={moonSurface()} emissiveMap={moonSurface()} emissive="#ffcf8a" emissiveIntensity={1.7} roughness={0.8} />
        </mesh>
        <pointLight ref={moon} position={[0, 0.15, 0.12]} color="#ffc983" intensity={1.1} distance={2} decay={2} />
      </Hoverable>

      {/* brass dome desk lamp */}
      <group position={[-1.72, y, z - 0.08]}>
        <mesh position={[0, 0.012, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 0.024, 32]} />
          <meshStandardMaterial color="#b98a4b" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.42, 10]} />
          <meshStandardMaterial color="#b98a4b" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.44, 0]} castShadow>
          <sphereGeometry args={[0.13, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#3c2b3a" metalness={0.6} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.43, 0]}>
          <sphereGeometry args={[0.03, 16, 12]} />
          <meshBasicMaterial color={[3, 2.2, 1.4]} toneMapped={false} />
        </mesh>
        <spotLight position={[0, 0.42, 0]} target-position={[-1.72, 0, -3.1]} angle={0.9} penumbra={0.8} intensity={2.4} distance={2.5} decay={2} color="#ffc488" />
      </group>
      <Plant position={[-1.47, y, z - 0.02]} scale={0.55} leaves={16} phase={1.2} />
    </group>
  );
}

function SkillTools() {
  return (
    <group>
      {/* breadboard with an ESP8266: embedded & IoT */}
      <Hoverable id="board" focus="about" position={[1.68, TOP, -2.86]} rotation-y={-0.2}>
        <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.17, 0.016, 0.06]} />
          <meshStandardMaterial color="#f3f0e8" roughness={0.6} />
        </mesh>
        <mesh position={[0.01, 0.022, 0]} castShadow>
          <boxGeometry args={[0.058, 0.012, 0.03]} />
          <meshStandardMaterial color="#1d2a6e" roughness={0.4} />
        </mesh>
        <mesh position={[-0.05, 0.022, 0.012]}>
          <boxGeometry args={[0.022, 0.012, 0.012]} />
          <meshStandardMaterial color="#3a8fd8" roughness={0.4} />
        </mesh>
        <mesh position={[-0.05, 0.03, 0.012]}>
          <sphereGeometry args={[0.005, 8, 6]} />
          <meshBasicMaterial color={[3, 0.5, 0.5]} toneMapped={false} />
        </mesh>
      </Hoverable>
      {/* microphone: communication */}
      <Hoverable id="mic" focus="about" position={[-0.78, TOP, -3.15]}>
        <mesh position={[0, 0.006, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.065, 0.012, 24]} />
          {black}
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.17, 8]} />
          {black}
        </mesh>
        <mesh position={[0, 0.215, 0.01]} rotation-x={0.25} castShadow>
          <capsuleGeometry args={[0.03, 0.08, 8, 16]} />
          <meshStandardMaterial color="#2a2530" metalness={0.6} roughness={0.35} />
        </mesh>
      </Hoverable>
      {/* soldering iron in its stand: hardware */}
      <Hoverable id="iron" focus="about" position={[1.6, TOP, -3.25]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <boxGeometry args={[0.1, 0.04, 0.07]} />
          <meshStandardMaterial color="#c43a3a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.09, 0]} rotation-z={0.6} castShadow>
          <cylinderGeometry args={[0.012, 0.008, 0.2, 10]} />
          <meshStandardMaterial color="#2a2a30" roughness={0.4} />
        </mesh>
        <mesh position={[0.08, 0.035, 0]} rotation-z={0.6}>
          <cylinderGeometry args={[0.002, 0.002, 0.05, 6]} />
          {metal}
        </mesh>
      </Hoverable>
    </group>
  );
}

// White drawer cabinet with the bunny lamp. Every drawer opens and shuts on click;
// the top one holds the résumé and opens the contact panel with it.
function Cabinet() {
  const drawer = useRef();
  const bunny = useRef();
  const focus = useStudio((s) => s.focus);
  const open = focus === 'contact';
  useFrame((s, dt) => {
    if (drawer.current) easing.damp(drawer.current.position, 'z', open ? 0.34 : 0, 0.3, dt);
    if (bunny.current) bunny.current.intensity = 1.1 * ambient.cur.lamp;
  });
  const toggle = () => useStudio.getState().setFocus(open ? null : 'contact');
  const w = 0.78, h = 0.74, d = 0.6;
  const white = <meshPhysicalMaterial color="#f2eeea" roughness={0.4} clearcoat={0.4} />;
  return (
    <group position={[3.05, 0, -3.15]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {white}
      </mesh>
      <Drawer position={[0, 0.13, d / 2 + 0.006]} w={w - 0.04} h={0.2} depth={0.5} color="#f2eeea" />
      <Drawer position={[0, 0.36, d / 2 + 0.006]} w={w - 0.04} h={0.2} depth={0.5} color="#f2eeea" />
      <Hoverable id="drawer" onClick={toggle}>
        <group ref={drawer}>
          <mesh position={[0, 0.6, d / 2 + 0.006]} castShadow>
            <boxGeometry args={[w - 0.04, 0.2, 0.012]} />
            {white}
          </mesh>
          <mesh position={[0, 0.66, d / 2 + 0.016]}>
            <boxGeometry args={[0.2, 0.012, 0.012]} />
            <meshStandardMaterial color="#c9a66b" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.53, d / 2 - 0.25]}>
            <boxGeometry args={[w - 0.08, 0.02, 0.48]} />
            <meshStandardMaterial color="#e4ded8" roughness={0.7} />
          </mesh>
          <mesh position={[-0.05, 0.545, d / 2 - 0.2]} rotation={[-Math.PI / 2, 0, 0.08]}>
            <planeGeometry args={[0.24, 0.32]} />
            <meshStandardMaterial map={resumePaper()} roughness={0.9} />
          </mesh>
        </group>
      </Hoverable>
      {/* bunny lamp */}
      <Hoverable id="bunny" position={[0.22, h, 0.05]}>
        <mesh position={[0, 0.11, 0]} scale={[0.1, 0.11, 0.09]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshStandardMaterial color="#fff3e6" emissive="#ffc890" emissiveIntensity={0.45} roughness={0.8} />
        </mesh>
        {[-0.04, 0.04].map((x) => (
          <mesh key={x} position={[x, 0.24, 0]} rotation-z={x * -4} scale={[0.025, 0.07, 0.02]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#fff3e6" emissive="#ffc890" emissiveIntensity={0.4} roughness={0.8} />
          </mesh>
        ))}
        {[-0.03, 0.03].map((x) => (
          <mesh key={'e' + x} position={[x, 0.13, 0.085]}>
            <sphereGeometry args={[0.008, 10, 8]} />
            <meshBasicMaterial color="#2a1d1d" />
          </mesh>
        ))}
        <pointLight ref={bunny} position={[0, 0.12, 0.15]} color="#ffbe7d" intensity={1.2} distance={2.2} decay={2} />
      </Hoverable>
    </group>
  );
}

export default function Desk() {
  const setFocus = useStudio((s) => s.setFocus);
  const proj = useMemo(() => projectsScreen(projects), []);
  const deskMat = <meshPhysicalMaterial map={walnut()} color="#a3765a" roughness={0.38} clearcoat={0.35} clearcoatRoughness={0.4} />;
  const openProjects = (e) => {
    e?.stopPropagation?.();
    setFocus('projects');
  };
  return (
    <group>
      {/* walnut desk */}
      <mesh position={[dx, TOP - 0.02, dz]} castShadow receiveShadow>
        <boxGeometry args={[DESK.x1 - DESK.x0, 0.04, DESK.z1 - DESK.z0]} />
        {deskMat}
      </mesh>
      {[DESK.x0 + 0.04, DESK.x1 - 0.04].map((x) => (
        <mesh key={x} position={[x, (TOP - 0.04) / 2, dz]} castShadow>
          <boxGeometry args={[0.04, TOP - 0.04, DESK.z1 - DESK.z0 - 0.08]} />
          <meshStandardMaterial color="#2a2128" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[dx, TOP - 0.12, DESK.z0 + 0.08]}>
        <boxGeometry args={[DESK.x1 - DESK.x0 - 0.1, 0.16, 0.02]} />
        <meshStandardMaterial color="#2a2128" roughness={0.5} />
      </mesh>

      {/* monitors */}
      <Hoverable id="monitor" focus="projects">
        <Monitor position={[0.55, 1.22, -3.2]} w={1.16} h={0.48} map={proj} onScreen={openProjects} />
      </Hoverable>
      <Monitor position={[-0.4, 1.19, -3.06]} rotationY={0.4} w={0.56} h={0.35} map={vscodeScreen()} glow="#6a8cff" />
      {/* right screen: the formal portfolio website; clicking it opens portfolio.html */}
      <Hoverable id="formal" onClick={() => (window.location.href = './portfolio.html')}>
        <Monitor position={[1.5, 1.19, -3.06]} rotationY={-0.4} w={0.56} h={0.35} map={formalScreen()} glow="#8f7cff" />
      </Hoverable>

      <Keyboard position={[0.5, TOP + 0.011, -2.88]} />
      <RoundedBox args={[0.06, 0.025, 0.1]} radius={0.012} position={[0.92, TOP + 0.012, -2.88]} castShadow>
        <meshStandardMaterial color="#1a1620" roughness={0.4} />
      </RoundedBox>
      <mesh position={[0.9, TOP + 0.001, -2.88]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[0.9, 0.36]} />
        <meshStandardMaterial color="#1d1824" roughness={0.9} />
      </mesh>
      <Headphones position={[-0.68, TOP, -2.9]} />
      <Figure position={[1.12, TOP, -2.93]} />
      <Figure position={[1.3, TOP, -2.97]} hair="#3a2418" outfit="#24486e" />
      <PC position={[2.12, TOP, -3.12]} />
      <SkillTools />

      {/* chair, angled so it doesn't hide the centre screen */}
      <Chair position={[-0.5, 0, -1.95]} rotationY={Math.PI + 0.5} />

      {/* shelves above the desk */}
      <pointLight position={[0.9, 2.3, -2.9]} color="#ffb06b" intensity={1.6} distance={3.2} decay={2} />
      <Shelf x0={0.25} x1={2.65} y={2.95} />
      <Shelf x0={-0.95} x1={2.65} y={2.42} />
      <Shelf x0={-0.95} x1={0.45} y={1.86} />
      <Books x0={0.35} y={2.97} count={8} seed={1} />
      <Books x0={2.0} y={2.97} count={5} seed={4} />
      <Books x0={-0.88} y={1.88} count={5} seed={7} />
      <Succulent position={[-0.38, 1.88, -D + 0.13]} />
      <Succulent position={[-0.18, 1.88, -D + 0.12]} color="#7fb07a" />
      <Succulent position={[0.3, 1.88, -D + 0.13]} color="#5d9466" />
      <Succulent position={[0.42, 2.44, -D + 0.12]} color="#83b27a" />
      <Succulent position={[1.28, 2.44, -D + 0.12]} />
      <Succulent position={[2.08, 2.44, -D + 0.12]} color="#6aa070" />
      <Vine position={[-0.9, 2.42, -D + 0.2]} length={14} phase={0.3} />
      <Vine position={[2.6, 2.42, -D + 0.2]} length={16} phase={1.4} />
      <Vine position={[2.55, 2.95, -D + 0.2]} length={9} phase={2.2} />
      <CounterItems />
      <Cabinet />
    </group>
  );
}
