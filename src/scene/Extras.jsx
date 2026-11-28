import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { easing } from 'maath';
import { useStudio } from '../store.js';
import Hoverable from './Hoverable.jsx';

// ---------- a drawer front you can click open and shut ----------
export function Drawer({ position, w, h, depth = 0.45, color = '#f1ece7', open: forced, onToggle, id = 'plainDrawer' }) {
  const group = useRef();
  const [own, setOwn] = useState(false);
  const open = forced ?? own;
  useFrame((s, dt) => {
    if (group.current) easing.damp(group.current.position, 'z', open ? depth * 0.7 : 0, 0.25, dt);
  });
  const toggle = () => (onToggle ? onToggle(!open) : setOwn(!open));
  return (
    <group position={position}>
      <Hoverable id={id} onClick={toggle}>
        <group ref={group}>
          <mesh castShadow>
            <boxGeometry args={[w, h, 0.012]} />
            <meshPhysicalMaterial color={color} roughness={0.45} clearcoat={0.3} />
          </mesh>
          <mesh position={[0, h * 0.28, 0.012]}>
            <boxGeometry args={[Math.min(0.2, w * 0.3), 0.012, 0.012]} />
            <meshStandardMaterial color="#c9a66b" metalness={1} roughness={0.25} />
          </mesh>
          {/* the drawer box behind the front */}
          <mesh position={[0, -h * 0.1, -depth / 2]}>
            <boxGeometry args={[w - 0.03, h * 0.75, depth]} />
            <meshStandardMaterial color="#e2dcd5" roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Hoverable>
    </group>
  );
}

// ---------- dreamcatcher by the window ----------
export function Dreamcatcher({ position }) {
  const group = useRef();
  const reduced = useStudio((s) => s.reduced);
  const web = useMemo(() => {
    // a spiral web woven between eight points on the hoop
    const pts = [];
    let r = 0.13;
    for (let i = 0; i < 48; i++) {
      const a = (i / 8) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
      r *= 0.955;
    }
    return pts;
  }, []);
  const strands = [-0.07, 0, 0.07];
  useFrame((s) => {
    if (group.current && !reduced) group.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.7) * 0.04;
  });
  return (
    <Hoverable id="dreamcatcher" position={position}>
      <group ref={group}>
        {/* hanging cord */}
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.002, 0.002, 0.32, 4]} />
          <meshStandardMaterial color="#d9cbb8" />
        </mesh>
        <mesh>
          <torusGeometry args={[0.14, 0.008, 10, 64]} />
          <meshStandardMaterial color="#e8d6c0" roughness={0.8} />
        </mesh>
        <Line points={web} color="#f3ead9" lineWidth={1} transparent opacity={0.9} />
        <mesh>
          <sphereGeometry args={[0.012, 12, 10]} />
          <meshStandardMaterial color="#9a6fd0" roughness={0.3} />
        </mesh>
        {strands.map((x, i) => (
          <group key={x} position={[x, -0.13 + Math.abs(x) * 0.25, 0]}>
            <mesh position={[0, -0.09 - (i === 1 ? 0.04 : 0), 0]}>
              <cylinderGeometry args={[0.0015, 0.0015, 0.18 + (i === 1 ? 0.08 : 0), 4]} />
              <meshStandardMaterial color="#d9cbb8" />
            </mesh>
            <mesh position={[0, -0.08, 0]}>
              <sphereGeometry args={[0.01, 10, 8]} />
              <meshStandardMaterial color={['#c96f9e', '#e7c36a', '#7fa6d8'][i]} roughness={0.3} />
            </mesh>
            {/* feather */}
            <mesh position={[0, -0.24 - (i === 1 ? 0.07 : 0), 0]} scale={[0.022, 0.075, 0.004]}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color={i === 1 ? '#f6f0ff' : '#cdb6ec'} roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>
    </Hoverable>
  );
}

// ---------- stopwatch showing the real time ----------
function useClockFace() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const draw = (d) => {
      const g = c.getContext('2d');
      g.fillStyle = '#fbf7f0';
      g.fillRect(0, 0, 256, 256);
      g.translate(128, 128);
      g.strokeStyle = '#2a2230';
      for (let i = 0; i < 60; i++) {
        g.lineWidth = i % 5 ? 2 : 5;
        const r0 = i % 5 ? 108 : 98;
        const a = (i / 60) * Math.PI * 2;
        g.beginPath();
        g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0);
        g.lineTo(Math.sin(a) * 118, -Math.cos(a) * 118);
        g.stroke();
      }
      const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      g.fillStyle = '#2a2230';
      g.textAlign = 'center';
      g.font = '600 30px Inter, Arial';
      g.fillText(time.toUpperCase(), 0, 52);
      g.font = '500 16px Inter, Arial';
      g.fillStyle = '#8a6aa8';
      g.fillText(d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }), 0, 76);
      const hand = (a, len, w, col) => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-Math.sin(a) * 14, Math.cos(a) * 14);
        g.lineTo(Math.sin(a) * len, -Math.cos(a) * len);
        g.stroke();
      };
      const h = d.getHours() % 12, m = d.getMinutes(), s = d.getSeconds();
      hand(((h + m / 60) / 12) * Math.PI * 2, 58, 7, '#2a2230');
      hand(((m + s / 60) / 60) * Math.PI * 2, 86, 5, '#2a2230');
      hand((s / 60) * Math.PI * 2, 96, 2, '#d0345a');
      g.fillStyle = '#d0345a';
      g.beginPath();
      g.arc(0, 0, 6, 0, Math.PI * 2);
      g.fill();
      g.setTransform(1, 0, 0, 1, 0, 0);
      tex.needsUpdate = true;
    };
    return { tex, draw };
  }, []);
}

