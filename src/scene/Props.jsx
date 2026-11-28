import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { cokeLabel, plaque, bookSpine } from './textures.js';
import { useStudio } from '../store.js';
import Hoverable from './Hoverable.jsx';

function Candle({ position, h = 0.08 }) {
  const flame = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const f = 1 + Math.sin(t * 13 + position[0] * 9) * 0.08 + Math.sin(t * 7.3) * 0.06;
    if (flame.current) flame.current.scale.set(0.009, 0.022 * f, 0.009);
  });
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[0.04, 0.04, h, 28, 1, true]} />
        <meshStandardMaterial color="#f1e6dc" roughness={0.15} transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, h * 0.4, 0]}>
        <cylinderGeometry args={[0.034, 0.034, h * 0.75, 24]} />
        <meshStandardMaterial color="#f7efe4" emissive="#ffb066" emissiveIntensity={0.25} roughness={0.6} />
      </mesh>
      <mesh ref={flame} position={[0, h * 0.8 + 0.02, 0]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshBasicMaterial color={[4, 2.4, 0.9]} toneMapped={false} />
      </mesh>
    </group>
  );
}

const STACK = [
  ['Marketing', '#2b2230'],
  ['Entrepreneurship', '#3a2c40'],
  ['Tech & Innovation', '#24202c'],
  ['Psychology', '#3b2a37'],
  ['Product Design', '#2e2635']
];

function BookStack({ position }) {
  return (
    <Hoverable id="books" position={position} rotation-y={0.25}>
      {STACK.map(([t, c], i) => (
        <mesh key={t} position={[(i % 2) * 0.01, 0.022 + i * 0.044, 0]} rotation-y={(i % 3) * 0.04} castShadow>
          <boxGeometry args={[0.36, 0.042, 0.26]} />
          {/* spine faces the room (+z face is index 4) */}
          {[0, 1, 2, 3, 4, 5].map((f) => (
            <meshStandardMaterial key={f} attach={`material-${f}`} color={f === 4 ? '#ffffff' : c} map={f === 4 ? bookSpine(t, c) : null} roughness={0.7} />
          ))}
        </mesh>
      ))}
    </Hoverable>
  );
}

function DietCoke({ position }) {
  const steel = <meshStandardMaterial color="#d7d9de" metalness={0.85} roughness={0.22} />;
  return (
    <Hoverable id="dietCoke" position={position} rotation-y={-1.25} scale={1.15}>
      {/* body with the label */}
      <mesh position={[0, 0.056, 0]} castShadow>
        <cylinderGeometry args={[0.033, 0.033, 0.1, 48]} />
        <meshPhysicalMaterial map={cokeLabel()} metalness={0.45} roughness={0.24} clearcoat={0.8} clearcoatRoughness={0.15} />
      </mesh>
      {/* tapered shoulder, rim and lid with the pull tab */}
      <mesh position={[0, 0.114, 0]}>
        <cylinderGeometry args={[0.0275, 0.033, 0.016, 48]} />
        {steel}
      </mesh>
      <mesh position={[0, 0.123, 0]}>
        <torusGeometry args={[0.027, 0.0025, 8, 40]} />
        {steel}
      </mesh>
      <mesh position={[0, 0.121, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.026, 40]} />
        <meshStandardMaterial color="#c3c6cc" metalness={0.9} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.006, 0.1225, 0]} rotation-x={-Math.PI / 2} scale={[1.4, 1, 1]}>
        <ringGeometry args={[0.004, 0.0085, 20]} />
        <meshStandardMaterial color="#b9bcc3" metalness={1} roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      {/* base */}
      <mesh position={[0, 0.003, 0]}>
        <cylinderGeometry args={[0.033, 0.029, 0.006, 48]} />
        {steel}
      </mesh>
    </Hoverable>
  );
}

