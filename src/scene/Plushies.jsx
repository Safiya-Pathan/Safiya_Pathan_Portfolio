import React from 'react';
import Hoverable from './Hoverable.jsx';

// Soft fabric: high sheen, very rough, like plush.
const Fabric = ({ color, sheen = '#ffffff', emissive }) => (
  <meshPhysicalMaterial color={color} roughness={0.95} sheen={1} sheenColor={sheen} sheenRoughness={0.45} emissive={emissive || '#000000'} emissiveIntensity={emissive ? 0.08 : 0} />
);

const Blob = ({ position, scale, rotation, children, seg = 32 }) => (
  <mesh position={position} scale={scale} rotation={rotation} castShadow receiveShadow>
    <sphereGeometry args={[1, seg, Math.round(seg * 0.75)]} />
    {children}
  </mesh>
);

function Eyes({ y, z, gap = 0.035, r = 0.014 }) {
  return [-gap, gap].map((x) => (
    <group key={x}>
      <mesh position={[x, y, z]}>
        <sphereGeometry args={[r, 16, 12]} />
        <meshPhysicalMaterial color="#0b0a0d" roughness={0.1} clearcoat={1} />
      </mesh>
      <mesh position={[x + r * 0.35, y + r * 0.35, z + r * 0.8]}>
        <sphereGeometry args={[r * 0.28, 8, 6]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  ));
}

function Cheeks({ y, z, gap = 0.06 }) {
  return [-gap, gap].map((x) => (
    <mesh key={x} position={[x, y, z]} scale={[0.018, 0.01, 0.004]}>
      <sphereGeometry args={[1, 12, 8]} />
      <meshBasicMaterial color="#ff8fb0" transparent opacity={0.7} />
    </mesh>
  ));
}

export function Penguin({ body = '#17151b', belly = '#f4f1f4', scarf = '#a58bd6', withScarf = true }) {
  return (
    <group>
      <Blob position={[0, 0.16, 0]} scale={[0.13, 0.16, 0.12]}>
        <Fabric color={body} sheen="#6b6380" />
      </Blob>
      <Blob position={[0, 0.14, 0.045]} scale={[0.1, 0.12, 0.08]}>
        <Fabric color={belly} />
      </Blob>
      <Blob position={[0, 0.215, 0.07]} scale={[0.085, 0.07, 0.055]}>
        <Fabric color={belly} />
      </Blob>
      <Eyes y={0.235} z={0.118} gap={0.032} r={0.013} />
      <mesh position={[0, 0.205, 0.125]} rotation-x={Math.PI / 2} castShadow>
        <coneGeometry args={[0.018, 0.035, 12]} />
        <meshStandardMaterial color="#f29a2e" roughness={0.6} />
      </mesh>
      <Cheeks y={0.205} z={0.112} gap={0.05} />
      {[-1, 1].map((s) => (
        <Blob key={s} position={[s * 0.12, 0.14, 0]} rotation={[0, 0, s * 0.35]} scale={[0.03, 0.09, 0.05]}>
          <Fabric color={body} />
        </Blob>
      ))}
      {[-1, 1].map((s) => (
        <Blob key={'f' + s} position={[s * 0.05, 0.012, 0.06]} scale={[0.04, 0.014, 0.05]}>
          <meshStandardMaterial color="#f29a2e" roughness={0.6} />
        </Blob>
      ))}
      {withScarf && (
        <group>
          <mesh position={[0, 0.175, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.8]} castShadow>
            <torusGeometry args={[0.115, 0.03, 14, 40]} />
            <Fabric color={scarf} sheen="#e7dcff" />
          </mesh>
          <Blob position={[0.06, 0.1, 0.1]} rotation={[0.2, 0, -0.25]} scale={[0.03, 0.07, 0.014]}>
            <Fabric color={scarf} sheen="#e7dcff" />
          </Blob>
        </group>
      )}
    </group>
  );
}

function Snomo() {
  const white = '#f6f2f4';
  const bow = '#1b181e'; // Snomo's bow is black
  return (
    <group>
      <Blob position={[0, 0.13, 0]} scale={[0.13, 0.13, 0.11]}>
        <Fabric color={white} sheen="#ffffff" />
      </Blob>
      <Blob position={[0, 0.29, 0.01]} scale={[0.115, 0.1, 0.1]}>
        <Fabric color={white} sheen="#ffffff" />
      </Blob>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.07, 0.375, 0]} rotation-z={s * -0.35}>
          <mesh castShadow>
            <coneGeometry args={[0.035, 0.07, 16]} />
            <Fabric color={white} />
          </mesh>
          <mesh position={[0, -0.005, 0.012]} scale={[0.6, 0.6, 0.3]}>
            <coneGeometry args={[0.035, 0.06, 16]} />
            <meshStandardMaterial color="#f6b3c8" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <Eyes y={0.3} z={0.1} gap={0.038} r={0.012} />
      <mesh position={[0, 0.28, 0.108]} scale={[0.008, 0.006, 0.004]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color="#f08aa6" />
      </mesh>
      <Cheeks y={0.275} z={0.098} gap={0.06} />
      {/* black bow */}
      <group position={[0, 0.205, 0.095]}>
        {[-1, 1].map((s) => (
          <Blob key={s} position={[s * 0.04, 0, 0]} rotation={[0, 0, s * -0.3]} scale={[0.045, 0.03, 0.015]}>
            <Fabric color={bow} sheen="#5a5560" />
          </Blob>
        ))}
        <Blob position={[0, 0, 0.008]} scale={[0.016, 0.016, 0.014]}>
          <Fabric color={bow} sheen="#5a5560" />
        </Blob>
      </group>
      {[-1, 1].map((s) => (
        <Blob key={'p' + s} position={[s * 0.06, 0.03, 0.08]} scale={[0.035, 0.03, 0.04]}>
          <Fabric color={white} />
        </Blob>
      ))}
    </group>
  );
}

