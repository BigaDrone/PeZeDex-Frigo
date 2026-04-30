"use client";

import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Environment, ContactShadows, PerspectiveCamera, Center } from "@react-three/drei";

interface PanelViewer3DProps {
  width: number;
  height: number;
  thickness: number;
  label: string;
  color?: string;
}

export default function PanelViewer3D({ width, height, thickness, label, color = "#38bdf8" }: PanelViewer3DProps) {
  // Convert mm to meters for 3D
  const w = width / 1000;
  const h = height / 1000;
  const t = thickness / 1000;

  return (
    <div className="w-full h-full bg-[#050505]">
      <Canvas shadows gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[1.5, 1.5, 1.5]} fov={40} />
        <OrbitControls makeDefault />
        
        <ambientLight intensity={0.7} />
        <spotLight position={[5, 10, 5]} angle={0.2} penumbra={1} intensity={2} castShadow />
        
        <Center>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h, t]} />
            <meshStandardMaterial 
              color={color} 
              metalness={0.6} 
              roughness={0.2} 
              emissive={color}
              emissiveIntensity={0.1}
            />
          </mesh>
        </Center>

        <Grid 
          infiniteGrid 
          fadeDistance={10} 
          fadeStrength={5} 
          sectionSize={1} 
          sectionColor="#333" 
          cellSize={0.2}
          cellColor="#111"
          position={[0, -0.5, 0]}
        />
        
        <Environment preset="city" />
        <ContactShadows position={[0, -0.5, 0]} opacity={0.4} scale={10} blur={2} far={4} color="#000" />
      </Canvas>

      <div className="absolute top-3 left-3 flex flex-col gap-1">
        <div className="bg-sky-500/10 border border-sky-500/20 px-2 py-1 rounded text-[10px] font-bold text-sky-400 uppercase tracking-widest">
          {label}
        </div>
        <div className="bg-zinc-950/80 border border-white/5 px-2 py-1 rounded text-[9px] text-zinc-500 font-mono">
          {width}x{height} - t:{thickness}mm
        </div>
      </div>
    </div>
  );
}
