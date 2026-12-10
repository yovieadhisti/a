import React, { useState } from "react";
import { Check, AlertTriangle, Activity, ChevronDown, ChevronUp, Layers, RotateCcw, AlertCircle } from "lucide-react";
import { STAGES, STAGE_PIC_COLORS, PIC_LABEL, stageInfo, draftAktaRound } from "../data/stages";
import { StageEntry, JenisAjuan } from "../types";
import { extractCleanReason } from "../utils/returnHelper";

interface StageFlowProps {
  currentStage: number;
  stageLog?: StageEntry[];
  jenis?: JenisAjuan;
}

export const StageFlow: React.FC<StageFlowProps> = ({ currentStage, stageLog, jenis }) => {
  const [expanded, setExpanded] = useState(false);
  const isPenutupan = jenis === "Penutupan";
  const isSelesai = isPenutupan ? currentStage >= 11 : currentStage > 10;
  const lastEntry = stageLog && stageLog.length > 0 ? stageLog[stageLog.length - 1] : null;
  const isDikembalikan = lastEntry && (lastEntry.toStage < lastEntry.fromStage || (lastEntry.note && lastEntry.note.toLowerCase().includes("dikembalikan")));
  const isDraftAkta = !isPenutupan && currentStage === 7;
  const aktaRound = isDraftAkta ? draftAktaRound(stageLog || []) : 0;
  const cleanReason = lastEntry?.note ? extractCleanReason(lastEntry.note) : "";

  const currentStageObj = stageInfo(currentStage, jenis);
  const currentPic = currentStageObj?.pic || "cabang";

  const allNodes: { displayNo: number; label: string; pic: string; ids: number[] }[] = [];

  if (isPenutupan) {
    allNodes.push(
      { displayNo: 1, label: "1. Belum Lengkap", pic: "cabang", ids: [1] },
      { displayNo: 2, label: "2. Lengkap", pic: "marketing", ids: [2] },
      { displayNo: 3, label: "3. PPT Pembahasan", pic: "marketing", ids: [3] },
      { displayNo: 5, label: "5. Persetujuan Diren", pic: "manajer", ids: [5] },
      { displayNo: 6, label: "6. Izin Prinsip & SK", pic: "marketing", ids: [6] },
      { displayNo: 10, label: "11a. File Diterima", pic: "cabang", ids: [10] },
      { displayNo: 11, label: "11b. Selesai", pic: "selesai", ids: [11] }
    );
  } else {
    for (const s of STAGES) {
      const existing = allNodes.find((n) => n.displayNo === s.displayNo);
      if (existing) {
        existing.ids.push(s.id);
        if (existing.pic !== s.pic) existing.pic = "dual";
      } else {
        allNodes.push({ displayNo: s.displayNo, label: s.label, pic: s.pic, ids: [s.id] });
      }
    }
    allNodes.push({ displayNo: 11, label: "Selesai", pic: "selesai", ids: [11] });
  }

  return (
    <div className="mb-3">
      {/* Banner draft akta revision round warning */}
      {isDraftAkta && aktaRound >= 3 && (
        <div className="mb-2 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs">
          <Activity size={14} className="text-amber-600 shrink-0" />
          <div className="text-amber-800">
            <span className="font-bold">Draft akta revisi ke-{aktaRound}:</span> Koordinasi sudah melalui beberapa iterasi. Pertimbangkan koordinasi langsung dengan notaris.
          </div>
        </div>
      )}

      {/* Main flow card */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        {/* Header / Compact Bar */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-50/70 border-b border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Layers size={15} className="text-orange-500 shrink-0" />
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider shrink-0">Progress:</span>
            {isSelesai ? (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <Check size={13} strokeWidth={2.5} /> Selesai &amp; Tuntas
              </span>
            ) : (
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 truncate">
                <span className="bg-orange-100 text-orange-800 px-2 py-0.5 rounded-md text-[11px] font-extrabold shrink-0">
                  {isPenutupan && currentStage === 10
                    ? "Tahap 11a"
                    : isPenutupan && currentStage === 11
                    ? "Tahap 11b"
                    : isPenutupan
                    ? `Tahap ${stageInfo(currentStage, jenis).displayNo}`
                    : `Tahap ${stageInfo(currentStage, jenis).displayNo} / 10`}
                </span>
                <span className="truncate">{currentStageObj?.label}</span>
                <span
                  className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shadow-2xs shrink-0"
                  style={{
                    background: STAGE_PIC_COLORS[currentPic]?.bg || "#f1f5f9",
                    color: STAGE_PIC_COLORS[currentPic]?.text || "#334155"
                  }}
                >
                  {PIC_LABEL[currentPic] || currentPic}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {isDraftAkta && aktaRound >= 2 && (
              <span
                className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                  aktaRound >= 3 ? "bg-amber-100 text-amber-800 border border-amber-200" : "bg-slate-100 text-slate-600"
                }`}
              >
                Revisi ke-{aktaRound}
              </span>
            )}
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>{expanded ? "Sembunyikan Timeline" : "Lihat Timeline"}</span>
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </div>

        {/* Horizontal Stepper (Collapsible) */}
        {expanded && (
          <div className="px-3 py-3 overflow-x-auto border-b border-slate-100 bg-white">
            <div className="flex items-start min-w-[650px] justify-between">
              {allNodes.map((s, i) => {
                const isFinish = isPenutupan ? s.displayNo === 12 : s.displayNo === 11;
                const maxId = Math.max(...s.ids);
                const minId = Math.min(...s.ids);
                const done = isFinish ? isSelesai : isSelesai || currentStage > maxId;
                const active = !isSelesai && currentStage >= minId && currentStage <= maxId;
                const isDual = s.pic === "dual";
                const c = isDual ? STAGE_PIC_COLORS.cabang : STAGE_PIC_COLORS[s.pic] ?? STAGE_PIC_COLORS.selesai;
                const isLast = i === allNodes.length - 1;

                return (
                  <React.Fragment key={s.displayNo}>
                    <div className="flex flex-col items-center flex-1 text-center group">
                      {/* Circle icon */}
                      <div
                        className={`w-6.5 h-6.5 rounded-full flex items-center justify-center font-extrabold text-[11px] border-2 transition-all duration-200 ${
                          active
                            ? "bg-orange-500 border-orange-500 text-white shadow-xs shadow-orange-200 scale-105"
                            : done
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "bg-white border-slate-300 text-slate-400"
                        }`}
                      >
                        {done && !active ? (
                          <Check size={13} strokeWidth={3} />
                        ) : isFinish ? (
                          <Check size={13} strokeWidth={2.5} />
                        ) : isPenutupan && s.displayNo === 11 ? (
                          "11b"
                        ) : (
                          s.displayNo
                        )}
                      </div>

                      {/* Label */}
                      <div
                        className={`mt-1 text-[10px] font-semibold leading-tight max-w-[85px] ${
                          active ? "text-orange-600 font-bold" : done ? "text-emerald-700" : "text-slate-500"
                        }`}
                      >
                        {s.label}
                      </div>

                      {/* PIC Badge */}
                      {!isFinish && (
                        <div className="mt-1.5 flex flex-wrap gap-0.5 justify-center">
                          {isDual ? (
                            <>
                              <span
                                className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md shadow-2xs"
                                style={
                                  active || done
                                    ? { background: STAGE_PIC_COLORS.marketing.bg, color: STAGE_PIC_COLORS.marketing.text }
                                    : { background: "#E2E8F0", color: "#475569" }
                                }
                              >
                                MKT
                              </span>
                              <span
                                className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md shadow-2xs"
                                style={
                                  active || done
                                    ? { background: c.bg, color: c.text }
                                    : { background: "#E2E8F0", color: "#475569" }
                                }
                              >
                                Cabang
                              </span>
                            </>
                          ) : (
                            <span
                              className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md shadow-2xs"
                              style={
                                active || done
                                  ? { background: c.bg, color: c.text }
                                  : { background: "#E2E8F0", color: "#475569" }
                              }
                            >
                              {PIC_LABEL[s.pic] || s.pic}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Connector line */}
                    {!isLast && (
                      <div className="pt-2.5 flex-1 self-start px-0.5">
                        <div
                          className={`h-0.5 w-full transition-colors ${
                            done ? "bg-emerald-400" : "bg-slate-200 border-t border-dashed border-slate-300"
                          }`}
                        />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

