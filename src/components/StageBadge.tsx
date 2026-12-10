import React from "react";
import { Ban, Clock, FileCheck, RotateCcw, Sparkles } from "lucide-react";
import { stageInfo, STAGE_PIC_COLORS, draftAktaRound } from "../data/stages";
import { StageEntry, RevisiRequest, PembatalanInfo, Negosiasi, JenisAjuan } from "../types";

interface StageBadgeProps {
  currentStage: number;
  jenis?: JenisAjuan;
  isDraft?: boolean;
  ditolak?: boolean;
  batal?: boolean;
  pembatalan?: PembatalanInfo | null;
  pendingKabag?: boolean;
  catatanKabagRevisi?: string;
  pendingMM?: boolean;
  pendingDiren?: boolean;
  revisiRequest?: RevisiRequest | null;
  stageLog?: StageEntry[];
  negosiasi?: Negosiasi | null;
}

export const StageBadge: React.FC<StageBadgeProps> = ({
  currentStage,
  jenis,
  isDraft,
  ditolak,
  batal,
  pembatalan,
  pendingKabag,
  catatanKabagRevisi,
  pendingMM,
  pendingDiren,
  revisiRequest,
  stageLog,
  negosiasi
}) => {
  if (batal) {
    return (
      <span className="text-xs font-bold px-2 py-1 rounded-md whitespace-normal break-words leading-tight bg-slate-200 text-slate-700 border border-slate-300 inline-flex items-center gap-1">
        <Ban size={12} className="text-slate-500 shrink-0" /> Batal
      </span>
    );
  }

  if (pembatalan?.status === "pending") {
    return (
      <span className="text-xs font-bold px-2 py-1 rounded-md whitespace-normal break-words leading-tight bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1 animate-pulse">
        <Clock size={12} className="text-amber-600 shrink-0" /> Menunggu ACC Batal
      </span>
    );
  }

  if (ditolak) {
    return (
      <span className="text-xs font-semibold px-2 py-1 rounded-md whitespace-normal break-words leading-tight bg-red-100 text-red-700 border border-red-200">
        Ditolak
      </span>
    );
  }

  const isPenutupan = jenis === "Penutupan";
  const info = stageInfo(currentStage, jenis);
  const c = STAGE_PIC_COLORS[info.pic] || STAGE_PIC_COLORS.selesai;
  const suffix = pendingMM ? " · Menunggu MM" : pendingDiren ? " · Persetujuan Diren" : "";
  const isFinished = isPenutupan ? currentStage >= 11 : currentStage > 10;
  const label = isFinished
    ? (isPenutupan ? "Tahap 11b — Selesai" : "Selesai")
    : isPenutupan && currentStage === 10
    ? `Tahap 11a — ${info.label}${suffix}`
    : `Tahap ${info.displayNo} — ${info.label}${suffix}`;
  const isDraftAkta = currentStage === 7;
  const aktaRound = isDraftAkta && stageLog ? draftAktaRound(stageLog) : 0;

  return (
    <div className="flex flex-col gap-1 items-start max-w-[170px]">
      {isDraft ? (
        <span className="text-xs font-bold px-2 py-1 rounded-md whitespace-normal break-words leading-tight bg-amber-100 text-amber-900 border border-amber-300 inline-flex items-center gap-1 shadow-2xs w-full text-left">
          <FileCheck size={12} className="text-amber-700 shrink-0" /> Draft (Tahap {info.displayNo})
        </span>
      ) : (
        <span
          style={{ background: c.bg, color: c.text }}
          className="text-xs font-semibold px-2 py-1 rounded-md whitespace-normal break-words leading-tight shadow-xs inline-block w-full text-left"
        >
          {label}
        </span>
      )}
      {pendingKabag && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-900 border border-indigo-300 whitespace-normal break-words leading-tight flex items-center gap-1 shadow-2xs">
          <Clock size={10} className="text-indigo-600 shrink-0" /> Review Kabag MKT
        </span>
      )}
      {catatanKabagRevisi && !pendingKabag && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 whitespace-normal break-words leading-tight flex items-center gap-1 shadow-2xs">
          <RotateCcw size={10} className="text-amber-700 shrink-0" /> Revisi Kabag MKT
        </span>
      )}
      {aktaRound >= 2 && (
        <span
          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md whitespace-normal break-words leading-tight ${
            aktaRound >= 3 ? "bg-amber-100 text-amber-800 border border-amber-200" : "bg-slate-100 text-slate-600"
          }`}
        >
          Revisi ke-{aktaRound}
        </span>
      )}
      {currentStage === 4 && (
        <>
          {negosiasi?.alasanNegoUlangTerakhir && !negosiasi?.hasilNegosiasiUploaded ? (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 whitespace-normal break-words leading-tight flex items-center gap-1">
              <RotateCcw size={10} className="text-amber-700 shrink-0" /> Dikembalikan (Nego Ulang)
            </span>
          ) : negosiasi?.hasilNegosiasiUploaded && ((negosiasi?.riwayat && negosiasi.riwayat.length > 0) || negosiasi?.alasanNegoUlangTerakhir) ? (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 whitespace-normal break-words leading-tight flex items-center gap-1 shadow-2xs">
              <Sparkles size={10} className="text-emerald-700 shrink-0" /> Hasil Negosiasi Baru
            </span>
          ) : negosiasi?.hasilNegosiasiUploaded ? (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-900 border border-blue-200 whitespace-normal break-words leading-tight flex items-center gap-1">
              Hasil Kesepakatan Masuk
            </span>
          ) : null}
        </>
      )}
      {currentStage === 3 && stageLog && stageLog.some(h => h.note && (h.note.toLowerCase().includes("dikembalikan oleh mm") || h.note.toLowerCase().includes("revisi ppt"))) && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 whitespace-normal break-words leading-tight flex items-center gap-1">
          <RotateCcw size={10} className="text-amber-700 shrink-0" /> Dikembalikan (Revisi PPT)
        </span>
      )}
      {currentStage === 1 && stageLog && stageLog.some(h => (h.fromStage === 2 && h.toStage === 1) || (h.note && h.note.toLowerCase().includes("dikembalikan"))) && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 whitespace-normal break-words leading-tight flex items-center gap-1">
          <RotateCcw size={10} className="text-amber-700 shrink-0" /> Dikembalikan ke Tahap 1
        </span>
      )}
      {currentStage === 7 && stageLog && stageLog.some(h => h.fromStage === 7 || (h.note && h.note.toLowerCase().includes("revisi draft akta"))) && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 whitespace-normal break-words leading-tight flex items-center gap-1 shadow-2xs">
          <Sparkles size={10} className="text-emerald-700 shrink-0" /> Draft Akta Baru
        </span>
      )}
      {revisiRequest && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300 whitespace-normal break-words leading-tight animate-pulse">
          ⚠ Permintaan Revisi
        </span>
      )}
    </div>
  );
};
