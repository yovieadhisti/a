import { StageInfo, Role, JenisAjuan } from "../types";

export const STAGES: StageInfo[] = [
  { id: 1, displayNo: 1, label: "Pengajuan", pic: "cabang", butuhDok: true },
  { id: 2, displayNo: 2, label: "Verifikasi Pengajuan", pic: "marketing", butuhDok: false },
  { id: 3, displayNo: 3, label: "PPT pembahasan", pic: "marketing", butuhDok: true },
  { id: 4, displayNo: 4, label: "Negosiasi", pic: "marketing", butuhDok: true },
  { id: 5, displayNo: 5, label: "Persetujuan Diren", pic: "manajer", butuhDok: false },
  { id: 6, displayNo: 6, label: "Surat Izin Prinsip, ACC, Informasi, Pajak & SK Diren", pic: "marketing", butuhDok: true },
  { id: 7, displayNo: 7, label: "Pembuatan draft akta", pic: "cabang", butuhDok: true },
  { id: 8, displayNo: 8, label: "Proses & Upload TTD", pic: "cabang", butuhDok: true },
  { id: 9, displayNo: 9, label: "Proses Pembayaran", pic: "marketing", butuhDok: false },
  { id: 10, displayNo: 10, label: "Akta Sewa Terbaru (Tuntas)", pic: "cabang", butuhDok: true }
];

export const STAGES_PENUTUPAN: StageInfo[] = [
  { id: 1, displayNo: 1, label: "Pengajuan belum lengkap", pic: "cabang", butuhDok: true },
  { id: 2, displayNo: 2, label: "Pengajuan lengkap", pic: "marketing", butuhDok: false },
  { id: 3, displayNo: 3, label: "PPT pembahasan", pic: "marketing", butuhDok: true },
  { id: 5, displayNo: 5, label: "Persetujuan Diren", pic: "manajer", butuhDok: false },
  { id: 6, displayNo: 6, label: "Proses izin prinsip Diren, Surat ACC, Surat informasi, hitungan pajak, order SK diren", pic: "marketing", butuhDok: true },
  { id: 10, displayNo: 10, label: "Tuntas (File diterima)", pic: "cabang", butuhDok: true },
  { id: 11, displayNo: 11, label: "Selesai", pic: "selesai", butuhDok: false }
];

export const STAGE_PIC_COLORS: Record<string, { bg: string; text: string }> = {
  cabang: { bg: "#E6F1FB", text: "#0C447C" },
  marketing: { bg: "#FAEEDA", text: "#633806" },
  manajer: { bg: "#EEEDFE", text: "#3C3489" },
  selesai: { bg: "#EAF3DE", text: "#27500A" }
};

export const PIC_LABEL: Record<string, string> = {
  cabang: "Cabang",
  marketing: "Marketing",
  manajer: "Manajer"
};

export function stageInfo(currentStage: number, jenis?: JenisAjuan): StageInfo {
  if (jenis === "Penutupan") {
    if (currentStage >= 11) return { id: 11, displayNo: 11, label: "Selesai", pic: "selesai", butuhDok: false };
    if (currentStage === 10) {
      return { id: 10, displayNo: 10, label: "Tuntas (File diterima)", pic: "cabang", butuhDok: true };
    }
    if (currentStage === 6) {
      return { id: 6, displayNo: 6, label: "Proses izin prinsip Diren, Surat ACC, Surat informasi, hitungan pajak, order SK diren", pic: "marketing", butuhDok: true };
    }
    if (currentStage === 5) {
      return { id: 5, displayNo: 5, label: "Persetujuan Diren", pic: "manajer", butuhDok: false };
    }
    if (currentStage === 3) {
      return { id: 3, displayNo: 3, label: "PPT pembahasan", pic: "marketing", butuhDok: true };
    }
    if (currentStage === 2) {
      return { id: 2, displayNo: 2, label: "Pengajuan lengkap", pic: "marketing", butuhDok: false };
    }
    if (currentStage === 1) {
      return { id: 1, displayNo: 1, label: "Pengajuan belum lengkap", pic: "cabang", butuhDok: true };
    }
  }

  if (currentStage > 10) return { id: 11, displayNo: 11, label: "Selesai", pic: "selesai", butuhDok: false };
  return STAGES[currentStage - 1] || STAGES[0];
}

export function stagePic(currentStage: number, jenis?: JenisAjuan): Role | "selesai" {
  if (jenis === "Penutupan") {
    if (currentStage >= 11) return "selesai";
    if (currentStage === 10) return "cabang";
    if (currentStage === 6) return "marketing";
    if (currentStage === 5) return "manajer";
    if (currentStage === 3) return "marketing";
    if (currentStage === 2) return "marketing";
    if (currentStage === 1) return "cabang";
  }

  if (currentStage > 10) return "selesai";
  return STAGES[currentStage - 1]?.pic || "cabang";
}

export function draftAktaRound(stageLog: any[]): number {
  if (!stageLog || stageLog.length === 0) return 1;
  const bounces = stageLog.filter(
    (h) => (h.fromStage === 7 && h.toStage === 7) || (h.note && h.note.toLowerCase().includes("revisi draft akta"))
  ).length;
  return bounces + 1;
}

