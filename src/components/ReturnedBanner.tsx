import React from "react";
import { RotateCcw, AlertCircle } from "lucide-react";
import { Ajuan, Role } from "../types";
import { extractCleanReason } from "../utils/returnHelper";

interface ReturnedBannerProps {
  ajuanList: Ajuan[];
  role: Role;
  userCabang?: string;
  onDetail: (id: string) => void;
}

export function getReturnedAjuanInfo(a: Ajuan): { title: string; label: string; badge: string } {
  // 1. Nego Ulang di Tahap 4
  if (a.currentStage === 4 && !a.negosiasi?.hasilNegosiasiUploaded && !!a.negosiasi?.alasanNegoUlangTerakhir) {
    return {
      title: "Negosiasi Ulang",
      label: extractCleanReason(a.negosiasi.alasanNegoUlangTerakhir) || "Hasil negosiasi dikembalikan oleh Marketing untuk nego ulang.",
      badge: "Nego Ulang (Tahap 4)"
    };
  }

  // 1b. Catatan revisi dari Kabag MKT ke Staff MKT
  if (a.catatanKabagRevisi) {
    return {
      title: "Revisi Kabag MKT",
      label: extractCleanReason(a.catatanKabagRevisi),
      badge: "Revisi Kabag MKT"
    };
  }

  // 2. Tahap 3: MM mengembalikan PPT ke Marketing untuk revisi
  if (a.currentStage === 3 && !a.pendingMM) {
    const revLog = [...(a.stageLog || [])].reverse().find(
      (l) => l.note && (l.note.toLowerCase().includes("dikembalikan oleh mm") || l.note.toLowerCase().includes("revisi ppt"))
    );
    if (revLog) {
      return {
        title: "Revisi PPT Pembahasan",
        label: extractCleanReason(revLog.note || "PPT Pembahasan dikembalikan oleh MM untuk direvisi."),
        badge: "Revisi PPT (Tahap 3)"
      };
    }
  }

  // 3. Tahap 1: Dikembalikan oleh Marketing ke Cabang
  if (a.currentStage === 1) {
    const revLog = [...(a.stageLog || [])].reverse().find(
      (l) => (l.fromStage > 1 && l.toStage === 1) || (l.note && (l.note.toLowerCase().includes("dikembalikan oleh") || l.note.toLowerCase().includes("dikembalikan ke cabang") || l.note.toLowerCase().includes("revisi dokumen")))
    );
    if (a.catatanPengembalian || revLog) {
      return {
        title: "Dokumen Dikembalikan",
        label: extractCleanReason(a.catatanPengembalian || revLog?.note || "Pengajuan dikembalikan ke Tahap 1 untuk melengkapi dokumen."),
        badge: "Lengkapi Dokumen (Tahap 1)"
      };
    }
  }

  // 4. Tahap 7: Draft Akta dalam status revisi / dikembalikan
  if (a.currentStage === 7) {
    const revLog = [...(a.stageLog || [])].reverse().find(
      (l) => l.note && (l.note.toLowerCase().includes("revisi draft akta") || l.note.toLowerCase().includes("draft akta dikembalikan"))
    );
    if (revLog) {
      return {
        title: "Revisi Draft Akta",
        label: extractCleanReason(revLog.note || "Draft akta sewa gedung dikembalikan untuk revisi."),
        badge: "Revisi Draft Akta (Tahap 7)"
      };
    }
  }

  // 5. Stage log: last entry went backwards (toStage < fromStage)
  if (a.stageLog && a.stageLog.length > 0) {
    const last = a.stageLog[a.stageLog.length - 1];
    if (last.toStage < last.fromStage) {
      return {
        title: `Dikembalikan ke Tahap ${last.toStage}`,
        label: extractCleanReason(last.note || `Pengajuan dikembalikan dari Tahap ${last.fromStage} ke Tahap ${last.toStage}.`),
        badge: `Tahap ${last.toStage}`
      };
    }
    if (last.note && last.note.toLowerCase().includes("dikembalikan")) {
      return {
        title: "Ajuan Dikembalikan",
        label: extractCleanReason(last.note),
        badge: `Tahap ${a.currentStage}`
      };
    }
  }

  // 6. Direct return/revisi flags
  if (a.revisiRequest) {
    return {
      title: "Permintaan Revisi",
      label: extractCleanReason(a.revisiRequest.teks || "Terdapat permintaan revisi pengajuan."),
      badge: "Revisi"
    };
  }

  return {
    title: "Ajuan Dikembalikan",
    label: "Terdapat instruksi perbaikan atau pengembalian pada pengajuan ini.",
    badge: "Dikembalikan"
  };
}

