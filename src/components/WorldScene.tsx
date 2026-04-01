import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky, Html, Text, Float } from '@react-three/drei';
import * as THREE from 'three';

const BEAN_COLORS = ['#fbbf24', '#38bdf8', '#f472b6', '#a78bfa', '#f87171', '#4ade80'];

// Tree Component
function Tree({ position, scale = 1, color = "#81C7A9", isWindy = false }: { position: [number, number, number], scale?: number, color?: string, isWindy?: boolean }) {
  const leafRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
      if (isWindy && leafRef.current) {
          // Sway in the wind
          leafRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 2 + position[0]) * 0.15;
      }
  });

  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.2, 0.3, 3, 8]} />
        <meshStandardMaterial color="#8B6342" roughness={0.9} flatShading />
      </mesh>
      <mesh ref={leafRef} castShadow receiveShadow position={[0, 3.5, 0]}>
        <icosahedronGeometry args={[2, 4]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    </group>
  );
}

// Simple Hut Component
function Hut({ position, scale = 1, color = "#fef3c7", rotation = 0 }: { position: [number, number, number], scale?: number, color?: string, rotation?: number }) {
  return (
    <group position={position} scale={scale} rotation={[0, rotation, 0]}>
      {/* Base */}
      <mesh castShadow receiveShadow position={[0, 2, 0]}>
        <cylinderGeometry args={[2, 2, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {/* Roof */}
      <mesh castShadow receiveShadow position={[0, 5, 0]}>
        <coneGeometry args={[3, 3, 4]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading />
      </mesh>
      {/* Door */}
      <mesh position={[0, 1.5, 2.01]}>
        <boxGeometry args={[1.2, 3, 0.1]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
    </group>
  );
}

// Simple Building Component
function Building({ position, scale = [1, 1, 1], color = "#f1f5f9", roofColor = "#cbd5e1" }: { position: [number, number, number], scale?: [number, number, number], color?: string, roofColor?: string }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow position={[0, 2.5, 0]}>
        <boxGeometry args={[4, 5, 4]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 5.25, 0]}>
        <boxGeometry args={[4.4, 0.5, 4.4]} />
        <meshStandardMaterial color={roofColor} roughness={0.6} />
      </mesh>
      {/* Fake windows */}
      <mesh castShadow receiveShadow position={[2.01, 2.5, 0]}>
        <planeGeometry args={[1.5, 2]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.8} />
      </mesh>
    </group>
  );
}

// Animated Humanoid Character that wanders and optionally follows cursor (GTA Vice City Pedestrian Style)
function Person({ position, rotation = 0, colorIndex }: { position: [number, number, number], rotation?: number, colorIndex: number }) {
  const shirtColor = BEAN_COLORS[colorIndex % BEAN_COLORS.length];
  const pantsColor = ['#1e3a8a', '#475569', '#3f6212', '#78350f', '#000000'][colorIndex % 5];
  const skinColor = ['#ffdbac', '#f1c27d', '#e0ac69', '#8d5524', '#c68642'][colorIndex % 5];

  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  
  // Track target position for movement
  const target = useRef(new THREE.Vector3(...position));
  const [basePos] = useState(new THREE.Vector3(...position));
  const [isFollower] = useState(() => Math.random() > 0.6); // 40% chance to be interested in the cursor

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Determine target based on behavior
    if (isFollower) {
      // Map pointer to world coordinates loosely
      const pointerTarget = new THREE.Vector3(state.pointer.x * 40, 0, -state.pointer.y * 40 - 10);
      target.current.lerp(pointerTarget, 0.05);
    } else {
      // Wander near base position randomly
      if (groupRef.current.position.distanceTo(target.current) < 1.5) {
        target.current.set(
            basePos.x - 12 + Math.random() * 24,
            0,
            basePos.z - 12 + Math.random() * 24
        );
      }
    }

    // Move gently towards target
    const moveDir = target.current.clone().sub(groupRef.current.position);
    moveDir.y = 0; // Stick to ground
    const distance = moveDir.length();
    
    if (distance > 0.1) {
        moveDir.normalize();
        const speed = isFollower ? 5 : 2;
        groupRef.current.position.add(moveDir.multiplyScalar(Math.min(speed * delta, distance)));
        
        // Smoothly rotate towards direction
        const targetRotation = Math.atan2(moveDir.x, moveDir.z);
        
        // Handle rotation wrapping
        let diff = targetRotation - groupRef.current.rotation.y;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        groupRef.current.rotation.y += diff * 5 * delta;

        // Walking animation phase
        const walkPhase = state.clock.elapsedTime * speed * 2;
        
        // Bobbing torso
        groupRef.current.position.y = Math.abs(Math.sin(walkPhase)) * 0.3;

        // Swinging limbs (GTA walk cycle)
        if (leftArmRef.current && rightArmRef.current && leftLegRef.current && rightLegRef.current) {
            leftArmRef.current.rotation.x = Math.sin(walkPhase) * 0.5;
            rightArmRef.current.rotation.x = -Math.sin(walkPhase) * 0.5;
            leftLegRef.current.rotation.x = -Math.sin(walkPhase) * 0.5;
            rightLegRef.current.rotation.x = Math.sin(walkPhase) * 0.5;
        }
    } else {
        groupRef.current.position.y = 0;
        // Reset limbs to resting position
        if (leftArmRef.current && rightArmRef.current && leftLegRef.current && rightLegRef.current) {
            leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, 0.1);
            rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0, 0.1);
            leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 0.1);
            rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, 0.1);
        }
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, rotation, 0]} castShadow>
      {/* Torso (Shirt) */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.7, 1.0, 0.4]} />
        <meshStandardMaterial color={shirtColor} roughness={0.7} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 2.0, 0]} castShadow>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshStandardMaterial color={skinColor} roughness={0.4} /> {/* Skin material */}
      </mesh>
      {/* Left Arm (Pivot from shoulder) */}
      <group position={[-0.5, 1.5, 0]} ref={leftArmRef}>
        <mesh position={[0, -0.4, 0]} castShadow rotation={[0, 0, 0.2]}>
          <capsuleGeometry args={[0.15, 0.6, 8, 8]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
      </group>
      {/* Right Arm (Pivot from shoulder) */}
      <group position={[0.5, 1.5, 0]} ref={rightArmRef}>
        <mesh position={[0, -0.4, 0]} castShadow rotation={[0, 0, -0.2]}>
          <capsuleGeometry args={[0.15, 0.6, 8, 8]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>
      </group>
      {/* Left Leg (Pivot from hip) */}
      <group position={[-0.2, 0.6, 0]} ref={leftLegRef}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.6]} />
          <meshStandardMaterial color={pantsColor} />
        </mesh>
      </group>
      {/* Right Leg (Pivot from hip) */}
      <group position={[0.2, 0.6, 0]} ref={rightLegRef}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.6]} />
          <meshStandardMaterial color={pantsColor} />
        </mesh>
      </group>
    </group>
  );
}