export function Stopwatch({ position, rotationY = 0 }) {
  const { tex, draw } = useClockFace();
  const last = useRef(-1);
  useFrame(() => {
    const d = new Date();
    if (d.getSeconds() !== last.current) {
      last.current = d.getSeconds();
      draw(d);
    }
  });
  const steel = <meshStandardMaterial color="#d6d8de" metalness={1} roughness={0.22} />;
  return (
    <Hoverable id="stopwatch" position={position} rotation-y={rotationY}>
      <group position={[0, 0.075, 0]} rotation-x={-0.18}>
        <mesh rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.065, 0.065, 0.028, 48]} />
          {steel}
        </mesh>
        <mesh position={[0, 0, 0.0145]}>
          <circleGeometry args={[0.057, 48]} />
          <meshStandardMaterial map={tex} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <circleGeometry args={[0.058, 48]} />
          <meshPhysicalMaterial transparent opacity={0.12} roughness={0} clearcoat={1} />
        </mesh>
        {/* crown, bow and side pusher */}
        <mesh position={[0, 0.074, 0]}>
          <cylinderGeometry args={[0.009, 0.009, 0.018, 16]} />
          {steel}
        </mesh>
        <mesh position={[0, 0.093, 0]}>
          <torusGeometry args={[0.014, 0.0035, 8, 24]} />
          {steel}
        </mesh>
        <mesh position={[0.05, 0.05, 0]} rotation-z={-0.8}>
          <cylinderGeometry args={[0.006, 0.006, 0.016, 12]} />
          {steel}
        </mesh>
      </group>
      {/* little stand */}
      <mesh position={[0, 0.006, 0.01]}>
        <boxGeometry args={[0.07, 0.012, 0.05]} />
        <meshStandardMaterial color="#3a2a3c" roughness={0.6} />
      </mesh>
    </Hoverable>
  );
}

