"use client";

import React, { useMemo, useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { 
  OrbitControls, 
  Grid, 
  PerspectiveCamera, 
  Text, 
  Edges,
  GizmoHelper,
  GizmoViewport,
  ContactShadows,
  Environment,
  Bounds,
  useBounds
} from "@react-three/drei";
import { 
  Eye, 
  EyeOff, 
  Boxes, 
  Info, 
  Layers, 
  ChevronRight, 
  ChevronDown, 
  PanelRightClose, 
  PanelRightOpen,
  Scissors,
  FileText,
  MousePointer2,
  Focus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import * as THREE from "three";

interface DetailedBaseModelProps {
  length: number;
  width: number;
}

const PROFILES = {
  P40x60: { w: 0.04, h: 0.06, color: "#cbd5e1", name: "40x60x2.5 Kutu Profil" },
  P40x80: { w: 0.04, h: 0.08, color: "#94a3b8", name: "40x80x2.5 Kutu Profil" },
};

function SelectToFocus({ children }: { children: React.ReactNode }) {
  const bounds = useBounds();
  return (
    <group 
      onPointerMissed={(e) => e.button === 0 && bounds.refresh().fit()} 
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 2) bounds.refresh(e.object).fit();
      }}
    >
      {children}
    </group>
  );
}

function Part({ id, position, args, color, selected, visible, onSelect, label }: any) {
  const [hovered, setHovered] = useState(false);
  
  if (!visible) return null;

  return (
    <group position={position}>
      <mesh
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
        onClick={(e) => { e.stopPropagation(); onSelect(id); }}
        castShadow
        receiveShadow
      >
        <boxGeometry args={args} />
        <meshStandardMaterial 
          color={selected ? "#38bdf8" : hovered ? "#ffffff" : color} 
          metalness={0.4} 
          roughness={0.3} 
        />
        {(selected || hovered) && (
          <Edges 
            threshold={15} 
            color={selected ? "#0ea5e9" : "#64748b"} 
            lineWidth={selected ? 4 : 2} 
          />
        )}
      </mesh>
      {label && selected && (
        <Text
          position={[0, args[1] / 2 + 0.25, 0]}
          rotation={[0, Math.PI / 2, 0]}
          fontSize={0.09}
          color="#38bdf8"
          anchorY="bottom"
          font="https://fonts.gstatic.com/s/inter/v12/UcCOjFZA6On56fmjbKesA2Wv_M8.woff"
        >
          {label}
        </Text>
      )}
    </group>
  );
}

