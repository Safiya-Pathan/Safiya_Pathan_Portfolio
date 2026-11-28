import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { concrete, oakFloor, neon, whiteboard } from './textures.js';
import { ambient } from './ambient.js';
import { useStudio } from '../store.js';
import Hoverable from './Hoverable.jsx';
import { Drawer, Dreamcatcher, Stopwatch, Keychains, AnimePosters } from './Extras.jsx';

// Room bounds: floor y=0, back wall z=-3.5, left wall x=-4.5, right wall x=4.5, ceiling y=3.4.
export const W = 4.5;
export const D = 3.5;
export const H = 3.4;
// Big gridded window on the left half of the back wall (see the reference picture).
export const WIN = { x0: -4.4, x1: -1.3, y0: 0.95, y1: 3.3 };

const NOISE = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
`;
const VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

function Sky() {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTop: { value: new THREE.Color() },
      uHor: { value: new THREE.Color() },
      uGlow: { value: new THREE.Color() },
      uTint: { value: new THREE.Color() },
      uGlowAmt: { value: 0 },
      uCity: { value: 0 },
      uStars: { value: 0 },
      uClouds: { value: 0 },
      uRain: { value: 0 },
      uSun: { value: 0 },
      uSunY: { value: 0.33 }
    }),
    []
  );
  useFrame((s) => {
    const c = ambient.cur;
    uniforms.uSun.value = c.sunDisc * c.sunVis;
    uniforms.uSunY.value = c.sunY;
    uniforms.uTime.value = s.clock.elapsedTime;
    uniforms.uTop.value.copy(c.top);
    uniforms.uHor.value.copy(c.hor);
    uniforms.uGlow.value.copy(c.glow);
    uniforms.uTint.value.copy(c.tint);
    uniforms.uGlowAmt.value = c.glowAmt;
    uniforms.uCity.value = c.city;
    uniforms.uStars.value = c.stars;
    uniforms.uClouds.value = c.clouds;
    uniforms.uRain.value = c.rain;
  });
  return (
    <mesh position={[-2.4, 2.4, -12]}>
      <planeGeometry args={[20, 11]} />
      <shaderMaterial
        uniforms={uniforms}
        toneMapped={false}
        vertexShader={VERT}
        fragmentShader={`
          uniform float uTime, uGlowAmt, uCity, uStars, uClouds, uRain, uSun, uSunY;
          uniform vec3 uTop, uHor, uGlow, uTint;
          varying vec2 vUv;
          ${NOISE}
          void main(){
            vec2 uv=vUv;
            vec3 col=mix(uHor, uTop, smoothstep(.25,.92,uv.y));
            col+=uGlow*exp(-length((uv-vec2(.42,.36))*vec2(1.2,2.6))*5.)*uGlowAmt;
            vec2 sg=uv*vec2(160.,90.);
            float st=step(.996,hash(floor(sg)))*smoothstep(.35,.0,length(fract(sg)-.5));
            col+=vec3(st)*uStars*smoothstep(.4,.8,uv.y)*(.6+.4*sin(uTime*2.+hash(floor(sg))*20.));
            float c=fbm(vec2(uv.x*3.+uTime*.007, uv.y*6.5));
            c=smoothstep(.62-uClouds*.3,.9,c)*smoothstep(.35,.95,uv.y);
            vec3 cloudCol=mix(uHor*1.05, uTop*1.6+.04, .5)*uTint;
            col=mix(col, cloudCol, c*(.35+uClouds*.45));
            col*=mix(vec3(1.), uTint, .35);
            float lum=dot(uTop,vec3(.33));
            for(int L=0; L<2; L++){
              float fl=float(L);
              float x=uv.x*(30.+fl*26.)+fl*7.3; float id=floor(x);
              float h=.2+hash(vec2(id,1.+fl))*(.28-fl*.08) + step(.84,hash(vec2(id,3.+fl)))*(.22-fl*.08);
              if(uv.y<h){
                col=mix(uHor,uTop,.6)*(.42-fl*.08)+lum*.05;
                vec2 w=vec2(fract(x)*6., uv.y*(120.-fl*30.)); vec2 wi=floor(w);
                float lit=step(1.-uCity*.55, hash(wi+id*7.13+fl));
                float win=step(.3,fract(w.x))*step(.42,fract(w.y))*step(.08,fract(x))*step(fract(x),.92);
                col+=vec3(1.,.74,.46)*lit*win*(.15+uCity*.85)*(1.-fl*.3);
              }
            }
            float r=hash(vec2(floor(uv.x*240.), floor(uv.y*16.-uTime*10.)));
            col+=step(.982,r)*.06*uRain;
            gl_FragColor=vec4(col*.66,1.);
          }`}
      />
    </mesh>
  );
}

function RainGlass() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uRain: { value: 0 } }), []);
  useFrame((s) => {
    uniforms.uTime.value = s.clock.elapsedTime;
    uniforms.uRain.value = ambient.cur.rain;
  });
  return (
    <mesh position={[(WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, -D + 0.02]} renderOrder={2}>
      <planeGeometry args={[WIN.x1 - WIN.x0, WIN.y1 - WIN.y0]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={VERT}
        fragmentShader={`
          uniform float uTime, uRain; varying vec2 vUv;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float streaks(vec2 uv, float t, float cols, float speed){
            uv.x*=cols; float id=floor(uv.x);
            float sp=speed*(.5+hash(vec2(id,2.)));
            float y=fract(uv.y*.9 + t*sp + hash(vec2(id,9.))*10.);
            float drop=smoothstep(0.,.015,y)*smoothstep(.16,0.,y);
            float lane=smoothstep(.12,0.,abs(fract(uv.x)-.5-sin(uv.y*9.+id)*.06));
            return drop*lane;
          }
          void main(){
            float a=streaks(vUv,uTime,42.,.35)*.5 + streaks(vUv+.37,uTime,66.,.22)*.35;
            vec2 g=vUv*vec2(80.,60.); vec2 gi=floor(g);
            a+=step(.93,hash(gi))*smoothstep(.35,.0,length(fract(g)-.5))*.35;
            gl_FragColor=vec4(vec3(.9,.86,1.), a*.6*uRain + .025);
          }`}
      />
    </mesh>
  );
}

// Rain, snow, spring petals or autumn leaves falling outside the window.
const WEATHER_N = 240;
function Weather() {
  const mesh = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () => Array.from({ length: WEATHER_N }, () => ({ x: Math.random(), z: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 0.8, ph: Math.random() * 6.28 })),
    []
  );
  useFrame((st, dt) => {
    const m = mesh.current;
    if (!m) return;
    const c = ambient.cur;
    const kind = c.rain > 0.5 ? 'rain' : c.snow > 0.5 ? 'snow' : c.petals > 0.5 ? 'petals' : c.leaves > 0.5 ? 'leaves' : null;
    m.visible = !!kind;
    if (!kind) return;
    const speed = { rain: 5.5, snow: 0.35, petals: 0.45, leaves: 0.6 }[kind];
    m.material.color.set({ rain: '#c9cfe8', snow: '#ffffff', petals: '#ff8fbf', leaves: '#e0873a' }[kind]);
    const t = st.clock.elapsedTime;
    seeds.forEach((p, i) => {
      p.y -= dt * speed * p.s * 0.25;
      if (p.y < 0) p.y += 1;
      const sway = kind === 'rain' ? 0 : Math.sin(t * 0.9 + p.ph) * 0.15;
      dummy.position.set(WIN.x0 - 0.3 + p.x * (WIN.x1 - WIN.x0 + 0.6) + sway, p.y * 4.2, -D - 0.25 - p.z * 3.5);
      if (kind === 'rain') {
        dummy.rotation.set(0, 0, 0.08);
        dummy.scale.set(0.004, 0.16, 0.004);
      } else if (kind === 'snow') {
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.014 * p.s);
      } else {
        dummy.rotation.set(t * p.s + p.ph, t * 0.7 * p.s, p.ph);
        dummy.scale.set(0.03 * p.s, 0.004, 0.02 * p.s);
      }
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[null, null, WEATHER_N]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 4]} />
      <meshBasicMaterial transparent opacity={0.8} />
    </instancedMesh>
  );
}

function Curtain({ x, width = 0.55, phase = 0 }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(width, 3.1, 40, 8), [width]);
  const base = useMemo(() => geo.attributes.position.array.slice(), [geo]);
  const reduced = useStudio((s) => s.reduced);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const px = base[i * 3], py = base[i * 3 + 1];
      const lower = (1.55 - py) / 3.1;
      const sway = reduced ? 0 : Math.sin(t * 0.7 + phase + px * 3) * 0.05 * lower * lower;
      p.setZ(i, Math.sin(px * 34) * 0.035 + sway);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <mesh geometry={geo} position={[x, 1.75, -D + 0.16]} castShadow>
      <meshPhysicalMaterial color="#efe2f2" roughness={0.9} sheen={1} sheenColor="#fff4ff" sheenRoughness={0.5} side={THREE.DoubleSide} transparent opacity={0.85} />
    </mesh>
  );
}

function BackWall({ wall }) {
  const pieces = [
    // [width, height, cx, cy]
    [WIN.x0 + W, H, (-W + WIN.x0) / 2, H / 2],
    [W - WIN.x1, H, (WIN.x1 + W) / 2, H / 2],
    [WIN.x1 - WIN.x0, WIN.y0, (WIN.x0 + WIN.x1) / 2, WIN.y0 / 2],
    [WIN.x1 - WIN.x0, H - WIN.y1, (WIN.x0 + WIN.x1) / 2, (WIN.y1 + H) / 2]
  ];
  const frame = <meshStandardMaterial color="#17131c" metalness={0.7} roughness={0.32} />;
  const cols = 5, rows = 4;
  const xs = Array.from({ length: cols + 1 }, (_, i) => WIN.x0 + ((WIN.x1 - WIN.x0) * i) / cols);
  const ys = Array.from({ length: rows + 1 }, (_, i) => WIN.y0 + ((WIN.y1 - WIN.y0) * i) / rows);
  const xc = (WIN.x0 + WIN.x1) / 2, yc = (WIN.y0 + WIN.y1) / 2;
  return (
    <group>
      {pieces.map(([w, h, x, y], i) => (
        <mesh key={i} position={[x, y, -D]} receiveShadow>
          <planeGeometry args={[w, h]} />
          {wall}
        </mesh>
      ))}
      {xs.map((x, i) => (
        <mesh key={'v' + i} position={[x, yc, -D + 0.03]} castShadow>
          <boxGeometry args={[i === 0 || i === cols ? 0.07 : 0.035, WIN.y1 - WIN.y0, 0.05]} />
          {frame}
        </mesh>
      ))}
      {ys.map((y, i) => (
        <mesh key={'h' + i} position={[xc, y, -D + 0.03]} castShadow>
          <boxGeometry args={[WIN.x1 - WIN.x0, i === 0 || i === rows ? 0.07 : 0.035, 0.05]} />
          {frame}
        </mesh>
      ))}
    </group>
  );
}

// A clean pot: a turned shape with a lip and an open top, with soil set just below the rim.
function usePot() {
  return useMemo(() => {
    const pts = [[0.0, 0.0], [0.125, 0.0], [0.135, 0.02], [0.16, 0.27], [0.172, 0.3], [0.172, 0.32], [0.158, 0.32], [0.148, 0.29]].map(
      ([x, y]) => new THREE.Vector2(x, y)
    );
    return new THREE.LatheGeometry(pts, 48);
  }, []);
}

// Snake-plant style: tall, tidy blades in an even rosette.
export function Plant({ position, scale = 1, leaves = 14, potColor = '#efe9e3', phase = 0 }) {
  const group = useRef();
  const reduced = useStudio((s) => s.reduced);
  const pot = usePot();
  const blades = useMemo(
    () =>
      Array.from({ length: leaves }, (_, i) => {
        const ring = i / leaves;
        return { a: i * 2.39996, r: 0.02 + ring * 0.08, tilt: 0.06 + ring * 0.26, h: 0.62 - ring * 0.28 + ((i * 7) % 3) * 0.03 };
      }),
    [leaves]
  );
  useFrame((s) => {
    if (!group.current || reduced) return;
    group.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.6 + phase) * 0.015;
  });
  return (
    <group position={position} scale={scale}>
      <mesh geometry={pot} castShadow receiveShadow>
        <meshPhysicalMaterial color={potColor} roughness={0.35} clearcoat={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.285, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.15, 40]} />
        <meshStandardMaterial color="#2a1d15" roughness={1} />
      </mesh>
      <group ref={group} position={[0, 0.28, 0]}>
        {blades.map((b, i) => (
          <group key={i} rotation={[0, b.a, 0]}>
            <mesh position={[b.r + Math.sin(b.tilt) * b.h * 0.5, b.h * 0.5, 0]} rotation={[0, 0, -b.tilt]} scale={[0.028, b.h * 0.5, 0.006]} castShadow>
              <sphereGeometry args={[1, 12, 16]} />
              <meshStandardMaterial color={i % 2 ? '#2f6a3c' : '#3e7d47'} roughness={0.55} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

// Trailing vine: heart-shaped leaves alternating down a thin stem.
export function Vine({ position, length = 10, phase = 0 }) {
  const group = useRef();
  const reduced = useStudio((s) => s.reduced);
  useFrame((s) => {
    if (group.current && !reduced) group.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.8 + phase) * 0.03;
  });
  return (
    <group ref={group} position={position}>
      <mesh position={[0, -length * 0.035, 0]}>
        <cylinderGeometry args={[0.002, 0.002, length * 0.07, 4]} />
        <meshStandardMaterial color="#3d6b35" />
      </mesh>
      {Array.from({ length }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        return (
          <mesh key={i} position={[side * 0.022, -i * 0.07 - 0.03, 0.01]} rotation={[0.2, 0, side * 0.6]} scale={[0.03, 0.036, 0.006]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color={i % 3 ? '#3b7a3f' : '#4a8c4a'} roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
}

// Spider lilies in a clear glass vase on the white counter.
function SpiderLilies({ position }) {
  const group = useRef();
  const reduced = useStudio((s) => s.reduced);
  const stems = useMemo(
    () =>
      [[-0.09, 0.62, 0.02, 0.12], [0.06, 0.72, -0.03, -0.14], [0.0, 0.8, 0.05, 0.05], [0.11, 0.6, 0.06, -0.22], [-0.05, 0.68, -0.07, 0.2], [0.03, 0.55, 0.1, -0.05]].map(([x, h, z, lean]) => {
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.05, 0), new THREE.Vector3(x * 0.4, h * 0.6, z * 0.4), new THREE.Vector3(x + lean * 0.3, h, z));
        return { tip: curve.getPoint(1), geo: new THREE.TubeGeometry(curve, 16, 0.004, 5) };
      }),
    []
  );
  useFrame((s) => {
    if (group.current && !reduced) group.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.5) * 0.015;
  });
  const red = <meshPhysicalMaterial color="#d0122c" roughness={0.45} sheen={0.6} sheenColor="#ff6a6a" emissive="#6a0012" emissiveIntensity={0.35} />;
  return (
    <Hoverable id="lilies" position={position}>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.085, 0.07, 0.34, 40, 1, true]} />
        <meshStandardMaterial color="#e8f0ff" roughness={0.05} metalness={0.1} transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.075, 0.065, 0.2, 32]} />
        <meshPhysicalMaterial color="#cfe0ff" roughness={0.1} transparent opacity={0.22} />
      </mesh>
      <group ref={group}>
        {stems.map((s, i) => (
          <group key={i}>
            <mesh geometry={s.geo}>
              <meshStandardMaterial color="#4c7a3a" roughness={0.7} />
            </mesh>
            <group position={s.tip}>
              {Array.from({ length: 6 }, (_, k) => (
                <group key={k} rotation={[0, (k / 6) * Math.PI * 2 + i, 0]}>
                  <mesh position={[0.045, 0.01, 0]} rotation={[0, 0, 0.9]} scale={[0.062, 0.006, 0.012]}>
                    <sphereGeometry args={[1, 12, 6]} />
                    {red}
                  </mesh>
                  <mesh position={[0.05, 0.06, 0]} rotation={[0, 0, -0.55]}>
                    <cylinderGeometry args={[0.0012, 0.0012, 0.14, 4]} />
                    {red}
                  </mesh>
                  <mesh position={[0.088, 0.122, 0]}>
                    <sphereGeometry args={[0.004, 6, 4]} />
                    <meshStandardMaterial color="#f0c050" />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        ))}
      </group>
    </Hoverable>
  );
}

function WhiteCounter() {
  // White counter under the window, with drawers, as in the reference.
  const top = 0.8;
  return (
    <group position={[-2.85, 0, -3.15]}>
      <mesh position={[0, top - 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 0.04, 0.68]} />
        <meshStandardMaterial color="#f1ece7" roughness={0.85} />
      </mesh>
      <mesh position={[0, (top - 0.04) / 2, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[3.0, top - 0.04, 0.6]} />
        <meshStandardMaterial color="#e9e4df" roughness={0.55} />
      </mesh>
      {[-1.1, -0.37, 0.37, 1.1].map((x) =>
        [0.2, 0.5].map((y) => <Drawer key={`${x}${y}`} position={[x, y, 0.285]} w={0.7} h={0.26} depth={0.5} />)
      )}
    </group>
  );
}

function FairyLights() {
  const refs = useRef([]);
  const pts = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(W - 0.03, 3.2, -3.4),
      new THREE.Vector3(W - 0.03, 2.95, -2.2),
      new THREE.Vector3(W - 0.03, 3.2, -1.0),
      new THREE.Vector3(W - 0.03, 2.95, 0.2),
      new THREE.Vector3(W - 0.03, 3.2, 1.4),
      new THREE.Vector3(W - 0.03, 2.95, 2.6)
    ]);
    return curve.getSpacedPoints(36);
  }, []);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    refs.current.forEach((m, i) => m && (m.material.color.setScalar(2.2 + Math.sin(t * 1.5 + i * 0.9) * 0.8)));
  });
  return pts.map((p, i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)} position={p}>
      <sphereGeometry args={[0.012, 8, 6]} />
      <meshBasicMaterial color="#ffd59a" toneMapped={false} />
    </mesh>
  ));
}

export default function Room() {
  const quality = useStudio((s) => s.quality);
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ map: concrete(), color: '#f0bccb', roughness: 0.95 }), []);
  const wall = <primitive object={wallMat} attach="material" />;
  const neonRef = useRef();
  useFrame((s) => {
    if (neonRef.current) neonRef.current.color.setScalar(2.6 + Math.sin(s.clock.elapsedTime * 2.1) * 0.08 + (Math.random() > 0.996 ? -0.7 : 0));
  });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[W * 2, D * 2 + 2.4]} />
        <meshStandardMaterial map={oakFloor()} color="#c9a99c" roughness={0.32} metalness={0.02} />
      </mesh>
      <mesh position={[0, H, 0]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[W * 2, D * 2 + 2.4]} />
        <meshStandardMaterial color="#3a2a3c" roughness={1} />
      </mesh>
      <BackWall wall={wall} />
      <mesh position={[W, H / 2, 0]} rotation-y={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[D * 2 + 2.4, H]} />
        {wall}
      </mesh>
      <mesh position={[-W, H / 2, 0]} rotation-y={Math.PI / 2} receiveShadow>
        <planeGeometry args={[D * 2 + 2.4, H]} />
        {wall}
      </mesh>
      <mesh position={[0, H / 2, D + 1.2]} rotation-y={Math.PI}>
        <planeGeometry args={[W * 2, H]} />
        <meshStandardMaterial color="#3a2a3c" roughness={1} />
      </mesh>

      <Sky />
      <RainGlass />
      <Weather />
      <Curtain x={-4.18} phase={0} />
      <Curtain x={-1.5} width={0.4} phase={1.7} />
      <WhiteCounter />
      <SpiderLilies position={[-3.95, 0.8, -3.15]} />
      <Stopwatch position={[-3.6, 0.8, -2.98]} rotationY={0.3} />
      <Dreamcatcher position={[-2.0, 2.62, -3.3]} />
      <Keychains position={[3.05, 1.55, -D + 0.02]} />
      <AnimePosters position={[-W + 0.02, 1.85, 0.4]} rotationY={Math.PI / 2} />

      {/* shaggy purple rug */}
      <mesh position={[0.2, 0.008, 0.45]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[2.35, 72]} />
        <meshPhysicalMaterial color="#6a4d93" roughness={1} sheen={1} sheenColor="#c2a8ef" sheenRoughness={0.9} />
      </mesh>

      {/* neon sign under the plushie shelf */}
      <mesh position={[1.45, 2.08, -D + 0.02]}>
        <planeGeometry args={[1.75, 0.43]} />
        <meshBasicMaterial ref={neonRef} map={neon()} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <pointLight position={[1.45, 2.05, -3.1]} color="#ff5fd2" intensity={1.4} distance={2.8} decay={2} />

      {/* "BIG DREAMS BIGGER PLANS" board on the right wall */}
      <Hoverable id="whiteboard" position={[W - 0.03, 1.8, -2.45]} rotation-y={-Math.PI / 2}>
        <mesh castShadow>
          <boxGeometry args={[0.92, 1.2, 0.03]} />
          <meshStandardMaterial color="#d8d2cc" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.86, 1.14]} />
          <meshPhysicalMaterial map={whiteboard()} roughness={0.35} clearcoat={0.4} />
        </mesh>
      </Hoverable>

      <FairyLights />
      <Plant position={[4.0, 0, -2.95]} scale={1.9} leaves={16} phase={0.4} />
      <Plant position={[-4.05, 0, 1.6]} scale={1.8} leaves={16} phase={2.1} potColor="#2f2a33" />
      <Sparkles count={quality === 'high' ? 140 : 50} scale={[8, 3, 6.5]} position={[0, 1.6, 0]} size={0.7} speed={0.12} opacity={0.25} color="#ffd8b5" />
    </group>
  );
}
