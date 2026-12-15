"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/** 3D sahna: ferma → ulgurji bozor → supermarket; yuk mashinasi tanlangan bekatga yuradi */
const STATIONS = [-32, 0, 32];

function Box({ args, color, position, rough = 0.85 }: { args: [number, number, number]; color: string; position: [number, number, number]; rough?: number }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} roughness={rough} flatShading />
    </mesh>
  );
}

function Farm() {
  const plants = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let r = 0; r < 6; r++) for (let k = 0; k < 12; k++) out.push([-9 + k * 1.65, 0.9, -5 + r * 1.9]);
    return out;
  }, []);
  return (
    <group position={[-32, 0, -4]}>
      <Box args={[22, 0.3, 13]} color="#7b5a3a" position={[0, 0.15, 0]} />
      {plants.map((p, i) => (
        <group key={i} position={p}>
          <mesh castShadow><icosahedronGeometry args={[0.55, 1]} /><meshStandardMaterial color="#3f7f3a" flatShading /></mesh>
          <mesh position={[0.35, -0.05, 0.2]}><sphereGeometry args={[0.18, 8, 6]} /><meshStandardMaterial color="#d8402e" roughness={0.4} /></mesh>
        </group>
      ))}
      <group position={[14.5, 0, -2]}>
        <Box args={[6, 4, 5]} color="#a8432f" position={[0, 2, 0]} />
        <Box args={[6.6, 0.6, 5.6]} color="#5b3a2a" position={[0, 4.3, 0]} />
      </group>
      <mesh position={[18.5, 3.5, -3]} castShadow><cylinderGeometry args={[1.4, 1.4, 7, 14]} /><meshStandardMaterial color="#d9d6cc" /></mesh>
    </group>
  );
}

function Bazaar() {
  const colors = ["#d9573f", "#e3b13e", "#10B981", "#d9573f", "#10B981", "#e3b13e"];
  return (
    <group position={[0, 0, -3]}>
      <Box args={[22, 0.12, 12]} color="#d8c6a0" position={[0, 0.06, 0]} />
      {colors.map((c, k) => (
        <group key={k} position={[-7.5 + (k % 3) * 7.5, 0, k < 3 ? -2.5 : 3]}>
          <Box args={[4.6, 1, 2.2]} color="#8a5a34" position={[0, 0.5, 0]} />
          <Box args={[4.8, 0.15, 2.8]} color={c} position={[0, 3.05, 0]} />
          {[-2.1, 2.1].map((x) => <Box key={x} args={[0.15, 3, 0.15]} color="#6b4527" position={[x, 1.5, 0]} />)}
          {Array.from({ length: 8 }, (_, q) => (
            <mesh key={q} position={[-1.9 + q * 0.55, 1.12, 0]}><sphereGeometry args={[0.2, 7, 5]} /><meshStandardMaterial color={["#d8402e", "#c9a35a", "#e6c8a0"][k % 3]} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Shop() {
  return (
    <group position={[32, 0, -5]}>
      <Box args={[18, 0.15, 14]} color="#cfd3cb" position={[0, 0.07, 2]} />
      <Box args={[15, 6, 9]} color="#efeee6" position={[0, 3, -1]} />
      <Box args={[16, 0.6, 10]} color="#06281C" position={[0, 6.3, -1]} />
      <Box args={[15.2, 0.9, 9.2]} color="#10B981" position={[0, 5.2, -1]} />
      {Array.from({ length: 5 }, (_, k) => <Box key={k} args={[2.4, 3.6, 0.1]} color="#8fc2b4" position={[-5.6 + k * 2.8, 2, 3.55]} rough={0.15} />)}
    </group>
  );
}

function Truck({ target, kg }: { target: number; kg: number }) {
  const ref = useRef<THREE.Group>(null);
  const crates = Math.max(1, Math.min(12, Math.round(kg / 100)));
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const goal = STATIONS[target] + (target === 0 ? 6 : -4);
    g.position.x += (goal - g.position.x) * Math.min(1, dt * 1.2);
  });
  return (
    <group ref={ref} position={[-26, 0, 5.6]}>
      <Box args={[4.6, 2.6, 2.4]} color="#f0ede2" position={[-0.8, 2, 0]} />
      <Box args={[4.62, 0.25, 2.42]} color="#10B981" position={[-0.8, 1.3, 0]} />
      <Box args={[1.9, 2, 2.3]} color="#06281C" position={[2.4, 1.6, 0]} />
      <Box args={[6.4, 0.35, 2.2]} color="#2b2f2c" position={[0.1, 0.65, 0]} />
      {[[-2.2, 1.15], [-2.2, -1.15], [2.4, 1.15], [2.4, -1.15]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.55, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.55, 0.55, 0.4, 14]} /><meshStandardMaterial color="#1c1f1d" /></mesh>
      ))}
      {Array.from({ length: crates }, (_, k) => (
        <Box key={k} args={[0.85, 0.6, 0.85]} color="#c0392b" position={[-2.6 + (k % 4) * 0.95, 3.65 + Math.floor(k / 4) * 0.62, Math.floor(k / 4) % 2 ? 0.45 : -0.45]} />
      ))}
    </group>
  );
}

function Rig({ target }: { target: number }) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(-32, 1, 0));
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    const goal = new THREE.Vector3(STATIONS[target], 1, 0);
    look.current.lerp(goal, Math.min(1, dt * 1.5));
    const theta = -0.55 + Math.sin(t.current * 0.15) * 0.12;
    camera.position.lerp(new THREE.Vector3(look.current.x + Math.sin(theta) * 46, 26, look.current.z + Math.cos(theta) * 46), Math.min(1, dt * 1.5));
    camera.lookAt(look.current);
  });
  return null;
}

export default function HeroScene({ active, kg, weather }: { active: number; kg: number; weather: "sun" | "rain" | "cloud" | "frost" }) {
  const sky = weather === "rain" ? "#8ea6a8" : weather === "cloud" ? "#a8bdb6" : weather === "frost" ? "#c9dde6" : "#9fc7bc";
  return (
    <Canvas shadows dpr={[1, 1.8]} camera={{ fov: 38, position: [-10, 26, 46] }} gl={{ antialias: true }}>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 70, 160]} />
      <hemisphereLight args={["#f4fbe9", "#5f7a45", weather === "rain" ? 0.9 : 1.1]} />
      <directionalLight position={[30, 50, 30]} intensity={weather === "rain" ? 1.1 : 2.3} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-55} shadow-camera-right={55} shadow-camera-top={32} shadow-camera-bottom={-32} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[170, 48]} /><meshStandardMaterial color={weather === "frost" ? "#c4d3c6" : "#93b56a"} /></mesh>
      <Box args={[120, 0.12, 6]} color="#6f766c" position={[0, 0.06, 7]} />
      {Array.from({ length: 28 }, (_, i) => <Box key={i} args={[2, 0.16, 0.22]} color="#f1efe6" position={[-56 + i * 4, 0.08, 7]} />)}
      <Farm />
      <Bazaar />
      <Shop />
      <Truck target={active} kg={kg} />
      <Rig target={active} />
    </Canvas>
  );
}