function BaseStructure({ length, width, visibleItems, selectedId, onSelect }: any) {
  const l = (length || 9500) / 1000;
  const w = (width || 2590) / 1000;
  const spacingInMm = [400, 377, 376, 377, 377, 376, 377, 377, 376, 425];

  const { crossMembers, plywoodSheets, shims } = useMemo(() => {
    const cross = [];
    const shimList = [];
    
    // Front Member
    cross.push({ id: "cross-front", x: 0.02, type: PROFILES.P40x60, label: "A-01 (Ön)" });
    shimList.push({ id: "shim-front", x: 0.02, w: 0.04, h: 0.02, l: w - 0.08, label: "A-01 Besleme" });
    
    let currentX = 0.02; // Start from front profile center
    let spaceIdx = 0;
    while (currentX < l - 0.2) {
      const space = (spacingInMm[spaceIdx % spacingInMm.length] || 377) / 1000;
      currentX += space;
      if (currentX > l - 0.06) break;
      const id = `cross-mid-${spaceIdx}`;
      cross.push({ id, x: currentX, type: PROFILES.P40x60, label: `Kuşak ${spaceIdx + 1}` });
      shimList.push({ id: `shim-mid-${spaceIdx}`, x: currentX, w: 0.04, h: 0.02, l: w - 0.08, label: "Besleme" });
      spaceIdx++;
    }
    
    // Rear Member
    cross.push({ id: "cross-rear", x: l - 0.02, type: PROFILES.P40x80, label: "Ö-03 (Arka)" });

    // Side Rails
    shimList.push({ id: "shim-rail-l", x: l/2, w: l, h: 0.02, l: 0.04, isLong: true, side: 'l' });
    shimList.push({ id: "shim-rail-r", x: l/2, w: l, h: 0.02, l: 0.04, isLong: true, side: 'r' });

    // Plywood Panel tiling
    const sheets = [];
    const standardSheetW = 1.250;
    let currentSheetX = 0;
    while (currentSheetX < l) {
      const remainingLength = l - currentSheetX;
      if (remainingLength < 0.01) break;
      const sheetL = Math.min(standardSheetW, remainingLength);
      sheets.push({
        id: `ply-sheet-${sheets.length}`,
        x: currentSheetX,
        l: sheetL,
        w: 2.420,
        label: `Zemin Plywood ${sheets.length + 1}`
      });
      currentSheetX += sheetL;
    }
    
    return { crossMembers: cross, plywoodSheets: sheets, shims: shimList };
  }, [l, w]);

  return (
    <group position={[-l / 2, 0, 0]}>
      {/* Side Rails */}
      <Part id="side-rail-l" position={[l / 2, 0.03, w / 2 - 0.02]} args={[l, 0.06, 0.04]} color="#1e293b" selected={selectedId === "side-rail-l"} visible={visibleItems["side-rail-l"]} onSelect={onSelect} label="Sol Yan Şasi" />
      <Part id="side-rail-r" position={[l / 2, 0.03, -w / 2 + 0.02]} args={[l, 0.06, 0.04]} color="#1e293b" selected={selectedId === "side-rail-r"} visible={visibleItems["side-rail-r"]} onSelect={onSelect} label="Sağ Yan Şasi" />

      {/* Cross Members */}
      {crossMembers.map((p: any) => (
        <Part key={p.id} id={p.id} position={[p.x, p.type.h / 2, 0]} args={[p.type.w, p.type.h, w - 0.08]} color={p.type.color} selected={selectedId === p.id} visible={visibleItems[p.id]} onSelect={onSelect} label={p.label} />
      ))}

      {/* Shims */}
      {shims.map((s: any) => (
        <Part 
          key={s.id} 
          id={s.id} 
          position={s.isLong ? [s.x, 0.07, s.side === 'l' ? w/2 - 0.02 : -w/2 + 0.02] : [s.x, 0.07, 0]} 
          args={s.isLong ? [s.w, 0.02, 0.04] : [s.w, 0.02, w - 0.08]} 
          color="#78350f" 
          selected={selectedId === s.id} 
          visible={visibleItems[s.id]} 
          onSelect={onSelect} 
          label={s.label} 
        />
      ))}

      {/* Plywood */}
      {plywoodSheets.map((s: any) => (
        <Part 
          key={s.id} 
          id={s.id} 
          position={[s.x + s.l / 2, 0.08 + 0.012, 0]} 
          args={[s.l - 0.01, 0.024, s.w]} 
          color="#451a03" 
          selected={selectedId === s.id} 
          visible={visibleItems[s.id]} 
          onSelect={onSelect} 
          label={s.label} 
        />
      ))}
    </group>
  );
}

