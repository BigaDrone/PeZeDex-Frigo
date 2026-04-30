"use client";

import React, { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Environment, ContactShadows, PerspectiveCamera, Text, Box } from "@react-three/drei";
import { Box as BoxIcon, Ruler, Settings2 } from "lucide-react";
import { Card, NumInput } from "./WorkOrderTool";

interface FrameDesignToolProps {
  dims: { outL: number; outW: number; outH: number };
  setDims: any;
}

function TruckFrame({ width, length, height }: { width: number; length: number; height: number }) {
  // Convert mm to meters for 3D view
  const w = width / 1000;
  const l = length / 1000;
  const h = height / 1000;

  const p80 = 0.08; // 80mm profile
  const p60 = 0.06; // 60mm profile
  const p40 = 0.04; // 40mm profile

  return (
    <group position={[0, 0, 0]}>
      {/* Main Base Rails (Side longitudinal rails) - 40x80 from SOL_YAN_DUVAR drawing */}
      <mesh position={[w / 2 - p40 / 2, p80 / 2, 0]}>
        <boxGeometry args={[p40, p80, l]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[-w / 2 + p40 / 2, p80 / 2, 0]}>
        <boxGeometry args={[p40, p80, l]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Cross Members - 40x60 from TABAN drawing */}
      {Array.from({ length: Math.ceil(l / 0.4) }).map((_, i) => (
        <mesh key={i} position={[0, p60 / 2, -l / 2 + i * 0.4 + p40 / 2]}>
          <boxGeometry args={[w - p40 * 2, p60, p40]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* Vertical Pillars (Corner Posts) - 40x80 */}
      {[
        [w / 2, h / 2, l / 2],
        [-w / 2, h / 2, l / 2],
        [w / 2, h / 2, -l / 2],
        [-w / 2, h / 2, -l / 2],
      ].map((pos, i) => (
        <mesh key={`p-${i}`} position={[pos[0] - (pos[0] > 0 ? p40 / 2 : -p40 / 2), pos[1], pos[2] - (pos[2] > 0 ? p40 / 2 : -p40 / 2)]}>
          <boxGeometry args={[p40, h, p80]} />
          <meshStandardMaterial color="#71717a" metalness={1} roughness={0.1} />
        </mesh>
      ))}

      {/* Intermediate Side Vertical Stays - 40x40 from SOL_YAN_DUVAR drawing */}
      {/* Dynamic spacing based on length, approx 1160mm as seen in drawing */}
      {Array.from({ length: Math.floor(l / 1.16) }).map((_, i) => {
        const xOffset = -l / 2 + (i + 1) * 1.16;
        if (xOffset > l / 2 - 0.2) return null;
        return (
          <group key={`stays-${i}`}>
            <mesh position={[w / 2 - p40 / 2, h / 2, xOffset]}>
              <boxGeometry args={[p40, h, p40]} />
              <meshStandardMaterial color="#52525b" />
            </mesh>
            <mesh position={[-w / 2 + p40 / 2, h / 2, xOffset]}>
              <boxGeometry args={[p40, h, p40]} />
              <meshStandardMaterial color="#52525b" />
            </mesh>
          </group>
        );
      })}

      {/* Top Outer Rails - 40x80 */}
      <mesh position={[w / 2 - p40 / 2, h + p40 / 2, 0]}>
        <boxGeometry args={[p40, p40, l]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[-w / 2 + p40 / 2, h + p40 / 2, 0]}>
        <boxGeometry args={[p40, p40, l]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Floor Plate (Semi-transparent) */}
      <mesh position={[0, p60 + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, l]} />
        <meshStandardMaterial color="#1e1e24" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

export default function FrameDesignTool({ dims, setDims }: FrameDesignToolProps) {
  const handleDimChange = (field: string, val: number) => setDims((d: any) => ({ ...d, [field]: isNaN(val) ? 0 : val }));

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="shrink-0 flex items-center justify-between mb-3 px-1">
        <h2 className="text-zinc-400 text-[10px] font-bold uppercase tracking-[0.2em]">3D Karkas Tasarımı & Modelleme</h2>
        <div className="flex items-center gap-2">
            <div className="px-2 py-1 rounded bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[9px] font-bold">3D ENGINE ACTIVE</div>
        </div>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden items-stretch">
        {/* Sidebar Controls */}
        <div className="w-[280px] shrink-0 flex flex-col gap-3 overflow-y-auto pr-1 custom-scrollbar">
           <Card title="Karkas Ana Ölçüleri" icon={Ruler}>
              <div className="flex flex-col gap-2">
                <NumInput label="Dış Uzunluk" unit="mm" value={dims.outL} onChange={(v: number) => handleDimChange("outL", v)} />
                <NumInput label="Dış Genişlik" unit="mm" value={dims.outW} onChange={(v: number) => handleDimChange("outW", v)} />
                <NumInput label="Dış Yükseklik" unit="mm" value={dims.outH} onChange={(v: number) => handleDimChange("outH", v)} />
              </div>
           </Card>

           <Card title="Profil Özellikleri" icon={Settings2}>
             <div className="space-y-4">
                <div className="p-3 rounded-lg bg-zinc-900/50 border border-white/5">
                   <p className="text-[10px] text-zinc-500 mb-2">OTOMATİK HESAPLANAN</p>
                   <div className="grid grid-cols-2 gap-2">
                      <div className="flex flex-col">
                         <span className="text-[9px] text-zinc-600 font-bold uppercase">Dikme Sayısı</span>
                         <span className="text-sm font-mono text-zinc-300">4 Adet</span>
                      </div>
                      <div className="flex flex-col">
                         <span className="text-[9px] text-zinc-600 font-bold uppercase">Yastık Sayısı</span>
                         <span className="text-sm font-mono text-zinc-300">{Math.ceil(dims.outL / 600)} Adet</span>
                      </div>
                   </div>
                </div>
                <div className="p-3 rounded-lg bg-[#0a0a0a] border border-white/5">
                   <p className="text-[10px] text-zinc-400 leading-relaxed italic">
                     * Karkas tasarımı, İş Emri modülündeki dış ölçülerle senkronize çalışır.
                   </p>
                </div>
             </div>
           </Card>
        </div>

        {/* 3D Canvas */}
        <div className="flex-1 relative bg-[#020202] rounded-xl border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center">
            <Canvas shadows gl={{ antialias: true }}>
              <PerspectiveCamera makeDefault position={[5, 4, 5]} fov={45} />
              <OrbitControls makeDefault minDistance={2} maxDistance={20} />
              
              <Box position={[0, -0.05, 0]} args={[20, 0.1, 20]}>
                <meshStandardMaterial color="#050505" transparent opacity={0.5} />
              </Box>

              <Grid 
                infiniteGrid 
                fadeDistance={30} 
                fadeStrength={5} 
                sectionSize={1} 
                sectionColor="#38bdf8" 
                sectionThickness={1}
                cellSize={0.2}
                cellColor="#1e293b"
              />

              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1.5} castShadow />
              <spotLight position={[-10, 10, -10]} angle={0.15} penumbra={1} intensity={1} />
              
              <Environment preset="city" />
              
              <TruckFrame width={dims.outW} length={dims.outL} height={dims.outH} />
              
              <ContactShadows resolution={1024} scale={15} blur={2} opacity={0.5} far={10} color="#000000" />
            </Canvas>

            {/* Overlay Info */}
            <div className="absolute bottom-4 left-4 flex flex-col gap-1 pointer-events-none">
              <div className="bg-zinc-950/80 backdrop-blur border border-white/10 px-3 py-1.5 rounded-lg flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">L:</span>
                  <span className="text-xs font-mono text-sky-400 font-bold">{dims.outL}mm</span>
                </div>
                <div className="w-px h-3 bg-white/10" />
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">W:</span>
                  <span className="text-xs font-mono text-sky-400 font-bold">{dims.outW}mm</span>
                </div>
                <div className="w-px h-3 bg-white/10" />
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">H:</span>
                  <span className="text-xs font-mono text-sky-400 font-bold">{dims.outH}mm</span>
                </div>
              </div>
            </div>

            <div className="absolute top-4 right-4 bg-zinc-950/80 backdrop-blur border border-white/10 rounded-lg p-2 flex flex-col gap-2">
               <button className="p-1.5 rounded bg-white/5 hover:bg-white/10 transition-colors text-zinc-400" title="Kamera Sıfırla">
                 <Settings2 className="w-4 h-4" />
               </button>
            </div>
        </div>
      </div>
    </div>
  );
}