// Chapter Interaction Marker
function ChapterMarker({ position, title, onClick, color }: { position: [number, number, number], title: string, onClick: () => void, color: string }) {
    const [hovered, setHovered] = useState(false);
    const ref = useRef<THREE.Group>(null);

    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.rotation.y = clock.getElapsedTime();
            ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 4) * 0.5;
        }
    });

    return (
        <group position={position}>
            {/* Stable invisible hit box for easier clicking without screen flickering */}
            <mesh 
                visible={false} 
                onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }} 
                onPointerOut={(e) => { e.stopPropagation(); setHovered(false); document.body.style.cursor = 'default'; }} 
                onClick={(e) => { e.stopPropagation(); document.body.style.cursor = 'default'; onClick(); }}
            >
                <sphereGeometry args={[4.5, 16, 16]} />
                <meshBasicMaterial transparent opacity={0.0} />
            </mesh>
            
            {/* Visuals */}
            <group ref={ref}>
                <mesh castShadow>
                    <octahedronGeometry args={[1.5, 0]} />
                    <meshStandardMaterial color={hovered ? '#ffffff' : color} roughness={0.1} metalness={0.4} emissive={color} emissiveIntensity={hovered ? 0.8 : 0.4} />
                </mesh>
                <mesh scale={1.2}>
                    <octahedronGeometry args={[1.5, 0]} />
                    <meshBasicMaterial color={color} transparent opacity={hovered ? 0.4 : 0.1} wireframe />
                </mesh>

                {/* 2 3D Arrows pointing down */}
                <group position={[0, 4, 0]}>
                    <mesh position={[0, -0.8, 0]} castShadow rotation={[Math.PI, 0, 0]}>
                        <coneGeometry args={[0.8, 1.2, 4]} />
                        <meshStandardMaterial color={hovered ? '#ffffff' : color} roughness={0.2} metalness={0.5} emissive={color} emissiveIntensity={0.6} />
                    </mesh>
                    <mesh position={[0, 0.8, 0]} castShadow rotation={[Math.PI, 0, 0]}>
                        <coneGeometry args={[0.8, 1.2, 4]} />
                        <meshStandardMaterial color={hovered ? '#ffffff' : color} roughness={0.2} metalness={0.5} emissive={color} emissiveIntensity={0.6} />
                    </mesh>
                </group>
            </group>
            <Html position={[0, 6, 0]} center zIndexRange={[100, 0]}>
                <div className={`px-3 py-1 rounded-md font-bold text-sm border-2 shadow-sm whitespace-nowrap transition-transform ${hovered ? 'scale-110 bg-white text-black border-black' : 'bg-black/80 text-white border-transparent'}`} style={{ pointerEvents: 'none', userSelect: 'none' }}>
                    {title}
                </div>
            </Html>
        </group>
    );
}

