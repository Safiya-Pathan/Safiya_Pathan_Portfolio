import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useStudio } from '../store.js';
import Hoverable from './Hoverable.jsx';

// Mini Meow: a calico curled up asleep. The body is one smooth tube bent along a
// curled spine (thick in the middle, tapering to neck and hips); the tail wraps
// around the front and its tip flicks.

const WHITE = new THREE.Color('#f3eee8');
const ORANGE = new THREE.Color('#cf8442');
const DARK = new THREE.Color('#3a312d');

// Body: a rounded "loaf" bent into a kidney shape, both ends curling toward the front.
function makeBody() {
  const geo = new THREE.SphereGeometry(1, 72, 54);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let px = x * 0.23, py = y * 0.115, pz = z * 0.155;
    pz += 0.1 * (x * x) - 0.03; // curl both ends toward the front
    py += 0.02 * (1 - x * x) * Math.max(0, y); // a soft rise over the back
    if (py < -0.07) py = -0.07 + (py + 0.07) * 0.3; // flat where it rests on the cushion
    pos.setXYZ(i, px, py, pz);
    // calico patches over the back; belly and chest stay white
    const f = Math.sin(x * 3.1 + 1.1) * Math.sin(z * 3.7 + 0.4) + 0.6 * Math.sin(y * 4.3 + x * 2.2 + 2.0);
    const c = WHITE.clone();
    if (y > -0.15 && z < 0.55) {
      if (f > 0.35) c.lerp(ORANGE, Math.min(1, (f - 0.35) * 4));
      else if (f < -0.55) c.lerp(DARK, Math.min(1, (-0.55 - f) * 4));
    }
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

const TAIL_SEG = 40, TAIL_RAD = 12;
const TAIL_BASE = [
  // from the hips, out around the back corner, then along the cushion in front of the body
  [0.2, -0.03, -0.06],
  [0.29, -0.06, 0.03],
  [0.27, -0.075, 0.16],
  [0.15, -0.08, 0.25],
  [0.0, -0.08, 0.28],
  [-0.1, -0.075, 0.25]
];

function tailCurve(flick) {
  return new THREE.CatmullRomCurve3(
    TAIL_BASE.map(([x, y, z], i) => {
      const w = Math.max(0, (i - 3) / 2); // only the last part moves
      return new THREE.Vector3(x - flick * 0.05 * w, y + Math.abs(flick) * 0.05 * w, z + flick * 0.03 * w);
    })
  );
}

function buildTail(geo, curve) {
  const fresh = new THREE.TubeGeometry(curve, TAIL_SEG, 1, TAIL_RAD, false);
  const pos = fresh.attributes.position;
  const p = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= TAIL_SEG; i++) {
    const u = i / TAIL_SEG;
    curve.getPointAt(u, p);
    const r = 0.034 - u * 0.016;
    for (let j = 0; j <= TAIL_RAD; j++) {
      const k = i * (TAIL_RAD + 1) + j;
      v.fromBufferAttribute(pos, k).sub(p).multiplyScalar(r);
      pos.setXYZ(k, p.x + v.x, p.y + v.y, p.z + v.z);
    }
  }
  geo.setAttribute('position', pos);
  geo.setIndex(fresh.index);
  if (!geo.attributes.color) {
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i <= TAIL_SEG; i++) {
      const u = i / TAIL_SEG;
      const c = u > 0.8 ? DARK : Math.floor(u * 6) % 2 ? ORANGE : ORANGE.clone().lerp(DARK, 0.4);
      for (let j = 0; j <= TAIL_RAD; j++) colors.set([c.r, c.g, c.b], (i * (TAIL_RAD + 1) + j) * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  geo.computeVertexNormals();
  return curve.getPointAt(1);
}

const Fur = () => <meshPhysicalMaterial vertexColors roughness={1} sheen={1} sheenColor="#ffffff" sheenRoughness={0.6} />;
const Solid = ({ c }) => <meshPhysicalMaterial color={c} roughness={1} sheen={1} sheenColor="#ffffff" sheenRoughness={0.6} />;

function Ear({ side, color }) {
  return (
    <group position={[side * 0.05, 0.06, -0.01]} rotation={[-0.1, side * 0.2, side * -0.28]}>
      <mesh rotation-y={Math.PI / 6} scale={[1, 1, 0.55]} castShadow>
        <coneGeometry args={[0.042, 0.072, 3]} />
        <Solid c={color} />
      </mesh>
      <mesh position={[0, -0.006, 0.01]} rotation-y={Math.PI / 6} scale={[0.6, 0.72, 0.3]}>
        <coneGeometry args={[0.042, 0.072, 3]} />
        <meshStandardMaterial color="#e9a3ad" roughness={1} />
      </mesh>
    </group>
  );
}

function Head({ headRef, lidsRef, openRef }) {
  return (
    <group ref={headRef}>
      <mesh scale={[0.083, 0.072, 0.078]} castShadow>
        <sphereGeometry args={[1, 40, 30]} />
        <Solid c="#f3eee8" />
      </mesh>
      {/* calico mask over one eye and the crown */}
      <mesh position={[-0.03, 0.03, 0.02]} scale={[0.058, 0.045, 0.06]}>
        <sphereGeometry args={[1, 24, 18]} />
        <Solid c="#cf8442" />
      </mesh>
      <mesh position={[0.035, 0.045, -0.01]} scale={[0.04, 0.032, 0.045]}>
        <sphereGeometry args={[1, 20, 14]} />
        <Solid c="#3a312d" />
      </mesh>
      {/* muzzle and chin */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.019, -0.022, 0.062]} scale={[0.026, 0.021, 0.022]}>
          <sphereGeometry args={[1, 20, 14]} />
          <Solid c="#f7f3ee" />
        </mesh>
      ))}
      <mesh position={[0, -0.04, 0.054]} scale={[0.018, 0.012, 0.016]}>
        <sphereGeometry args={[1, 14, 10]} />
        <Solid c="#f7f3ee" />
      </mesh>
      <mesh position={[0, -0.008, 0.08]} rotation-x={Math.PI} scale={[1, 0.7, 0.6]}>
        <coneGeometry args={[0.009, 0.012, 3]} />
        <meshStandardMaterial color="#e48e9c" roughness={0.7} />
      </mesh>
      <Ear side={-1} color="#cf8442" />
      <Ear side={1} color="#f3eee8" />
      {/* closed, contented eyes */}
      <group ref={lidsRef}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.031, 0.008, 0.071]} rotation={[0, s * 0.35, Math.PI]}>
            <torusGeometry args={[0.012, 0.0022, 6, 18, Math.PI]} />
            <meshBasicMaterial color="#1d1714" />
          </mesh>
        ))}
      </group>
      {/* open eyes, for the occasional peek */}
      <group ref={openRef} visible={false}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.031, 0.008, 0.066]}>
            <mesh scale={[0.012, 0.011, 0.008]}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshPhysicalMaterial color="#a8c44f" roughness={0.1} clearcoat={1} />
            </mesh>
            <mesh position={[0, 0, 0.0075]} scale={[0.003, 0.009, 0.002]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshBasicMaterial color="#0b0a09" />
            </mesh>
          </group>
        ))}
      </group>
      {/* whiskers */}
      {[-1, 1].map((s) =>
        [-0.006, 0, 0.006].map((dy, i) => (
          <mesh key={`${s}${i}`} position={[s * 0.06, -0.022 + dy, 0.062]} rotation={[0, 0, Math.PI / 2 + s * (0.08 - i * 0.08)]}>
            <cylinderGeometry args={[0.0006, 0.0004, 0.07, 4]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
          </mesh>
        ))
      )}
    </group>
  );
}