// ---------- keychain collection on a small pegboard ----------
function Charm({ kind, color }) {
  switch (kind) {
    case 'heart':
      return (
        <group scale={0.022}>
          {[-0.5, 0.5].map((x) => (
            <mesh key={x} position={[x, 0.3, 0]}>
              <sphereGeometry args={[0.62, 16, 12]} />
              <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} />
            </mesh>
          ))}
          <mesh position={[0, -0.25, 0]} rotation-z={Math.PI / 4}>
            <boxGeometry args={[1.05, 1.05, 0.8]} />
            <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} />
          </mesh>
        </group>
      );
    case 'star':
      return (
        <mesh scale={[0.028, 0.028, 0.008]}>
          <octahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} />
        </mesh>
      );
    case 'can':
      return (
        <group>
          <mesh>
            <cylinderGeometry args={[0.012, 0.012, 0.04, 16]} />
            <meshStandardMaterial color="#cfd2d8" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.0122, 0.0122, 0.016, 16]} />
            <meshStandardMaterial color="#c8102e" roughness={0.4} />
          </mesh>
        </group>
      );
    case 'cat':
      return (
        <group>
          <mesh scale={[0.024, 0.021, 0.012]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshPhysicalMaterial color={color} roughness={0.5} sheen={1} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.014, 0.02, 0]} rotation-z={s * -0.3}>
              <coneGeometry args={[0.008, 0.014, 3]} />
              <meshStandardMaterial color={color} roughness={0.6} />
            </mesh>
          ))}
        </group>
      );
    default:
      return (
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.022, 0.022, 0.005, 24]} />
          <meshPhysicalMaterial color={color} roughness={0.15} clearcoat={1} transparent opacity={0.85} />
        </mesh>
      );
  }
}

const CHARMS = [
  ['heart', '#e0446a'],
  ['star', '#f2c14e'],
  ['can', '#c8102e'],
  ['cat', '#f1ece6'],
  ['disc', '#b48cff'],
  ['heart', '#ff9cc9'],
  ['star', '#7fc7d8'],
  ['cat', '#3a312d'],
  ['disc', '#ffb45c']
];

export function Keychains({ position, rotationY = 0 }) {
  const swings = useRef([]);
  const reduced = useStudio((s) => s.reduced);
  useFrame((s) => {
    if (reduced) return;
    swings.current.forEach((g, i) => g && (g.rotation.z = Math.sin(s.clock.elapsedTime * 1.1 + i * 1.7) * 0.06));
  });
  return (
    <Hoverable id="keychains" position={position} rotation-y={rotationY}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.34, 0.02]} />
        <meshStandardMaterial color="#e7d8c6" roughness={0.8} />
      </mesh>
      {CHARMS.map(([kind, color], i) => {
        const x = -0.32 + i * 0.08;
        return (
          <group key={i} position={[x, 0.12, 0.02]}>
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.004, 0.004, 0.03, 6]} />
              <meshStandardMaterial color="#c9a66b" metalness={1} roughness={0.3} />
            </mesh>
            <group ref={(g) => (swings.current[i] = g)} position={[0, 0, 0.012]}>
              <mesh position={[0, -0.018, 0]}>
                <torusGeometry args={[0.012, 0.0022, 8, 20]} />
                <meshStandardMaterial color="#d6d8de" metalness={1} roughness={0.2} />
              </mesh>
              <mesh position={[0, -0.05, 0]}>
                <cylinderGeometry args={[0.0015, 0.0015, 0.04, 4]} />
                <meshStandardMaterial color="#d6d8de" metalness={1} roughness={0.2} />
              </mesh>
              <group position={[0, -0.095 - (i % 3) * 0.02, 0]}>
                <Charm kind={kind} color={color} />
              </group>
            </group>
          </group>
        );
      })}
    </Hoverable>
  );
}

