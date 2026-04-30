"use client";

import React, { useRef, ChangeEvent } from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import {
  Download,
  Upload,
  Layers,
  Ruler,
  AlertCircle,
  FileSpreadsheet
} from "lucide-react";
import dynamic from "next/dynamic";

// Shared Types
export type WallLayer = { ins: number; in: number; out: number; glue: number };
export type WallsConfig = {
  yanSol: WallLayer;
  yanSag: WallLayer;
  on: WallLayer;
  tavan: WallLayer;
  taban: WallLayer;
  kapi: WallLayer;
};

// UI Components
export function Card({ title, icon: Icon, children, className = "" }: { title: string, icon: any, children: React.ReactNode, className?: string }) {
  return (
    <div className={`bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden shadow-lg flex flex-col ${className}`}>
      <div className="px-3 py-2 border-b border-white/5 flex items-center gap-2 bg-white/[0.01]">
        <Icon className="w-3.5 h-3.5 text-sky-400" />
        <h3 className="text-xs font-semibold text-zinc-100 tracking-wide">{title}</h3>
      </div>
      <div className="p-3 bg-zinc-950/50 flex-1">
        {children}
      </div>
    </div>
  )
}

export function TextInput({ value, onChange, placeholder, label }: any) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[9px] uppercase tracking-wider font-semibold text-zinc-500 ml-0.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-zinc-900/50 border border-white/10 rounded-md px-2 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500/50 transition-all shadow-inner"
      />
    </div>
  )
}

