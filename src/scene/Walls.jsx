import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { certificates, memories } from '../content.js';
import { useStudio } from '../store.js';
import { boardTitle } from './textures.js';
import Hoverable from './Hoverable.jsx';
import { W } from './Room.jsx';

const WALL_PHOTOS = memories.slice(0, 12);

function useSrgb(urls) {
  const tex = useTexture(urls);
  return useMemo(() => {
    tex.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    });
    return tex;
  }, [tex]);
}

function Frame({ tex, w, h, position, rotation = 0, onClick }) {
  // Keep the image's own aspect inside the frame.
  const img = tex.image;
  const aspect = img ? img.width / img.height : 1.4;
  let iw = w - 0.04, ih = iw / aspect;
  if (ih > h - 0.04) {
    ih = h - 0.04;
    iw = ih * aspect;
  }
  return (
    <group position={position} rotation-z={rotation} onClick={onClick}>
      <mesh castShadow>
        <boxGeometry args={[w, h, 0.02]} />
        <meshStandardMaterial color="#2a2130" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.0105]}>
        <planeGeometry args={[w - 0.02, h - 0.02]} />
        <meshStandardMaterial color="#f6f1ea" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[iw, ih]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
    </group>
  );
}

function AchievementsBoard() {
  const tex = useSrgb(certificates.map((c) => c.image));
  const setPick = useStudio((s) => s.setPick);
  const slots = [
    [-0.66, 0.2], [-0.22, 0.2], [0.22, 0.2], [0.66, 0.2],
    [-0.44, -0.27], [0, -0.27], [0.44, -0.27]
  ];
  return (
    <Hoverable id="wall" focus="achievements" position={[W - 0.025, 1.52, -0.85]} rotation-y={-Math.PI / 2}>
      <mesh receiveShadow>
        <boxGeometry args={[1.86, 1.18, 0.02]} />
        <meshPhysicalMaterial color="#e9dfd6" roughness={1} sheen={0.6} sheenColor="#ffffff" />
      </mesh>
      <mesh position={[0, 0.5, 0.012]}>
        <planeGeometry args={[1.0, 0.125]} />
        <meshBasicMaterial map={boardTitle('Moments I earned')} transparent toneMapped={false} color={[0.85, 0.85, 0.85]} />
      </mesh>
      {certificates.map((c, i) => (
        <Frame
          key={c.title}
          tex={tex[i]}
          w={0.4}
          h={0.29}
          position={[slots[i][0], slots[i][1], 0.022]}
          rotation={((i * 7) % 5 - 2) * 0.012}
          onClick={(e) => {
            e.stopPropagation();
            setPick({ image: c.image, title: c.title, sub: `${c.org} · ${c.year}`, file: c.file });
          }}
        />
      ))}
      {/* brass pins */}
      {slots.map(([x, y], i) => (
        <mesh key={i} position={[x, y + 0.15, 0.04]}>
          <sphereGeometry args={[0.01, 10, 8]} />
          <meshStandardMaterial color="#c9a66b" metalness={1} roughness={0.25} />
        </mesh>
      ))}
    </Hoverable>
  );
}

function PhotoWall() {
  const tex = useSrgb(WALL_PHOTOS.map((m) => m.src));
  const setPick = useStudio((s) => s.setPick);
  return (
    <Hoverable id="photos" focus="memories" position={[W - 0.02, 2.02, 1.25]} rotation-y={-Math.PI / 2}>
      {WALL_PHOTOS.map((m, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const x = -0.66 + col * 0.44 + (row % 2) * 0.05;
        const y = 0.36 - row * 0.38;
        const rot = (((i * 37) % 9) - 4) * 0.02;
        const img = tex[i].image;
        const a = img ? img.width / img.height : 1;
        // crop to a square inside the polaroid
        const t = tex[i].clone();
        t.needsUpdate = true;
        if (a > 1) {
          t.repeat.set(1 / a, 1);
          t.offset.set((1 - 1 / a) / 2, 0);
        } else {
          t.repeat.set(1, a);
          t.offset.set(0, (1 - a) / 2);
        }
        return (
          <group
            key={m.src}
            position={[x, y, 0.01]}
            rotation-z={rot}
            onClick={(e) => {
              e.stopPropagation();
              setPick({ image: m.src, title: m.title, sub: m.cat });
            }}
          >
            <mesh castShadow>
              <boxGeometry args={[0.27, 0.32, 0.006]} />
              <meshStandardMaterial color="#fbf8f3" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.022, 0.0035]}>
              <planeGeometry args={[0.235, 0.235]} />
              <meshStandardMaterial map={t} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.17, 0.006]}>
              <boxGeometry args={[0.07, 0.025, 0.002]} />
              <meshStandardMaterial color="#e6c8d6" transparent opacity={0.85} roughness={1} />
            </mesh>
          </group>
        );
      })}
    </Hoverable>
  );
}

export default function Walls() {
  return (
    <group>
      <AchievementsBoard />
      <PhotoWall />
    </group>
  );
}