function Bed() {
  return (
    <group>
      <mesh position={[0, 0.075, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.62]} castShadow receiveShadow>
        <torusGeometry args={[0.38, 0.1, 24, 64]} />
        <meshPhysicalMaterial color="#b7a4cf" roughness={1} sheen={1} sheenColor="#efe6ff" sheenRoughness={0.85} />
      </mesh>
      <mesh position={[0, 0.07, 0]} scale={[0.4, 0.045, 0.4]} receiveShadow>
        <sphereGeometry args={[1, 40, 20]} />
        <meshPhysicalMaterial color="#c9b8dc" roughness={1} sheen={1} sheenColor="#efe6ff" sheenRoughness={0.85} />
      </mesh>
    </group>
  );
}

// Niggen: Mini's stick toy with a black pom.
function Niggen() {
  return (
    <Hoverable id="niggen" position={[0.62, 0.03, 0.42]} rotation-y={-0.3}>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.34, 16]} />
        <meshPhysicalMaterial color="#f3efe8" roughness={0.4} clearcoat={0.4} />
      </mesh>
      {[-0.05, 0.03].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.0225, 0.0225, 0.012, 16]} />
          <meshStandardMaterial color="#2a2230" />
        </mesh>
      ))}
      <group position={[0.22, 0.01, 0]}>
        {Array.from({ length: 22 }, (_, i) => (
          <mesh key={i} position={[0.03 + Math.cos(i * 2.4) * 0.025, Math.sin(i * 1.7) * 0.03, Math.sin(i * 2.4) * 0.03]} rotation={[i, i * 0.7, i * 1.3]} scale={[0.05, 0.006, 0.012]}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color="#0d0b0f" roughness={0.9} />
          </mesh>
        ))}
      </group>
    </Hoverable>
  );
}