export function getReturnedAjuanList(ajuanList: Ajuan[], role: Role, userCabang?: string): Ajuan[] {
  const normUserCabang = userCabang ? userCabang.replace(/^Cabang\s+/i, "").trim().toLowerCase() : "";

  return (ajuanList || []).filter((a) => {
    if (a.isDraft || a.batal || a.ditolak) return false;

    // Ignore completed proposals
    const isFinished = a.jenis === "Penutupan" ? a.currentStage > 11 : a.currentStage > 10;
    if (isFinished) return false;

    // Filter by cabang only if role is cabang
    if (role === "cabang" && normUserCabang) {
      const ajuanCabang = (a.cabang || "").toLowerCase();
      if (ajuanCabang !== normUserCabang) return false;
    }

    // 1. Nego Ulang di Tahap 4
    if (a.currentStage === 4 && !a.negosiasi?.hasilNegosiasiUploaded && !!a.negosiasi?.alasanNegoUlangTerakhir) {
      return true;
    }

    // 1b. Catatan revisi dari Kabag MKT ke Staff MKT
    if (a.catatanKabagRevisi && (role === "staff_mkt" || role === "marketing")) {
      return true;
    }

    // 2. Tahap 3: MM mengembalikan PPT ke Marketing untuk revisi
    if (a.currentStage === 3 && !a.pendingMM) {
      const hasMMReturnLog = (a.stageLog || []).some(
        (l) => l.note && (l.note.toLowerCase().includes("dikembalikan oleh mm") || l.note.toLowerCase().includes("revisi ppt"))
      );
      if (hasMMReturnLog) return true;
    }

    // 3. Tahap 1: Dikembalikan oleh Marketing ke Cabang
    if (a.currentStage === 1) {
      const hasReturnLog = (a.stageLog || []).some(
        (l) => (l.fromStage > 1 && l.toStage === 1) || (l.note && (l.note.toLowerCase().includes("dikembalikan oleh") || l.note.toLowerCase().includes("dikembalikan ke cabang") || l.note.toLowerCase().includes("revisi dokumen")))
      );
      if (a.catatanPengembalian || hasReturnLog) return true;
    }

    // 4. Tahap 7: Draft Akta dalam status revisi / dikembalikan
    if (a.currentStage === 7) {
      const hasDraftAktaRevision = (a.stageLog || []).some(
        (l) => l.note && (l.note.toLowerCase().includes("revisi draft akta") || l.note.toLowerCase().includes("draft akta dikembalikan"))
      );
      if (hasDraftAktaRevision) return true;
    }

    // 5. Direct return flags
    if (a.tanggapanMarketing?.aksi === "kembalikan" || a.tanggapanManajer?.aksi === "kembalikan" || a.revisiRequest || a.catatanPengembalian) {
      return true;
    }

    // 6. Stage log: last entry went backwards (toStage < fromStage)
    if (a.stageLog && a.stageLog.length > 0) {
      const last = a.stageLog[a.stageLog.length - 1];
      if (last.toStage < last.fromStage) {
        return true;
      }
      if (last.note && (last.note.toLowerCase().includes("dikembalikan oleh") || last.note.toLowerCase().includes("dikembalikan ke"))) {
        return true;
      }
    }

    return false;
  });
}

export const ReturnedBanner: React.FC<ReturnedBannerProps> = ({
  ajuanList,
  role,
  userCabang,
  onDetail
}) => {
  const returnedAjuan = getReturnedAjuanList(ajuanList, role, userCabang);

  if (returnedAjuan.length === 0) return null;

  return (
    <div className="bg-amber-50/95 border border-amber-300 rounded-2xl p-3 sm:px-4 sm:py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs text-xs mb-3 transition-all animate-fadeIn">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs mt-0.5 sm:mt-0">
          <RotateCcw size={16} strokeWidth={2.5} />
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-extrabold text-amber-950 text-xs sm:text-sm">
              Informasi Pengajuan Dikembalikan & Butuh Tindak Lanjut ({returnedAjuan.length} Gedung)
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-200/90 text-amber-900 font-extrabold text-[10px]">
              Perlu Tindakan
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-amber-800 font-medium truncate block">
            {returnedAjuan.length === 1
              ? `${returnedAjuan[0].id} (${returnedAjuan[0].gedung}): ${getReturnedAjuanInfo(returnedAjuan[0]).label}`
              : "Terdapat pengajuan yang dikembalikan untuk revisi dokumen, perbaikan PPT, perbaikan draft akta, atau negosiasi ulang."}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0 flex-wrap pt-1 md:pt-0 border-t md:border-t-0 border-amber-200/60">
        {returnedAjuan.map((aj) => {
          const info = getReturnedAjuanInfo(aj);
          return (
            <button
              key={aj.id}
              type="button"
              onClick={() => onDetail(aj.id)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-extrabold text-[11px] rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
              title={`${aj.id} - ${aj.gedung} (${info.title}): ${info.label}`}
            >
              <RotateCcw size={11} strokeWidth={2.5} />
              <span>{aj.id}</span>
              <span className="opacity-90 font-medium hidden sm:inline text-[10px]">({info.title})</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