export function NumInput({ value, onChange, label, unit }: any) {
  return (
    <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-zinc-900/40 border border-white/5">
      <label className="text-[11px] font-medium text-zinc-400 ml-0.5">{label}</label>
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          value={value === 0 && !value ? '' : value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-16 bg-zinc-950 border border-white/10 rounded px-1.5 py-0.5 text-xs font-mono text-right text-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-500/50 transition-all"
        />
        {unit && <span className="text-[9px] text-zinc-500 font-medium w-3">{unit}</span>}
      </div>
    </div>
  )
}

export function ResultCard({ label, value, unit, special = false, subtext = "" }: any) {
  return (
    <div className={`px-4 py-3 rounded-xl border flex flex-col justify-between h-full ${special ? 'bg-orange-500/5 border-orange-500/20' : 'bg-[#0a0a0a] border-white/10 shadow-md'}`}>
      <span className={`text-[9px] font-bold uppercase tracking-widest ${special ? 'text-orange-400' : 'text-zinc-500'}`}>{label}</span>
      <div className="mt-2 flex flex-col">
        <div className="flex items-baseline gap-1.5">
          <span className={`text-xl font-mono tracking-tight font-light ${special ? 'text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-white'}`}>{value}</span>
          {unit && <span className="text-xs font-medium text-zinc-500">{unit}</span>}
        </div>
        {subtext && <span className="text-[9px] text-zinc-500 font-mono mt-0.5">{subtext}</span>}
      </div>
    </div>
  )
}

interface WorkOrderToolProps {
  project: any;
  setProject: any;
  dims: any;
  setDims: any;
  gaps: any;
  setGaps: any;
  walls: WallsConfig;
  setWalls: any;
}

export default function WorkOrderTool({
  project, setProject, dims, setDims, gaps, setGaps, walls, setWalls
}: WorkOrderToolProps) {
  const getWallTotal = (w: WallLayer) => w.ins + w.in + w.out + w.glue;

  const thick = React.useMemo(() => ({
    yanSol: getWallTotal(walls.yanSol),
    yanSag: getWallTotal(walls.yanSag),
    on: getWallTotal(walls.on),
    tavan: getWallTotal(walls.tavan),
    taban: getWallTotal(walls.taban),
    kapi: getWallTotal(walls.kapi),
  }), [walls]);

  const inL = Math.max(0, dims.outL - thick.on - thick.kapi);
  const inW = Math.max(0, dims.outW - thick.yanSol - thick.yanSag);
  const inH = Math.max(0, dims.outH - thick.tavan - thick.taban);

  // User Specific Manufacturing Dimensions
  const manufacturingYanH = Math.max(0, dims.outH - thick.tavan - (walls.taban.in + walls.taban.glue));
  const manufacturingOnW = Math.max(0, dims.outW - 80); // 40+40 profile offset

  const singleDoorW = Math.max(0, (inW - gaps.side * 2 - gaps.mid) / 2);
  const doorNetH = Math.max(0, inH - gaps.top - gaps.bot);

  const handleProjChange = (field: string, val: string) => setProject((p: any) => ({ ...p, [field]: val }));
  const handleDimChange = (field: string, val: number) => setDims((d: any) => ({ ...d, [field]: isNaN(val) ? 0 : val }));
  const handleGapChange = (field: string, val: number) => setGaps((g: any) => ({ ...g, [field]: isNaN(val) ? 0 : val }));
  const handleWallChange = (wallName: keyof WallsConfig, layerName: keyof WallLayer, val: number) => {
    setWalls((w: any) => ({
      ...w,
      [wallName]: { ...w[wallName], [layerName]: isNaN(val) ? 0 : val },
    }));
  };

  const renderSVGView = () => {
    if (dims.outL <= 0 || dims.outW <= 0 || dims.outH <= 0) return null;

    const MAX_DRAW_H = 150;
    const MAX_DRAW_L = 270;
    const MAX_DRAW_W = 140;

    let scaleH = MAX_DRAW_H / dims.outH;
    let scaleL = MAX_DRAW_L / dims.outL;
    let scaleW = MAX_DRAW_W / dims.outW;
    let scale = Math.min(scaleH, scaleL, scaleW);

    const R_CENTER_X = 80;
    const GROUND_Y = 185;

    const rW = dims.outW * scale;
    const rH = dims.outH * scale;
    const rX = R_CENTER_X - rW / 2;
    const rY = GROUND_Y - rH;
    const riW = inW * scale;
    const riH = inH * scale;
    const riX = R_CENTER_X - riW / 2;
    const riY = GROUND_Y - thick.taban * scale - riH;

    const S_CAB_X = 280;
    const sL = dims.outL * scale;
    const sH = dims.outH * scale;
    const sX = S_CAB_X - sL;
    const sY = GROUND_Y - sH;
    const siL = inL * scale;
    const siH = inH * scale;
    const siX = sX + thick.kapi * scale;
    const siY = GROUND_Y - thick.taban * scale - siH;

    return (
      <svg viewBox="0 0 650 250" className="w-full h-full drop-shadow-2xl opacity-90">
        <defs>
          <marker id="arrow-start" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f97316" />
          </marker>
          <marker id="arrow-end" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f97316" />
          </marker>
        </defs>

        <line x1="0" y1="230" x2="650" y2="230" stroke="#3f3f46" strokeWidth="1" strokeDasharray="4" />

        <g transform="translate(40, 10)">
          <text x="80" y="0" fontSize="10" fill="#71717a" letterSpacing="2" textAnchor="middle" className="font-mono font-medium">REAR VIEW</text>
          <rect x="25" y="200" width="25" height="30" rx="2" fill="none" stroke="#52525b" strokeWidth="1.5" />
          <rect x="110" y="200" width="25" height="30" rx="2" fill="none" stroke="#52525b" strokeWidth="1.5" />
          <rect x="35" y="185" width="90" height="15" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
          <rect x={rX} y={rY} width={rW} height={rH} fill="rgba(56,189,248,0.03)" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x={riX} y={riY} width={Math.max(0, riW)} height={Math.max(0, riH)} fill="none" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="3" />
          <line x1={R_CENTER_X} y1={rY} x2={R_CENTER_X} y2={GROUND_Y} stroke="#38bdf8" strokeWidth="1" opacity={0.6} />
          <line x1={rX} y1={rY - 15} x2={rX + rW} y2={rY - 15} stroke="#f97316" strokeWidth="1" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
          <rect x={R_CENTER_X - 22} y={rY - 22} width="44" height="14" fill="#09090b" rx="2" />
          <text x={R_CENTER_X} y={rY - 11} fontSize="10" fill="#f97316" className="font-mono font-bold" textAnchor="middle">
            {(dims.outW / 1000).toFixed(2)}m
          </text>
          <line x1={rX - 15} y1={rY} x2={rX - 15} y2={GROUND_Y} stroke="#f97316" strokeWidth="1" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
          <rect x={rX - 22} y={rY + rH / 2 - 20} width="14" height="40" fill="#09090b" rx="2" />
          <text transform={`rotate(-90 ${rX - 15} ${rY + rH / 2})`} x={rX - 15} y={rY + rH / 2 + 3} fontSize="10" fill="#f97316" className="font-mono font-bold" textAnchor="middle">
            {(dims.outH / 1000).toFixed(2)}m
          </text>
        </g>

        <line x1="260" y1="10" x2="260" y2="240" stroke="#3f3f46" strokeWidth="1" strokeDasharray="2" />

        <g transform="translate(290, 10)">
          <text x="150" y="0" fontSize="10" fill="#71717a" letterSpacing="2" textAnchor="middle" className="font-mono font-medium">SIDE PROFILE</text>
          <rect x={sX} y="185" width={S_CAB_X - sX + 10} height="10" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
          <g transform="translate(280, 0)">
            <path d="M0,185 L0,80 L30,80 Q40,80 45,100 L55,185 Z" fill="none" stroke="#27272a" strokeWidth="2" />
            <polygon points="5,90 30,90 36,115 5,115" fill="rgba(255, 255, 255, 0.05)" stroke="#3f3f46" strokeWidth="1" />
            <circle cx="35" cy="215" r="15" fill="none" stroke="#52525b" strokeWidth="1.5" />
          </g>
          <g transform={`translate(${sX + sL * 0.15}, 0)`}>
            <circle cx="0" cy="215" r="15" fill="none" stroke="#52525b" strokeWidth="1.5" />
            <circle cx="40" cy="215" r="15" fill="none" stroke="#52525b" strokeWidth="1.5" />
          </g>
          <rect x={sX} y={sY} width={sL} height={sH} fill="rgba(56,189,248,0.03)" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x={siX} y={siY} width={Math.max(0, siL)} height={Math.max(0, siH)} fill="none" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="3" />
          <line x1={sX} y1={sY - 15} x2={S_CAB_X} y2={sY - 15} stroke="#f97316" strokeWidth="1" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
          <rect x={sX + sL / 2 - 22} y={sY - 22} width="44" height="14" fill="#09090b" rx="2" />
          <text x={sX + sL / 2} y={sY - 11} fontSize="10" fill="#f97316" className="font-mono font-bold" textAnchor="middle">
            {(dims.outL / 1000).toFixed(2)}m
          </text>
        </g>
      </svg>
    );
  };

  const fileInputImport = useRef<HTMLInputElement>(null);
  const fileInputExport = useRef<HTMLInputElement>(null);

  const processImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const sheet = workbook.worksheets[0];

      const safeVal = (cellStr: string) => {
        const cell = sheet.getCell(cellStr);
        const val = (cell.value as any)?.result ?? cell.value;
        const parsed = parseFloat(String(val));
        return isNaN(parsed) ? 0 : parsed;
      };

      const safeText = (cellStr: string) => {
        const cell = sheet.getCell(cellStr);
        return cell.value ? String(cell.value) : "";
      };

      setProject({
        isAdi: safeText("C6"),
        adres: safeText("C7"),
        projeKodu: safeText("I7"),
        aracMarkasi: safeText("C12"),
        modelYili: safeText("I12"),
      });

      setDims({
        outL: safeVal("H15") || dims.outL,
        outW: safeVal("D15") || dims.outW,
        outH: safeVal("L15") || dims.outH,
      });

      const buildLayer = (yC: string, iC: string, dC: string, current: WallLayer) => ({
        ins: safeVal(yC) || current.ins,
        in: safeVal(iC) || current.in,
        out: safeVal(dC) || current.out,
        glue: current.glue,
      });

      setWalls({
        yanSol: buildLayer("H21", "I21", "L21", walls.yanSol),
        yanSag: buildLayer("H21", "I21", "L21", walls.yanSag),
        on: buildLayer("H22", "I22", "L22", walls.on),
        tavan: buildLayer("H23", "I23", "L23", walls.tavan),
        taban: buildLayer("H27", "I27", "L27", walls.taban),
        kapi: buildLayer("H36", "I36", "L36", walls.kapi),
      });

      if (fileInputImport.current) fileInputImport.current.value = "";
    } catch (err) {
      console.error(err);
      alert("Dosya okunurken bir hata oluştu.");
    }
  };

  const processExport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const sheet = workbook.worksheets[0];

      sheet.getCell("C6").value = project.isAdi;
      sheet.getCell("C7").value = project.adres;
      sheet.getCell("I7").value = project.projeKodu;
      sheet.getCell("C12").value = project.aracMarkasi;
      sheet.getCell("I12").value = project.modelYili;
      sheet.getCell("C9").value = new Date().toLocaleDateString("tr-TR");

      sheet.getCell("H15").value = dims.outL;
      sheet.getCell("D15").value = dims.outW;
      sheet.getCell("L15").value = dims.outH;

      sheet.getCell("H16").value = Number(inL.toFixed(1));
      sheet.getCell("D16").value = Number(inW.toFixed(1));
      sheet.getCell("L16").value = Number(inH.toFixed(1));

      const boldCenterStyle = (currentStyle: any = {}) => ({
        ...currentStyle,
        font: { ...(currentStyle?.font || {}), bold: true },
        alignment: { ...(currentStyle?.alignment || {}), vertical: "middle", horizontal: "center" },
      });

      const writeLayer = (rowId: keyof WallsConfig, yC: string, iC: string, dC: string, tC: string) => {
        const layer = walls[rowId];
        [ { id: yC, val: layer.ins }, { id: iC, val: layer.in }, { id: dC, val: layer.out }, { id: tC, val: thick[rowId] } ]
        .forEach((item) => {
          const cell = sheet.getCell(item.id);
          cell.value = item.val;
          cell.style = boldCenterStyle(cell.style);
        });
      };

      writeLayer("yanSol", "H21", "I21", "L21", "N21");
      writeLayer("on", "H22", "I22", "L22", "N22");
      writeLayer("tavan", "H23", "I23", "L23", "N23");
      writeLayer("taban", "H27", "I27", "L27", "N27");
      writeLayer("kapi", "H36", "I36", "L36", "N36");

      sheet.getCell("C36").value = Number(singleDoorW.toFixed(1));
      sheet.getCell("E36").value = Number(doorNetH.toFixed(1));

      const buffer = await workbook.xlsx.writeBuffer();
      const pName = project.projeKodu || "is_emri";
      saveAs(new Blob([buffer]), pName + ".xlsx");

      if (fileInputExport.current) fileInputExport.current.value = "";
    } catch (err) {
      console.error(err);
      alert("Şablon doldurulurken bir hata oluştu.");
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="shrink-0 flex items-center justify-between mb-3 px-1">
        <h2 className="text-zinc-400 text-[10px] font-bold uppercase tracking-[0.2em]">İş Emri Veri Yönetimi</h2>
        <div className="flex items-center gap-2">
          <label className="h-7 px-3 rounded bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 text-[10px] font-medium transition-all cursor-pointer flex items-center gap-1.5">
            <Upload className="w-3 h-3" />
            <span>Import</span>
            <input type="file" accept=".xlsx" className="hidden" ref={fileInputImport} onChange={processImport} />
          </label>
          <label className="h-7 px-3 rounded bg-zinc-100 hover:bg-white text-zinc-950 text-[10px] font-medium transition-all cursor-pointer flex items-center gap-1.5 shadow-sm">
            <Download className="w-3 h-3 text-zinc-600" />
            <span>Export</span>
            <input type="file" accept=".xlsx" className="hidden" ref={fileInputExport} onChange={processExport} />
          </label>
        </div>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden items-stretch">
        <div className="w-[300px] shrink-0 flex flex-col gap-3 overflow-y-auto pr-1 custom-scrollbar">
          <Card title="Proje Detayları" icon={FileSpreadsheet}>
            <div className="flex flex-col gap-2.5">
              <TextInput label="İş Adı" placeholder="Örn: 10 Teker Kasa" value={project.isAdi} onChange={(v: string) => handleProjChange("isAdi", v)} />
              <TextInput label="Müşteri" placeholder="Firma A.Ş." value={project.adres} onChange={(v: string) => handleProjChange("adres", v)} />
              <div className="grid grid-cols-2 gap-2">
                 <TextInput label="Marka" placeholder="DAF" value={project.aracMarkasi} onChange={(v: string) => handleProjChange("aracMarkasi", v)} />
                 <TextInput label="Yıl" placeholder="2024" value={project.modelYili} onChange={(v: string) => handleProjChange("modelYili", v)} />
              </div>
              <TextInput label="Proje" placeholder="PRJ-XXXX" value={project.projeKodu} onChange={(v: string) => handleProjChange("projeKodu", v)} />
            </div>
          </Card>

          <Card title="Kasa Dış Ölçüleri" icon={Ruler}>
            <div className="flex flex-col gap-2">
              <NumInput label="Uzunluk (L)" unit="mm" value={dims.outL} onChange={(v: number) => handleDimChange("outL", v)} />
              <NumInput label="Genişlik (W)" unit="mm" value={dims.outW} onChange={(v: number) => handleDimChange("outW", v)} />
              <NumInput label="Yükseklik (H)" unit="mm" value={dims.outH} onChange={(v: number) => handleDimChange("outH", v)} />
            </div>
          </Card>

          <Card title="Tolerans / Paylar" icon={AlertCircle}>
            <div className="flex flex-col gap-2">
              <NumInput label="Sol/Sağ" unit="mm" value={gaps.side} onChange={(v: number) => handleGapChange("side", v)} />
              <NumInput label="Ara Çarpma" unit="mm" value={gaps.mid} onChange={(v: number) => handleGapChange("mid", v)} />
              <NumInput label="Üst Kiriş" unit="mm" value={gaps.top} onChange={(v: number) => handleGapChange("top", v)} />
              <NumInput label="Alt Eşik" unit="mm" value={gaps.bot} onChange={(v: number) => handleGapChange("bot", v)} />
            </div>
          </Card>
        </div>

        <div className="flex-1 flex flex-col gap-3 min-w-0 h-full overflow-hidden">
          <Card title="Duvar Katman Konfigürasyonu" icon={Layers} className="pb-0 shrink-0">
             <div className="overflow-x-auto -mx-3 -mb-3">
               <table className="w-full text-left border-collapse min-w-[500px]">
                 <thead>
                   <tr className="border-b border-white/5 bg-white/[0.02]">
                     <th className="py-2 px-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider w-[100px]">Bölge</th>
                     <th className="py-2 px-2 text-[9px] font-mono text-zinc-500 uppercase tracking-widest text-center">Yalıtım</th>
                     <th className="py-2 px-2 text-[9px] font-mono text-zinc-500 uppercase tracking-widest text-center">İç Yüzey</th>
                     <th className="py-2 px-2 text-[9px] font-mono text-zinc-500 uppercase tracking-widest text-center">Dış Yüzey</th>
                     <th className="py-2 px-2 text-[9px] font-mono text-zinc-500 uppercase tracking-widest text-center">Yapış.</th>
                     <th className="py-2 px-3 text-[10px] font-semibold text-sky-500 uppercase tracking-wider text-center bg-sky-500/5">Top.</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-white/5">
                   {Object.entries({yanSol: "Sol Yan", yanSag: "Sağ Yan", on: "Ön", tavan: "Tavan", taban: "Taban", kapi: "Kapı"}).map(([key, label]) => {
                     const rowKey = key as keyof WallsConfig;
                     const layer = walls[rowKey];
                     return (
                       <tr key={key} className="group hover:bg-white/[0.01] transition-colors">
                         <td className="py-1.5 px-3 border-r border-white/5 bg-white/[0.01]">
                           <div className="flex items-center gap-1.5">
                             <div className="w-1.5 h-1.5 rounded-full bg-zinc-600 group-hover:bg-sky-500 transition-colors" />
                             <span className="text-xs font-medium text-zinc-300">{label}</span>
                           </div>
                         </td>
                         {(["ins", "in", "out", "glue"] as const).map(prop => (
                           <td key={prop} className="p-1 border-r border-white/5 relative">
                             <input 
                               type="number"
                               value={layer[prop] === 0 && !layer[prop] ? '' : layer[prop]}
                               onChange={(e) => handleWallChange(rowKey, prop, parseFloat(e.target.value))}
                               className="w-full bg-transparent border border-transparent focus:bg-zinc-900 focus:border-white/10 hover:bg-zinc-900/50 rounded px-1 py-1 text-center text-xs font-mono text-zinc-300 focus:text-sky-400 transition-all outline-none"
                             />
                           </td>
                         ))}
                         <td className="py-1.5 px-3 text-center bg-sky-500/5">
                           <div className="inline-flex min-w-[2.5rem] items-center justify-center bg-sky-400/10 text-sky-400 font-mono text-xs font-bold px-1.5 py-0.5 rounded">
                             {thick[rowKey]}
                           </div>
                         </td>
                       </tr>
                     )
                   })}
                 </tbody>
               </table>
             </div>
          </Card>

          <div className="flex-1 relative bg-[#030712] rounded-xl border border-white/10 overflow-hidden shadow-inner flex items-center justify-center">
            <div className="absolute inset-0 opacity-[0.1]" 
                 style={{
                   backgroundImage: `
                     linear-gradient(rgba(56, 189, 248, 1) 1px, transparent 1px),
                     linear-gradient(90deg, rgba(56, 189, 248, 1) 1px, transparent 1px),
                     linear-gradient(rgba(56, 189, 248, 1) 1px, transparent 1px),
                     linear-gradient(90deg, rgba(56, 189, 248, 1) 1px, transparent 1px)
                   `,
                   backgroundSize: '10px 10px, 10px 10px, 50px 50px, 50px 50px',
                   backgroundPosition: '-1px -1px, -1px -1px, -1px -1px, -1px -1px'
                 }} 
            />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#030712] to-transparent pointer-events-none" />
            <div className="absolute inset-0 flex items-center justify-center p-2">
              {renderSVGView()}
            </div>
            <div className="absolute top-2 left-2 bg-zinc-950/80 backdrop-blur border border-white/10 px-2 py-1 rounded text-[9px] text-zinc-400 font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <ResultCard label="NET L" value={inL.toFixed(1)} unit="mm" />
            <ResultCard label="NET W" value={inW.toFixed(1)} unit="mm" />
            <ResultCard label="NET H" value={inH.toFixed(1)} unit="mm" subtext={`T:${thick.tavan}/B:${thick.taban}`} />
          </div>

        </div>
      </div>
    </div>
  );
}