export default function DetailedBaseModel({ length, width }: DetailedBaseModelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["p4060", "plywood"]);
  
  const [visibleItems, setVisibleItems] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {
      "side-rail-l": true, "side-rail-r": true, "cross-front": true, "cross-rear": true,
      "shim-front": true, "shim-rail-l": true, "shim-rail-r": true,
    };
    for(let i=0; i<60; i++) { init[`cross-mid-${i}`] = true; init[`shim-mid-${i}`] = true; }
    for(let i=0; i<30; i++) init[`ply-sheet-${i}`] = true;
    return init;
  });

  const l_meters = (length || 9500) / 1000;
  const standardSheetW = 1.250;
  const midCount = length ? Math.floor(length / 377) : 23;

  return (
    <div className="w-full h-full bg-[#050505] relative rounded-xl border border-white/5 overflow-hidden flex select-none">
      <div className="flex-1 relative bg-zinc-950">
        <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-xl z-50 text-sky-400 font-mono text-[10px] tracking-[0.3em] uppercase animate-pulse">Initializing CAD Core...</div>}>
          <Canvas shadows gl={{ antialias: true }} dpr={[1, 2]}>
          <color attach="background" args={["#111111"]} />
          <PerspectiveCamera makeDefault position={[15, 12, 15]} fov={25} />
          
          <OrbitControls 
                makeDefault 
                enableDamping 
                dampingFactor={0.1}
                minDistance={0.5} 
                maxDistance={100}
                rotateSpeed={1}
                zoomSpeed={1.5}
                mouseButtons={{
                  LEFT: THREE.MOUSE.ROTATE,
                  MIDDLE: THREE.MOUSE.ROTATE,
                  RIGHT: THREE.MOUSE.PAN
                }}
          />
          
          <ambientLight intensity={3} />
          <directionalLight position={[20, 50, 20]} intensity={4} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
          <directionalLight position={[-20, 30, -20]} intensity={2.5} color="#38bdf8" />
          <pointLight position={[0, 10, 0]} intensity={3} />
          <hemisphereLight intensity={2} groundColor="#000000" />
          
          <Environment preset="city" />

          <Grid 
              infiniteGrid 
              fadeDistance={100} 
              fadeStrength={10} 
              sectionSize={5} 
              sectionColor="#38bdf8" 
              sectionThickness={2} 
              cellSize={1} 
              cellColor="#334155" 
              position={[0, -0.05, 0]}
          />
          
          <Bounds fit clip observe margin={1.1}>
            <SelectToFocus>
              <BaseStructure 
                  length={length} 
                  width={width} 
                  visibleItems={visibleItems} 
                  selectedId={selectedId} 
                  onSelect={setSelectedId} 
              />
            </SelectToFocus>
          </Bounds>

          <GizmoHelper alignment="bottom-left" margin={[100, 100]}>
              <GizmoViewport axisColors={["#ef4444", "#22c55e", "#3b82f6"]} labelColor="white" />
          </GizmoHelper>

          <ContactShadows resolution={1024} scale={50} blur={3} opacity={0.7} far={30} color="#000000" position={[0, -0.01, 0]} />
        </Canvas>
      </Suspense>

      {/* UI OVERLAY */}
        <div className="absolute top-8 left-8 pointer-events-none">
            <h3 className="text-[10px] font-black text-sky-500 tracking-[0.4em] uppercase">VIEWPORT: MASTER_CAD_VIEW</h3>
            <p className="text-[8px] text-zinc-500 font-mono mt-1 tracking-widest uppercase">System Core / Assembly Active</p>
        </div>

        <div className="absolute bottom-6 left-6 flex items-center gap-3">
            <button 
                onClick={() => setSelectedId(null)}
                className="h-10 px-6 bg-black/80 backdrop-blur-md border border-white/10 rounded-2xl text-[10px] font-black text-zinc-400 hover:text-white transition-all uppercase tracking-widest flex items-center gap-2 hover:bg-zinc-900 shadow-2xl"
            >
                <Focus className="w-3.5 h-3.5" /> Seçimi Sıfırla
            </button>
        </div>

        <button 
           onClick={() => setIsSidebarOpen(!isSidebarOpen)}
           className="absolute top-4 right-4 z-20 w-12 h-12 bg-black/80 border border-white/10 rounded-2xl flex items-center justify-center text-zinc-400 hover:text-sky-400 transition-all shadow-2xl backdrop-blur-md"
        >
           {isSidebarOpen ? <PanelRightClose className="w-6 h-6" /> : <PanelRightOpen className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 340, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="h-full bg-black border-l border-white/5 flex flex-col overflow-hidden"
          >
            <div className="p-8 border-b border-white/5 bg-[#0a0a0a] flex items-center gap-4">
               <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center border border-sky-500/20">
                  <Boxes className="w-6 h-6 text-sky-500" />
               </div>
               <div>
                  <h4 className="text-[11px] font-black text-white uppercase tracking-[0.2em] mb-1">Bileşen Listesi</h4>
                  <p className="text-[9px] text-zinc-600 font-mono uppercase tracking-widest">ASM_R3F_TABAN_001</p>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
              <TreeGroup name="40x60 Profiller" expanded={expandedGroups.includes("p4060")} onToggle={()=>setExpandedGroups(p=>p.includes("p4060")?p.filter(x=>x!=="p4060"):[...p,"p4060"])} icon={FileText}>
                 <TreeItem id="side-rail-l" name="Sol Yan Şasi (Ö-01)" visible={visibleItems["side-rail-l"]} selected={selectedId === "side-rail-l"} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} />
                 <TreeItem id="side-rail-r" name="Sağ Yan Şasi (Ö-01)" visible={visibleItems["side-rail-r"]} selected={selectedId === "side-rail-r"} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} />
                 <TreeItem id="cross-front" name="Ön Kuşak (A-01)" visible={visibleItems["cross-front"]} selected={selectedId === "cross-front"} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} />
                 {Array.from({ length: Math.max(1, midCount) }).map((_, i) => (
                    <TreeItem key={i} id={`cross-mid-${i}`} name={`Ara Kuşak ${i+1}`} visible={visibleItems[`cross-mid-${i}`]} selected={selectedId === `cross-mid-${i}`} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} />
                 ))}
              </TreeGroup>

              <TreeGroup name="40x80 Profiller" expanded={expandedGroups.includes("p4080")} onToggle={()=>setExpandedGroups(p=>p.includes("p4080")?p.filter(x=>x!=="p4080"):[...p,"p4080"])} icon={FileText}>
                  <TreeItem id="cross-rear" name="Arka Eşik Profili (A-12)" visible={visibleItems["cross-rear"]} selected={selectedId === "cross-rear"} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} color="text-sky-300" />
              </TreeGroup>

              <TreeGroup name="Besleme Çıtaları" expanded={expandedGroups.includes("shims")} onToggle={()=>setExpandedGroups(p=>p.includes("shims")?p.filter(x=>x!=="shims"):[...p,"shims"])} icon={Scissors}>
                 <TreeItem id="shim-rail-l" name="Sol Ray Besleme" visible={visibleItems["shim-rail-l"]} selected={selectedId === "shim-rail-l"} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} color="text-amber-800" />
                 <TreeItem id="shim-rail-r" name="Sağ Ray Besleme" visible={visibleItems["shim-rail-r"]} selected={selectedId === "shim-rail-r"} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} color="text-amber-800" />
                 {Array.from({ length: Math.max(1, midCount) }).map((_, i) => (
                    <TreeItem key={i} id={`shim-mid-${i}`} name={`Besleme ${i+1}`} visible={visibleItems[`shim-mid-${i}`]} selected={selectedId === `shim-mid-${i}`} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} color="text-amber-800" />
                 ))}
              </TreeGroup>

              <TreeGroup name="Zemin Plywood" expanded={expandedGroups.includes("plywood")} onToggle={()=>setExpandedGroups(p=>p.includes("plywood")?p.filter(x=>x!=="plywood"):[...p,"plywood"])} icon={Layers}>
                 {Array.from({ length: Math.max(1, Math.ceil(l_meters / standardSheetW)) }).map((_, i) => (
                    <TreeItem key={i} id={`ply-sheet-${i}`} name={`Plywood Panel ${i+1}`} visible={visibleItems[`ply-sheet-${i}`]} selected={selectedId === `ply-sheet-${i}`} onToggle={(id:any)=>setVisibleItems(v=>({...v,[id]:!v[id]}))} onSelect={setSelectedId} color="text-orange-950" />
                 ))}
              </TreeGroup>
            </div>

            {selectedId && (
                <motion.div 
                  initial={{ y: 50, opacity: 0 }} 
                  animate={{ y: 0, opacity: 1 }} 
                  className="p-8 bg-zinc-900/50 border-t border-white/5"
                >
                    <h5 className="text-[10px] font-black text-sky-500 uppercase mb-4 flex items-center gap-2">
                        <Info className="w-3.5 h-3.5" /> Mühendislik Kartı
                    </h5>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center p-3 rounded-xl bg-black/40 border border-white/5">
                            <span className="text-[9px] text-zinc-500 uppercase font-black">Segment ID</span>
                            <span className="text-[10px] text-zinc-100 font-mono">{selectedId.toUpperCase()}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-xl bg-black/40 border border-white/5">
                            <span className="text-[9px] text-zinc-500 uppercase font-black">Malzeme</span>
                            <span className="text-[10px] text-zinc-100 uppercase font-bold tracking-tighter">S235JR Standard</span>
                        </div>
                    </div>
                </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TreeGroup({ name, expanded, onToggle, children, icon: Icon }: any) {
    return (
        <div className="mb-2">
            <button 
                onClick={onToggle} 
                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${expanded ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'}`}
            >
                <div className="flex items-center gap-4">
                    <Icon className={`w-4 h-4 ${expanded ? 'text-sky-400' : 'text-zinc-600'}`} />
                    <span className={`text-[10px] font-black uppercase tracking-wider ${expanded ? 'text-zinc-100' : 'text-zinc-500'}`}>{name}</span>
                </div>
                {expanded ? <ChevronDown className="w-4 h-4 text-zinc-700" /> : <ChevronRight className="w-4 h-4 text-zinc-700" />}
            </button>
            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="pl-5 overflow-hidden border-l border-white/10 ml-7 mt-2 space-y-1"
                    >
                        {children}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function TreeItem({ id, name, visible, selected, onToggle, onSelect, color = "text-sky-500" }: any) {
    return (
        <div 
            onClick={() => onSelect(id)} 
            className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${selected ? 'bg-sky-500/10 ring-1 ring-sky-500/30' : 'hover:bg-white/[0.03]'}`}
        >
            <div className="flex items-center gap-3 min-w-0 pr-2">
                <Layers className={`shrink-0 w-3.5 h-3.5 ${visible ? color : 'text-zinc-900'}`} />
                <span className={`text-[10px] font-bold truncate tracking-tight transition-colors ${visible ? (selected ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-200') : 'text-zinc-800'}`}>{name}</span>
            </div>
            <button 
                onClick={(e) => { e.stopPropagation(); onToggle(id); }} 
                className={`shrink-0 p-2 rounded-lg transition-all ${visible ? 'text-zinc-600 hover:text-sky-400 hover:bg-sky-500/10' : 'text-zinc-950'}`}
            >
                {visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
        </div>
    );
}
