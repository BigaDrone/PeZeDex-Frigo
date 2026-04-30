"use client";

import React, { useState } from "react";
import { 
  Box, 
  Ruler, 
  ArrowRight, 
  Layers, 
  ArrowDownToLine, 
  ArrowUpToLine,
  Layout,
  Maximize2,
  X,
  FileText,
  Scissors
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";

const DetailedBaseModel = dynamic(() => import("./DetailedBaseModel"), { ssr: false });

type WallLayer = { ins: number; in: number; out: number; glue: number };
type WallsConfig = {
  yanSol: WallLayer;
  yanSag: WallLayer;
  on: WallLayer;
  tavan: WallLayer;
  taban: WallLayer;
  kapi: WallLayer;
};

interface ProductionDetailsProps {
  dims: { outL: number; outW: number; outH: number };
  walls: WallsConfig;
  gaps: { side: number; mid: number; top: number; bot: number };
}

const PanelCard = ({ title, width, height, thickness, icon: Icon, color = "sky", label1 = "Genişlik (W)", label2 = "Yükseklik (H)", onClick }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    onClick={onClick}
    className="bg-zinc-900/40 border border-white/5 rounded-2xl p-6 hover:border-sky-500/30 hover:bg-sky-500/[0.02] transition-all group overflow-hidden relative cursor-pointer active:scale-[0.98]"
  >
    <div className={`absolute -right-4 -top-4 w-24 h-24 bg-${color}-500/5 blur-3xl group-hover:bg-${color}-500/10 transition-all`} />
    
    <div className="flex items-start justify-between mb-8">
      <div className={`w-12 h-12 rounded-xl bg-zinc-950 flex items-center justify-center border border-white/5 group-hover:border-sky-500/30 transition-colors`}>
        <Icon className={`w-6 h-6 text-zinc-500 group-hover:text-sky-400 transition-colors`} />
      </div>
      <div className="flex flex-col items-end">
        <div className="text-[10px] font-mono text-zinc-600 group-hover:text-zinc-400 uppercase tracking-widest">
            Panel ID: {title.replace(/\s+/g, '-').toUpperCase()}
        </div>
        <div className="text-[8px] text-sky-500/50 group-hover:text-sky-500 font-bold mt-1">DETAY GÖRÜNTÜLE &gt;</div>
      </div>
    </div>

    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
      {title}
      <span className="text-[10px] font-normal text-zinc-500 bg-white/5 px-2 py-0.5 rounded uppercase tracking-tighter">Manufacturing Ready</span>
    </h3>

    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-1">
        <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">{label1}</label>
        <div className="text-2xl font-mono text-white flex items-baseline gap-1">
          {width.toFixed(1)}
          <span className="text-xs text-zinc-600">mm</span>
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">{label2}</label>
        <div className="text-2xl font-mono text-white flex items-baseline gap-1">
          {height.toFixed(1)}
          <span className="text-xs text-zinc-600">mm</span>
        </div>
      </div>
    </div>

    <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <span className="text-[9px] text-zinc-600 uppercase font-bold">Kalınlık</span>
          <span className="text-sm font-mono text-sky-400">{thickness} mm</span>
        </div>
        <div className="w-[1px] h-6 bg-white/5" />
        <div className="flex flex-col">
          <span className="text-[9px] text-zinc-600 uppercase font-bold">Alan</span>
          <span className="text-sm font-mono text-zinc-400">{((width * height) / 1000000).toFixed(2)} m²</span>
        </div>
      </div>
    </div>
  </motion.div>
);

export default function ProductionDetails({ dims, walls, gaps }: ProductionDetailsProps) {
  const [selectedPanel, setSelectedPanel] = useState<string | null>(null);

  const getWallTotal = (w: WallLayer) => w.ins + w.in + w.out + w.glue;

  const thick = {
    yanSol: getWallTotal(walls.yanSol),
    yanSag: getWallTotal(walls.yanSag),
    on: getWallTotal(walls.on),
    tavan: getWallTotal(walls.tavan),
    taban: getWallTotal(walls.taban),
    kapi: getWallTotal(walls.kapi),
  };

  const inW = Math.max(0, dims.outW - thick.yanSol - thick.yanSag);
  const inH = Math.max(0, dims.outH - thick.tavan - thick.taban);

  const manufacturingYanH = Math.max(0, dims.outH - thick.tavan - (walls.taban.in + walls.taban.glue));
  const manufacturingOnW = Math.max(0, dims.outW - 80); 
  const manufacturingTabanL = dims.outL; 

  const manufacturingDoorW = Math.max(0, (inW - gaps.side * 2 - gaps.mid) / 2);
  const manufacturingDoorH = Math.max(0, inH - gaps.top - gaps.bot);

  return (
    <div className="h-full flex flex-col space-y-6 relative">
      <AnimatePresence>
        {selectedPanel === "Taban Paneli" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-[#050505] flex flex-col"
          >
             <div className="shrink-0 flex items-center justify-between p-6 border-b border-white/5 bg-[#0a0a0a]">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center">
                      <ArrowDownToLine className="w-6 h-6 text-sky-500" />
                   </div>
                   <div>
                      <h2 className="text-xl font-bold text-white uppercase tracking-tight">Taban Teknik Detay ve 3D Karkas</h2>
                      <p className="text-xs text-zinc-500">SolidWorks CAD datasına göre hazırlanan teknik çizim.</p>
                   </div>
                </div>
                <button 
                  onClick={() => setSelectedPanel(null)}
                  className="w-10 h-10 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center hover:bg-zinc-800 transition-colors"
                >
                   <X className="w-5 h-5 text-zinc-400" />
                </button>
             </div>

             <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 overflow-hidden">
                <div className="lg:col-span-3 h-full">
                   <DetailedBaseModel length={dims.outL} width={dims.outW} />
                </div>
                
                <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                   <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5">
                      <h4 className="text-[10px] font-black text-sky-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <FileText className="w-3 h-3" />
                        PROFİL KESİM LİSTESİ
                      </h4>
                      <div className="space-y-4">
                         <div className="flex flex-col gap-1">
                            <span className="text-[9px] text-zinc-500">LONGITUDINAL (SIDE)</span>
                            <div className="flex justify-between items-center bg-black/30 p-2 rounded border border-white/5">
                               <span className="text-xs text-zinc-300">40x60x2 mm</span>
                               <span className="text-xs font-mono text-sky-400">2x {dims.outL}mm</span>
                            </div>
                         </div>
                         <div className="flex flex-col gap-1">
                            <span className="text-[9px] text-zinc-500">CROSS MEMBERS</span>
                            <div className="flex justify-between items-center bg-black/30 p-2 rounded border border-white/5">
                               <span className="text-xs text-zinc-300">40x60x2 mm</span>
                               <span className="text-xs font-mono text-sky-400">23x 2510mm</span>
                            </div>
                         </div>
                         <div className="flex flex-col gap-1">
                            <span className="text-[9px] text-zinc-500">REAR REINFORCED</span>
                            <div className="flex justify-between items-center bg-black/30 p-2 rounded border border-white/5">
                               <span className="text-xs text-zinc-300">40x80x2 mm</span>
                               <span className="text-xs font-mono text-emerald-400">1x 2510mm</span>
                            </div>
                         </div>
                      </div>
                   </div>

                   <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5">
                      <h4 className="text-[10px] font-black text-sky-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Scissors className="w-3 h-3" />
                        PLYWOOD PANEL DETAY
                      </h4>
                      <div className="space-y-3">
                         <div className="flex flex-col gap-1">
                            <span className="text-[9px] text-zinc-500">MALZEME</span>
                            <span className="text-xs text-zinc-300">Huș Plywood (Anti-slip)</span>
                         </div>
                         <div className="flex flex-col gap-1">
                            <span className="text-[9px] text-zinc-500">ÖLÇÜLER</span>
                            <span className="text-xs font-mono text-zinc-200">2420 x {dims.outL} mm</span>
                         </div>
                         <div className="flex flex-col gap-1">
                            <span className="text-[9px] text-zinc-500">KALINLIK</span>
                            <span className="text-xs font-mono text-zinc-200">24 mm</span>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="shrink-0 flex items-center justify-between bg-zinc-900/50 border border-white/5 p-4 rounded-2xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Ruler className="w-5 h-5 text-sky-500" />
            Üretim Panel Kesim Ölçüleri
          </h2>
          <p className="text-xs text-zinc-500 mt-1">Sistem tarafından hesaplanan CNC ve manuel kesim detayları.</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
          <PanelCard title="Sol Yan Duvar" width={dims.outL} height={manufacturingYanH} thickness={thick.yanSol} icon={Layout} label1="Uzunluk (L)" label2="Yükseklik (H)" />
          <PanelCard title="Sağ Yan Duvar" width={dims.outL} height={manufacturingYanH} thickness={thick.yanSag} icon={Layout} label1="Uzunluk (L)" label2="Yükseklik (H)" />
          <PanelCard title="Ön Duvar" width={manufacturingOnW} height={manufacturingYanH} thickness={thick.on} icon={ArrowRight} label1="Genişlik (W)" label2="Yükseklik (H)" />
          <PanelCard title="Tavan Paneli" width={dims.outL} height={dims.outW} thickness={thick.tavan} icon={ArrowUpToLine} label1="Uzunluk (L)" label2="Genişlik (W)" />
          <PanelCard 
            title="Taban Paneli" 
            width={dims.outL} 
            height={dims.outW} 
            thickness={thick.taban} 
            icon={ArrowDownToLine} 
            label1="Uzunluk (L)" 
            label2="Genişlik (W)" 
            onClick={() => setSelectedPanel("Taban Paneli")}
          />
          <PanelCard title="Arka Kapı Kanatları (x2)" width={manufacturingDoorW} height={manufacturingDoorH} thickness={thick.kapi} icon={Maximize2} color="emerald" label1="Genişlik (W)" label2="Yükseklik (H)" />
        </div>
      </div>
    </div>
  );
}