export default function Cat() {
  const body = useRef();
  const head = useRef();
  const lids = useRef();
  const open = useRef();
  const paws = useRef();
  const tailTip = useRef();
  const reduced = useStudio((s) => s.reduced);
  const bodyGeo = useMemo(makeBody, []);
  const tailGeo = useMemo(() => new THREE.BufferGeometry(), []);
  const plan = useRef({ next: 6, mode: 'sleep', t0: 0 });
  const Y = 0.2; // body centre height, resting on the cushion

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const p = plan.current;
    if (!reduced && t > p.next && p.mode === 'sleep') {
      p.mode = Math.random() < 0.6 ? 'look' : 'stretch';
      p.t0 = t;
    }
    const since = t - p.t0;
    const dur = p.mode === 'look' ? 4.2 : 3.2;
    if (p.mode !== 'sleep' && since > dur) {
      p.mode = 'sleep';
      p.next = t + 9 + Math.random() * 7;
    }
    const env = p.mode === 'sleep' ? 0 : Math.sin(Math.min(1, since / dur) * Math.PI);

    const b = Math.sin(t * 1.7);
    if (body.current) body.current.scale.set(1 + b * 0.01, 1 + b * 0.04, 1 + b * 0.012);

    // head rests on the paws, cheek down; now and then it lifts and looks around
    if (head.current) {
      const look = p.mode === 'look' ? env : 0;
      head.current.position.set(-0.2, Y + 0.035 + 0.05 * look, 0.1 + 0.01 * look);
      head.current.rotation.set(0.25 - 0.3 * look, -0.55 + 0.6 * look + Math.sin(t * 0.3) * 0.02, 0.38 - 0.35 * look);
    }
    const eyesOpen = p.mode === 'look' && since > 0.6 && since < dur - 0.6 && Math.abs(since - dur / 2) > 0.09;
    if (open.current) open.current.visible = eyesOpen;
    if (lids.current) lids.current.visible = !eyesOpen;

    if (paws.current) paws.current.position.z = p.mode === 'stretch' ? env * 0.07 : 0;

    const flick = reduced ? 0 : Math.sin(t * 2.2) * 0.5 + (p.mode === 'stretch' ? env : 0);
    const tip = buildTail(tailGeo, tailCurve(flick));
    if (tailTip.current) tailTip.current.position.copy(tip);
  });

  return (
    <group position={[1.85, 0, -0.2]} rotation-y={-0.25} scale={1.25}>
      <Bed />
      <Hoverable id="miniMeow">
        <mesh ref={body} geometry={bodyGeo} position={[0.02, Y, -0.02]} castShadow receiveShadow>
          <Fur />
        </mesh>
        <group position={[0.02, Y, -0.02]}>
          <mesh geometry={tailGeo} castShadow frustumCulled={false}>
            <Fur />
          </mesh>
          <mesh ref={tailTip} scale={0.018} frustumCulled={false}>
            <sphereGeometry args={[1, 12, 10]} />
            <Solid c="#3a312d" />
          </mesh>
        </group>
        {/* front paws tucked under the chin */}
        <group ref={paws}>
          {[0, 1].map((i) => (
            <mesh key={i} position={[-0.15 + i * 0.06, Y - 0.055, 0.17 - i * 0.01]} rotation-y={0.25} scale={[0.03, 0.024, 0.05]} castShadow>
              <sphereGeometry args={[1, 18, 14]} />
              <Solid c="#f7f3ee" />
            </mesh>
          ))}
        </group>
        <Head headRef={head} lidsRef={lids} openRef={open} />
      </Hoverable>
      <Niggen />
    </group>
  );
}