function Amber() {
  return (
    <group>
      <Blob position={[0, 0.14, 0]} scale={[0.15, 0.14, 0.13]}>
        <Fabric color="#f5b13d" sheen="#ffe2a0" />
      </Blob>
      <Blob position={[0.02, 0.285, -0.01]} rotation={[0.3, 0.4, -0.6]} scale={[0.07, 0.012, 0.035]}>
        <Fabric color="#4c8a43" sheen="#a8e09a" />
      </Blob>
      <mesh position={[0, 0.285, 0]}>
        <cylinderGeometry args={[0.006, 0.008, 0.03, 8]} />
        <meshStandardMaterial color="#5b3a22" />
      </mesh>
      <Eyes y={0.17} z={0.125} gap={0.045} r={0.012} />
      <Cheeks y={0.145} z={0.123} gap={0.075} />
      <mesh position={[0, 0.145, 0.128]} rotation-z={Math.PI}>
        <torusGeometry args={[0.014, 0.003, 6, 16, Math.PI]} />
        <meshStandardMaterial color="#3a2210" />
      </mesh>
    </group>
  );
}

export default function Plushies() {
  const shelfY = 2.44;
  const z = -3.36;
  return (
    <group>
      <Hoverable id="muffin" position={[-0.55, shelfY, z]} rotation-y={0.12} scale={1.5}>
        <Penguin />
      </Hoverable>
      <Hoverable id="snomo" position={[-0.05, shelfY, z]} rotation-y={-0.05} scale={1.5}>
        <Snomo />
      </Hoverable>
      <Hoverable id="amber" position={[0.88, shelfY, z]} rotation-y={-0.12} scale={1.45}>
        <Amber />
      </Hoverable>
      {/* Cuddle: the purple penguin plush on the rug */}
      <Hoverable id="cuddle" position={[-1.05, 0.01, 0.75]} rotation-y={0.5} scale={1.6}>
        <Penguin body="#5e3f97" belly="#f3eef8" withScarf={false} />
      </Hoverable>
    </group>
  );
}