function CoffeeTable({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.035, 64]} />
        <meshPhysicalMaterial color="#efe9ee" roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      {/* marble veins as a faint second layer */}
      <mesh position={[0, 0.4385, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.15, 0.6, 64, 1, 0.4, 1.4]} />
        <meshBasicMaterial color="#c9b9c8" transparent opacity={0.14} />
      </mesh>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.12, 0.4, 32]} />
        <meshStandardMaterial color="#c3a06a" metalness={1} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[0.32, 0.34, 0.02, 48]} />
        <meshStandardMaterial color="#c3a06a" metalness={1} roughness={0.3} />
      </mesh>
      <BookStack position={[-0.2, 0.44, 0.1]} />
      <Candle position={[0.1, 0.44, -0.18]} />
      <Candle position={[0.3, 0.44, -0.02]} h={0.06} />
      <pointLight position={[0.2, 0.62, -0.1]} color="#ffa04d" intensity={0.9} distance={1.8} decay={2} />
    </group>
  );
}

// Grandma's red POST box savings bank. Click it to drop a coin in.
function PostboxBank({ position }) {
  const coin = useRef();
  const dropAt = useRef(-10);
  const coins = useStudio((s) => s.coins);
  const last = useRef(coins);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (coins !== last.current) {
      last.current = coins;
      dropAt.current = t;
    }
    const k = (t - dropAt.current) / 0.9;
    if (!coin.current) return;
    coin.current.visible = k >= 0 && k < 1;
    if (coin.current.visible) {
      // the coin hops up, spins, then slips into the slot
      const y = 0.62 + Math.sin(Math.min(1, k * 1.6) * Math.PI) * 0.12 - Math.max(0, k - 0.62) * 0.35;
      coin.current.position.set(0, y, 0.13);
      coin.current.rotation.set(0, k * 10, 0);
    }
  });
  const red = <meshPhysicalMaterial color="#c3141f" roughness={0.3} clearcoat={0.9} clearcoatRoughness={0.1} />;
  return (
    <group position={position}>
      <Hoverable id="bank" onClick={() => useStudio.getState().dropCoin()}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.135, 0.4, 48]} />
          {red}
        </mesh>
        <mesh position={[0, 0.4, 0]} castShadow>
          <sphereGeometry args={[0.13, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          {red}
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.142, 0.142, 0.03, 48]} />
          {red}
        </mesh>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.03, 48]} />
          {red}
        </mesh>
        {/* coin slot */}
        <mesh position={[0, 0.33, 0.128]}>
          <boxGeometry args={[0.1, 0.014, 0.01]} />
          <meshStandardMaterial color="#120a0c" />
        </mesh>
        {/* plaque: Grandma's Lesson */}
        <mesh position={[0, 0.19, 0.137]}>
          <planeGeometry args={[0.17, 0.085]} />
          <meshStandardMaterial map={plaque()} metalness={0.1} roughness={0.45} emissive="#ffffff" emissiveMap={plaque()} emissiveIntensity={0.45} />
        </mesh>
        <mesh ref={coin} visible={false} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.028, 0.028, 0.005, 24]} />
          <meshStandardMaterial color="#f2c14e" metalness={1} roughness={0.2} emissive="#6a4a00" emissiveIntensity={0.4} />
        </mesh>
      </Hoverable>
    </group>
  );
}

function Pouf({ position }) {
  return (
    <mesh position={position} scale={[0.42, 0.22, 0.42]} castShadow receiveShadow>
      <sphereGeometry args={[1, 48, 32]} />
      <meshPhysicalMaterial color="#9a86bd" roughness={1} sheen={1} sheenColor="#e9dcff" sheenRoughness={0.8} />
    </mesh>
  );
}

export default function Props() {
  return (
    <group>
      <CoffeeTable position={[-2.05, 0, 1.15]} />
      {/* Grandma's bank on the white cabinet, beside the bunny lamp */}
      <group scale={0.75}>
        <PostboxBank position={[2.82 / 0.75, 0.74 / 0.75, -3.02 / 0.75]} />
      </group>
      {/* the Diet Coke can lives on the desk */}
      <DietCoke position={[0.05, 0.76, -2.78]} />
      <Pouf position={[3.5, 0.2, 1.0]} />
    </group>
  );
}
