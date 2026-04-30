"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Cpu, 
  FileSpreadsheet, 
  ChevronRight, 
  FileSearch,
  Ruler
} from "lucide-react";
import dynamic from "next/dynamic";

const WorkOrderTool = dynamic(() => import("@/components/WorkOrderTool"), { ssr: false });
const BOMManagerTool = dynamic(() => import("@/components/BOMManagerTool"), { ssr: false });
const ProductionDetails = dynamic(() => import("@/components/ProductionDetails"), { ssr: false });

// Types
type WallLayer = { ins: number; in: number; out: number; glue: number };
type WallsConfig = {
  yanSol: WallLayer;
  yanSag: WallLayer;
  on: WallLayer;
  tavan: WallLayer;
  taban: WallLayer;
  kapi: WallLayer;
};

// App States
type AppView = "splash" | "menu" | "is_emri" | "bom" | "uretim";

export default function PeyZeDexApp() {
  const [view, setView] = useState<AppView>("splash");
  
  // Shared state between modules
  const [project, setProject] = useState({
    isAdi: "", adres: "", projeKodu: "", aracMarkasi: "", modelYili: "",
  });

  const [dims, setDims] = useState({ outL: 9500, outW: 2590, outH: 2700 });
  const [gaps, setGaps] = useState({ side: 15, mid: 20, top: 15, bot: 15 });

  const [walls, setWalls] = useState<WallsConfig>({
    yanSol: { ins: 60, in: 2, out: 2, glue: 1 },
    yanSag: { ins: 60, in: 2, out: 2, glue: 1 },
    on: { ins: 80, in: 2, out: 2, glue: 1 },
    tavan: { ins: 80, in: 2, out: 2, glue: 1 },
    taban: { ins: 80, in: 24, out: 3, glue: 1 },
    kapi: { ins: 60, in: 2, out: 2, glue: 1 },
  });

  // Splash Timer
  useEffect(() => {
    if (view === "splash") {
      const timer = setTimeout(() => {
        setView("menu");
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [view]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#070707] text-zinc-100 font-sans selection:bg-sky-500/30">
      <AnimatePresence mode="wait">
        
        {/* 1. SPLASH SCREEN */}
        {view === "splash" && (
          <motion.div 
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] overflow-hidden"
          >
             {/* Tech Background Grid */}
             <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                  style={{
                    backgroundImage: 'linear-gradient(rgba(56, 189, 248, 1) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 1) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                  }} 
             />
             
             <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="relative flex flex-col items-center"
             >
                <div className="w-20 h-20 mb-8 relative">
                   <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 border-2 border-dashed border-sky-500/20 rounded-full"
                   />
                   <div className="absolute inset-2 bg-sky-500 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(14,165,233,0.4)]">
                      <Cpu className="w-10 h-10 text-zinc-950 stroke-[2.5]" />
                   </div>
                </div>
                
                <h1 className="text-5xl font-black tracking-[0.3em] uppercase text-zinc-100 mb-2 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                  Pey<span className="text-sky-500">Ze</span>Dex
                </h1>
                <p className="text-zinc-500 font-mono text-[10px] tracking-[0.5em] uppercase opacity-70">
                  Engineering Systems & CAD Core
                </p>
                
                <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: 240 }}
                   transition={{ delay: 1, duration: 2.5 }}
                   className="mt-8 h-[2px] bg-sky-500/30 relative"
                >
                   <motion.div 
                      animate={{ left: ["0%", "100%", "0%"] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute top-0 w-8 h-full bg-sky-400 shadow-[0_0_10px_#38bdf8]"
                   />
                </motion.div>
             </motion.div>
          </motion.div>
        )}

        {/* 2. MAIN APP CONTAINER (Menu and Tools) */}
        {view !== "splash" && (
          <motion.div 
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full flex flex-col"
          >
             {/* NAV HEADER */}
             <header className="shrink-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5 h-14">
                <div className="w-full px-4 h-full flex items-center justify-between">
                   <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView("menu")}>
                         <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(14,165,233,0.4)] transition-all">
                            <Cpu className="w-5 h-5 text-zinc-900 stroke-[2.5]" />
                         </div>
                         <h1 className="text-zinc-100 font-bold text-lg tracking-wider">PeyZeDex</h1>
                      </div>
                      
                      {view !== "menu" && (
                        <nav className="flex items-center gap-1 bg-zinc-900/50 p-1 rounded-lg border border-white/5">
                           <button 
                              onClick={() => setView("is_emri")}
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${view === 'is_emri' ? 'bg-sky-500 text-zinc-950 shadow-md' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'}`}
                           >
                              <FileSpreadsheet className="w-3.5 h-3.5" />
                              İŞ EMRİ
                           </button>
                           <button 
                              onClick={() => setView("bom")}
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${view === 'bom' ? 'bg-sky-500 text-zinc-950 shadow-md' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'}`}
                           >
                              <FileSearch className="w-3.5 h-3.5" />
                              BOM ANALİZ
                           </button>
                           <button 
                               onClick={() => setView("uretim")}
                               className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${view === 'uretim' ? 'bg-sky-500 text-zinc-950 shadow-md' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'}`}
                            >
                               <Ruler className="w-3.5 h-3.5" />
                               ÜRETİM
                            </button>
                        </nav>
                      )}
                   </div>

                   <div className="flex items-center gap-4 text-xs font-medium text-zinc-500">
                      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/50 border border-white/5">
                         <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                         SYSTEMS READY
                      </div>
                   </div>
                </div>
             </header>

             <main className="flex-1 p-4 overflow-hidden">
                <AnimatePresence mode="wait">
                  {view === "menu" && (
                    <motion.div 
                      key="menu"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      className="h-full flex flex-col items-center justify-center gap-8 max-w-4xl mx-auto"
                    >
                       <div className="text-center space-y-2">
                          <h2 className="text-3xl font-bold text-white tracking-tight">Merkezi Kontrol Paneli</h2>
                          <p className="text-zinc-500 text-sm">Lütfen kullanmak istediğiniz mühendislik modülünü seçiniz.</p>
                       </div>

                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full h-auto">
                          {/* İŞ EMRİ CARD */}
                          <button 
                             onClick={() => setView("is_emri")}
                             className="group relative bg-[#0a0a0a] border border-white/10 p-8 rounded-2xl flex flex-col items-center justify-center text-center hover:border-sky-500/50 hover:bg-zinc-900/50 transition-all shadow-xl"
                          >
                             <div className="absolute top-4 right-4 text-[10px] font-mono text-zinc-700 group-hover:text-sky-500 transition-colors">MOD-01</div>
                             <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-sky-500/10 transition-all border border-white/5">
                                <FileSpreadsheet className="w-8 h-8 text-zinc-400 group-hover:text-sky-400" />
                             </div>
                             <h3 className="text-xl font-bold text-zinc-200 mb-2">İş Emri Yönetimi</h3>
                             <p className="text-zinc-500 text-xs leading-relaxed max-w-[200px]">
                                Kasa boyutları, duvar katmanları ve Excel raporlama modülü.
                             </p>
                             <ChevronRight className="mt-6 w-5 h-5 text-zinc-600 group-hover:text-sky-500 group-hover:translate-x-1 transition-all" />
                          </button>

                          {/* BOM MANAGER CARD */}
                          <button 
                             onClick={() => setView("bom")}
                             className="group relative bg-[#0a0a0a] border border-white/10 p-8 rounded-2xl flex flex-col items-center justify-center text-center hover:border-sky-500/50 hover:bg-zinc-900/50 transition-all shadow-xl"
                          >
                             <div className="absolute top-4 right-4 text-[10px] font-mono text-zinc-700 group-hover:text-sky-500 transition-colors">MOD-03</div>
                             <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-sky-500/10 transition-all border border-white/5">
                                <FileSearch className="w-8 h-8 text-zinc-400 group-hover:text-sky-400" />
                             </div>
                             <h3 className="text-xl font-bold text-zinc-200 mb-2">Smart BOM Analizi</h3>
                             <p className="text-zinc-500 text-xs leading-relaxed max-w-[200px]">
                                SolidWorks veya Solid Edge BOM listelerini analiz et.
                             </p>
                             <ChevronRight className="mt-6 w-5 h-5 text-zinc-600 group-hover:text-sky-500 group-hover:translate-x-1 transition-all" />
                          </button>

                          {/* ÜRETİM ÖLÇÜLERİ CARD */}
                          <button 
                             onClick={() => setView("uretim")}
                             className="group relative bg-[#0a0a0a] border border-white/10 p-8 rounded-2xl flex flex-col items-center justify-center text-center hover:border-sky-500/50 hover:bg-zinc-900/50 transition-all shadow-xl md:col-span-2 lg:col-span-1"
                          >
                             <div className="absolute top-4 right-4 text-[10px] font-mono text-zinc-700 group-hover:text-sky-500 transition-colors">MOD-04</div>
                             <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-sky-500/10 transition-all border border-white/5">
                                <Ruler className="w-8 h-8 text-zinc-400 group-hover:text-sky-400" />
                             </div>
                             <h3 className="text-xl font-bold text-zinc-200 mb-2">Üretim Ölçüleri</h3>
                             <p className="text-zinc-500 text-xs leading-relaxed max-w-[200px]">
                                Yan, ön, tavan ve taban panelleri için kesim planı.
                             </p>
                             <ChevronRight className="mt-6 w-5 h-5 text-zinc-600 group-hover:text-sky-500 group-hover:translate-x-1 transition-all" />
                          </button>
                       </div>

                       <div className="flex items-center gap-3 mt-12 bg-zinc-900/30 px-6 py-2 rounded-full border border-white/5 text-[10px] text-zinc-500 font-mono tracking-widest uppercase">
                          <span className="text-sky-500">PEYZEDEX</span> SYSTEM OS V2.0 // ALL MODULES SYNCED
                       </div>
                    </motion.div>
                  )}

                  {view === "is_emri" && (
                    <motion.div 
                      key="is_emri"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="h-full"
                    >
                       <WorkOrderTool 
                         project={project} setProject={setProject}
                         dims={dims} setDims={setDims}
                         gaps={gaps} setGaps={setGaps}
                         walls={walls} setWalls={setWalls}
                       />
                    </motion.div>
                  )}

                  {view === "bom" && (
                    <motion.div 
                      key="bom"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="h-full"
                    >
                       <BOMManagerTool />
                    </motion.div>
                  )}
                  {view === "uretim" && (
                    <motion.div 
                      key="uretim"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="h-full"
                    >
                       <ProductionDetails 
                          dims={dims} 
                          walls={walls}
                          gaps={gaps}
                       />
                    </motion.div>
                  )}
                </AnimatePresence>
             </main>
          </motion.div>
        )}

      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none z-[-1] opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
    </div>
  );
}
