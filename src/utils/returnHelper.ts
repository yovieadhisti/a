import { Ajuan } from "../types";
import { stageInfo } from "../data/stages";

export interface ReturnDetails {
  isReturned: boolean;
  title: string;
  reason: string;
  by?: string;
  date?: string;
  fromStage?: number;
  toStage?: number;
  stageLabel?: string;
}

/**
 * Extracts a clean user-typed reason from raw log note text
 */
export function extractCleanReason(rawText?: string): string {
  if (!rawText) return "";
  const clean = rawText.trim();

  const keywords = [
    "Alasan Penolakan:",
    "Alasan Penolakan :",
    "Alasan Pengembalian:",
    "Alasan Pengembalian :",
    "Alasan:",
    "Alasan :",
    "alasan:",
    "alasan :",
    "Catatan:",
    "Catatan :",
    "catatan:",
    "catatan :"
  ];

  for (const kw of keywords) {
    if (clean.includes(kw)) {
      const parts = clean.split(kw);
      const after = parts.slice(1).join(kw).trim();
      if (after) {
        // Remove enclosing quotes if present
        return after.replace(/^["']|["']$/g, "").trim();
      }
    }
  }

  return clean.replace(/^["']|["']$/g, "").trim();
}

/**
 * Gets the current active stage's return/revisi details for an ajuan
 */
export function getActiveStageReturnDetails(a: Ajuan): ReturnDetails | null {
  if (!a || a.isDraft || a.ditolak || a.batal) return null;

  // 1. Nego Ulang di Tahap 4
  if (
    a.currentStage === 4 &&
    !a.negosiasi?.hasilNegosiasiUploaded &&
    !!a.negosiasi?.alasanNegoUlangTerakhir
  ) {
    return {
      isReturned: true,
      title: "Negosiasi Ulang",
      reason: extractCleanReason(a.negosiasi.alasanNegoUlangTerakhir),
      by: "Marketing Gedung",
      toStage: 4,
      stageLabel: "Negosiasi"
    };
  }

  // 2. Catatan revisi berkas dari Kabag MKT ke Staff MKT
  if (a.catatanKabagRevisi) {
    return {
      isReturned: true,
      title: "Permintaan Revisi dari Kepala Bagian MKT",
      reason: extractCleanReason(a.catatanKabagRevisi),
      by: "Kepala Bagian MKT Gedung",
      toStage: a.currentStage,
      stageLabel: `Tahap ${a.currentStage}`
    };
  }

  // 3. Tahap 3: MM mengembalikan PPT ke Marketing untuk revisi
  if (a.currentStage === 3 && !a.pendingMM) {
    const revLog = [...(a.stageLog || [])].reverse().find(
      (l) =>
        l.note &&
        (l.note.toLowerCase().includes("dikembalikan oleh mm") ||
          l.note.toLowerCase().includes("revisi ppt"))
    );
    if (revLog) {
      return {
        isReturned: true,
        title: "Revisi PPT Pembahasan",
        reason: extractCleanReason(
          revLog.note || ""
        ),
        by: revLog.movedBy || "Manajer Marketing (MM)",
        date: revLog.date,
        fromStage: revLog.fromStage,
        toStage: 3,
        stageLabel: "PPT Pembahasan"
      };
    }
  }

  // 4. Tahap 1: Dikembalikan oleh Marketing ke Cabang
  if (a.currentStage === 1) {
    const revLog = [...(a.stageLog || [])].reverse().find(
      (l) =>
        (l.fromStage > 1 && l.toStage === 1) ||
        (l.note &&
          (l.note.toLowerCase().includes("dikembalikan oleh") ||
            l.note.toLowerCase().includes("dikembalikan ke cabang") ||
            l.note.toLowerCase().includes("revisi dokumen")))
    );
    if (a.catatanPengembalian || revLog) {
      return {
        isReturned: true,
        title: "Dokumen Dikembalikan ke Cabang",
        reason: extractCleanReason(
          a.catatanPengembalian ||
            revLog?.note ||
            ""
        ),
        by: revLog?.movedBy || "Marketing Gedung",
        date: revLog?.date,
        fromStage: revLog?.fromStage || 2,
        toStage: 1,
        stageLabel: "Kelengkapan Dokumen"
      };
    }
  }

  // 5. Tahap 7: Draft Akta dalam status revisi / dikembalikan
  if (a.currentStage === 7) {
    const revLog = [...(a.stageLog || [])].reverse().find(
      (l) =>
        l.note &&
        (l.note.toLowerCase().includes("revisi draft akta") ||
          l.note.toLowerCase().includes("draft akta dikembalikan"))
    );
    if (revLog) {
      return {
        isReturned: true,
        title: "Revisi Draft Akta Sewa",
        reason: extractCleanReason(
          revLog.note || ""
        ),
        by: revLog.movedBy || "Cabang / Notaris",
        date: revLog.date,
        fromStage: revLog.fromStage,
        toStage: 7,
        stageLabel: "Draft Akta"
      };
    }
  }

  // 6. Direct return field on ajuan for current stage
  if (a.catatanPengembalian) {
    const last = a.stageLog && a.stageLog.length > 0 ? a.stageLog[a.stageLog.length - 1] : null;
    return {
      isReturned: true,
      title: `Pengajuan Dikembalikan ke Tahap ${a.currentStage}`,
      reason: extractCleanReason(a.catatanPengembalian),
      by: last?.movedBy || "Marketing Gedung",
      date: last?.date,
      toStage: a.currentStage,
      stageLabel: stageInfo(a.currentStage, a.jenis).label
    };
  }

  // 7. Last log entry was a backward move (toStage < fromStage)
  if (a.stageLog && a.stageLog.length > 0) {
    const last = a.stageLog[a.stageLog.length - 1];
    if (
      last.toStage < last.fromStage ||
      (last.note &&
        (last.note.toLowerCase().includes("dikembalikan oleh") ||
          last.note.toLowerCase().includes("dikembalikan ke")))
    ) {
      const info = stageInfo(last.toStage, a.jenis);
      return {
        isReturned: true,
        title: `Dikembalikan ke Tahap ${info.displayNo} (${info.label})`,
        reason: extractCleanReason(
          last.note || ""
        ),
        by: last.movedBy,
        date: last.date,
        fromStage: last.fromStage,
        toStage: last.toStage,
        stageLabel: info.label
      };
    }
  }

  // 8. Revisi request
  if (a.revisiRequest) {
    return {
      isReturned: true,
      title: "Permintaan Revisi Pengajuan",
      reason: extractCleanReason(
        a.revisiRequest.teks || ""
      ),
      by: a.revisiRequest.by,
      date: a.revisiRequest.tgl,
      toStage: a.currentStage,
      stageLabel: stageInfo(a.currentStage, a.jenis).label
    };
  }

  return null;
}