// ---------- original anime-style posters (drawn here, not copied from any series) ----------
function posterTexture(kind) {
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 850;
  const g = c.getContext('2d');
  const W = c.width, H = c.height;
  if (kind === 'dream') {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#2b1d5c');
    sky.addColorStop(0.55, '#c95c8e');
    sky.addColorStop(1, '#ffb38a');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,240,220,0.95)';
    g.beginPath();
    g.arc(W * 0.62, H * 0.36, 120, 0, Math.PI * 2);
    g.fill();
    // rooftop and a girl with long hair watching the moon
    g.fillStyle = '#1b1230';
    g.fillRect(0, H * 0.78, W, H * 0.22);
    g.beginPath();
    g.moveTo(170, H * 0.78);
    g.quadraticCurveTo(160, 520, 200, 500);
    g.quadraticCurveTo(232, 470, 250, 505);
    g.quadraticCurveTo(300, 600, 290, H * 0.78);
    g.fill();
    g.beginPath();
    g.arc(222, 478, 30, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(205, 470);
    g.quadraticCurveTo(170, 560, 150, 640);
    g.quadraticCurveTo(200, 600, 230, 520);
    g.fill();
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(255,190,215,0.85)';
      g.beginPath();
      g.ellipse((i * 137) % W, (i * 89) % (H * 0.75), 7, 4, i, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#fff4f8';
    g.font = '700 64px "Yu Gothic", "Meiryo", sans-serif';
    ['夢', 'を', '追', 'う'].forEach((ch, i) => g.fillText(ch, 40, 110 + i * 76));
    g.font = '600 26px Inter, Arial';
    g.fillText('CHASE THE DREAM', 300, H - 60);
  } else {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#1a2160');
    sky.addColorStop(1, '#5a3f9e');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(255,255,255,${0.3 + ((i * 37) % 10) / 14})`;
      g.fillRect((i * 173) % W, (i * 97) % (H * 0.6), 2, 2);
    }
    // neon city
    for (let i = 0; i < 12; i++) {
      const bw = 40 + ((i * 31) % 40), bh = 180 + ((i * 53) % 260), x = i * 52 - 10;
      g.fillStyle = i % 2 ? '#191436' : '#221a48';
      g.fillRect(x, H - bh, bw, bh);
      for (let k = 0; k < 18; k++) {
        if ((i * 7 + k * 3) % 4) continue;
        g.fillStyle = ['#ff7cc8', '#7fe0ff', '#ffd27a'][k % 3];
        g.fillRect(x + 6 + (k % 3) * 11, H - bh + 14 + Math.floor(k / 3) * 22, 6, 9);
      }
    }
    // a cat silhouette on the ledge looking at the stars
    g.fillStyle = '#05040c';
    g.fillRect(0, H - 150, W, 150);
    g.beginPath();
    g.ellipse(430, H - 175, 46, 34, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(462, H - 222, 24, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(448, H - 238);
    g.lineTo(452, H - 266);
    g.lineTo(466, H - 242);
    g.moveTo(470, H - 240);
    g.lineTo(484, H - 262);
    g.lineTo(484, H - 232);
    g.fill();
    g.strokeStyle = '#05040c';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(390, H - 160);
    g.quadraticCurveTo(340, H - 150, 360, H - 210);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = '700 72px "Yu Gothic", "Meiryo", sans-serif';
    g.fillText('星空', 40, 120);
    g.font = '600 24px Inter, Arial';
    g.fillStyle = '#7fe0ff';
    g.fillText('STARRY NIGHT · EP. 01', 44, 160);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function AnimePosters({ position, rotationY = 0 }) {
  const textures = useMemo(() => [posterTexture('dream'), posterTexture('stars')], []);
  return (
    <Hoverable id="posters" position={position} rotation-y={rotationY}>
      {textures.map((t, i) => (
        <group key={i} position={[i * 0.7 - 0.35, i ? -0.06 : 0.04, 0]} rotation-z={i ? 0.02 : -0.015}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.8, 0.012]} />
            <meshStandardMaterial color="#141018" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.007]}>
            <planeGeometry args={[0.54, 0.76]} />
            <meshStandardMaterial map={t} roughness={0.45} emissive="#ffffff" emissiveMap={t} emissiveIntensity={0.55} />
          </mesh>
        </group>
      ))}
    </Hoverable>
  );
}