function Rain() {
    const count = 1000;
    const items = useRef(new Float32Array(count * 3));
    
    const [positions] = useState(() => {
        const pos = items.current;
        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 100;
            pos[i * 3 + 1] = Math.random() * 40;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
        }
        return pos;
    });
    
    const rainRef = useRef<THREE.Points>(null);
    
    useFrame((_, delta) => {
        if (!rainRef.current) return;
        const pos = rainRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < count; i++) {
            pos[i * 3 + 1] -= delta * 25; // falling downwards
            pos[i * 3] -= delta * 5;      // wind drift to the left
            if (pos[i * 3 + 1] < 0) {
                pos[i * 3 + 1] = 40;
                pos[i * 3] = (Math.random() - 0.5) * 100;
            }
        }
        rainRef.current.geometry.attributes.position.needsUpdate = true;
    });

    return (
        <points ref={rainRef}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial size={0.15} color="#bae6fd" transparent opacity={0.6} />
        </points>
    );
}

function Fountain({ position }: { position: [number, number, number] }) {
  const waterRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
      if (waterRef.current) {
          waterRef.current.position.y = 4.2 + Math.sin(clock.getElapsedTime() * 5) * 0.1;
          waterRef.current.rotation.y = clock.getElapsedTime();
      }
  });

  return (
    <group position={position}>
      {/* Stone Base Pool */}
      <mesh receiveShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[8, 9, 1, 32]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
      
      {/* Outer Lip */}
      <mesh receiveShadow position={[0, 1.25, 0]}>
        <cylinderGeometry args={[8.5, 9, 0.5, 32]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* Water Surface */}
      <mesh receiveShadow position={[0, 1.2, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[8, 8, 0.1, 32]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.8} transparent opacity={0.8} />
      </mesh>

      {/* Main Center Pillar */}
      <mesh castShadow position={[0, 2.5, 0]}>
        <cylinderGeometry args={[1.5, 2, 3, 16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
      </mesh>

      {/* Tier 2 Bowl */}
      <mesh castShadow position={[0, 4, 0]}>
        <cylinderGeometry args={[3.5, 1.5, 0.8, 16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
      </mesh>

      {/* Tier 2 Water Surface */}
      <mesh position={[0, 4.4, 0]}>
        <cylinderGeometry args={[3.3, 3.3, 0.1, 16]} />
        <meshStandardMaterial color="#7dd3fc" roughness={0.1} metalness={0.6} transparent opacity={0.8} />
      </mesh>

      {/* Spout Base */}
      <mesh castShadow position={[0, 4.8, 0]}>
        <cylinderGeometry args={[0.5, 0.8, 1.5, 16]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>

      {/* Erupting Water / Magic Element */}
      <mesh ref={waterRef} position={[0, 4.2, 0]}>
        <octahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.1} metalness={0.5} emissive="#0ea5e9" emissiveIntensity={0.5} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

// Background Mountain
function Mountain({ position, scale = 1, color = "#94a3b8" }: { position: [number, number, number], scale?: number, color?: string }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow position={[0, 10, 0]}>
        <coneGeometry args={[12, 20, 4]} />
        <meshStandardMaterial color={color} roughness={0.9} flatShading />
      </mesh>
      {/* Snow cap */}
      <mesh position={[0, 16, 0]}>
        <coneGeometry args={[4.8, 8, 4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

// Background River
function River() {
    return (
        <mesh receiveShadow position={[0, 0.1, -60]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[200, 15]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.6} transparent opacity={0.8} />
        </mesh>
    );
}

// Lightning effect during rain
function Lightning({ active }: { active: boolean }) {
  const lightRef = useRef<THREE.PointLight>(null);
  
  useFrame(({ clock }) => {
      if (!lightRef.current) return;
      if (!active) {
          lightRef.current.intensity = 0;
          return;
      }
      
      const time = clock.getElapsedTime();
      // Random flashes
      if (Math.random() > 0.98 && Math.sin(time * 20) > 0) {
          lightRef.current.intensity = 10 + Math.random() * 20;
      } else {
          lightRef.current.intensity = THREE.MathUtils.lerp(lightRef.current.intensity, 0, 0.2);
      }
  });

  return <pointLight ref={lightRef} position={[0, 40, 0]} color="#ffffff" distance={200} decay={1.5} />;
}

// Flying Bird
function Bird({ startY, radius, speed, offset }: { startY: number, radius: number, speed: number, offset: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const rightWing = useRef<THREE.Mesh>(null);
  const leftWing = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
     if (!groupRef.current) return;
     const time = clock.getElapsedTime() * speed + offset;
     // Fly in circle
     groupRef.current.position.x = Math.cos(time) * radius;
     groupRef.current.position.z = Math.sin(time) * radius;
     groupRef.current.position.y = startY + Math.sin(time * 2) * 2;
     // Facing direction (tangent of the circle)
     groupRef.current.rotation.y = -time + Math.PI;

     // Flap wings
     if (rightWing.current && leftWing.current) {
         const flap = Math.sin(time * 20) * 0.6;
         rightWing.current.rotation.z = flap;
         leftWing.current.rotation.z = -flap;
     }
  });

  return (
     <group ref={groupRef} scale={0.5}>
         {/* Body */}
         <mesh castShadow><boxGeometry args={[0.2, 0.2, 0.6]} /><meshStandardMaterial color="#334155" /></mesh>
         {/* Right Wing */}
         <group position={[0.1, 0.1, 0.1]} ref={rightWing}>
             <mesh position={[0.4, 0, 0]} castShadow><boxGeometry args={[0.8, 0.05, 0.3]} /><meshStandardMaterial color="#475569" /></mesh>
         </group>
         {/* Left Wing */}
         <group position={[-0.1, 0.1, 0.1]} ref={leftWing}>
             <mesh position={[-0.4, 0, 0]} castShadow><boxGeometry args={[0.8, 0.05, 0.3]} /><meshStandardMaterial color="#475569" /></mesh>
         </group>
         {/* Head */}
         <mesh position={[0, 0.1, 0.4]} castShadow><boxGeometry args={[0.15, 0.15, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
     </group>
  );
}

// Peacock (only shows up when sunny)
function Peacock({ position, rotation }: { position: [number, number, number], rotation: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={0.5}>
       {/* Body */}
       <mesh position={[0, 0.5, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.4, 4, 8]} />
          <meshStandardMaterial color="#0284c7" /> {/* Blue */}
       </mesh>
       {/* Head/Neck */}
       <mesh position={[0, 1.1, 0.2]} rotation={[0.2, 0, 0]} castShadow>
           <cylinderGeometry args={[0.08, 0.15, 0.6]} />
           <meshStandardMaterial color="#0369a1" />
       </mesh>
       {/* Tail fan */}
       <mesh position={[0, 0.8, -0.2]} rotation={[-0.2, 0, 0]} castShadow>
          <cylinderGeometry args={[1.2, 0.1, 0.1, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#22c55e" /> {/* Green */}
       </mesh>
       {/* Legs */}
       <mesh position={[-0.1, 0.25, 0]} castShadow><cylinderGeometry args={[0.02, 0.02, 0.5]} /><meshStandardMaterial color="#b45309" /></mesh>
       <mesh position={[0.1, 0.25, 0]} castShadow><cylinderGeometry args={[0.02, 0.02, 0.5]} /><meshStandardMaterial color="#b45309" /></mesh>
    </group>
  );
}

export default function WorldScene({ chapter, onSelectChapter }: { chapter: number, onSelectChapter: (c: number) => void }) {
  // Global Random Weather System
  const [weather, setWeather] = useState<'sunny' | 'rainy' | 'windy'>('sunny');

  // Cycle weather every 30 seconds
  useEffect(() => {
    const weatherCycle = setInterval(() => {
      setWeather(prev => {
        if (prev === 'sunny') return 'rainy';
        if (prev === 'rainy') return 'windy';
        return 'sunny';
      });
    }, 30000); // 30 seconds
    return () => clearInterval(weatherCycle);
  }, []);

  // Setup city and park geometry
  const [{ trees, people, buildings, mountains, huts, peacocks, birds }] = useState(() => {
    const trees = [];
    const people = [];
    const buildings = [];
    const mountains = [];
    const huts = [];
    const peacocks = [];
    const birds = [];
    
    // Park Zone (Left Side)
    for (let i = 0; i < 45; i++) {
        const x = -15 - Math.random() * 45;
        const z = -20 + Math.random() * 50;
        trees.push({ id: `tree-${i}`, position: [x, 0, z] as [number, number, number], scale: 0.8 + Math.random() * 0.6 });
    }

    // City Zone (Right Side)
    for (let i = 0; i < 10; i++) {
        let x, z;
        do {
            x = 15 + Math.random() * 50;
            z = -30 + Math.random() * 60;
        // Avoid dropping buildings right in front of or on top of Chapter 2 at [15, 0, 10]
        // Also avoid blocking the 3D heading text near [0, 12, -15]
        } while ((Math.abs(x - 15) < 15 && Math.abs(z - 10) < 20) || (x < 25 && z > -25 && z < -5));

        buildings.push({
            id: `bldg-${i}`,
            position: [x, 0, z] as [number, number, number],
            scale: [1, 0.5 + Math.random() * 1.5, 1] as [number, number, number],
            color: ['#f1f5f9', '#e2e8f0', '#fef3c7', '#fee2e2'][Math.floor(Math.random() * 4)]
        });
    }

    // Far Background Buildings (Extra City Extension)
    for (let i = 0; i < 8; i++) {
        let x, z;
        do {
            x = -40 + Math.random() * 80; // Spread across the back center/right
            z = -25 - Math.random() * 15; // Closer to the river (at -60)
        // Avoid center where it blocks the 3D text
        } while (Math.abs(x) < 20 && z > -30);

        buildings.push({
            id: `bg-bldg-${i}`,
            position: [x, 0, z] as [number, number, number],
            scale: [1.2, 1.5 + Math.random() * 2, 1.2] as [number, number, number],
            color: ['#cbd5e1', '#94a3b8', '#e2e8f0', '#f1f5f9'][Math.floor(Math.random() * 4)]
        });
    }

    // A couple of Huts in the back
    for (let i = 0; i < 2; i++) {
        const x = -20 + i * 40 + (Math.random() * 10 - 5);
        const z = -45 - Math.random() * 10;
        huts.push({
            id: `hut-${i}`,
            position: [x, 0, z] as [number, number, number],
            scale: 1.2 + Math.random() * 0.4,
            rotation: Math.random() * Math.PI,
        });
    }

    // Mountains in the far far back
    for (let i = 0; i < 8; i++) {
        const x = -80 + (i * 20) + (Math.random() * 10 - 5);
        const z = -90 - Math.random() * 20; // Shifted way back
        mountains.push({
            id: `mountain-${i}`,
            position: [x, 0, z] as [number, number, number],
            scale: 1.5 + Math.random() * 2,
            color: ['#64748b', '#475569', '#334155'][Math.floor(Math.random() * 3)]
        });
    }

    // Wandering People
    for (let i = 0; i < 12; i++) {
        people.push({
            id: `person-${i}`,
            position: [-40 + Math.random() * 80, 0, -30 + Math.random() * 50] as [number, number, number],
            rotation: Math.random() * Math.PI * 2,
            colorIndex: i
        });
    }

    // Peacocks for sunny weather
    for (let i = 0; i < 6; i++) {
        peacocks.push({
            id: `peacock-${i}`,
            position: [-25 + Math.random() * 20, 0, -10 - Math.random() * 20] as [number, number, number],
            rotation: Math.random() * Math.PI * 2,
        });
    }

    // Flop of birds flying in circles
    for (let i = 0; i < 5; i++) {
        birds.push({
            id: `bird-${i}`,
            startY: 15 + Math.random() * 10,
            radius: 15 + Math.random() * 15,
            speed: 0.1 + Math.random() * 0.1,
            offset: Math.random() * Math.PI * 2
        });
    }

    return { trees, people, buildings, mountains, huts, peacocks, birds };
  });

  const isMap = chapter === 0;
  const skyColor = chapter === 1 ? "#fbbf24" : chapter === 2 ? "#a78bfa" : "#fffbeb";

  // Hover parallax effect (Reduced to allow easy clicking)
  useFrame((state) => {
    if (isMap) {
        // Calculate gentle offsets based on normalized mouse pointer coordinates
        const targetX = state.pointer.x * 2;  
        const targetZ = -state.pointer.y * 2 + 40; // 40 is base camera Z

        // Smoothly interpolate current camera position toward the target
        state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.02);
        state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, 35, 0.02); 
        state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.02);
        
        // Point camera ahead slightly downwards towards the central map
        state.camera.lookAt(0, 0, -10);
    }
  });

  return (
    <>
      <color attach="background" args={[weather === 'rainy' ? '#94a3b8' : skyColor]} />
      {!isMap && (
          <Sky distance={8000} sunPosition={[10, 10, 10]} inclination={0.5} azimuth={0.5} turbidity={0.1} rayleigh={0.1} />
      )}
      {/* Weather System Skies */}
      {isMap && weather === 'sunny' && <Sky distance={8000} sunPosition={[10, 10, 10]} /> }
      {isMap && weather === 'windy' && <Sky distance={8000} sunPosition={[5, 2, -10]} turbidity={0.5} /> }
      {isMap && weather === 'rainy' && <Rain />}

      <Lightning active={weather === 'rainy'} />

      <ambientLight intensity={isMap ? (weather === 'rainy' ? 0.4 : 1.0) : 0.6} />
      <directionalLight
        castShadow
        position={[-10, 40, 20]}
        intensity={weather === 'rainy' ? 0.5 : 1.5}
        color="#ffffff"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={150}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
      />

      {/* Ground Plane */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[150, 150]} />
        <meshStandardMaterial color={isMap ? "#64C978" : (chapter === 1 ? "#fef08a" : "#f3e8ff")} roughness={1} />
      </mesh>

      {/* Render World Elements ONLY if we are currently on the Map (0) */}
      {isMap && (
        <>
            {/* Left Zone: Jungle/Park */}
            {trees.map((t) => <Tree key={t.id} position={t.position} scale={t.scale} isWindy={weather === 'windy' || weather === 'rainy'} />)}
            
            {/* Right Zone: City */}
            {buildings.map((b) => <Building key={b.id} position={b.position} scale={b.scale} color={b.color} />)}
            
            {/* Huts in the back */}
            {huts.map((h) => <Hut key={h.id} position={h.position} scale={h.scale} rotation={h.rotation} />)}
            
            {/* Background Scenery */}
            <River />
            {mountains.map((m) => <Mountain key={m.id} position={m.position} scale={m.scale} color={m.color} />)}
            
            {/* Animals & Birds */}
            {weather === 'sunny' && peacocks.map(p => <Peacock key={p.id} position={p.position} rotation={p.rotation} />)}
            {weather !== 'rainy' && birds.map(b => <Bird key={b.id} startY={b.startY} radius={b.radius} speed={b.speed} offset={b.offset} />)}

            {/* Living World: NPCs */}
            {people.map((p) => <Person key={p.id} position={p.position} rotation={p.rotation} colorIndex={p.colorIndex} />)}

            {/* Interactive Chapter Markers */}
            <ChapterMarker position={[-15, 3, 5]} title="Play Chapter 1" color="#f59e0b" onClick={() => onSelectChapter(1)} />
            <ChapterMarker position={[15, 3, 10]} title="Play Chapter 2" color="#a855f7" onClick={() => onSelectChapter(2)} />

            {/* 3D Heading */}
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
                <group position={[0, 12, -15]}>
                    <Text
                        position={[0, 1.5, 0]}
                        fontSize={6}
                        color="#fbbf24"
                        outlineWidth={0.2}
                        outlineColor="#000000"
                        anchorX="center"
                        anchorY="middle"
                    >
                        Picture Talk
                    </Text>
                    <Text
                        position={[0, -3.5, 0]}
                        fontSize={2.5}
                        color="#ffffff"
                        outlineWidth={0.1}
                        outlineColor="#000000"
                        anchorX="center"
                        anchorY="middle"
                    >
                        Click On Chapter 1 Mark To Begin
                    </Text>
                </group>
            </Float>

            {/* Decorative Central Hub/Fountain */}
            <Fountain position={[0, 0, -5]} />
        </>
      )}

      {/* Chapter Backgrounds (what shows up when a chapter is clicked) */}
      {chapter === 1 && (
          <group position={[0, 0, 0]}>
              <Tree position={[-5, 0, -5]} scale={2} color="#fbbf24" />
              <Person position={[0, 0, 0]} rotation={0} colorIndex={0} />
          </group>
      )}
      {chapter === 2 && (
          <group position={[0, 0, 0]}>
              <Building position={[5, 0, -10]} scale={[2, 2, 2]} color="#e879f9" />
              <Person position={[-2, 0, 0]} rotation={0} colorIndex={3} />
          </group>
      )}
    </>
  );
}
