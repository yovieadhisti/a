import React, { useState } from "react";
import {
  X,
  Building2,
  FileText,
  FileCheck,
  FileEdit,
  CheckCircle2,
  MessageSquare,
  Upload,
  Check,
  AlertTriangle,
  AlertCircle,
  History,
  Send,
  RotateCcw,
  Eye,
  Bell,
  Clock,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  DollarSign,
  Trash2,
  XCircle,
  Ban,
  Sparkles,
  Handshake,
  Download,
  SlidersHorizontal,
  Calendar,
  Banknote,
  Receipt
} from "lucide-react";
import { Ajuan, Role, User, RiwayatNegoItem } from "../types";
import { STAGE_PIC_COLORS, PIC_LABEL, stageInfo } from "../data/stages";
import { fmtDate, fmtRupiah, TODAY } from "../data/buildings";

import { AjuanCompareModal } from "./AjuanCompareModal";
import { DocPreviewModal } from "./DocPreviewModal";
import { listPegawai } from "../data/pegawai";
import { SearchablePegawaiSelect } from "./SearchablePegawaiSelect";
import { normalizeDocFiles } from "../utils/fileUtils";
import { getActiveStageReturnDetails } from "../utils/returnHelper";

interface DetailModalProps {
  ajuan: Ajuan;
  role: Role;
  user: User;
  onClose: () => void;
  onEdit?: (() => void) | null;
  onG01: () => void;
  onAddKomentar: (teks: string) => void;
  onNotifMkt: (msg: string, audience?: Role[]) => void;
  onLanjutkan: (toStage: number, note: string, extraPatch?: Partial<Ajuan>) => void;
  onUpdateLampiran?: (id: string, newLampiran: any) => void;
  onAction?: (id: string, type: string, extra?: any) => void;
  onAccTolakMM?: (type: string, ajuan: Ajuan, catatan?: string, toStage?: number) => void;
  onGedung?: (gid: string) => void;
  onRevisi?: (id: string, teks: string) => void;
  onAjukanUlang?: (a: Ajuan) => void;
  onBatalAjuan?: (id: string, alasan: string) => void;
  onAccTolakBatal?: (id: string, decision: "acc" | "tolak", approverName: string) => void;
  showToast?: (msg: string) => void;
}

const STAGE_DOCS: Record<number, { code: string; label: string; format: string }[]> = {
  3: [{ code: "PPT", label: "PPT Pembahasan", format: "PPT / PPTX" }],
  4: [{ code: "SPN", label: "Surat Penugasan Negosiasi", format: "PDF" }],
  5: [],
  6: [
    { code: "SACC", label: "Surat ACC", format: "PDF / DOCX" },
    { code: "SINF", label: "Surat Informasi", format: "PDF / DOCX" },
    { code: "SIP", label: "Surat Izin Prinsip", format: "PDF / DOCX" },
    { code: "HP", label: "Hitungan Pajak", format: "PDF / DOCX / XLS" },
    { code: "SKD", label: "SK Diren", format: "PDF / DOCX" }
  ],
  7: [{ code: "DA", label: "Draft Akta", format: "PDF / DOCX" }],
  8: [
    { code: "FTTD", label: "Foto Proses TTD", format: "PNG / JPG / PDF" },
    { code: "DTTD", label: "Dokumen yang Sudah TTD", format: "PNG / JPG / PDF" }
  ],
  9: [
    { code: "BTR", label: "Bukti Transfer / Pembayaran Sewa", format: "PNG / JPG / PDF" }
  ],
  10: [{ code: "AST", label: "Akta Sewa Terbaru", format: "PNG / JPG / PDF" }],
  11: [
    { code: "DOK_BALIK", label: "Dokumentasi (Gedung Dikembalikan ke Bentuk Semula)", format: "JPEG / PNG / PDF" },
    { code: "BA_BALIK", label: "Surat Berita Acara Pengembalian Gedung", format: "PDF" }
  ]
};

const MultiFileStageUpload: React.FC<{
  doc: { code: string; label: string; format: string };
  uploadedFiles: string[];
  isMyTurn: boolean;
  onUpload: (code: string, files: FileList | null) => void;
  onRemoveFile: (code: string, fileName: string) => void;
  onPreview: (code: string, fileName: string) => void;
  accept?: string;
  role?: Role;
}> = ({ doc, uploadedFiles, isMyTurn, onUpload, onRemoveFile, onPreview, accept, role }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const hasFile = uploadedFiles.length > 0;
  const allowEdit = isMyTurn && !(doc.code === "SPN" && role === "cabang");

  return (
    <div className="border border-slate-200 bg-white rounded-xl p-3 space-y-2.5 shadow-2xs">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <FileText size={16} className={hasFile ? "text-emerald-500" : "text-slate-400"} />
          <div>
            <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5 flex-wrap">
              <span>{doc.label}</span>
              {doc.code === "SIP" || doc.code === "HP" ? (
                <span className="text-[9px] font-bold bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.2 rounded-md">
                  Arsip Internal (Tidak Dilihat Cabang)
                </span>
              ) : doc.code === "SKD" ? (
                <span className="text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0.2 rounded-md">
                  Dapat Menyusul
                </span>
              ) : doc.code === "SACC" || doc.code === "SINF" ? (
                <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded-md">
                  Dilihat Cabang
                </span>
              ) : null}
              {hasFile && (
                <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full border border-emerald-300">
                  {uploadedFiles.length} File
                </span>
              )}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">
              {doc.format} · Bisa unggah lebih dari 1 file
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {allowEdit && (
            <label className="cursor-pointer">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                multiple
                accept={accept || ".pdf,.doc,.docx,.jpg,.jpeg,.png"}
                onChange={(e) => onUpload(doc.code, e.target.files)}
              />
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold border border-orange-300 text-orange-700 bg-orange-50 hover:bg-orange-100 transition-colors flex items-center gap-1">
                <Upload size={10} /> {hasFile ? "+ Tambah File" : "Upload"}
              </span>
            </label>
          )}
        </div>
      </div>

      {hasFile && (
        <div className="bg-slate-50 border border-slate-150 rounded-lg p-2 space-y-1.5">
          {uploadedFiles.map((fn, idx) => (
            <div
              key={`${doc.code}-${fn}-${idx}`}
              className="flex items-center justify-between bg-white border border-slate-200 rounded-md px-2 py-1 text-xs"
            >
              <div className="flex items-center gap-1.5 truncate pr-2">
                <FileCheck size={12} className="text-emerald-600 shrink-0" />
                <span className="text-slate-700 font-medium truncate" title={fn}>{fn}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onPreview(doc.code, fn)}
                  className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 cursor-pointer"
                  title="Preview"
                >
                  <Eye size={12} />
                </button>
                {allowEdit && (
                  <button
                    type="button"
                    onClick={() => onRemoveFile(doc.code, fn)}
                    className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 cursor-pointer"
                    title="Hapus file"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const getCleanNoteText = (rawText?: string): string => {
  if (!rawText) return "";
  let clean = rawText.trim();
  if (clean === "-" || clean === "—") return "";

  // If text contains "Catatan:" or "Catatan :", extract only what comes after it
  const catMatch = clean.match(/catatan\s*:\s*([\s\S]*)$/i);
  if (catMatch && catMatch[1]) {
    const afterCat = catMatch[1].trim();
    return afterCat === "-" || afterCat === "—" ? "" : afterCat;
  }

  // If text contains "Alasan:" or "Alasan :", extract only what comes after it
  const alasanMatch = clean.match(/alasan\s*:\s*([\s\S]*)$/i);
  if (alasanMatch && alasanMatch[1]) {
    const afterAlasan = alasanMatch[1].trim();
    return afterAlasan === "-" || afterAlasan === "—" ? "" : afterAlasan;
  }

  // If it starts with common auto-generated boilerplate prefixes without "Catatan:", strip them
  const boilerplatePrefixes = [
    /^Staff MKT.*?menyiapkan SPN.*?review\/ACC\.?\s*/i,
    /^Staff MKT.*?menyetujui hasil nego.*?review rekomendasi.*?\.\s*/i,
    /^Kepala Bagian MKT.*?menyetujui \(ACC\).*?\.\s*/i,
    /^Manajer Marketing.*?menyetujui \(ACC\).*?\.\s*/i,
    /^Marketing menyetujui \(ACC\).*?\.\s*/i,
    /^MM ACC\s*—\s*lanjut ke.*?\.\s*/i,
    /^MM ACC\s*—\s*lanjut.*?\.\s*/i,
    /^MM ACC\.?\s*/i,
    /^Cabang menginput hasil kesepakatan.*?\.\s*/i,
    /^Dikembalikan oleh MM untuk revisi.*?\.\s*/i,
  ];
  for (const bp of boilerplatePrefixes) {
    if (bp.test(clean)) {
      clean = clean.replace(bp, "").trim();
    }
  }
  return clean === "-" || clean === "—" ? "" : clean;
};

export const parseIndonesianDateStr = (dateStr?: string): Date => {
  if (!dateStr) return new Date();
  const raw = dateStr.trim();
  const parsed = new Date(raw);
  if (!isNaN(parsed.getTime())) return parsed;

  const monthMap: Record<string, number> = {
    jan: 0, januari: 0,
    feb: 1, februari: 1,
    mar: 2, maret: 2,
    apr: 3, april: 3,
    mei: 4, may: 4,
    jun: 5, juni: 5,
    jul: 6, juli: 6,
    agu: 7, agustus: 7, aug: 7,
    sep: 8, september: 8,
    okt: 9, oktober: 9, oct: 9,
    nov: 10, november: 10,
    des: 11, desember: 11, dec: 11,
  };

  const match = raw.match(/(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})(?:[,\s]+(\d{1,2})[.:](\d{1,2}))?/);
  if (match) {
    const day = parseInt(match[1], 10);
    const mStr = match[2].toLowerCase();
    const month = monthMap[mStr] !== undefined ? monthMap[mStr] : 0;
    const year = parseInt(match[3], 10);
    const hour = match[4] ? parseInt(match[4], 10) : 0;
    const minute = match[5] ? parseInt(match[5], 10) : 0;
    return new Date(year, month, day, hour, minute);
  }

  return new Date();
};

export const extractAuthorAndRole = (
  rawName?: string,
  fallbackRole: string = "Marketing"
): { name: string; role: string } => {
  if (!rawName || rawName.trim() === "" || rawName.trim() === "-") {
    return { name: fallbackRole, role: fallbackRole };
  }
  const clean = rawName.trim();

  const matchParen = clean.match(/^([^(]+)\(([^)]+)\)$/);
  if (matchParen) {
    const p1 = matchParen[1].trim();
    const p2 = matchParen[2].trim();
    const lowerP1 = p1.toLowerCase();
    const lowerP2 = p2.toLowerCase();

    if (
      lowerP1.includes("staff") ||
      lowerP1.includes("kepala") ||
      lowerP1.includes("kabag") ||
      lowerP1.includes("manajer") ||
      lowerP1.includes("diren") ||
      lowerP1.includes("cabang") ||
      lowerP1.includes("marketing")
    ) {
      let roleLabel = p1;
      if (lowerP1.includes("staff")) roleLabel = "Staff MKT Gedung";
      else if (lowerP1.includes("kepala") || lowerP1.includes("kabag")) roleLabel = "Kabag MKT Gedung";
      else if (lowerP1.includes("manajer") || lowerP1.includes("mm")) roleLabel = "Manajer Marketing";
      else if (lowerP1.includes("diren")) roleLabel = "Direktur / Diren";
      else if (lowerP1.includes("cabang")) roleLabel = "Cabang";

      return { name: p2, role: roleLabel };
    }

    if (
      lowerP2.includes("staff") ||
      lowerP2.includes("kepala") ||
      lowerP2.includes("kabag") ||
      lowerP2.includes("manajer") ||
      lowerP2.includes("diren") ||
      lowerP2.includes("cabang") ||
      lowerP2.includes("marketing")
    ) {
      let roleLabel = p2;
      if (lowerP2.includes("staff")) roleLabel = "Staff MKT Gedung";
      else if (lowerP2.includes("kepala") || lowerP2.includes("kabag")) roleLabel = "Kabag MKT Gedung";
      else if (lowerP2.includes("manajer") || lowerP2.includes("mm")) roleLabel = "Manajer Marketing";
      else if (lowerP2.includes("diren")) roleLabel = "Direktur / Diren";
      else if (lowerP2.includes("cabang")) roleLabel = "Cabang";

      return { name: p1, role: roleLabel };
    }

    return { name: p1, role: p2 };
  }

  const lowerClean = clean.toLowerCase();
  if (lowerClean === "staff mkt gedung" || lowerClean === "staff mkt") {
    return { name: "Staff MKT Gedung", role: "Staff MKT Gedung" };
  }
  if (lowerClean === "kepala bagian mkt gedung" || lowerClean === "kabag mkt" || lowerClean === "kabag mkt gedung") {
    return { name: "Kepala Bagian MKT Gedung", role: "Kabag MKT Gedung" };
  }
  if (lowerClean === "manajer marketing" || lowerClean === "mm") {
    return { name: "Manajer Marketing", role: "Manajer Marketing" };
  }

  return { name: clean, role: fallbackRole };
};

export interface UniformNoteProps {
  id?: string;
  title: string;
  category: "info" | "acc" | "revisi" | "tolak" | "diskusi";
  text: string;
  authorName?: string;
  roleLabel?: string;
  date?: string;
}

export const UniformNoteCard: React.FC<UniformNoteProps> = ({
  title,
  category,
  text,
  authorName,
  roleLabel,
  date,
}) => {
  if (!text || text.trim() === "" || text.trim() === "-" || text.trim() === "—") {
    return null;
  }

  const theme = {
    info: {
      card: "bg-blue-50/70 border-blue-200/90",
      icon: <MessageSquare size={13} className="text-blue-600 shrink-0" />,
      title: "text-blue-950",
      badge: "bg-blue-100/90 text-blue-800 border-blue-200",
    },
    acc: {
      card: "bg-emerald-50/70 border-emerald-200/90",
      icon: <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />,
      title: "text-emerald-950",
      badge: "bg-emerald-100/90 text-emerald-800 border-emerald-200",
    },
    revisi: {
      card: "bg-amber-50/70 border-amber-200/90",
      icon: <RotateCcw size={13} className="text-amber-600 shrink-0" />,
      title: "text-amber-950",
      badge: "bg-amber-100/90 text-amber-800 border-amber-200",
    },
    tolak: {
      card: "bg-rose-50/70 border-rose-200/90",
      icon: <XCircle size={13} className="text-rose-600 shrink-0" />,
      title: "text-rose-950",
      badge: "bg-rose-100/90 text-rose-800 border-rose-200",
    },
    diskusi: {
      card: "bg-purple-50/70 border-purple-200/90",
      icon: <MessageSquare size={13} className="text-purple-600 shrink-0" />,
      title: "text-purple-950",
      badge: "bg-purple-100/90 text-purple-800 border-purple-200",
    },
  }[category] || {
    card: "bg-slate-50 border-slate-200",
    icon: <MessageSquare size={13} className="text-slate-600 shrink-0" />,
    title: "text-slate-900",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
  };

  const isAuthorSameAsRole =
    !authorName ||
    authorName.toLowerCase() === roleLabel?.toLowerCase() ||
    authorName.toLowerCase() === "staff mkt gedung" ||
    authorName.toLowerCase() === "kepala bagian mkt gedung" ||
    authorName.toLowerCase() === "kabag mkt gedung" ||
    authorName.toLowerCase() === "manajer marketing" ||
    authorName.toLowerCase() === "cabang";

  const displayAuthor = isAuthorSameAsRole ? null : authorName;

  return (
    <div className={`${theme.card} border rounded-xl p-3.5 space-y-2 shadow-2xs`}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 min-w-0">
          {theme.icon}
          <span className={`font-extrabold uppercase tracking-wider text-[10px] truncate ${theme.title}`}>
            {title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          {displayAuthor && (
            <span className="text-[11px] font-bold text-slate-800">
              {displayAuthor}
            </span>
          )}
          {roleLabel && (
            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md border ${theme.badge}`}>
              {roleLabel}
            </span>
          )}
          {date && (
            <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1 ml-0.5">
              <Clock size={10} className="text-slate-400 shrink-0" />
              {date}
            </span>
          )}
        </div>
      </div>

      <p className="text-slate-800 text-xs font-semibold leading-relaxed whitespace-pre-wrap">
        {text}
      </p>
    </div>
  );
};

export const DetailModal: React.FC<DetailModalProps> = ({
  ajuan: a,
  role,
  user,
  onClose,
  onG01,
  onAddKomentar,
  onNotifMkt,
  onLanjutkan,
  onUpdateLampiran,
  onAction,
  onAccTolakMM,
  onGedung,
  onAjukanUlang,
  onBatalAjuan,
  onAccTolakBatal,
  showToast = (msg) => alert(msg)
}) => {
  const activeReturn = getActiveStageReturnDetails(a);
  const [uploaded, setUploaded] = useState<Record<string, string[]>>(() => {
    return {
      G02: normalizeDocFiles(a.dokumenTahap?.["G02"] || a.dokumenLampiran?.["Data Pendukung Pengajuan Gedung"]),
      G03A: normalizeDocFiles(a.dokumenTahap?.["G03A"] || a.dokumenLampiran?.["Akta Sewa Sebelumnya"]),
      G03B: normalizeDocFiles(a.dokumenTahap?.["G03B"] || a.dokumenLampiran?.["Sertifikat Tanah"]),
      G03C: normalizeDocFiles(a.dokumenTahap?.["G03C"] || a.dokumenLampiran?.["Izin Mendirikan Bangunan"]),
      PPT: normalizeDocFiles(a.dokumenPPT || a.dokumenTahap?.["PPT"]),
      SPN: normalizeDocFiles(a.dokumenTahap?.["SPN"]),
      HN: normalizeDocFiles(a.dokumenTahap?.["HN"]),
      SIP: normalizeDocFiles(a.dokumenTahap?.["SIP"]),
      SACC: normalizeDocFiles(a.dokumenTahap?.["SACC"]),
      SINF: normalizeDocFiles(a.dokumenTahap?.["SINF"]),
      HP: normalizeDocFiles(a.dokumenTahap?.["HP"]),
      SKD: normalizeDocFiles(a.dokumenTahap?.["SKD"]),
      DA: normalizeDocFiles(a.dokumenTahap?.["DA"]),
      FTTD: normalizeDocFiles(a.dokumenTahap?.["FTTD"]),
      DTTD: normalizeDocFiles(a.dokumenTahap?.["DTTD"]),
      BTR: normalizeDocFiles(a.dokumenTahap?.["BTR"]),
      AST: normalizeDocFiles(a.dokumenTahap?.["AST"]),
      DOK_BALIK: normalizeDocFiles(a.dokumenTahap?.["DOK_BALIK"]),
      BA_BALIK: normalizeDocFiles(a.dokumenTahap?.["BA_BALIK"]),
    };
  });

  const [lampiranDocs, setLampiranDocs] = useState<Record<string, string[]>>(() => {
    const docs: Record<string, any> = { ...(a.dokumenLampiran || {}) };
    const normalized: Record<string, string[]> = {};
    Object.entries(docs).forEach(([k, v]) => {
      normalized[k] = normalizeDocFiles(v);
    });
    if (a.dokumenPerubahanPemilik) {
      normalized["Dokumen Perubahan Kepemilikan"] = normalizeDocFiles(a.dokumenPerubahanPemilik);
    }
    return normalized;
  });

  const [showAddDocForm, setShowAddDocForm] = useState(false);
  const [newDocName, setNewDocName] = useState("Data Pendukung Pengajuan Gedung");
  const [customDocNameInput, setCustomDocNameInput] = useState("");
  const [newDocFiles, setNewDocFiles] = useState<File[]>([]);
  const [showCabangRejectUpload, setShowCabangRejectUpload] = useState(false);

  const [notifSent, setNotifSent] = useState(false);
  const [catatan, setCatatan] = useState("");
  const [catatanDirenInput, setCatatanDirenInput] = useState("");
  const [pendingAction, setPendingAction] = useState<{ type: "kembalikan" | "tolak" } | null>(null);
  const [actionReason, setActionReason] = useState("");
  const [actionReasonError, setActionReasonError] = useState(false);
  const [showRevisiForm, setShowRevisiForm] = useState(false);
  const [revisiTeks, setRevisiTeks] = useState("");
  const [komentarInput, setKomentarInput] = useState("");
  const [showCompare, setShowCompare] = useState(false);
  const [showDiskusiDrawer, setShowDiskusiDrawer] = useState(false);
  const [showLampiran, setShowLampiran] = useState(false);
  const [showUsulan, setShowUsulan] = useState(false);
  const [showNegoSummary, setShowNegoSummary] = useState(true);
  const [showRiwayat, setShowRiwayat] = useState(false);
  const [previewDocModal, setPreviewDocModal] = useState<{ code: string; isAttached: boolean; title?: string; fileName?: string } | null>(null);
  const [showBatalModal, setShowBatalModal] = useState(false);
  const [alasanBatal, setAlasanBatal] = useState("");
  const [direnTolakModalOpen, setDirenTolakModalOpen] = useState(false);
  const [direnTolakAlasan, setDirenTolakAlasan] = useState("");
  const [mintaRevisiKabagModalOpen, setMintaRevisiKabagModalOpen] = useState(false);
  const [alasanRevisiKabag, setAlasanRevisiKabag] = useState("");

  // States for Stage 4 & 5 rich negotiation workflow
  const [negoOleh, setNegoOleh] = useState<"Pusat" | "Cabang" | "">(a.negosiasi?.negoOleh || "Cabang");
  const [negoJabatan, setNegoJabatan] = useState(a.negosiasi?.negoJabatan || "");
  const [negoNama, setNegoNama] = useState(a.negosiasi?.negoNama || "");
  const [negoKontak, setNegoKontak] = useState(a.negosiasi?.negoKontak || "");
  const [hargaNego, setHargaNego] = useState(a.negosiasi?.hargaNegosiasi ? a.negosiasi.hargaNegosiasi.toLocaleString("id-ID") : "");
  const [kesepakatanPph, setKesepakatanPph] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(a.negosiasi?.kesepakatanPph || "");
  const [kesepakatanPbb, setKesepakatanPbb] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(a.negosiasi?.kesepakatanPbb || "");
  const [kesepakatanNotaris, setKesepakatanNotaris] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(a.negosiasi?.kesepakatanNotaris || "");
  const [pphPersenPemilik, setPphPersenPemilik] = useState("");
  const [pphPersenGo, setPphPersenGo] = useState("");
  const [pbbPersenPemilik, setPbbPersenPemilik] = useState("");
  const [pbbPersenGo, setPbbPersenGo] = useState("");
  const [notarisPersenPemilik, setNotarisPersenPemilik] = useState("");
  const [notarisPersenGo, setNotarisPersenGo] = useState("");
  const [masaSewaNego, setMasaSewaNego] = useState(a.negosiasi?.masaSewaNego ? String(a.negosiasi.masaSewaNego) : "");
  const [tglAwalSewaSepakat, setTglAwalSewaSepakat] = useState(a.negosiasi?.tglAwalSewaSepakat || a.tglAwalUsulan || "");
  const [tglAkhirSewaSepakat, setTglAkhirSewaSepakat] = useState(a.negosiasi?.tglAkhirSewaSepakat || a.tglAkhirUsulan || "");
  // Target parameter negosiasi dari Marketing Pusat
  const [targetNegoMin, setTargetNegoMin] = useState(a.negosiasi?.targetNegoMin ? a.negosiasi.targetNegoMin.toLocaleString("id-ID") : "");
  const [targetNegoMax, setTargetNegoMax] = useState(a.negosiasi?.targetNegoMax ? a.negosiasi.targetNegoMax.toLocaleString("id-ID") : "");
  const [targetPph, setTargetPph] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(a.negosiasi?.targetPph || "");
  const [targetPbb, setTargetPbb] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(a.negosiasi?.targetPbb || "");
  const [targetNotaris, setTargetNotaris] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(a.negosiasi?.targetNotaris || "");

  const numTargetNegoMin = targetNegoMin ? Number(targetNegoMin.replace(/[^0-9]/g, "")) : 0;
  const numTargetNegoMax = targetNegoMax ? Number(targetNegoMax.replace(/[^0-9]/g, "")) : 0;
  const isRangeNegoInvalid = numTargetNegoMin > 0 && numTargetNegoMax > 0 && numTargetNegoMax < numTargetNegoMin;

  // Sub-stage states for Stage 5 review
  const [isNegoUlangOpen, setIsNegoUlangOpen] = useState(false);
  const [negoUlangMode, setNegoUlangMode] = useState<"sama" | "ganti">("sama");
  const [spnNegoUlangFiles, setSpnNegoUlangFiles] = useState<string[]>([]);
  const [showReturnModal, setShowReturnModal] = useState(false);

  // Accordion state for Riwayat Negosiasi (default collapsed / closed)
  const [isRiwayatCabangOpen, setIsRiwayatCabangOpen] = useState(false);
  const [isRiwayatCabangSubmittedOpen, setIsRiwayatCabangSubmittedOpen] = useState(false);
  const [isRiwayatMktOpen, setIsRiwayatMktOpen] = useState(false);
  const [isRiwayatStage5Open, setIsRiwayatStage5Open] = useState(false);

  const [isManualNego, setIsManualNego] = useState(false);

  // Dynamically filter matched employees based on selection & application
  const matchedPegawai = React.useMemo(() => {
    if (negoOleh === "Pusat") {
      const pusatList = listPegawai.filter(
        (p) => p.cakupan.toLowerCase() === "pusat" || (p.cabang || "").toLowerCase() === "pusat"
      );
      return pusatList.length > 0 ? pusatList : listPegawai;
    } else if (negoOleh === "Cabang") {
      const branchOnly = listPegawai.filter(
        (p) => p.cakupan.toLowerCase() !== "pusat" && (p.cabang || "").toLowerCase() !== "pusat"
      );

      const aCabang = (a.cabang || "").toLowerCase().trim();
      const aKota = (a.kota || "").toLowerCase().trim();
      const aSekre = (a.sekretariat || "").toLowerCase().trim();
      const aGedung = (a.gedung || "").toLowerCase().trim();

      const norm = (s: string) => s.replace(/[^a-z0-9]/g, "");

      const normACabang = norm(aCabang);
      const normAKota = norm(aKota);
      const normASekre = norm(aSekre);
      const normAGedung = norm(aGedung);

      const matched = branchOnly.filter((p) => {
        const cCabang = norm(p.cabang || "");
        const cKota = norm(p.kota || "");
        const cSekre = norm(p.sekretariat || "");

        const isCabangMatch =
          cCabang &&
          cCabang !== "blank" &&
          normACabang &&
          (cCabang === normACabang ||
            cCabang.includes(normACabang) ||
            normACabang.includes(cCabang));

        const isKotaMatch =
          cKota &&
          cKota !== "blank" &&
          normAKota &&
          (cKota === normAKota ||
            cKota.includes(normAKota) ||
            normAKota.includes(cKota));

        const isSekreMatch =
          cSekre &&
          cSekre !== "blank" &&
          ((normASekre && (cSekre === normASekre || cSekre.includes(normASekre) || normASekre.includes(cSekre))) ||
            (normAGedung && (normAGedung.includes(cSekre) || cSekre.includes(normAGedung))));

        return isCabangMatch || isKotaMatch || isSekreMatch;
      });

      // Sort by relevance (same sekretariat/gedung first, then same city, then branch leaders)
      return matched.sort((p1, p2) => {
        const getScore = (p: typeof p1) => {
          const pSekre = norm(p.sekretariat || "");
          const pKota = norm(p.kota || "");
          let score = 0;
          if (pSekre && pSekre !== "blank" && (normASekre.includes(pSekre) || pSekre.includes(normASekre) || normAGedung.includes(pSekre))) {
            score += 10;
          }
          if (pKota && pKota !== "blank" && (normAKota.includes(pKota) || pKota.includes(normAKota))) {
            score += 5;
          }
          if (p.jabatan?.toLowerCase().includes("kepala cabang")) score += 3;
          if (p.jabatan?.toLowerCase().includes("kepala bagian") || p.jabatan?.toLowerCase().includes("plt")) score += 2;
          return score;
        };
        return getScore(p2) - getScore(p1);
      });
    }
    return listPegawai;
  }, [negoOleh, a.cabang, a.kota, a.sekretariat, a.gedung]);

  const handleStage7Submit = (isAccByCabang = false) => {
    const fileToUpload = uploaded["DA"] || a.dokumenTahap?.["DA"] || a.draftAktaCabangFile || "";
    if (role === "cabang" && !isAccByCabang && !fileToUpload) {
      showToast("Silakan upload file Draft Akta terlebih dahulu.");
      return;
    }

    const existingRiwayat = a.draftAktaRiwayat || [];
    const cabangEntries = existingRiwayat.filter(i => i.uploader === "cabang");
    const latestCabang = cabangEntries[cabangEntries.length - 1];
    const nextVersion = role === "cabang" ? cabangEntries.length + 1 : (latestCabang ? latestCabang.version : 1);

    if (role === "cabang" && isAccByCabang) {
      onAction && onAction(a.id, "updateAjuan", {
        draftAktaAcc: true,
        currentStage: 8
      });
      onAddKomentar && onAddKomentar(`[ACC DRAFT AKTA] Cabang menyetujui Draft Akta v.${latestCabang?.version || 1} dan melanjutkan pengajuan ke Tahap 8 (Proses TTD). Catatan: ${catatan || "-"}`);
      onNotifMkt && onNotifMkt(`[${a.id}] Cabang menyetujui Draft Akta. Lanjut ke Tahap 8 (Proses TTD).`);
      showToast("Draft Akta disetujui. Lanjut ke Tahap 8 (Proses TTD).");
      onClose();
      return;
    }

    const newEntry = {
      version: nextVersion,
      uploader: role === "cabang" ? ("cabang" as const) : ("marketing" as const),
      fileName: fileToUpload || `Draft_Akta_v${nextVersion}.pdf`,
      date: new Date().toISOString(),
      catatan: catatan
    };
    const updatedRiwayat = [...existingRiwayat, newEntry];
    const updatedDokTahap = { ...(a.dokumenTahap || {}), DA: fileToUpload };

    if (role === "cabang") {
      onAction && onAction(a.id, "updateAjuan", {
        draftAktaCabangUploaded: true,
        draftAktaMktUploaded: false,
        draftAktaCabangFile: fileToUpload,
        dokumenTahap: updatedDokTahap,
        draftAktaRiwayat: updatedRiwayat
      });
      onAddKomentar && onAddKomentar(`[TOLAK & REVISI DRAFT AKTA v.${nextVersion}] Cabang mengirim revisi Draft Akta. Catatan: ${catatan || "-"}`);
      onNotifMkt && onNotifMkt(`[${a.id}] Cabang menolak & mengirim revisi Draft Akta v.${nextVersion}. Mohon direview.`);
      showToast(`Draft Akta v.${nextVersion} berhasil dikirim ke Marketing Pusat.`);
      onClose();
    } else if (role === "staff_mkt") {
      onAction && onAction(a.id, "updateAjuan", {
        pendingKabag: true,
        catatanKabagRevisi: undefined,
        staffUploadInfo: {
          by: user.name,
          tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
          stage: 7,
          catatan: catatan || "-",
          files: { DA: fileToUpload },
          targetDesc: `Draft Akta v.${nextVersion}`
        },
        draftAktaMktFile: fileToUpload,
        draftAktaRiwayat: updatedRiwayat,
        dokumenTahap: updatedDokTahap,
        stageLog: [
          ...(a.stageLog || []),
          {
            fromStage: 7,
            toStage: 7,
            date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
            movedBy: user.name,
            note: `Staff MKT (${user.name}) mengunggah Draft Akta v.${nextVersion} & mengajukan review ke Kabag MKT.`
          }
        ]
      });
      onAddKomentar && onAddKomentar(`[DRAFT AKTA v.${nextVersion}] ${user.name} (Staff MKT) mengunggah Draft Akta & mengajukan ke Kabag MKT untuk review.`);
      onNotifMkt && onNotifMkt(`[${a.id}] Staff MKT (${user.name}) mengunggah Draft Akta v.${nextVersion} dan mengajukan review ke Kabag MKT.`);
      showToast("Draft Akta diajukan ke Kabag MKT untuk review.");
      onClose();
    } else if (role === "marketing") {
      onAction && onAction(a.id, "updateAjuan", {
        draftAktaMktUploaded: true,
        draftAktaCabangUploaded: false,
        draftAktaMktFile: fileToUpload,
        draftAktaRiwayat: updatedRiwayat,
        dokumenTahap: updatedDokTahap
      });
      onAddKomentar && onAddKomentar(`[DRAFT AKTA v.${nextVersion}] Marketing mengirimkan hasil Draft Akta ke Cabang untuk ACC. Catatan: ${catatan || "-"}`);
      onNotifMkt && onNotifMkt(`[${a.id}] Marketing mengirim Draft Akta v.${nextVersion}. Mohon dicek dan ACC oleh Cabang.`);
      showToast("Draft Akta dikirim ke Cabang untuk ACC.");
      onClose();
    }
  };

  // 1. Sinkronisasi daftar dokumen yang diunggah & lampiran
  React.useEffect(() => {
    setUploaded({
      G02: normalizeDocFiles(a.dokumenTahap?.["G02"] || a.dokumenLampiran?.["Data Pendukung Pengajuan Gedung"]),
      G03A: normalizeDocFiles(a.dokumenTahap?.["G03A"] || a.dokumenLampiran?.["Akta Sewa Sebelumnya"]),
      G03B: normalizeDocFiles(a.dokumenTahap?.["G03B"] || a.dokumenLampiran?.["Sertifikat Tanah"]),
      G03C: normalizeDocFiles(a.dokumenTahap?.["G03C"] || a.dokumenLampiran?.["Izin Mendirikan Bangunan"]),
      PPT: normalizeDocFiles(a.dokumenPPT || a.dokumenTahap?.["PPT"]),
      SPN: normalizeDocFiles(a.dokumenTahap?.["SPN"]),
      HN: normalizeDocFiles(a.dokumenTahap?.["HN"]),
      SIP: normalizeDocFiles(a.dokumenTahap?.["SIP"]),
      SACC: normalizeDocFiles(a.dokumenTahap?.["SACC"]),
      SINF: normalizeDocFiles(a.dokumenTahap?.["SINF"]),
      HP: normalizeDocFiles(a.dokumenTahap?.["HP"]),
      SKD: normalizeDocFiles(a.dokumenTahap?.["SKD"]),
      DA: normalizeDocFiles(a.dokumenTahap?.["DA"]),
      FTTD: normalizeDocFiles(a.dokumenTahap?.["FTTD"]),
      DTTD: normalizeDocFiles(a.dokumenTahap?.["DTTD"]),
      BTR: normalizeDocFiles(a.dokumenTahap?.["BTR"]),
      AST: normalizeDocFiles(a.dokumenTahap?.["AST"]),
      DOK_BALIK: normalizeDocFiles(a.dokumenTahap?.["DOK_BALIK"]),
      BA_BALIK: normalizeDocFiles(a.dokumenTahap?.["BA_BALIK"]),
    });

    const docs: Record<string, string[]> = {};
    if (a.dokumenLampiran) {
      Object.entries(a.dokumenLampiran).forEach(([k, v]) => {
        docs[k] = normalizeDocFiles(v as any);
      });
    }
    if (a.dokumenPerubahanPemilik) {
      docs["Dokumen Perubahan Kepemilikan"] = normalizeDocFiles(a.dokumenPerubahanPemilik);
    }
    setLampiranDocs(docs);
  }, [a.id, JSON.stringify(a.dokumenTahap), JSON.stringify(a.dokumenLampiran), a.dokumenPerubahanPemilik, JSON.stringify(a.dokumenPPT)]);

  // 2. Inisialisasi Form Input HANYA saat berganti pengajuan (a.id) atau tahap (a.currentStage)
  React.useEffect(() => {
    const existingNama = a.negosiasi?.negoNama || a.negosiasi?.negosiator || "";
    setNegoOleh(a.negosiasi?.negoOleh || "Cabang");
    setNegoJabatan(a.negosiasi?.negoJabatan || "");
    setNegoNama(existingNama);
    setNegoKontak(a.negosiasi?.negoKontak || "");
    if (existingNama && !matchedPegawai.some(p => p.nama.toLowerCase().trim() === existingNama.toLowerCase().trim())) {
      setIsManualNego(true);
    } else {
      setIsManualNego(false);
    }

    setHargaNego(a.negosiasi?.hargaNegosiasi ? a.negosiasi.hargaNegosiasi.toLocaleString("id-ID") : "");
    const rawPph = a.negosiasi?.kesepakatanPph || "";
    if (rawPph.startsWith("Dibagi Dua")) {
      setKesepakatanPph("Dibagi Dua");
      const match = rawPph.match(/Pemilik\s*(\d+)%,\s*GO\s*(\d+)%/);
      if (match) {
        setPphPersenPemilik(match[1]);
        setPphPersenGo(match[2]);
      } else {
        setPphPersenPemilik("");
        setPphPersenGo("");
      }
    } else {
      setKesepakatanPph(rawPph as any);
      setPphPersenPemilik("");
      setPphPersenGo("");
    }

    const rawPbb = a.negosiasi?.kesepakatanPbb || "";
    if (rawPbb.startsWith("Dibagi Dua")) {
      setKesepakatanPbb("Dibagi Dua");
      const match = rawPbb.match(/Pemilik\s*(\d+)%,\s*GO\s*(\d+)%/);
      if (match) {
        setPbbPersenPemilik(match[1]);
        setPbbPersenGo(match[2]);
      } else {
        setPbbPersenPemilik("");
        setPbbPersenGo("");
      }
    } else {
      setKesepakatanPbb(rawPbb as any);
      setPbbPersenPemilik("");
      setPbbPersenGo("");
    }

    const rawNotaris = a.negosiasi?.kesepakatanNotaris || "";
    if (rawNotaris.startsWith("Dibagi Dua")) {
      setKesepakatanNotaris("Dibagi Dua");
      const match = rawNotaris.match(/Pemilik\s*(\d+)%,\s*GO\s*(\d+)%/);
      if (match) {
        setNotarisPersenPemilik(match[1]);
        setNotarisPersenGo(match[2]);
      } else {
        setNotarisPersenPemilik("");
        setNotarisPersenGo("");
      }
    } else {
      setKesepakatanNotaris(rawNotaris as any);
      setNotarisPersenPemilik("");
      setNotarisPersenGo("");
    }

    setMasaSewaNego(a.negosiasi?.masaSewaNego ? String(a.negosiasi.masaSewaNego) : "");
    setTglAwalSewaSepakat(a.negosiasi?.tglAwalSewaSepakat || a.tglAwalUsulan || "");
    setTglAkhirSewaSepakat(a.negosiasi?.tglAkhirSewaSepakat || a.tglAkhirUsulan || "");
    setTargetNegoMin(a.negosiasi?.targetNegoMin ? a.negosiasi.targetNegoMin.toLocaleString("id-ID") : "");
    setTargetNegoMax(a.negosiasi?.targetNegoMax ? a.negosiasi.targetNegoMax.toLocaleString("id-ID") : "");
    setTargetPph(a.negosiasi?.targetPph || "");
    setTargetPbb(a.negosiasi?.targetPbb || "");
    setTargetNotaris(a.negosiasi?.targetNotaris || "");
    setIsNegoUlangOpen(false);
    setNegoUlangMode("sama");
    setSpnNegoUlangFiles([]);
    setActionReason("");
    setCatatanDirenInput("");
    setCatatan("");
    setKomentarInput("");
    setShowLampiran(a.currentStage === 2);
    setShowUsulan(a.currentStage === 2);
  }, [a.id, a.currentStage]);

  const isStage1Cabang = a.currentStage === 1 && role === "cabang";
  const isStage2Cabang = a.currentStage === 2 && role === "cabang";
  const isManajerMM = role === "manajer" && a.pendingMM;
  const uploadedCount = Object.keys(uploaded).length;
  const totalDocs = 5;

  const calculateDurationAndCosts = () => {
    const hargaPerTahun = Number(hargaNego.replace(/[^0-9]/g, ""));
    
    if (!tglAwalSewaSepakat || !tglAkhirSewaSepakat) {
      return {
        durationText: "—",
        durationYears: 0,
        hargaPerBulan: hargaPerTahun ? Math.round(hargaPerTahun / 12) : 0,
        totalBiaya: 0,
        isValid: false
      };
    }

    const start = new Date(tglAwalSewaSepakat);
    const end = new Date(tglAkhirSewaSepakat);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) {
      return {
        durationText: "Tanggal Akhir sebelum Awal",
        durationYears: 0,
        hargaPerBulan: hargaPerTahun ? Math.round(hargaPerTahun / 12) : 0,
        totalBiaya: 0,
        isValid: false
      };
    }

    // Calculate duration in years, months, days precisely
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
      days += prevMonth;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalMonths = (years * 12) + months + (days / 30);
    const calculatedYears = Number((totalMonths / 12).toFixed(2));

    let durationText = "";
    if (years > 0) durationText += `${years} Thn `;
    if (months > 0) durationText += `${months} Bln `;
    if (days > 0) durationText += `${days} Hari`;
    if (!durationText) durationText = "0 Hari";

    const hargaPerBulan = hargaPerTahun ? Math.round(hargaPerTahun / 12) : 0;
    const totalBiaya = hargaPerTahun ? Math.round(calculatedYears * hargaPerTahun) : 0;

    return {
      durationText,
      durationYears: calculatedYears,
      hargaPerBulan,
      totalBiaya,
      isValid: true
    };
  };

  const handleSaveDraftStage = () => {
    const patchData: Partial<Ajuan> = {};

    // 1. Merge uploaded documents into dokumenTahap
    // Only include document codes that belong to the current stage!
    let currentStageDocs = (STAGE_DOCS[a.currentStage] || []).map(d => d.code);
    if (a.jenis === "Penutupan" && (a.currentStage === 10 || a.currentStage === 11)) {
      currentStageDocs = ["DOK_BALIK", "BA_BALIK"];
    }
    if (a.currentStage === 3) currentStageDocs.push("PPT"); // Extra check for Stage 3 PPT

    const relevantUploads: Record<string, string[]> = {};
    for (const code of currentStageDocs) {
      if (uploaded[code]) {
        relevantUploads[code] = uploaded[code];
      }
    }

    const newDokTahap = { ...(a.dokumenTahap || {}), ...relevantUploads };
    patchData.dokumenTahap = newDokTahap;

    // 2. Draft comments
    if (catatan.trim()) {
      patchData.komentar = [
        ...(a.komentar || []),
        {
          id: `kom-${Date.now()}`,
          penulis: user.name,
          role: role,
          tgl: new Date().toISOString().slice(0, 10),
          teks: `[DRAFT TAHAP ${a.currentStage}] ${catatan.trim()}`
        }
      ];
    }

    // 3. Stage 3 (PPT Pembahasan)
    if (a.currentStage === 3) {
      if (catatan.trim()) {
        patchData.catatanPPT = catatan.trim();
      }
    }

    // 4. Stage 4 (Negosiasi)
    if (a.currentStage === 4) {
      const cleanHargaNego = hargaNego ? Number(hargaNego.replace(/[^0-9]/g, "")) : (a.negosiasi?.hargaNegosiasi || 0);
      const calc = calculateDurationAndCosts();

      let pphText = kesepakatanPph;
      if (kesepakatanPph === "Dibagi Dua") {
        if (pphPersenPemilik || pphPersenGo) {
          pphText = `Dibagi Dua (Pemilik ${pphPersenPemilik || 0}%, GO ${pphPersenGo || 0}%)` as any;
        }
      }

      let pbbText = kesepakatanPbb;
      if (kesepakatanPbb === "Dibagi Dua") {
        if (pbbPersenPemilik || pbbPersenGo) {
          pbbText = `Dibagi Dua (Pemilik ${pbbPersenPemilik || 0}%, GO ${pbbPersenGo || 0}%)` as any;
        }
      }

      let notarisText = kesepakatanNotaris;
      if (kesepakatanNotaris === "Dibagi Dua") {
        if (notarisPersenPemilik || notarisPersenGo) {
          notarisText = `Dibagi Dua (Pemilik ${notarisPersenPemilik || 0}%, GO ${notarisPersenGo || 0}%)` as any;
        }
      }

      const updatedNego: any = {
        ...(a.negosiasi || {}),
        ...(negoOleh ? { negoOleh } : {}),
        ...(negoJabatan ? { negoJabatan } : {}),
        ...(negoNama ? { negoNama, negosiator: negoNama } : {}),
        ...(negoKontak ? { negoKontak } : {}),
        ...(targetNegoMin ? { targetNegoMin: Number(targetNegoMin.replace(/[^0-9]/g, "")) } : {}),
        ...(targetNegoMax ? { targetNegoMax: Number(targetNegoMax.replace(/[^0-9]/g, "")) } : {}),
        ...(targetPph ? { targetPph } : {}),
        ...(targetPbb ? { targetPbb } : {}),
        ...(targetNotaris ? { targetNotaris } : {}),
        ...((role === "marketing" || role === "staff_mkt" || role === "manajer") ? { catatanNegoMkt: catatan.trim() } : {}),
        ...(cleanHargaNego ? { hargaNegosiasi: cleanHargaNego } : {}),
        ...(pphText ? { kesepakatanPph: pphText } : {}),
        ...(pbbText ? { kesepakatanPbb: pbbText } : {}),
        ...(notarisText ? { kesepakatanNotaris: notarisText } : {}),
        ...(calc.durationYears ? { masaSewaNego: calc.durationYears } : (masaSewaNego ? { masaSewaNego: Number(masaSewaNego) } : {})),
        ...(tglAwalSewaSepakat ? { tglAwalSewaSepakat } : {}),
        ...(tglAkhirSewaSepakat ? { tglAkhirSewaSepakat } : {}),
        ...(role === "cabang" ? { catatanCabang: catatan.trim() } : {})
      };

      patchData.negosiasi = updatedNego;
    }

    if (onAction) {
      onAction(a.id, "updateAjuan", patchData);
    }
    showToast(`Draft file & data Tahap ${a.currentStage} berhasil disimpan di halaman ini.`);
  };

  const isCustomReason = (note?: string) => {
    if (!note) return false;
    const n = note.toLowerCase();
    
    // Ignore standard system progress messages
    if (n.includes("lampiran pengajuan")) return false;
    if (n.includes("marketing menerima dokumen")) return false;
    if (n.includes("menyetujui pengajuan") && n.includes("tahap 3")) return false;
    if (n.includes("pengajuan dilanjutkan")) return false;
    if (n.includes("pembatalan pengajuan disetujui")) return false;
    if (n.includes("permohonan pembatalan ditolak")) return false;
    if (n.includes("dikembalikan ke tahap 1 oleh marketing")) return false; // wait, if it's EXACTLY just "Pengajuan dikembalikan ke Tahap 1 oleh Marketing." but without custom reasons. But wait, if they write a custom note, the note is the actual reason! So if note equals exactly the default return text, skip it.
    if (n === "pengajuan dikembalikan ke tahap 1 oleh marketing.") return false;
    
    return true;
  };

  function handleMultiUpload(code: string, filesList: FileList | null) {
    if (code === "SPN" && role === "cabang") {
      showToast && showToast("Surat Penugasan Negosiasi (SPN) hanya dapat diunggah / diubah oleh Tim Marketing Pusat.");
      return;
    }
    if (!filesList) return;
    const selected = Array.from(filesList);
    if (selected.length === 0) return;

    // Validate extension
    for (const file of selected) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      if (["SIP", "SACC", "SINF", "SKD"].includes(code)) {
        if (!["pdf", "docx", "doc"].includes(ext)) {
          showToast(`Format file ${file.name} harus PDF atau Docx.`);
          return;
        }
      } else if (code === "HP") {
        if (!["pdf", "docx", "doc", "xls", "xlsx"].includes(ext)) {
          showToast(`Format file ${file.name} harus PDF, Docx, atau Xls.`);
          return;
        }
      } else if (code === "PPT") {
        if (!["ppt", "pptx"].includes(ext)) {
          showToast(`Format file ${file.name} harus PPT atau PPTX.`);
          return;
        }
      }
    }

    const newNames = selected.map(f => f.name);
    setUploaded((prev) => {
      const current = prev[code] || [];
      const combined = [...current];
      newNames.forEach(fn => {
        if (!combined.includes(fn)) {
          combined.push(fn);
        }
      });

      if (onAction) {
        if (code === "PPT") {
          onAction(a.id, "updateAjuan", {
            dokumenPPT: combined,
            dokumenTahap: {
              ...(a.dokumenTahap || {}),
              PPT: combined.length === 1 ? combined[0] : combined
            }
          });
        } else {
          onAction(a.id, "updateAjuan", {
            dokumenTahap: {
              ...(a.dokumenTahap || {}),
              [code]: combined.length === 1 ? combined[0] : combined
            }
          });
        }
      }

      return { ...prev, [code]: combined };
    });
    setNotifSent(false);
  }

  function handleRemoveStageFile(code: string, fileNameToRemove: string) {
    if (code === "SPN" && role === "cabang") {
      showToast && showToast("Surat Penugasan Negosiasi (SPN) hanya dapat diubah oleh Tim Marketing Pusat.");
      return;
    }
    if (!confirm(`Hapus file "${fileNameToRemove}"?`)) return;

    setUploaded((prev) => {
      const current = prev[code] || [];
      const updated = current.filter(f => f !== fileNameToRemove);

      if (onAction) {
        if (code === "PPT") {
          onAction(a.id, "updateAjuan", {
            dokumenPPT: updated,
            dokumenTahap: {
              ...(a.dokumenTahap || {}),
              PPT: updated.length === 0 ? "" : (updated.length === 1 ? updated[0] : updated)
            }
          });
        } else {
          onAction(a.id, "updateAjuan", {
            dokumenTahap: {
              ...(a.dokumenTahap || {}),
              [code]: updated.length === 0 ? "" : (updated.length === 1 ? updated[0] : updated)
            }
          });
        }
      }

      return { ...prev, [code]: updated };
    });
  }

  function handleBeritahuMkt() {
    const docs = (Object.entries(uploaded) as [string, string[]][])
      .map(([code, names]) => `${code}: ${names.join(", ")}`)
      .join(", ");
    onNotifMkt(
      `[${a.id}] Cabang menambahkan dokumen pengajuan (belum lengkap): ${docs || "—"}. Silakan pantau progress.`
    );
    setNotifSent(true);
  }

  function submitKomentar() {
    if (!komentarInput.trim()) return;
    onAddKomentar(komentarInput.trim());
    setKomentarInput("");
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[60] overflow-y-auto">
      <div className="flex items-start justify-center gap-4 w-full max-w-6xl my-auto transition-all">
        {/* Main Pop-Up Modal */}
        <div className={`bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 transition-all duration-200 shrink-0 ${
          showDiskusiDrawer ? "w-full max-w-3xl" : "w-full max-w-4xl"
        }`}>
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 font-mono">{a.id}</span>
                <span className="text-base font-extrabold text-slate-800">{a.gedung}</span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {a.cabang} · Jenis: <span className="font-bold text-slate-700">{a.jenis}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDiskusiDrawer(!showDiskusiDrawer)}
                className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer relative ${
                  showDiskusiDrawer
                    ? "bg-orange-100 text-orange-700 border border-orange-300 font-bold shadow-2xs"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200"
                }`}
                title="Buka Catatan & Diskusi"
              >
                <MessageSquare size={15} className="text-orange-600" />
                <span className="text-xs font-bold hidden sm:inline">Catatan & Diskusi</span>
                {a.komentar && a.komentar.length > 0 && (
                  <span className="bg-orange-600 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
                    {a.komentar.length}
                  </span>
                )}
              </button>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

        <div className="p-4 sm:p-5 max-h-[80vh] overflow-y-auto space-y-3.5 text-xs">
          {/* IMB Upload Notification - Global for Modal Top */}
          {a.currentStage > 2 && (a.lampiran?.g03c || a.dokumenLampiran?.["Izin Mendirikan Bangunan"] || a.dokumenTahap?.["G03C"]) && (
            <div className="flex items-center gap-2 bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-bold px-3 py-2.5 rounded-xl shadow-2xs mb-4">
              <Check size={14} className="text-teal-600 shrink-0" />
              Dokumen Izin Mendirikan Bangunan (IMB) telah diunggah.
            </div>
          )}

          {/* Status Alerts */}
          {a.ditolak && (
            <div className="flex items-start justify-between gap-3 bg-red-50 border border-red-200 rounded-xl p-3 text-xs">
              <div className="flex items-start gap-2.5">
                <X size={18} className="text-red-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-red-800 text-xs">Ajuan Ditolak</div>
                  <div className="text-red-600 text-[11px] mt-0.5">
                    Ajuan ditolak secara permanen.
                  </div>
                </div>
              </div>
              {role === "cabang" && onAjukanUlang && (
                <button
                  onClick={() => onAjukanUlang(a)}
                  className="px-3 py-1 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors flex items-center gap-1 shrink-0 text-xs cursor-pointer"
                >
                  <RotateCcw size={12} /> Ajukan Ulang
                </button>
              )}
            </div>
          )}

          {/* Banner Draft Pengajuan */}
          {a.isDraft && !a.batal && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-amber-950 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 font-extrabold text-amber-900 text-sm">
                  <FileCheck size={18} className="text-amber-700 shrink-0" />
                  <span>Pengajuan Ini Masih Berstatus Draft (Tahap 1)</span>
                </div>
                <span className="text-[10px] font-extrabold bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full">
                  DRAFT
                </span>
              </div>
              <p className="text-xs text-amber-800">
                Pengajuan ini masih berstatus draft dan belum dikirimkan.
              </p>
              {role === "cabang" && (
                <div className="pt-1">
                  <button
                    onClick={() => {
                      onClose();
                      onAction && onAction(a.id, "lengkapi");
                    }}
                    className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
                  >
                    <FileEdit size={13} /> Edit & Lengkapi Pengajuan Draft
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Banner Ajuan Telah Dibatalkan */}
          {a.batal && (
            <div className="bg-slate-100 border border-slate-300 rounded-2xl p-4 text-slate-800 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 font-extrabold text-slate-900 text-sm">
                  <Ban size={18} className="text-slate-600 shrink-0" />
                  <span>Pengajuan Ini Telah Dibatalkan (Status: Batal)</span>
                </div>
                <span className="text-[10px] font-extrabold bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full">
                  BATAL
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Pengajuan sewa gedung ini telah dibatalkan secara resmi dan disetujui oleh <strong>{a.pembatalan?.disetujuiOleh || "Marketing / MM"}</strong> pada {fmtDate(a.pembatalan?.tglPersetujuan || a.tglAjuan)}.
              </p>
              {a.pembatalan?.alasan && (
                <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="font-bold text-slate-700">Alasan Pembatalan:</div>
                  <div className="italic text-slate-600">"{a.pembatalan.alasan}"</div>
                  <div className="text-[10px] text-slate-400 mt-1 pt-1 border-t border-slate-100">
                    Diajukan oleh: {a.pembatalan.diajukanOleh} · {fmtDate(a.pembatalan.tglPengajuan)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Banner Permohonan Pembatalan Menunggu Persetujuan */}
          {!a.batal && a.pembatalan?.status === "pending" && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-amber-950 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 font-extrabold text-amber-900 text-sm">
                  <Clock size={18} className="text-amber-600 shrink-0" />
                  <span>Permohonan Pembatalan Pengajuan (Menunggu Persetujuan)</span>
                </div>
                <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full">
                  Minimal 1 ACC (MKT / MM)
                </span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-amber-200 text-xs space-y-1">
                <div className="text-slate-500 font-medium">
                  Diajukan oleh: <strong className="text-slate-800">{a.pembatalan?.diajukanOleh}</strong> pada{" "}
                  <strong>{fmtDate(a.pembatalan?.tglPengajuan || "")}</strong>
                </div>
                <div className="text-slate-700">
                  <span className="font-bold text-slate-600">Alasan:</span>{" "}
                  <span className="italic">"{a.pembatalan?.alasan}"</span>
                </div>
              </div>

              {(role === "marketing" || role === "manajer") ? (
                <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-amber-200">
                  <p className="text-[11px] text-amber-900 font-semibold">
                    Keputusan {role === "marketing" ? "Kepala Bagian MKT Gedung" : "Manajer Marketing (MM)"} terhadap pembatalan:
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onAccTolakBatal && onAccTolakBatal(a.id, "tolak", `${user.name} (${user.role.toUpperCase()})`);
                      }}
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <X size={13} /> Tolak Pembatalan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAccTolakBatal && onAccTolakBatal(a.id, "acc", `${user.name} (${user.role.toUpperCase()})`);
                      }}
                      className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <Check size={13} /> ACC Pembatalan Ajuan
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-amber-800 font-medium italic">
                  Permohonan pembatalan sedang menunggu persetujuan (ACC) dari Kepala Bagian MKT Gedung atau Manajer Marketing (MM).
                </p>
              )}
            </div>
          )}

          {a.ajuanAsal && (
            <div className="flex items-center gap-2.5 bg-slate-100 border border-slate-200 rounded-xl p-3 text-slate-700">
              <History size={15} className="text-slate-500 shrink-0" />
              <span>
                Ajuan ini dibuat sebagai pengajuan ulang setelah <strong>{a.ajuanAsal}</strong> ditolak.
              </span>
            </div>
          )}



          {a.pendingKabag && !a.ditolak && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-2.5 rounded-xl">
              <Clock size={15} className="text-amber-600 shrink-0" />
              <span>Menunggu Review Kepala Bagian MKT Gedung</span>
            </div>
          )}

          {a.pendingMM && !a.ditolak && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-2.5 rounded-xl">
              <Clock size={15} className="text-amber-600 shrink-0" />
              <span>Menunggu Persetujuan Manajer Marketing (MM)</span>
            </div>
          )}

          {a.pendingDiren && !a.ditolak && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-2.5 rounded-xl">
              <Clock size={15} className="text-amber-600 shrink-0" />
              <span>Menunggu Persetujuan Diren</span>
            </div>
          )}

          {a.catatanKabagRevisi && !a.pendingKabag && !a.ditolak && role === "staff_mkt" && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-900 text-xs font-semibold px-4 py-2.5 rounded-xl">
              <AlertCircle size={15} className="text-red-600 shrink-0" />
              <span>Perlu Perbaikan dari Kepala Bagian MKT: "{a.catatanKabagRevisi}"</span>
            </div>
          )}

          {/* Persistent Collapsible Card for Final Negotiation Results (carried forward from Stage 6 onwards after ACC Diren) */}
          {a.negosiasi?.hargaNegosiasi && a.currentStage >= 6 && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50/40 overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => setShowNegoSummary(!showNegoSummary)}
                className="w-full flex items-center justify-between p-3.5 bg-emerald-50/80 hover:bg-emerald-100/80 transition-colors text-left cursor-pointer border-b border-emerald-200/60"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-600 text-white shrink-0">
                    <Handshake size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 font-bold text-slate-800 text-xs sm:text-sm">
                      <span>Hasil Kesepakatan Negosiasi (Final)</span>
                      {a.currentStage >= 6 ? (
                        <span className="text-[10px] bg-emerald-200 text-emerald-900 font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Check size={11} /> Disetujui / ACC Diren
                        </span>
                      ) : (
                        <span className="text-[10px] bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Clock size={11} /> Menunggu Persetujuan Diren
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-600 font-medium mt-0.5">
                      Rp {a.negosiasi.hargaNegosiasi.toLocaleString("id-ID")} / Thn · {a.negosiasi.masaSewaNego} Thn ({a.negosiasi.tglAwalSewaSepakat || "—"} s/d {a.negosiasi.tglAkhirSewaSepakat || "—"})
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white border border-emerald-200 px-3 py-1.5 rounded-xl shadow-2xs">
                  <span>{showNegoSummary ? "Sembunyikan" : "Lihat Detail Negosiasi"}</span>
                  {showNegoSummary ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>
              </button>

              {showNegoSummary && (
                <div className="p-4 space-y-4 text-xs bg-white">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-slate-500 font-medium block text-[11px]">Harga Kesepakatan</span>
                      <span className="font-extrabold text-emerald-700 text-sm">
                        Rp {a.negosiasi.hargaNegosiasi.toLocaleString("id-ID")} / Tahun
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block text-[11px]">Masa Sewa</span>
                      <span className="font-bold text-slate-800 text-xs">
                        {a.negosiasi.masaSewaNego} Tahun
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block text-[11px]">Tanggal Awal Sewa</span>
                      <span className="font-bold text-slate-800 text-xs">
                        {a.negosiasi.tglAwalSewaSepakat || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block text-[11px]">Tanggal Akhir Sewa</span>
                      <span className="font-bold text-slate-800 text-xs">
                        {a.negosiasi.tglAkhirSewaSepakat || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block text-[11px]">PBB Ditanggung</span>
                      <span className="font-bold text-slate-800 text-xs">{a.negosiasi.kesepakatanPbb || "—"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block text-[11px]">PPh Ditanggung</span>
                      <span className="font-bold text-slate-800 text-xs">{a.negosiasi.kesepakatanPph || "—"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block text-[11px]">Biaya Notaris Ditanggung</span>
                      <span className="font-bold text-slate-800 text-xs">{a.negosiasi.kesepakatanNotaris || "—"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block text-[11px]">Penanggung jawab Negosiasi</span>
                      <span className="font-bold text-slate-800 text-xs">{a.negosiasi.negoJabatan || "—"} - {a.negosiasi.negoNama || "—"}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Active Stage Upload Slot */}
          {!a.ditolak &&
            a.currentStage !== 2 &&
            (a.jenis === "Penutupan" ? a.currentStage <= 11 : a.currentStage <= 10) &&
            (() => {
              const info = stageInfo(a.currentStage, a.jenis);
              const c = STAGE_PIC_COLORS[info.pic];
              const rawDocs = (a.jenis === "Penutupan" && (a.currentStage === 10 || a.currentStage === 11))
                ? [
                    { code: "DOK_BALIK", label: "Dokumentasi (Gedung Dikembalikan ke Bentuk Semula)", format: "JPEG / PNG / PDF" },
                    { code: "BA_BALIK", label: "Surat Berita Acara Pengembalian Gedung", format: "PDF" }
                  ]
                : STAGE_DOCS[a.currentStage] || [];
              const docs = role === "cabang"
                ? rawDocs.filter(d => d.code !== "SIP" && d.code !== "HP")
                : rawDocs;
              let activePic = info.pic;
              if (a.currentStage === 4) {
                if (!a.negosiasi?.suratPenugasanUploaded) {
                  activePic = "marketing";
                } else if (!a.negosiasi?.hasilNegosiasiUploaded) {
                  activePic = "cabang";
                } else {
                  activePic = "marketing";
                }
              } else if (a.currentStage === 7) {
                activePic = (!a.draftAktaCabangUploaded || a.draftAktaMktUploaded) ? "cabang" : "marketing";
              }
              const isMyTurn = ((role === activePic) || (activePic === "marketing" && (role === "marketing" || role === "staff_mkt" || role === "manajer"))) && !a.pendingMM && !a.pendingDiren;
              const isManajerMM = role === "manajer" && a.pendingMM;

              const handleDownloadDoc = (fileName: string, title?: string) => {
                const blob = new Blob([`Simulasi unduhan berkas: ${title || fileName}\nID Ajuan: ${a.id}\nGedung: ${a.gedung}\nTanggal: ${new Date().toLocaleString("id-ID")}`], { type: "text/plain" });
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement("a");
                anchor.href = url;
                anchor.download = fileName.endsWith(".pdf") || fileName.endsWith(".png") || fileName.endsWith(".jpg") || fileName.endsWith(".docx") || fileName.endsWith(".pptx") ? fileName : `${fileName}.pdf`;
                document.body.appendChild(anchor);
                anchor.click();
                document.body.removeChild(anchor);
                URL.revokeObjectURL(url);
                showToast && showToast(`Mengunduh berkas: ${fileName}`);
              };

              // Calculate previous stage files based on strict stage requirements
              const previousUploadedFiles: { label: string; fileName: string; stage: string; code: string }[] = [];
              
              if (a.currentStage === 7) {
                // Tahap 7: File dari Tahap 6 (Cabang hanya Surat ACC & Surat Informasi)
                const docs6 = [
                  { code: "SACC", label: "Surat ACC", fallback: `Surat_ACC_${a.id}.pdf` },
                  { code: "SINF", label: "Surat Informasi", fallback: `Surat_Informasi_${a.id}.pdf` },
                  { code: "SIP", label: "Surat Izin Prinsip (Arsip Internal)", fallback: `Surat_Izin_Prinsip_${a.id}.pdf`, internalOnly: true },
                  { code: "HP", label: "Hitungan Pajak (Arsip Internal)", fallback: `Hitungan_Pajak_${a.id}.pdf`, internalOnly: true },
                  { code: "SKD", label: "SK Diren (Dapat Menyusul)", fallback: null, isSkd: true }
                ];
                docs6
                  .filter(d => role !== "cabang" || (!d.internalOnly && d.code !== "SKD"))
                  .forEach(d => {
                    const rawFn = a.dokumenTahap?.[d.code];
                    const fn = rawFn
                      ? (Array.isArray(rawFn) ? rawFn[0] : rawFn)
                      : (d.isSkd ? null : d.fallback);
                    if (fn) {
                      previousUploadedFiles.push({
                        label: d.label,
                        fileName: fn,
                        stage: "Tahap 6",
                        code: d.code
                      });
                    }
                  });
              } else if (a.currentStage === 8) {
                // Tahap 8: Hanya nampilin draft akta final yg diupload mkt (yg diacc cabang)
                const existingRiwayat = a.draftAktaRiwayat || [];
                const latestMkt = [...existingRiwayat].reverse().find(i => i.uploader === "marketing");
                const latestCabang = [...existingRiwayat].reverse().find(i => i.uploader === "cabang");
                const daFile = a.dokumenTahap?.["DA"] || latestMkt?.fileName || latestCabang?.fileName || a.draftAktaMktFile || a.draftAktaCabangFile || `Draft_Akta_Final_${a.id}.pdf`;
                previousUploadedFiles.push({
                  label: "Draft Akta Final (Disetujui Cabang)",
                  fileName: daFile,
                  stage: "Tahap 7",
                  code: "DA"
                });
              } else if (a.currentStage === 9) {
                // Tahap 9: Hanya Foto Proses TTD dan Dokumen yang Sudah TTD (dari Tahap 8)
                const fttd = a.dokumenTahap?.["FTTD"] || `Foto_Proses_TTD_${a.id}.jpg`;
                const dttd = a.dokumenTahap?.["DTTD"] || `Dokumen_TTD_${a.id}.pdf`;
                previousUploadedFiles.push({
                  label: "Foto Proses TTD",
                  fileName: fttd,
                  stage: "Tahap 8",
                  code: "FTTD"
                });
                previousUploadedFiles.push({
                  label: "Dokumen yang Sudah TTD",
                  fileName: dttd,
                  stage: "Tahap 8",
                  code: "DTTD"
                });
              } else if (a.currentStage === 10) {
                // Tahap 10: Hanya Bukti Transfer / Pembayaran Sewa (dari Tahap 9)
                const btr = a.dokumenTahap?.["BTR"] || `Bukti_Transfer_Pembayaran_${a.id}.pdf`;
                previousUploadedFiles.push({
                  label: "Bukti Transfer / Pembayaran Sewa",
                  fileName: btr,
                  stage: "Tahap 9",
                  code: "BTR"
                });
              } else if (a.currentStage === 4) {
                const pptFile = a.dokumenPPT && a.dokumenPPT.length > 0 ? a.dokumenPPT[a.dokumenPPT.length - 1] : (a.dokumenTahap?.["PPT"] || "");
                if (pptFile) {
                  previousUploadedFiles.push({
                    label: "PPT Pembahasan",
                    fileName: pptFile,
                    stage: "Tahap 3",
                    code: "PPT"
                  });
                }
              } else if (a.currentStage === 6) {
                const spnFile = a.dokumenTahap?.["SPN"];
                if (spnFile) {
                  previousUploadedFiles.push({
                    label: "Surat Penugasan Negosiasi",
                    fileName: spnFile,
                    stage: "Tahap 4",
                    code: "SPN"
                  });
                }
              }

              return (
                <div className="rounded-2xl border-2 border-orange-200 bg-orange-50/20 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-orange-200/60 pb-2">
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: c?.text }}
                    >
                      {a.currentStage === 5
                        ? "Tahap 5 — Persetujuan Diren"
                        : a.jenis === "Penutupan" && a.currentStage === 10
                        ? `Tahap 11a — ${info.label} (${PIC_LABEL[info.pic]})`
                        : a.jenis === "Penutupan" && a.currentStage >= 11
                        ? `Tahap 11b — ${info.label}`
                        : `Tahap ${a.currentStage} — ${info.label} (${PIC_LABEL[info.pic]})`}
                    </span>
                    <span className="text-[10px] font-bold text-orange-700 bg-orange-100 px-2.5 py-0.5 rounded-full">
                      Tahap Aktif
                    </span>
                  </div>

                  {/* Banner Catatan Pengembalian / Revisi Global jika ada */}
                  {activeReturn && activeReturn.isReturned && (
                    <div className="mb-4">
                      <UniformNoteCard
                        title={activeReturn.title.startsWith("Catatan Pengembalian") ? activeReturn.title : `Catatan Pengembalian / Revisi — ${activeReturn.title}`}
                        category="revisi"
                        text={activeReturn.reason || a.negosiasi?.alasanNegoUlangTerakhir || a.catatanPengembalian || ""}
                        authorName={extractAuthorAndRole(activeReturn.by || "Marketing Gedung", "Marketing Gedung").name}
                        roleLabel={extractAuthorAndRole(activeReturn.by || "Marketing Gedung", "Marketing Gedung").role}
                        date={activeReturn.date}
                      >
                        {a.currentStage === 1 && (
                          <p className="text-[11px] text-red-800/90 font-medium pt-1 border-t border-red-200/60 mt-1.5">
                            Silakan perbaiki / lengkapi dokumen yang diminta, kemudian klik tombol <strong>"Kirim ke Marketing (Tahap 2)"</strong> setelah dokumen siap.
                          </p>
                        )}
                      </UniformNoteCard>
                    </div>
                  )}

                  {/* Non-turn simple banner */}
                  {!isMyTurn && !isManajerMM && !(role === "marketing" && a.currentStage === 3 && a.pendingKabag) && a.currentStage !== 2 && (
                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-2.5 rounded-xl mb-3">
                      <Clock size={15} className="text-amber-600 shrink-0" />
                      <span>Menunggu Tahap {a.currentStage} ({info.label})</span>
                    </div>
                  )}

                  {/* Note for Stage 3 */}
                  {a.currentStage === 3 && (
                    <div className="space-y-2.5 mb-3">
                      {(() => {
                        const notesList: Array<{
                          id: string;
                          orderKey: number;
                          title: string;
                          category: "info" | "acc" | "revisi" | "tolak" | "diskusi";
                          text: string;
                          authorName?: string;
                          roleLabel?: string;
                          date?: string;
                        }> = [];

                        // 1. Stage 2 Verifikasi Note
                        const cleanStage2Note = getCleanNoteText(a.catatanVerifikasiMkt);
                        const stage2LogIdx = (a.stageLog || []).findIndex(
                          (l) => l.fromStage === 2 && l.toStage === 3
                        );
                        const stage2Log = stage2LogIdx !== -1 && a.stageLog ? a.stageLog[stage2LogIdx] : undefined;
                        const finalStage2Note = cleanStage2Note;
                        
                        if (finalStage2Note) {
                          const authorInfo = extractAuthorAndRole(stage2Log?.movedBy || "Staff MKT Gedung", "Staff MKT Gedung");
                          notesList.push({
                            id: "stage2-verif",
                            orderKey: stage2LogIdx !== -1 ? stage2LogIdx : 10,
                            title: "Catatan Verifikasi Dokumen (Tahap 2)",
                            category: "info",
                            text: finalStage2Note,
                            authorName: authorInfo.name,
                            roleLabel: authorInfo.role,
                            date: stage2Log?.date,
                          });
                        }

                        // 2. PPT Note (Staff MKT or Kabag MKT direct upload)
                        const cleanStaffNote = getCleanNoteText(a.staffUploadInfo?.catatan || a.catatanPPT);
                        const staffLogIdx = (a.stageLog || []).findIndex(
                          (l) => l.fromStage === 3 && (
                            l.note?.includes("mengunggah PPT") ||
                            l.note?.includes("PPT Pembahasan") ||
                            Boolean(cleanStaffNote && l.note?.includes(cleanStaffNote))
                          )
                        );
                        const staffLog = staffLogIdx !== -1 && a.stageLog ? a.stageLog[staffLogIdx] : undefined;
                        const finalStaffNote = cleanStaffNote;

                        const cleanKabagAcc = getCleanNoteText(a.catatanKabagKeMM);
                        const kabagAccIdx = (a.stageLog || []).findIndex(
                          (l) => l.fromStage === 3 && (
                            l.note?.includes("menyetujui (ACC) PPT") ||
                            l.note?.includes("meneruskan ke Manajer Marketing") ||
                            Boolean(cleanKabagAcc && l.note?.includes(cleanKabagAcc))
                          )
                        );
                        const kabagAccLog = kabagAccIdx !== -1 && a.stageLog ? a.stageLog[kabagAccIdx] : undefined;
                        const finalKabagAcc = cleanKabagAcc;

                        // Check if PPT was uploaded directly by Kabag
                        const isKabagDirectUpload = Boolean(
                          (staffLog?.movedBy && (staffLog.movedBy.toLowerCase().includes("kabag") || staffLog.movedBy.toLowerCase().includes("kepala bagian") || staffLog.movedBy.toLowerCase().includes("mkt"))) ||
                          (!a.staffUploadInfo?.stage && a.catatanPPT) ||
                          a.staffUploadInfo?.by?.toLowerCase().includes("kabag") ||
                          a.staffUploadInfo?.by?.toLowerCase().includes("kepala bagian") ||
                          (a.stageLog || []).some(l => l.fromStage === 3 && (l.movedBy?.toLowerCase().includes("kabag") || l.note?.includes("Kabag")))
                        );

                        if (finalStaffNote) {
                          if (isKabagDirectUpload) {
                            const authorInfo = extractAuthorAndRole(
                              staffLog?.movedBy || kabagAccLog?.movedBy || "Kepala Bagian MKT Gedung",
                              "Kabag MKT Gedung"
                            );
                            notesList.push({
                              id: "stage3-kabag-ppt",
                              orderKey: staffLogIdx !== -1 ? staffLogIdx : 20,
                              title: "Catatan Pembahasan PPT (Kabag MKT)",
                              category: "info",
                              text: finalStaffNote,
                              authorName: authorInfo.name,
                              roleLabel: "Kabag MKT Gedung",
                              date: staffLog?.date || a.staffUploadInfo?.tgl || kabagAccLog?.date,
                            });
                          } else {
                            const authorInfo = extractAuthorAndRole(
                              a.staffUploadInfo?.by || staffLog?.movedBy || "Staff MKT Gedung",
                              "Staff MKT Gedung"
                            );
                            notesList.push({
                              id: "stage3-staff-ppt",
                              orderKey: staffLogIdx !== -1 ? staffLogIdx : 20,
                              title: "Catatan Pembahasan PPT (Tahap 3)",
                              category: "info",
                              text: finalStaffNote,
                              authorName: authorInfo.name,
                              roleLabel: authorInfo.role,
                              date: a.staffUploadInfo?.tgl || staffLog?.date,
                            });
                          }
                        }

                        // 3. Kabag Revision Note (if returned by Kabag)
                        const cleanKabagRev = getCleanNoteText(a.catatanKabagRevisi);
                        const kabagRevIdx = (a.stageLog || []).findIndex(
                          (l) => l.fromStage === 3 && (
                            l.note?.includes("meminta revisi kepada Staff MKT") ||
                            Boolean(cleanKabagRev && l.note?.includes(cleanKabagRev))
                          )
                        );
                        const kabagRevLog = kabagRevIdx !== -1 && a.stageLog ? a.stageLog[kabagRevIdx] : undefined;
                        const finalKabagRev = cleanKabagRev;

                        if (finalKabagRev) {
                          const authorInfo = extractAuthorAndRole(
                            kabagRevLog?.movedBy || "Kepala Bagian MKT Gedung",
                            "Kabag MKT Gedung"
                          );
                          notesList.push({
                            id: "stage3-kabag-rev",
                            orderKey: kabagRevIdx !== -1 ? kabagRevIdx : 25,
                            title: "Catatan Revisi dari Kabag MKT (Tahap 3)",
                            category: "revisi",
                            text: finalKabagRev,
                            authorName: authorInfo.name,
                            roleLabel: authorInfo.role,
                            date: kabagRevLog?.date,
                          });
                        }

                        // 4. MM Revision Note (if returned by MM)
                        const cleanMmRev = getCleanNoteText(a.catatanPengembalian);
                        const mmRevIdx = (a.stageLog || []).findIndex(
                          (l) => l.toStage === 3 && (
                            l.movedBy?.toLowerCase().includes("manajer") ||
                            l.note?.includes("Dikembalikan oleh MM") ||
                            Boolean(cleanMmRev && l.note?.includes(cleanMmRev))
                          )
                        );
                        const mmRevLog = mmRevIdx !== -1 && a.stageLog ? a.stageLog[mmRevIdx] : undefined;
                        if (cleanMmRev && cleanMmRev !== finalKabagRev) {
                          const authorInfo = extractAuthorAndRole(
                            mmRevLog?.movedBy || "Manajer Marketing",
                            "Manajer Marketing"
                          );
                          notesList.push({
                            id: "stage3-mm-rev",
                            orderKey: mmRevIdx !== -1 ? mmRevIdx : 28,
                            title: "Catatan Revisi Manajer Marketing (Tahap 3)",
                            category: "revisi",
                            text: cleanMmRev,
                            authorName: authorInfo.name,
                            roleLabel: authorInfo.role,
                            date: mmRevLog?.date,
                          });
                        }

                        // 5. Kabag ACC Note (if Kabag approved PPT to MM from Staff MKT)
                        if (!a.pendingKabag && !finalKabagRev && finalKabagAcc && !isKabagDirectUpload) {
                          if (!notesList.some(n => n.text.trim().toLowerCase() === finalKabagAcc.trim().toLowerCase())) {
                            const authorInfo = extractAuthorAndRole(
                              kabagAccLog?.movedBy || "Kepala Bagian MKT Gedung",
                              "Kabag MKT Gedung"
                            );
                            notesList.push({
                              id: "stage3-kabag-acc",
                              orderKey: kabagAccIdx !== -1 ? kabagAccIdx : 30,
                              title: "Catatan ACC & Review PPT dari Kabag MKT (Tahap 3)",
                              category: "acc",
                              text: finalKabagAcc,
                              authorName: authorInfo.name,
                              roleLabel: authorInfo.role,
                              date: kabagAccLog?.date,
                            });
                          }
                        }

                        // Deduplicate notesList by text content & title to avoid duplicate notes
                        const seenTexts = new Set<string>();
                        const uniqueNotesList = notesList.filter(n => {
                          const key = `${n.title}:${n.text.trim().toLowerCase()}`;
                          if (seenTexts.has(key)) return false;
                          seenTexts.add(key);
                          return true;
                        });
                        notesList.length = 0;
                        notesList.push(...uniqueNotesList);

                        // Sort strictly chronological from first input to last input
                        notesList.sort((x, y) => x.orderKey - y.orderKey);

                        if (notesList.length === 0) return null;

                        return (
                          <>
                            {notesList.map((n) => (
                              <UniformNoteCard
                                key={n.id}
                                title={n.title}
                                category={n.category}
                                text={n.text}
                                authorName={n.authorName}
                                roleLabel={n.roleLabel}
                                date={n.date}
                              />
                            ))}
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {/* Note for Stage 5 (Persetujuan Diren): Catatan dari Marketing saat kirim ke ACC Diren */}
                  {a.currentStage === 5 && (
                    <div className="space-y-2.5 mb-3">
                      {(() => {
                        let noteMkt = a.catatanHasilNegoMkt?.trim() || a.negosiasi?.catatanHasilNegoMkt?.trim() || a.negosiasi?.catatanNegoMkt?.trim();
                        const logMkt = [...(a.stageLog || [])].reverse().find(entry => 
                          (entry.toStage === 5 || entry.note?.includes("Marketing menyetujui (ACC) hasil negosiasi")) && entry.note
                        );
                        if (!noteMkt && logMkt?.note) {
                          if (logMkt.note.includes("Catatan: ")) {
                            noteMkt = logMkt.note.split("Catatan: ")[1]?.trim();
                          } else if (logMkt.note.includes("Catatan:")) {
                            noteMkt = logMkt.note.split("Catatan:")[1]?.trim();
                          }
                        }
                        const cleanNote = getCleanNoteText(noteMkt);
                        if (!cleanNote) return null;
                        const authorInfo = extractAuthorAndRole(logMkt?.movedBy || logMkt?.by || "Marketing", "Marketing");
                        return (
                          <UniformNoteCard
                            title="Catatan Marketing untuk Persetujuan Diren (Tahap 5)"
                            category="acc"
                            text={cleanNote}
                            authorName={authorInfo.name}
                            roleLabel={authorInfo.role}
                            date={logMkt?.date}
                          />
                        );
                      })()}
                    </div>
                  )}

                  {/* Previous Stage Files Section */}
                  {previousUploadedFiles.length > 0 && a.currentStage !== 3 && a.currentStage !== 4 && a.currentStage !== 5 && a.currentStage !== 6 && (
                    <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5 shadow-2xs">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                          <FileText size={13} className="text-orange-500" />
                          File dari Tahap Sebelumnya ({previousUploadedFiles.length})
                        </span>
                        <span className="text-[9px] font-bold text-slate-400">
                          Tersedia Preview &amp; Unduh
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {previousUploadedFiles.map((pf, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between border border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 transition-all rounded-lg p-2.5 text-xs"
                          >
                            <div className="min-w-0 pr-2">
                              <div className="font-bold text-slate-800 truncate text-[11px] flex items-center gap-1">
                                <span>{pf.label}</span>
                              </div>
                              <div className="text-[9px] text-slate-500 truncate font-medium">
                                {pf.fileName}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewDocModal({
                                    code: pf.code || "CUSTOM",
                                    isAttached: true,
                                    title: pf.label,
                                    fileName: pf.fileName
                                  });
                                }}
                                className="px-2 py-1 rounded text-[10px] font-bold border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 flex items-center gap-1 cursor-pointer transition-colors"
                                title="Preview dokumen"
                              >
                                <Eye size={11} /> Preview
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownloadDoc(pf.fileName, pf.label);
                                }}
                                className="px-2 py-1 rounded text-[10px] font-bold border border-slate-300 text-slate-700 bg-white hover:bg-slate-100 flex items-center gap-1 cursor-pointer transition-colors"
                                title="Unduh dokumen"
                              >
                                <Download size={11} /> Unduh
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Susulan Upload SK Diren untuk Marketing/Staff/MM */}
                  {a.currentStage >= 6 && (role === "marketing" || role === "staff_mkt" || role === "manajer") && !a.dokumenTahap?.["SKD"] && (
                    <div className="bg-blue-50/50 border border-blue-200 border-dashed rounded-xl p-4 flex flex-col items-start gap-2.5 shadow-2xs mb-3">
                      <div className="flex items-center gap-2 text-blue-900 font-bold text-xs">
                        <FileText size={14} className="text-blue-600" />
                        SK Diren Belum Diunggah
                      </div>
                      <p className="text-[10px] text-blue-700 font-medium">Anda dapat mengunggah file SK Diren (susulan) kapan saja pada tahap ini atau tahap selanjutnya.</p>
                      <label className="cursor-pointer bg-white border border-blue-300 text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-xs transition-colors">
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              const fn = e.target.files[0].name;
                              if (onAction) {
                                onAction(a.id, "updateAjuan", {
                                  dokumenTahap: { ...(a.dokumenTahap || {}), SKD: fn }
                                });
                                if (showToast) showToast(`Berhasil mengunggah SK Diren: ${fn}`);
                              }
                            }
                          }}
                        />
                        Upload SK Diren (Susulan)
                      </label>
                    </div>
                  )}

                  {/* Note for Stage 7 (Catatan dari Tim Marketing & Cabang di bawah File dari Tahap Sebelumnya) */}
                  {a.currentStage === 7 && (
                    <div className="space-y-2.5 mb-2">
                      {(() => {
                        const stage7Notes: Array<{
                          id: string;
                          time: number;
                          title: string;
                          category: "info" | "acc" | "revisi" | "tolak" | "diskusi";
                          text: string;
                          authorName?: string;
                          roleLabel?: string;
                          date?: string;
                        }> = [];

                        // 1. Marketing / Legal note
                        const entryMkt = [...(a.draftAktaRiwayat || [])].reverse().find(i => i.uploader === "marketing" && i.catatan?.trim());
                        const logMkt = [...(a.stageLog || [])].reverse().find(l => (l.fromStage === 7 || l.toStage === 7) && l.note && (l.by?.includes("Ziko") || l.note.toLowerCase().includes("marketing") || l.note.toLowerCase().includes("draft akta")));
                        let rawMkt = entryMkt?.catatan?.trim() || "";
                        if (!rawMkt && logMkt?.note) {
                          if (logMkt.note.includes("Catatan: ")) {
                            rawMkt = logMkt.note.split("Catatan: ")[1]?.trim();
                          } else if (logMkt.note.includes("Catatan:")) {
                            rawMkt = logMkt.note.split("Catatan:")[1]?.trim();
                          }
                        }
                        const cleanMkt = getCleanNoteText(rawMkt);
                        if (cleanMkt) {
                          const authorInfo = extractAuthorAndRole(logMkt?.movedBy || logMkt?.by || "Marketing Pusat / Legal", "Marketing / Legal");
                          const dateStr = entryMkt?.date ? entryMkt.date.split("T")[0] : logMkt?.date;
                          stage7Notes.push({
                            id: "stage7-mkt",
                            time: parseIndonesianDateStr(dateStr).getTime() || 1,
                            title: "Catatan Draft Akta dari Tim Marketing Pusat / Legal (Tahap 7)",
                            category: "diskusi",
                            text: cleanMkt,
                            authorName: authorInfo.name,
                            roleLabel: authorInfo.role,
                            date: dateStr,
                          });
                        }

                        // 2. Cabang note
                        const entryCabang = [...(a.draftAktaRiwayat || [])].reverse().find(i => i.uploader === "cabang" && i.catatan?.trim());
                        const logCabang = [...(a.stageLog || [])].reverse().find(l => (l.fromStage === 7 || l.toStage === 7) && l.note && (!l.by?.includes("Ziko") && !l.note.toLowerCase().includes("marketing")));
                        let rawCabang = entryCabang?.catatan?.trim() || "";
                        if (!rawCabang && logCabang?.note) {
                          if (logCabang.note.includes("Catatan: ")) {
                            rawCabang = logCabang.note.split("Catatan: ")[1]?.trim();
                          } else if (logCabang.note.includes("Catatan:")) {
                            rawCabang = logCabang.note.split("Catatan:")[1]?.trim();
                          }
                        }
                        const cleanCabang = getCleanNoteText(rawCabang);
                        if (cleanCabang) {
                          const authorInfo = extractAuthorAndRole(logCabang?.movedBy || logCabang?.by || a.pengaju || "Cabang", "Cabang");
                          const dateStr = entryCabang?.date ? entryCabang.date.split("T")[0] : logCabang?.date;
                          stage7Notes.push({
                            id: "stage7-cabang",
                            time: parseIndonesianDateStr(dateStr).getTime() || 2,
                            title: "Catatan Draft Akta dari Tim Cabang (Tahap 7)",
                            category: "info",
                            text: cleanCabang,
                            authorName: authorInfo.name,
                            roleLabel: authorInfo.role,
                            date: dateStr,
                          });
                        }

                        // Sort chronological: from first input
                        stage7Notes.sort((x, y) => x.time - y.time);

                        if (stage7Notes.length === 0) return null;

                        return (
                          <>
                            {stage7Notes.map((n) => (
                              <UniformNoteCard
                                key={n.id}
                                title={n.title}
                                category={n.category}
                                text={n.text}
                                authorName={n.authorName}
                                roleLabel={n.roleLabel}
                                date={n.date}
                              />
                            ))}
                          </>
                        );
                      })()}
                    </div>
                  )}

                  <div className="space-y-3">
                    {/* CUSTOM STAGE 4: NEGOSIASI (SPN & PELAKSANAAN NEGOSIASI) */}
                    {a.currentStage === 4 ? (
                      <>
                        {/* Informasi Sewa Periode Sebelumnya (KHUSUS Perpanjangan) */}
                        {a.jenis === "Perpanjangan" && (
                          <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm border border-slate-800 space-y-3 mb-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-orange-400">
                                  <History size={15} />
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-white tracking-wide">
                                    Informasi Sewa Periode Sebelumnya (History)
                                  </h4>
                                  <p className="text-[10px] text-slate-400">
                                    Data acuan historis gedung sebagai referensi target negosiasi perpanjangan
                                  </p>
                                </div>
                              </div>
                              <span className="text-[10px] font-extrabold bg-orange-500/20 text-orange-300 border border-orange-400/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                Acuan Perpanjangan
                              </span>
                            </div>

                            {/* Metric Grid Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              {/* 1. Periode Sewa Lalu */}
                              <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 space-y-1">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                  <Calendar size={12} className="text-orange-400" />
                                  <span>Periode Sewa Lalu</span>
                                </div>
                                <div className="text-xs font-bold text-white mt-0.5">
                                  {a.periodeSewaSblm || (a.tglAwalSewa && a.tglAkhirSewa ? `${fmtDate(a.tglAwalSewa)} s/d ${fmtDate(a.tglAkhirSewa)}` : "12 Jan 2023 s/d 12 Jan 2026")}
                                </div>
                                <span className="text-[9px] text-slate-400 block">Masa kontrak sewa terakhir</span>
                              </div>

                              {/* 2. Harga Sewa Lalu */}
                              <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 space-y-1">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                  <Banknote size={12} className="text-emerald-400" />
                                  <span>Harga Sewa Lalu</span>
                                </div>
                                <div className="text-xs font-extrabold text-amber-300 mt-0.5">
                                  Rp {(a.hargaSewaSblm || (a.hargaUsulan ? Math.round((a.hargaUsulan * 0.9) / 1000000) * 1000000 : 250000000)).toLocaleString("id-ID")} <span className="text-[10px] font-normal text-slate-300">/ Thn</span>
                                </div>
                                <span className="text-[9px] text-slate-400 block">
                                  Usulan baru: <strong className="text-slate-200">Rp {(a.hargaUsulanPerTahun || a.hargaUsulan || 0).toLocaleString("id-ID")}/thn</strong>
                                </span>
                              </div>

                              {/* 3. Tanggungan Pajak & Notaris Lalu */}
                              <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 space-y-1.5">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                  <Receipt size={12} className="text-blue-400" />
                                  <span>Kesepakatan Beban Lalu</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  <span className="text-[10px] bg-slate-700/90 text-slate-200 border border-slate-600 px-2 py-0.5 rounded-md font-medium">
                                    PPh: <strong className="text-white">{a.pphSblm || "Ditanggung GO"}</strong>
                                  </span>
                                  <span className="text-[10px] bg-slate-700/90 text-slate-200 border border-slate-600 px-2 py-0.5 rounded-md font-medium">
                                    PBB: <strong className="text-white">{a.pbbSblm || "Ditanggung Pemilik"}</strong>
                                  </span>
                                  <span className="text-[10px] bg-slate-700/90 text-slate-200 border border-slate-600 px-2 py-0.5 rounded-md font-medium">
                                    Notaris: <strong className="text-white">{a.notarisSblm || "Dibagi Dua"}</strong>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        {/* Note for Stage 4 (Only shown when MM approved Stage 3 to Stage 4 with a note, before SPN is sent) */}
                        {(() => {
                          if (a.negosiasi?.hasilNegosiasiUploaded || role === "cabang" || a.negosiasi?.suratPenugasanUploaded) {
                            return null;
                          }

                          // Find MM Stage 3 approval log entry specifically
                          const log4 = [...(a.stageLog || [])].reverse().find(entry =>
                            entry.fromStage === 3 && entry.toStage === 4 &&
                            (entry.movedBy?.toLowerCase().includes("manajer") || entry.movedBy?.toLowerCase().includes("mm") || entry.movedBy?.toLowerCase().includes("noto") || entry.note?.includes("MM ACC"))
                          );
                          
                          const mmNote = getCleanNoteText(log4?.note || a.catatanKabagKeMM);
                          if (!mmNote) return null;

                          const authorInfo = extractAuthorAndRole(log4?.movedBy || "Manajer Marketing", "Manajer Marketing");

                          return (
                            <div className="mb-3">
                              <UniformNoteCard
                                title="Catatan Persetujuan PPT Tahap 3 (Manajer Marketing)"
                                category="acc"
                                text={mmNote}
                                authorName={authorInfo.name}
                                roleLabel={authorInfo.role}
                                date={log4?.date}
                              />
                            </div>
                          );
                        })()}

                        {/* Catatan Revisi / Perbaikan SPN dari Kepala Bagian MKT */}
                        {(() => {
                          if (a.catatanKabagRevisi && !a.pendingKabag && !a.negosiasi?.suratPenugasanUploaded && (role === "staff_mkt" || role === "marketing" || role === "manajer")) {
                            return (
                              <div className="mb-3">
                                <UniformNoteCard
                                  title="Catatan Revisi / Perbaikan SPN dari Kepala Bagian MKT"
                                  category="revisi"
                                  text={a.catatanKabagRevisi}
                                  authorName="Kepala Bagian MKT"
                                  roleLabel="Kepala Bagian Marketing"
                                />
                              </div>
                            );
                          }
                          return null;
                        })()}

                        {/* Review SPN / Review Nego Ulang dari Staff MKT */}
                        {(() => {
                          if (a.pendingKabag && !a.negosiasi?.suratPenugasanUploaded && (role === "marketing" || role === "staff_mkt" || role === "manajer")) {
                            const isNegoUlang = Boolean(
                              a.negosiasi?.alasanNegoUlangTerakhir ||
                              (a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0)
                            );

                            const rawSpn = a.staffUploadInfo?.files?.["SPN"] || a.dokumenTahap?.["SPN"] || uploaded["SPN"] || [];
                            const spnFiles = Array.isArray(rawSpn) ? rawSpn : rawSpn ? [rawSpn] : [];
                            const noteText = a.staffUploadInfo?.catatan || a.negosiasi?.alasanNegoUlangTerakhir || a.negosiasi?.catatanNegoMkt || "";
                            if (!noteText && !isNegoUlang && spnFiles.length === 0) return null;

                            return (
                              <div className="mb-3 space-y-3">
                                <UniformNoteCard
                                  title={isNegoUlang ? "Review Permintaan Nego Ulang dari Staff MKT" : "Review SPN (Surat Penugasan Negosiasi) dari Staff MKT"}
                                  category={isNegoUlang ? "revisi" : "info"}
                                  text={noteText}
                                  authorName={a.staffUploadInfo?.by || "Staff MKT"}
                                  roleLabel="Staff MKT Gedung"
                                  date={a.staffUploadInfo?.tgl}
                                >
                                  <div className="space-y-2.5 pt-1">
                                    {/* Parameter Target Nego Baru jika Nego Ulang */}
                                    {isNegoUlang && (a.negosiasi?.targetNegoMin || a.negosiasi?.targetNegoMax) && (
                                      <div className="bg-white/95 border border-red-200/80 rounded-xl p-3 space-y-2 shadow-2xs">
                                        <div className="flex items-center justify-between">
                                          <span className="text-[10px] font-bold text-red-950 uppercase tracking-wider flex items-center gap-1.5">
                                            <SlidersHorizontal size={13} className="text-red-600" /> Target Negosiasi Baru (Putaran #{a.negosiasi?.riwayat ? a.negosiasi.riwayat.length + 1 : 2})
                                          </span>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                          <div>
                                            <span className="text-slate-400 text-[10px] block font-medium">Range Target Harga Sewa:</span>
                                            <span className="font-extrabold text-slate-900 text-xs sm:text-sm">
                                              Rp {(a.negosiasi?.targetNegoMin || 0).toLocaleString("id-ID")} s/d Rp {(a.negosiasi?.targetNegoMax || 0).toLocaleString("id-ID")} / thn
                                            </span>
                                          </div>
                                          <div>
                                            <span className="text-slate-400 text-[10px] block font-medium">Beban Pajak & Notaris:</span>
                                            <span className="font-semibold text-slate-800 text-[11px]">
                                              PPh: {a.negosiasi?.targetPph || "—"} · PBB: {a.negosiasi?.targetPbb || "—"} · Notaris: {a.negosiasi?.targetNotaris || "—"}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    {/* Lampiran berkas SPN / Status Negosiator */}
                                    {isNegoUlang ? (
                                      <div className="flex items-center gap-2 flex-wrap text-[11px]">
                                        <span className="bg-white/90 border border-red-200/80 px-2.5 py-1 rounded-lg font-medium text-slate-700">
                                          Negosiator: <strong className="text-slate-900">{a.negosiasi?.negoJabatan || "Negosiator"} — {a.negosiasi?.negoNama || "Belum dipilih"}</strong>
                                        </span>
                                        {a.negosiasi?.negoOleh === "Pusat" ? (
                                          <span className="bg-slate-100 text-slate-700 border border-slate-300 px-2.5 py-1 rounded-lg font-semibold text-[10px]">
                                            Pegawai Pusat — Tidak memerlukan SPN
                                          </span>
                                        ) : spnFiles.length > 0 ? (
                                          <div className="flex items-center gap-1.5">
                                            {spnFiles.map((fn, idx) => (
                                              <button
                                                key={idx}
                                                type="button"
                                                onClick={() =>
                                                  setPreviewDocModal({
                                                    code: "SPN",
                                                    isAttached: true,
                                                    title: "Surat Penugasan Negosiasi (SPN) Baru",
                                                    fileName: fn
                                                  })
                                                }
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-50 border border-red-200 text-slate-800 text-xs font-semibold rounded-lg shadow-2xs cursor-pointer transition-colors"
                                              >
                                                <FileText size={13} className="text-red-600 shrink-0" />
                                                <span className="truncate max-w-[200px]">{fn}</span>
                                                <span className="text-[10px] text-red-600 font-bold underline ml-1">Lihat SPN Baru</span>
                                              </button>
                                            ))}
                                          </div>
                                        ) : (
                                          <span className="bg-slate-100 text-slate-700 border border-slate-300 px-2.5 py-1 rounded-lg font-medium text-[10px]">
                                            Negosiator Tetap Cabang — Menggunakan SPN sebelumnya
                                          </span>
                                        )}
                                      </div>
                                    ) : (
                                      <>
                                        {spnFiles.length > 0 ? (
                                          <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Berkas SPN:</span>
                                            {spnFiles.map((fn, idx) => (
                                              <button
                                                key={idx}
                                                type="button"
                                                onClick={() =>
                                                  setPreviewDocModal({
                                                    code: "SPN",
                                                    isAttached: true,
                                                    title: "Surat Penugasan Negosiasi (SPN)",
                                                    fileName: fn
                                                  })
                                                }
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-50 border border-blue-200 text-slate-800 text-xs font-semibold rounded-lg shadow-2xs cursor-pointer transition-colors"
                                              >
                                                <FileText size={13} className="text-blue-600 shrink-0" />
                                                <span className="truncate max-w-[220px]">{fn}</span>
                                                <span className="text-[10px] text-blue-600 font-bold underline ml-1">Lihat Dokumen</span>
                                              </button>
                                            ))}
                                          </div>
                                        ) : (
                                          <div className="text-[11px] text-amber-700 italic">
                                            (Belum ada file dokumen SPN terlampir)
                                          </div>
                                        )}

                                        {/* Info Negosiator & Target Sewa Awal */}
                                        <div className="flex items-center gap-2 flex-wrap text-[11px]">
                                          <span className="bg-white/90 border border-blue-200/80 px-2.5 py-1 rounded-lg font-medium text-slate-700">
                                            Penugasan: <strong className="text-slate-900">{a.negosiasi?.negoJabatan || negoJabatan || "Negosiator"} — {a.negosiasi?.negoNama || negoNama || "Belum dipilih"}</strong>
                                          </span>
                                          {(a.negosiasi?.targetNegoMin || a.negosiasi?.targetNegoMax || numTargetNegoMin > 0 || numTargetNegoMax > 0) && (
                                            <span className="bg-white/90 border border-blue-200/80 px-2.5 py-1 rounded-lg font-medium text-slate-700">
                                              Target Sewa: <strong className="text-slate-900">Rp {(a.negosiasi?.targetNegoMin || numTargetNegoMin || 0).toLocaleString("id-ID")} s/d Rp {(a.negosiasi?.targetNegoMax || numTargetNegoMax || 0).toLocaleString("id-ID")}</strong>
                                            </span>
                                          )}
                                        </div>
                                      </>
                                    )}

                                    {/* Action buttons untuk Kabag / MM */}
                                    {role === "marketing" || role === "manajer" ? (
                                      <div className="space-y-2 pt-2 border-t border-slate-200/80">
                                        <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                                          Tambahkan Catatan / Arahan dari {role === "manajer" ? "Manajer Marketing" : "Kabag MKT"} (Opsional)
                                        </label>
                                        <textarea
                                          value={catatan}
                                          onChange={(e) => setCatatan(e.target.value)}
                                          placeholder={`Catatan atau arahan tambahan dari ${role === "manajer" ? "MM" : "Kabag"} untuk Cabang...`}
                                          rows={2}
                                          className="w-full border border-slate-300 rounded-xl p-2.5 bg-white focus:ring-2 focus:ring-orange-400/30 text-xs"
                                        />
                                        <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                                          <span className="text-[10px] bg-slate-100 text-slate-800 border border-slate-300 font-extrabold px-2.5 py-0.5 rounded-full">
                                            Wewenang {role === "manajer" ? "Manajer Marketing" : "Kabag MKT"}
                                          </span>
                                          <div className="flex items-center gap-2">
                                            <button
                                              type="button"
                                              onClick={() => setMintaRevisiKabagModalOpen(true)}
                                              className="px-3.5 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                            >
                                              <RotateCcw size={13} /> Minta Revisi ke Staff MKT
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                onAction && onAction(a.id, "accKabag", { catatan });
                                                onClose();
                                              }}
                                              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                                            >
                                              <Check size={14} /> {role === "manajer" ? (isNegoUlang ? "ACC MM & Kirim Perintah Nego Ulang (Bypass)" : "ACC MM & Kirim SPN ke Cabang (Bypass)") : (isNegoUlang ? "Verifikasi & Kirim Perintah Nego Ulang ke Cabang" : "ACC & Kirim SPN ke Cabang")}
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-800 font-medium">
                                        <span className="flex items-center gap-1.5">
                                          <Clock size={13} className="text-orange-600 shrink-0" />
                                          Menunggu verifikasi dan persetujuan (ACC) dari Kepala Bagian MKT Gedung sebelum perintah diteruskan ke Cabang.
                                        </span>
                                        <span className="text-[10px] bg-orange-100 text-orange-800 font-extrabold px-2 py-0.5 rounded-md">
                                          Sedang Direview Kabag
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </UniformNoteCard>
                              </div>
                            );
                          }
                          return null;
                        })()}

                        {!a.negosiasi?.suratPenugasanUploaded ? (
                          role === "marketing" || role === "staff_mkt" || role === "manajer" ? (
                          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                            <div className="text-xs font-bold text-slate-800">1. Atur Penanggung jawab Negosiasi</div>
                          
                          {/* Toggle Pusat / Cabang */}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Negosiasi ditugaskan ke</label>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setNegoOleh("Pusat");
                                  setNegoNama("");
                                  setNegoJabatan("");
                                  setNegoKontak("");
                                  setIsManualNego(false);
                                }}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                                  negoOleh === "Pusat"
                                    ? "bg-orange-50 border-orange-500 text-orange-700 shadow-xs"
                                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                Pusat
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setNegoOleh("Cabang");
                                  setNegoNama("");
                                  setNegoJabatan("");
                                  setNegoKontak("");
                                  setIsManualNego(false);
                                }}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                                  negoOleh === "Cabang"
                                    ? "bg-orange-50 border-orange-500 text-orange-700 shadow-xs"
                                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                Cabang {a.cabang ? `(${a.cabang})` : ""}
                              </button>
                            </div>
                          </div>

                          {/* Searchable Pegawai Select */}
                          <SearchablePegawaiSelect
                            label="Penanggung jawab Negosiasi"
                            pegawaiList={matchedPegawai}
                            selectedNama={negoNama}
                            selectedJabatan={negoJabatan}
                            isManual={isManualNego}
                            negoOleh={negoOleh}
                            cabangName={a.cabang}
                            onSelectPegawai={(p) => {
                              setIsManualNego(false);
                              setNegoNama(p.nama);
                              setNegoJabatan(p.jabatan);
                              setNegoKontak(p.noHp || "");
                            }}
                            onSelectManual={(customName) => {
                              setIsManualNego(true);
                              if (customName) setNegoNama(customName);
                            }}
                            onClear={() => {
                              setIsManualNego(false);
                              setNegoNama("");
                              setNegoJabatan("");
                              setNegoKontak("");
                            }}
                            placeholder="Cari nama pegawai, jabatan, atau cabang..."
                          />

                          {/* Ketik Manual Form */}
                          {isManualNego && (
                            <div className="flex flex-col gap-1.5 p-3 bg-amber-50/70 border border-amber-200 rounded-xl">
                              <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wider flex items-center justify-between">
                                <span>Ketik Manual (Jabatan &amp; Nama)</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsManualNego(false);
                                    setNegoNama("");
                                    setNegoJabatan("");
                                  }}
                                  className="text-[10px] text-amber-700 underline font-semibold hover:text-amber-900 cursor-pointer"
                                >
                                  Pilih dari Daftar
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <input
                                  type="text"
                                  value={negoJabatan}
                                  onChange={(e) => setNegoJabatan(e.target.value)}
                                  placeholder="Jabatan (contoh: Kepala Cabang)"
                                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                />
                                <input
                                  type="text"
                                  value={negoNama}
                                  onChange={(e) => setNegoNama(e.target.value)}
                                  placeholder="Nama Lengkap"
                                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                />
                              </div>
                            </div>
                          )}

                          {/* 2. Target & Arahan Negosiasi (Marketing Pusat) */}
                          <div className="text-xs font-bold text-slate-800 border-t border-slate-100 pt-3">
                            2. Target &amp; Arahan Negosiasi (Marketing Pusat)
                          </div>

                          <div className="bg-orange-50/50 border border-orange-200/80 rounded-xl p-3.5 space-y-3.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-orange-200/60 pb-2">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-orange-950">
                                <SlidersHorizontal size={14} className="text-orange-600" />
                                <span>Range Target Harga &amp; Tanggungan Beban</span>
                              </div>
                              <span className="text-[10px] text-slate-500 font-medium">
                                Harga Usulan Awal: <strong className="text-slate-800 font-bold">Rp {(a.hargaUsulanPerTahun || a.hargaUsulan || 0).toLocaleString("id-ID")}/thn</strong>
                              </span>
                            </div>

                            {/* Range Nego Terendah & Tertinggi */}
                            <div className="space-y-2">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
                                    <span>Range Nego Terendah</span>
                                    <span className="text-[9px] text-slate-400 font-normal normal-case">Target minimal</span>
                                  </label>
                                  <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">Rp</span>
                                    <input
                                      type="text"
                                      value={targetNegoMin}
                                      onChange={(e) => {
                                        const rawVal = e.target.value.replace(/[^0-9]/g, "");
                                        const numVal = rawVal ? Number(rawVal) : 0;
                                        setTargetNegoMin(numVal ? numVal.toLocaleString("id-ID") : "");
                                      }}
                                      placeholder="Contoh: 280.000.000"
                                      className="w-full text-xs border border-slate-200 rounded-lg py-2 pl-9 pr-3 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-400/20 font-semibold text-slate-900"
                                    />
                                  </div>
                                  <span className="text-[9px] text-slate-400">Batas bawah target penurunan harga sewa per tahun</span>
                                </div>

                                <div className="flex flex-col gap-1">
                                  <label className="text-[10px] font-bold uppercase tracking-wider flex items-center justify-between">
                                    <span className={isRangeNegoInvalid ? "text-red-600 font-bold" : "text-slate-700 font-bold"}>
                                      Range Nego Tertinggi
                                    </span>
                                    <span className="text-[9px] text-slate-400 font-normal normal-case">Plafon maksimal</span>
                                  </label>
                                  <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">Rp</span>
                                    <input
                                      type="text"
                                      value={targetNegoMax}
                                      onChange={(e) => {
                                        const rawVal = e.target.value.replace(/[^0-9]/g, "");
                                        const numVal = rawVal ? Number(rawVal) : 0;
                                        setTargetNegoMax(numVal ? numVal.toLocaleString("id-ID") : "");
                                      }}
                                      placeholder="Contoh: 320.000.000"
                                      className={`w-full text-xs border rounded-lg py-2 pl-9 pr-3 font-semibold ${
                                        isRangeNegoInvalid
                                          ? "border-red-400 bg-red-50/50 text-red-900 focus:outline-hidden focus:ring-2 focus:ring-red-400/30"
                                          : "border-slate-200 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                      }`}
                                    />
                                  </div>
                                  <span className={`text-[9px] ${isRangeNegoInvalid ? "text-red-600 font-bold" : "text-slate-400"}`}>
                                    {isRangeNegoInvalid
                                      ? "Plafon tertinggi tidak boleh lebih rendah dari batas bawah."
                                      : "Plafon atas toleransi maksimal harga sewa per tahun"}
                                  </span>
                                </div>
                              </div>

                              {/* Warning alert jika range nego invalid */}
                              {isRangeNegoInvalid && (
                                <div className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 font-medium">
                                  <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-bold text-red-900 block">Peringatan: Range Nego Tertinggi Tidak Valid!</span>
                                    Nominal plafon tertinggi (<strong className="text-red-950">Rp {numTargetNegoMax.toLocaleString("id-ID")}</strong>) tidak boleh lebih rendah dari batas bawah target (<strong className="text-red-950">Rp {numTargetNegoMin.toLocaleString("id-ID")}</strong>). Mohon perbaiki nominal sebelum mengirim SPN.
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Arahan Pembayaran PPH, PBB, Notaris */}
                            <div className="pt-2 border-t border-orange-200/60 space-y-2">
                              <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">
                                Pembayaran PPh, PBB, dan Notaris oleh Siapa:
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                <div className="flex flex-col gap-1 bg-white p-2.5 rounded-lg border border-slate-200">
                                  <label className="text-[9px] font-bold text-slate-600 uppercase">Pembayaran PPh</label>
                                  <select
                                    value={targetPph}
                                    onChange={(e) => setTargetPph(e.target.value as any)}
                                    className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-orange-400/20"
                                  >
                                    <option value="">-- Pilih Arahan --</option>
                                    <option value="Pemilik">Ditanggung Pemilik</option>
                                    <option value="GO">Ditanggung GO</option>
                                    <option value="Dibagi Dua">Dibagi Dua</option>
                                  </select>
                                </div>

                                <div className="flex flex-col gap-1 bg-white p-2.5 rounded-lg border border-slate-200">
                                  <label className="text-[9px] font-bold text-slate-600 uppercase">Pembayaran PBB</label>
                                  <select
                                    value={targetPbb}
                                    onChange={(e) => setTargetPbb(e.target.value as any)}
                                    className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-orange-400/20"
                                  >
                                    <option value="">-- Pilih Arahan --</option>
                                    <option value="Pemilik">Ditanggung Pemilik</option>
                                    <option value="GO">Ditanggung GO</option>
                                    <option value="Dibagi Dua">Dibagi Dua</option>
                                  </select>
                                </div>

                                <div className="flex flex-col gap-1 bg-white p-2.5 rounded-lg border border-slate-200">
                                  <label className="text-[9px] font-bold text-slate-600 uppercase">Pembayaran Notaris</label>
                                  <select
                                    value={targetNotaris}
                                    onChange={(e) => setTargetNotaris(e.target.value as any)}
                                    className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-orange-400/20"
                                  >
                                    <option value="">-- Pilih Arahan --</option>
                                    <option value="Pemilik">Ditanggung Pemilik</option>
                                    <option value="GO">Ditanggung GO</option>
                                    <option value="Dibagi Dua">Dibagi Dua</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="text-xs font-bold text-slate-800 border-t border-slate-100 pt-3">3. Upload Surat Penugasan Negosiasi (SPN)</div>
                          {docs.map((doc) => (
                            <MultiFileStageUpload
                              key={doc.code}
                              doc={doc}
                              uploadedFiles={uploaded[doc.code] || []}
                              isMyTurn={true}
                              role={role}
                              onUpload={handleMultiUpload}
                              onRemoveFile={handleRemoveStageFile}
                              onPreview={(code, fn) => {
                                setPreviewDocModal({
                                  code,
                                  isAttached: true,
                                  title: doc.label,
                                  fileName: fn
                                });
                              }}
                              accept=".pdf,.doc,.docx"
                            />
                          ))}

                          <div className="flex flex-col gap-1 border-t border-slate-100 pt-3">
                            <label className="text-xs font-bold text-slate-800">4. Catatan / Instruksi Penugasan Tambahan</label>
                            <textarea
                              value={catatan}
                              onChange={(e) => setCatatan(e.target.value)}
                              placeholder="Catatan / instruksi penugasan tambahan untuk cabang/negosiator (opsional)..."
                              rows={2}
                              className="w-full border border-slate-300 rounded-xl p-3 bg-white focus:ring-2 focus:ring-orange-400/30 text-xs"
                            />
                          </div>

                          {a.pendingKabag ? (
                            <div className="flex items-center justify-between p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
                              <div className="flex items-center gap-2 text-xs font-semibold text-blue-950">
                                <Clock size={15} className="text-blue-600 shrink-0" />
                                <span>Dokumen SPN sedang ditinjau oleh Kepala Bagian MKT Gedung.</span>
                              </div>
                              {role === "marketing" || role === "manajer" ? (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setMintaRevisiKabagModalOpen(true)}
                                    className="px-3 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors"
                                  >
                                    <RotateCcw size={12} /> Minta Revisi
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onAction && onAction(a.id, "accKabag", { catatan });
                                      onClose();
                                    }}
                                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center gap-1 shadow-2xs cursor-pointer transition-colors"
                                  >
                                    <Check size={13} /> {role === "manajer" ? "ACC MM & Kirim SPN (Bypass)" : "ACC & Kirim SPN ke Cabang"}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[10px] bg-blue-100 text-blue-800 font-extrabold px-2.5 py-0.5 rounded-full">
                                  Menunggu ACC Kabag
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={handleSaveDraftStage}
                                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                              >
                                <FileCheck size={13} /> Simpan Draft
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onAction && onAction(a.id, "openKembalikanModal");
                                  onClose();
                                }}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                              >
                                Kembalikan ke Tahap 3 (PPT)
                              </button>
                              <button
                                type="button"
                                disabled={!negoNama || !(uploaded["SPN"] || a.dokumenTahap?.["SPN"]) || isRangeNegoInvalid}
                                onClick={() => {
                                  if (isRangeNegoInvalid) {
                                    showToast("Range Nego Tertinggi tidak boleh lebih rendah dari Range Nego Terendah.");
                                    return;
                                  }
                                  const spnFile = uploaded["SPN"] || a.dokumenTahap?.["SPN"] || "";
                                  const newDokTahap = {
                                    ...(a.dokumenTahap || {}),
                                    ...(spnFile ? { SPN: spnFile } : {})
                                  };
                                  const minNegoNum = targetNegoMin ? Number(targetNegoMin.replace(/[^0-9]/g, "")) : undefined;
                                  const maxNegoNum = targetNegoMax ? Number(targetNegoMax.replace(/[^0-9]/g, "")) : undefined;
                                  const updatedNego = {
                                    ...a.negosiasi,
                                    negoOleh,
                                    negoJabatan,
                                    negoNama,
                                    negosiator: negoNama,
                                    negoKontak: negoKontak || "",
                                    targetNegoMin: minNegoNum,
                                    targetNegoMax: maxNegoNum,
                                    targetPph: targetPph || undefined,
                                    targetPbb: targetPbb || undefined,
                                    targetNotaris: targetNotaris || undefined,
                                    catatanNegoMkt: catatan.trim() || undefined,
                                    suratPenugasanUploaded: role === "marketing" || role === "manajer",
                                    hasilNegosiasiUploaded: false
                                  };
                                  
                                  if (role === "staff_mkt") {
                                    const entry = {
                                      fromStage: 4,
                                      toStage: 4,
                                      date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                      movedBy: `Staff MKT (${user?.name || "Staff"})`,
                                      note: catatan.trim()
                                        ? `Staff MKT (${user.name}) menyiapkan SPN & menugaskan ${negoJabatan} - ${negoNama} dan mengajukan ke Kabag MKT untuk review/ACC. Catatan: ${catatan.trim()}`
                                        : `Staff MKT (${user.name}) menyiapkan SPN & menugaskan ${negoJabatan} - ${negoNama} dan mengajukan ke Kabag MKT untuk review/ACC.`
                                    };
                                    onAction && onAction(a.id, "updateAjuan", {
                                      negosiasi: updatedNego,
                                      dokumenTahap: newDokTahap,
                                      pendingKabag: true,
                                      catatanKabagRevisi: undefined,
                                      staffUploadInfo: {
                                        by: user.name,
                                        tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                        stage: 4,
                                        catatan: catatan.trim() || "-",
                                        files: newDokTahap,
                                        targetDesc: "Surat Penugasan Negosiasi (SPN)"
                                      },
                                      stageLog: [...(a.stageLog || []), entry]
                                    });
                                    onAddKomentar && onAddKomentar(`[PENUGASAN NEGO] Staff MKT (${user.name}) menyiapkan SPN & menugaskan ${negoJabatan} - ${negoNama} (menunggu review Kabag MKT).`);
                                    onNotifMkt && onNotifMkt(`[${a.id}] Staff MKT (${user.name}) mengajukan SPN untuk ${negoJabatan} - ${negoNama} ke Kabag MKT.`);
                                    showToast("Surat Penugasan Negosiasi (SPN) diajukan ke Kabag MKT untuk review.");
                                    onClose();
                                  } else {
                                    const actor = role === "manajer" ? "Manajer Marketing (Bypass)" : "Kepala Bagian MKT";
                                    const entry = {
                                      fromStage: 4,
                                      toStage: 4,
                                      date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                      movedBy: user?.name || actor,
                                      note: catatan.trim()
                                        ? `${actor} menugaskan ${negoJabatan} - ${negoNama} untuk melakukan negosiasi. Catatan: ${catatan.trim()}`
                                        : `${actor} menugaskan ${negoJabatan} - ${negoNama} untuk melakukan negosiasi.`
                                    };
                                    onAction && onAction(a.id, "updateAjuan", {
                                      negosiasi: updatedNego,
                                      dokumenTahap: newDokTahap,
                                      pendingKabag: false,
                                      catatanKabagRevisi: undefined,
                                      stageLog: [...(a.stageLog || []), entry]
                                    });
                                    onNotifMkt && onNotifMkt(`[${a.id}] ${actor} menugaskan ${negoJabatan} - ${negoNama} untuk melakukan negosiasi.`);
                                    showToast("Surat Penugasan Negosiasi (SPN) & perintah nego dikirim ke Cabang.");
                                    onClose();
                                  }
                                }}
                                className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                              >
                                {role === "staff_mkt" ? "Ajukan SPN ke Kabag MKT untuk Review" : role === "manajer" ? "Kirim SPN ke Cabang (Wewenang MM / Bypass)" : "Kirim Perintah & Penugasan Negosiasi (SPN)"}
                              </button>
                            </div>
                          )}
                        </div>
                      ) : a.pendingKabag ? (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 flex flex-col gap-2">
                          <div className="flex items-center gap-2 font-bold text-amber-900">
                            <Clock size={16} className="text-amber-600 shrink-0" />
                            <span>Menunggu Review Kepala Bagian MKT Gedung</span>
                          </div>
                          <p className="text-[11px] text-amber-800 leading-relaxed">
                            Surat Penugasan Negosiasi (SPN) dan arahan sedang dalam tahap review dan persetujuan oleh Kepala Bagian MKT Gedung sebelum diteruskan ke Cabang.
                          </p>
                        </div>
                      ) : (
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 flex flex-col gap-2">
                          <div className="flex items-center gap-2 font-bold text-slate-800">
                            <Clock size={16} className="text-slate-400 shrink-0" />
                            <span>Menunggu Surat Penugasan Negosiasi (SPN) dari Pusat</span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            Sistem sedang menunggu penyusunan penugasan dan pengunggahan Surat Penugasan Negosiasi (SPN).
                          </p>
                        </div>
                      )
                    ) : (
                      (() => {
                        const hasSubmitted = a.negosiasi?.hasilNegosiasiUploaded;

                        if (role === "cabang") {
                          if (!hasSubmitted) {
                            if (a.pendingKabag) {
                              return (
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 flex flex-col gap-2">
                                  <div className="flex items-center gap-2 font-bold text-amber-900">
                                    <Clock size={16} className="text-amber-600 shrink-0" />
                                    <span>Menunggu Review Kepala Bagian MKT Gedung</span>
                                  </div>
                                  <p className="text-[11px] text-amber-800 leading-relaxed">
                                    Surat Penugasan Negosiasi (SPN) dan arahan penugasan sedang dalam tahap review dan persetujuan oleh Kepala Bagian MKT Gedung sebelum diteruskan ke Cabang.
                                  </p>
                                </div>
                              );
                            }

                            const cleanCatatanNegoMkt = getCleanNoteText(a.negosiasi?.catatanNegoMkt);
                            const cleanAlasanNegoUlang = getCleanNoteText(a.negosiasi?.alasanNegoUlangTerakhir);

                            return (
                              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                                {/* Catatan / Instruksi Negosiasi Ulang jika ada (Paling Atas) */}
                                {cleanAlasanNegoUlang ? (
                                  <UniformNoteCard
                                    title="Instruksi Negosiasi Ulang dari Marketing Pusat (Terbaru)"
                                    category="revisi"
                                    text={cleanAlasanNegoUlang}
                                    roleLabel="Marketing Pusat"
                                  />
                                ) : cleanCatatanNegoMkt ? (
                                  <UniformNoteCard
                                    title="Catatan & Arahan Penugasan Negosiasi dari Tim Marketing"
                                    category="info"
                                    text={cleanCatatanNegoMkt}
                                    roleLabel="Marketing Pusat"
                                  />
                                ) : null}

                                 <div className="bg-orange-50/60 border border-orange-200/80 rounded-xl p-3.5 space-y-3 text-xs shadow-2xs">
                                  <div className="flex items-center justify-between border-b border-orange-200/60 pb-2">
                                    <div className="font-bold text-orange-950 flex items-center gap-1.5">
                                      <ShieldCheck size={15} className="text-orange-600" />
                                      <span>Informasi Penugasan &amp; Arahan Negosiasi (Marketing Pusat)</span>
                                    </div>
                                    <span className="text-[10px] bg-orange-100 text-orange-800 font-extrabold px-2 py-0.5 rounded-md">
                                      SPN Resmi
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                                    <div>
                                      <span className="text-slate-500 font-medium block text-[10px]">Penanggung jawab Negosiasi:</span>
                                      <span className="font-bold text-slate-900 text-xs">
                                        {a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}
                                      </span>
                                      {a.negosiasi?.negoKontak && (
                                        <span className="text-slate-500 text-[10px] block">No. HP: {a.negosiasi.negoKontak}</span>
                                      )}
                                    </div>

                                    <div>
                                      <span className="text-slate-500 font-medium block text-[10px]">Surat Penugasan (SPN):</span>
                                      {a.dokumenTahap?.["SPN"] ? (
                                        <a
                                          href="#"
                                          onClick={(e) => {
                                            e.preventDefault();
                                            setPreviewDocModal({
                                              code: "SPN",
                                              isAttached: true,
                                              title: "Surat Penugasan Negosiasi (SPN)",
                                              fileName: a.dokumenTahap?.["SPN"]
                                            });
                                          }}
                                          className="text-orange-700 font-bold hover:underline flex items-center gap-1 text-xs"
                                        >
                                          <Eye size={12} /> Buka / Lihat Dokumen SPN
                                        </a>
                                      ) : (
                                        <span className="text-slate-400 italic">Belum di-upload</span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Target Parameter Negosiasi dari Marketing */}
                                  <div className="bg-white border border-orange-200/80 rounded-xl p-3 space-y-2.5">
                                    <div className="text-[10px] font-extrabold text-orange-900 uppercase tracking-wider flex items-center gap-1">
                                      <SlidersHorizontal size={12} className="text-orange-600" />
                                      <span>Panduan Target Negosiasi dari Marketing</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                                        <span className="text-[10px] text-slate-500 font-medium block">Range Target Harga Sewa:</span>
                                        <div className="font-extrabold text-slate-900 text-xs sm:text-sm">
                                          {a.negosiasi?.targetNegoMin ? `Rp ${a.negosiasi.targetNegoMin.toLocaleString("id-ID")}` : "—"} 
                                          <span className="text-slate-400 font-normal text-xs"> s/d </span>
                                          {a.negosiasi?.targetNegoMax ? `Rp ${a.negosiasi.targetNegoMax.toLocaleString("id-ID")}` : "—"}
                                          <span className="text-[10px] font-medium text-slate-500"> / thn</span>
                                        </div>
                                        <span className="text-[9px] text-slate-400">Usulan awal: Rp {(a.hargaUsulanPerTahun || a.hargaUsulan || 0).toLocaleString("id-ID")}/thn</span>
                                      </div>

                                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1">
                                        <span className="text-[10px] text-slate-500 font-medium block">Arahan Pembayaran Beban:</span>
                                        <div className="text-[11px] grid grid-cols-3 gap-1 font-semibold text-slate-800">
                                          <div>
                                            <span className="text-[9px] text-slate-400 block font-normal">PPh:</span>
                                            <span className="text-orange-950 font-bold">{a.negosiasi?.targetPph ? `Ditanggung ${a.negosiasi.targetPph}` : "—"}</span>
                                          </div>
                                          <div>
                                            <span className="text-[9px] text-slate-400 block font-normal">PBB:</span>
                                            <span className="text-orange-950 font-bold">{a.negosiasi?.targetPbb ? `Ditanggung ${a.negosiasi.targetPbb}` : "—"}</span>
                                          </div>
                                          <div>
                                            <span className="text-[9px] text-slate-400 block font-normal">Notaris:</span>
                                            <span className="text-orange-950 font-bold">{a.negosiasi?.targetNotaris ? `Ditanggung ${a.negosiasi.targetNotaris}` : "—"}</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Riwayat Negosiasi Sebelumnya (History) - Accordion (Default Collapsed) */}
                                {((a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0) || (a.negosiasi?.hargaNegosiasi && a.negosiasi?.alasanNegoUlangTerakhir)) && (
                                  <div className="border border-slate-200 rounded-xl bg-slate-50/80 overflow-hidden shadow-2xs">
                                    <button
                                      type="button"
                                      onClick={() => setIsRiwayatCabangOpen(!isRiwayatCabangOpen)}
                                      className="w-full flex items-center justify-between p-3.5 hover:bg-slate-100/80 transition-colors text-left cursor-pointer"
                                    >
                                      <div className="flex items-center gap-2">
                                        <History size={14} className="text-slate-500 shrink-0" />
                                        <span className="font-bold text-slate-800 text-xs">
                                          Riwayat Negosiasi Sebelumnya ({a.negosiasi?.riwayat?.length || 1} Putaran)
                                        </span>
                                        <span className="text-[10px] text-slate-600 font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                                          History
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                                        <span>{isRiwayatCabangOpen ? "Tutup Riwayat" : "Lihat Riwayat"}</span>
                                        {isRiwayatCabangOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                      </div>
                                    </button>

                                    {isRiwayatCabangOpen && (
                                      <div className="p-3.5 pt-0 border-t border-slate-200 space-y-2.5 mt-2.5">
                                        {a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0 ? (
                                          a.negosiasi.riwayat.map((item, idx) => (
                                            <div key={`rn-s3-${item.id || idx}-${idx}`} className="bg-white border border-slate-200 rounded-xl p-3 text-xs space-y-2 shadow-2xs">
                                              <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                                                <span className="font-bold text-slate-700 text-[11px] bg-slate-100 px-2 py-0.5 rounded-md">
                                                  Putaran #{idx + 1} {item.tgl ? `· ${item.tgl}` : ""}
                                                </span>
                                                <span className="text-[10px] text-slate-500">
                                                  Negosiator: <strong className="text-slate-700">{item.negoJabatan || ""} {item.negoNama ? `- ${item.negoNama}` : ""}</strong>
                                                </span>
                                              </div>

                                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                                                <div>
                                                  <span className="text-slate-400 text-[10px] block font-medium">Harga Diajukan</span>
                                                  <span className="font-bold text-slate-800">
                                                    Rp {item.hargaNegosiasi?.toLocaleString("id-ID") || "0"} / thn
                                                  </span>
                                                </div>
                                                <div>
                                                  <span className="text-slate-400 text-[10px] block font-medium">Masa Sewa</span>
                                                  <span className="font-bold text-slate-800">
                                                    {item.masaSewaNego ? `${item.masaSewaNego} Thn` : "—"}
                                                    {item.tglAwalSewaSepakat && item.tglAkhirSewaSepakat ? (
                                                      <span className="block text-[9px] text-slate-500 font-normal">
                                                        ({item.tglAwalSewaSepakat} s/d {item.tglAkhirSewaSepakat})
                                                      </span>
                                                    ) : null}
                                                  </span>
                                                </div>
                                                <div>
                                                  <span className="text-slate-400 text-[10px] block font-medium">Tanggungan Pajak</span>
                                                  <span className="font-semibold text-slate-700">
                                                    PPh: {item.kesepakatanPph || "—"} · PBB: {item.kesepakatanPbb || "—"}
                                                  </span>
                                                </div>
                                                <div>
                                                  <span className="text-slate-400 text-[10px] block font-medium">Notaris</span>
                                                  <span className="font-semibold text-slate-700">
                                                    {item.kesepakatanNotaris || "—"}
                                                  </span>
                                                </div>
                                              </div>

                                              {item.alasanNegoUlang && (
                                                <div className="bg-red-50/60 border border-red-200/60 rounded-md p-2 text-[10px] text-red-900 leading-relaxed">
                                                  <span className="font-bold text-red-950">Catatan Marketing (Ditolak): </span>
                                                  "{item.alasanNegoUlang}"
                                                </div>
                                              )}
                                            </div>
                                          ))
                                        ) : (
                                          <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs space-y-2 shadow-2xs">
                                            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                                              <span className="font-bold text-slate-700 text-[11px] bg-slate-100 px-2 py-0.5 rounded-md">
                                                Putaran #1 (Sebelumnya)
                                              </span>
                                              <span className="text-[10px] text-slate-500">
                                                Negosiator: <strong className="text-slate-700">{a.negosiasi?.negoJabatan || ""} - {a.negosiasi?.negoNama || ""}</strong>
                                              </span>
                                            </div>

                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                                              <div>
                                                <span className="text-slate-400 text-[10px] block font-medium">Harga Diajukan</span>
                                                <span className="font-bold text-slate-800">
                                                  Rp {a.negosiasi?.hargaNegosiasi?.toLocaleString("id-ID") || "0"} / thn
                                                </span>
                                              </div>
                                              <div>
                                                <span className="text-slate-400 text-[10px] block font-medium">Masa Sewa</span>
                                                <span className="font-bold text-slate-800">
                                                  {a.negosiasi?.masaSewaNego ? `${a.negosiasi.masaSewaNego} Thn` : "—"}
                                                  {a.negosiasi?.tglAwalSewaSepakat && a.negosiasi?.tglAkhirSewaSepakat ? (
                                                    <span className="block text-[9px] text-slate-500 font-normal">
                                                      ({a.negosiasi.tglAwalSewaSepakat} s/d {a.negosiasi.tglAkhirSewaSepakat})
                                                    </span>
                                                  ) : null}
                                                </span>
                                              </div>
                                              <div>
                                                <span className="text-slate-400 text-[10px] block font-medium">Tanggungan Pajak</span>
                                                <span className="font-semibold text-slate-700">
                                                  PPh: {a.negosiasi?.kesepakatanPph || "—"} · PBB: {a.negosiasi?.kesepakatanPbb || "—"}
                                                </span>
                                              </div>
                                              <div>
                                                <span className="text-slate-400 text-[10px] block font-medium">Notaris</span>
                                                <span className="font-semibold text-slate-700">
                                                  {a.negosiasi?.kesepakatanNotaris || "—"}
                                                </span>
                                              </div>
                                            </div>

                                            {a.negosiasi?.alasanNegoUlangTerakhir && (
                                              <div className="bg-red-50/60 border border-red-200/60 rounded-md p-2 text-[10px] text-red-900 leading-relaxed">
                                                <span className="font-bold text-red-950">Catatan Marketing (Ditolak): </span>
                                                "{a.negosiasi.alasanNegoUlangTerakhir}"
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}

                                <div className="text-xs font-bold text-slate-800 border-t border-slate-100 pt-3 flex items-center justify-between">
                                  <span>
                                    {a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0
                                      ? `Input Hasil Kesepakatan Negosiasi Ulang (Putaran #${a.negosiasi.riwayat.length + 1})`
                                      : "Input Hasil Kesepakatan Negosiasi"}
                                  </span>
                                  {a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0 && (
                                    <span className="text-[10px] text-orange-600 font-semibold bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
                                      Nego Ulang
                                    </span>
                                  )}
                                </div>
                                {(() => {
                                  const logKabagAccSPN = [...(a.stageLog || [])].reverse().find(l =>
                                    l.toStage === 4 && l.fromStage === 4 && l.note?.includes("menyetujui (ACC) SPN")
                                  );
                                  let arahanKabag = "";
                                  if (logKabagAccSPN && logKabagAccSPN.note.includes("Catatan: ")) {
                                    arahanKabag = logKabagAccSPN.note.split("Catatan: ")[1]?.trim();
                                  }
                                  
                                  const arahanStaff = a.negosiasi?.catatanNegoMkt?.trim();
                                  const cleanArahanKabag = arahanKabag?.trim();
                                  
                                  if (cleanArahanKabag || arahanStaff) {
                                    return (
                                      <div className="space-y-2 mt-2 mb-2">
                                        {arahanStaff && (
                                          <UniformNoteCard
                                            title="Arahan Penugasan (Staff MKT)"
                                            category="info"
                                            text={arahanStaff}
                                            roleLabel="Staff MKT Gedung"
                                          />
                                        )}
                                        {cleanArahanKabag && (
                                          <UniformNoteCard
                                            title="Arahan Penugasan (Kabag / MM)"
                                            category="acc"
                                            text={cleanArahanKabag}
                                            roleLabel="Kabag MKT Gedung"
                                          />
                                        )}
                                      </div>
                                    );
                                  }
                                  return null;
                                })()}
                                
                                <div className="flex flex-col gap-1.5">
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Harga Hasil Negosiasi (Per Tahun)</label>
                                  <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">Rp</span>
                                    <input
                                      type="text"
                                      value={hargaNego}
                                      onChange={(e) => {
                                        const rawVal = e.target.value.replace(/[^0-9]/g, "");
                                        const numVal = rawVal ? Number(rawVal) : 0;
                                        setHargaNego(numVal ? numVal.toLocaleString("id-ID") : "");
                                      }}
                                      placeholder="Masukkan nominal harga kesepakatan"
                                      className="w-full text-xs border border-slate-200 rounded-lg py-2.5 pl-9 pr-3 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-400/20 font-semibold"
                                    />
                                  </div>
                                  <span className="text-[10px] text-slate-400">Harga Usulan Awal: <span className="font-bold text-slate-600">Rp {a.hargaUsulanPerTahun?.toLocaleString("id-ID") || a.hargaUsulan?.toLocaleString("id-ID") || "—"}</span></span>
                                </div>

                                <div className="grid grid-cols-3 gap-2.5">
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Kesepakatan PPh</label>
                                    <select
                                      value={kesepakatanPph}
                                      onChange={(e) => setKesepakatanPph(e.target.value as any)}
                                      className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-medium"
                                    >
                                      <option value="">Pilih...</option>
                                      <option value="Pemilik">Ditanggung Pemilik</option>
                                      <option value="GO">Ditanggung GO</option>
                                      <option value="Dibagi Dua">Dibagi Dua</option>
                                    </select>
                                    {kesepakatanPph === "Dibagi Dua" && (
                                      <div className="space-y-1 mt-1">
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                                          <div className="flex-1">
                                            <span className="text-[8px] text-slate-400 block font-bold uppercase">Pemilik</span>
                                            <div className="relative flex items-center">
                                              <input
                                                type="number"
                                                value={pphPersenPemilik}
                                                onChange={(e) => setPphPersenPemilik(e.target.value)}
                                                className="w-full text-[10px] border border-slate-200 rounded-md py-0.5 px-1 bg-white focus:outline-hidden text-center font-bold"
                                                placeholder="%"
                                              />
                                              <span className="text-[9px] text-slate-400 ml-0.5">%</span>
                                            </div>
                                          </div>
                                          <div className="flex-1">
                                            <span className="text-[8px] text-slate-400 block font-bold uppercase">GO</span>
                                            <div className="relative flex items-center">
                                              <input
                                                type="number"
                                                value={pphPersenGo}
                                                onChange={(e) => setPphPersenGo(e.target.value)}
                                                className="w-full text-[10px] border border-slate-200 rounded-md py-0.5 px-1 bg-white focus:outline-hidden text-center font-bold"
                                                placeholder="%"
                                              />
                                              <span className="text-[9px] text-slate-400 ml-0.5">%</span>
                                            </div>
                                          </div>
                                        </div>
                                        {(Number(pphPersenPemilik || 0) + Number(pphPersenGo || 0)) > 100 && (
                                          <span className="text-[9px] text-red-600 font-bold block leading-tight">
                                            ⚠️ Total persentase PPh tidak boleh melebihi 100% (saat ini: {Number(pphPersenPemilik || 0) + Number(pphPersenGo || 0)}%)
                                          </span>
                                        )}
                                        {(Number(pphPersenPemilik || 0) + Number(pphPersenGo || 0)) < 100 && (Number(pphPersenPemilik || 0) > 0 || Number(pphPersenGo || 0) > 0) && (
                                          <span className="text-[9px] text-amber-600 font-bold block leading-tight">
                                            ⚠️ Total persentase PPh kurang dari 100% (saat ini: {Number(pphPersenPemilik || 0) + Number(pphPersenGo || 0)}% — wajib 100%)
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Kesepakatan PBB</label>
                                    <select
                                      value={kesepakatanPbb}
                                      onChange={(e) => setKesepakatanPbb(e.target.value as any)}
                                      className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-medium"
                                    >
                                      <option value="">Pilih...</option>
                                      <option value="Pemilik">Ditanggung Pemilik</option>
                                      <option value="GO">Ditanggung GO</option>
                                      <option value="Dibagi Dua">Dibagi Dua</option>
                                    </select>
                                    {kesepakatanPbb === "Dibagi Dua" && (
                                      <div className="space-y-1 mt-1">
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                                          <div className="flex-1">
                                            <span className="text-[8px] text-slate-400 block font-bold uppercase">Pemilik</span>
                                            <div className="relative flex items-center">
                                              <input
                                                type="number"
                                                value={pbbPersenPemilik}
                                                onChange={(e) => setPbbPersenPemilik(e.target.value)}
                                                className="w-full text-[10px] border border-slate-200 rounded-md py-0.5 px-1 bg-white focus:outline-hidden text-center font-bold"
                                                placeholder="%"
                                              />
                                              <span className="text-[9px] text-slate-400 ml-0.5">%</span>
                                            </div>
                                          </div>
                                          <div className="flex-1">
                                            <span className="text-[8px] text-slate-400 block font-bold uppercase">GO</span>
                                            <div className="relative flex items-center">
                                              <input
                                                type="number"
                                                value={pbbPersenGo}
                                                onChange={(e) => setPbbPersenGo(e.target.value)}
                                                className="w-full text-[10px] border border-slate-200 rounded-md py-0.5 px-1 bg-white focus:outline-hidden text-center font-bold"
                                                placeholder="%"
                                              />
                                              <span className="text-[9px] text-slate-400 ml-0.5">%</span>
                                            </div>
                                          </div>
                                        </div>
                                        {(Number(pbbPersenPemilik || 0) + Number(pbbPersenGo || 0)) > 100 && (
                                          <span className="text-[9px] text-red-600 font-bold block leading-tight">
                                            ⚠️ Total persentase PBB tidak boleh melebihi 100% (saat ini: {Number(pbbPersenPemilik || 0) + Number(pbbPersenGo || 0)}%)
                                          </span>
                                        )}
                                        {(Number(pbbPersenPemilik || 0) + Number(pbbPersenGo || 0)) < 100 && (Number(pbbPersenPemilik || 0) > 0 || Number(pbbPersenGo || 0) > 0) && (
                                          <span className="text-[9px] text-amber-600 font-bold block leading-tight">
                                            ⚠️ Total persentase PBB kurang dari 100% (saat ini: {Number(pbbPersenPemilik || 0) + Number(pbbPersenGo || 0)}% — wajib 100%)
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Kesepakatan Notaris</label>
                                    <select
                                      value={kesepakatanNotaris}
                                      onChange={(e) => setKesepakatanNotaris(e.target.value as any)}
                                      className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-medium"
                                    >
                                      <option value="">Pilih...</option>
                                      <option value="Pemilik">Ditanggung Pemilik</option>
                                      <option value="GO">Ditanggung GO</option>
                                      <option value="Dibagi Dua">Dibagi Dua</option>
                                    </select>
                                    {kesepakatanNotaris === "Dibagi Dua" && (
                                      <div className="space-y-1 mt-1">
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                                          <div className="flex-1">
                                            <span className="text-[8px] text-slate-400 block font-bold uppercase">Pemilik</span>
                                            <div className="relative flex items-center">
                                              <input
                                                type="number"
                                                value={notarisPersenPemilik}
                                                onChange={(e) => setNotarisPersenPemilik(e.target.value)}
                                                className="w-full text-[10px] border border-slate-200 rounded-md py-0.5 px-1 bg-white focus:outline-hidden text-center font-bold"
                                                placeholder="%"
                                              />
                                              <span className="text-[9px] text-slate-400 ml-0.5">%</span>
                                            </div>
                                          </div>
                                          <div className="flex-1">
                                            <span className="text-[8px] text-slate-400 block font-bold uppercase">GO</span>
                                            <div className="relative flex items-center">
                                              <input
                                                type="number"
                                                value={notarisPersenGo}
                                                onChange={(e) => setNotarisPersenGo(e.target.value)}
                                                className="w-full text-[10px] border border-slate-200 rounded-md py-0.5 px-1 bg-white focus:outline-hidden text-center font-bold"
                                                placeholder="%"
                                              />
                                              <span className="text-[9px] text-slate-400 ml-0.5">%</span>
                                            </div>
                                          </div>
                                        </div>
                                        {(Number(notarisPersenPemilik || 0) + Number(notarisPersenGo || 0)) > 100 && (
                                          <span className="text-[9px] text-red-600 font-bold block leading-tight">
                                            ⚠️ Total persentase Notaris tidak boleh melebihi 100% (saat ini: {Number(notarisPersenPemilik || 0) + Number(notarisPersenGo || 0)}%)
                                          </span>
                                        )}
                                        {(Number(notarisPersenPemilik || 0) + Number(notarisPersenGo || 0)) < 100 && (Number(notarisPersenPemilik || 0) > 0 || Number(notarisPersenGo || 0) > 0) && (
                                          <span className="text-[9px] text-amber-600 font-bold block leading-tight">
                                            ⚠️ Total persentase Notaris kurang dari 100% (saat ini: {Number(notarisPersenPemilik || 0) + Number(notarisPersenGo || 0)}% — wajib 100%)
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="text-xs font-bold text-slate-800 border-t border-slate-100 pt-3">Masa Sewa Sepakat</div>
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tanggal Mulai Sewa</label>
                                    <input
                                      type="date"
                                      value={tglAwalSewaSepakat}
                                      onChange={(e) => setTglAwalSewaSepakat(e.target.value)}
                                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                    />
                                    <span className="text-[11px] text-slate-500 font-medium">
                                      Tanggal usulan awal: <span className="font-bold text-slate-700">{fmtDate(a.tglAwalUsulan || a.tglAwalSewa) || "—"}</span>
                                    </span>
                                  </div>
                                  <div className="flex flex-col gap-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tanggal Akhir Sewa</label>
                                    <input
                                      type="date"
                                      value={tglAkhirSewaSepakat}
                                      onChange={(e) => setTglAkhirSewaSepakat(e.target.value)}
                                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                    />
                                    <span className="text-[11px] text-slate-500 font-medium">
                                      Tanggal usulan awal: <span className="font-bold text-slate-700">{fmtDate(a.tglAkhirUsulan || a.tglAkhirSewa) || "—"}</span>
                                    </span>
                                  </div>
                                </div>

                                {(() => {
                                  const calc = calculateDurationAndCosts();
                                  return (
                                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5 text-xs">
                                      <div className="font-bold text-slate-800 flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                                        <span>Hasil Kalkulasi Sewa</span>
                                        <span className="text-[10px] font-medium text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">Berdasarkan Tanggal &amp; Harga</span>
                                      </div>
                                      <div className="grid grid-cols-3 gap-2 text-center">
                                        <div className="bg-white p-2 rounded-lg border border-slate-200/50">
                                          <div className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Durasi Sewa</div>
                                          <div className="font-bold text-slate-700 mt-1">{calc.durationText}</div>
                                        </div>
                                        <div className="bg-white p-2 rounded-lg border border-slate-200/50">
                                          <div className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Harga / Bulan (÷12)</div>
                                          <div className="font-bold text-slate-700 mt-1">Rp {calc.hargaPerBulan.toLocaleString("id-ID")}</div>
                                        </div>
                                        <div className="bg-white p-2 rounded-lg border border-slate-200/50">
                                          <div className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Total Biaya Sewa</div>
                                          <div className="font-bold text-emerald-600 mt-1">Rp {calc.totalBiaya.toLocaleString("id-ID")}</div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })()}

                                {/* Catatan / Keterangan dari Cabang untuk Marketing */}
                                <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-3">
                                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <MessageSquare size={13} className="text-orange-500" />
                                    <span>Catatan / Keterangan Hasil Negosiasi dari Cabang</span>
                                    <span className="text-slate-400 font-normal lowercase">(opsional)</span>
                                  </label>
                                  <textarea
                                    value={catatan}
                                    onChange={(e) => setCatatan(e.target.value)}
                                    placeholder="Tuliskan keterangan jalannya negosiasi, kesepakatan khusus, atau poin penting lainnya untuk Tim Marketing..."
                                    rows={2}
                                    className="w-full border border-slate-300 rounded-xl p-3 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-400/30 text-xs text-slate-800 placeholder:text-slate-400"
                                  />
                                </div>

                                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                  <button
                                    type="button"
                                    onClick={handleSaveDraftStage}
                                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                                  >
                                    <FileCheck size={13} /> Simpan Draft
                                  </button>
                                  <button
                                    type="button"
                                    disabled={
                                      !hargaNego || 
                                      !kesepakatanPph || (kesepakatanPph === "Dibagi Dua" && (!pphPersenPemilik || !pphPersenGo || (Number(pphPersenPemilik || 0) + Number(pphPersenGo || 0)) !== 100)) ||
                                      !kesepakatanPbb || (kesepakatanPbb === "Dibagi Dua" && (!pbbPersenPemilik || !pbbPersenGo || (Number(pbbPersenPemilik || 0) + Number(pbbPersenGo || 0)) !== 100)) ||
                                      !kesepakatanNotaris || (kesepakatanNotaris === "Dibagi Dua" && (!notarisPersenPemilik || !notarisPersenGo || (Number(notarisPersenPemilik || 0) + Number(notarisPersenGo || 0)) !== 100)) ||
                                      !tglAwalSewaSepakat || 
                                      !tglAkhirSewaSepakat || 
                                      !calculateDurationAndCosts().isValid
                                    }
                                    onClick={() => {
                                      const calc = calculateDurationAndCosts();
                                      const cleanHargaNego = Number(hargaNego.replace(/[^0-9]/g, ""));
                                      const updatedNego = {
                                        ...a.negosiasi,
                                        hargaNegosiasi: cleanHargaNego,
                                        catatanCabang: catatan.trim() || undefined,
                                        kesepakatanPph: kesepakatanPph === "Dibagi Dua" ? `Dibagi Dua (Pemilik ${pphPersenPemilik}%, GO ${pphPersenGo}%)` : kesepakatanPph,
                                        kesepakatanPbb: kesepakatanPbb === "Dibagi Dua" ? `Dibagi Dua (Pemilik ${pbbPersenPemilik}%, GO ${pbbPersenGo}%)` : kesepakatanPbb,
                                        kesepakatanNotaris: kesepakatanNotaris === "Dibagi Dua" ? `Dibagi Dua (Pemilik ${notarisPersenPemilik}%, GO ${notarisPersenGo}%)` : kesepakatanNotaris,
                                        masaSewaNego: calc.durationYears,
                                        tglAwalSewaSepakat,
                                        tglAkhirSewaSepakat,
                                        hasilNegosiasiUploaded: true
                                      };
                                      const entry = {
                                        fromStage: 4,
                                        toStage: 4,
                                        date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                        movedBy: user?.name || "Cabang",
                                        note: catatan.trim()
                                          ? `Cabang menginput hasil kesepakatan negosiasi sewa (Rp ${cleanHargaNego.toLocaleString("id-ID")}/thn) dan mengirimkannya ke Tim Marketing Pusat untuk direview. Catatan: ${catatan.trim()}`
                                          : `Cabang menginput hasil kesepakatan negosiasi sewa (Rp ${cleanHargaNego.toLocaleString("id-ID")}/thn) dan mengirimkannya ke Tim Marketing Pusat untuk direview.`
                                      };
                                      onAction && onAction(a.id, "updateAjuan", {
                                        negosiasi: updatedNego,
                                        currentStage: 4,
                                        pendingDiren: false,
                                        stageLog: [...(a.stageLog || []), entry]
                                      });
                                      onNotifMkt(`[${a.id}] Cabang menginput hasil kesepakatan negosiasi sewa (${a.gedung}). Mohon direview oleh Marketing.`);
                                      showToast("Hasil negosiasi berhasil dikirim ke Marketing Pusat.");
                                      onClose();
                                    }}
                                    className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                  >
                                    Kirim Hasil Negosiasi ke Marketing (Pusat)
                                  </button>
                                </div>
                              </div>
                            );
                          } else {
                            return (
                              <div className="space-y-4">
                                {a.pendingKabag ? (
                                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 flex flex-col gap-2">
                                    <div className="flex items-center gap-2 font-bold text-amber-900">
                                      <Clock size={16} className="text-amber-600 shrink-0" />
                                      <span>Menunggu Review Kepala Bagian MKT Gedung</span>
                                    </div>
                                    <p className="text-[11px] text-amber-800 leading-relaxed">
                                      Hasil kesepakatan negosiasi dan rekomendasi sedang dalam tahap review dan persetujuan oleh Kepala Bagian MKT Gedung sebelum keputusan diteruskan ke Cabang / Diren.
                                    </p>
                                  </div>
                                ) : (
                                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 flex flex-col gap-2">
                                    <div className="flex items-center gap-2 font-bold text-emerald-900">
                                      <Check size={16} className="text-emerald-600 shrink-0" />
                                      <span>Hasil Negosiasi Telah Dikirim ke Pusat</span>
                                    </div>
                                    <p className="text-[11px] text-emerald-800 leading-relaxed">
                                      Hasil kesepakatan negosiasi telah berhasil dikirimkan ke Marketing Pusat dan sedang menunggu tindak lanjut.
                                    </p>
                                  </div>
                                )}

                                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                                  <div className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center justify-between">
                                    <span>Hasil Kesepakatan yang Dikirimkan</span>
                                    <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 font-bold px-2 py-0.5 rounded-md">
                                      Terkirim
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3 text-xs">
                                    <div>
                                      <span className="text-slate-500 font-medium block">Harga Kesepakatan</span>
                                      <div className="font-extrabold text-emerald-700 text-sm">Rp {a.negosiasi?.hargaNegosiasi?.toLocaleString("id-ID")} / Tahun</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Masa Sewa</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.masaSewaNego} Tahun</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Tanggal Awal Sewa</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.tglAwalSewaSepakat || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Tanggal Akhir Sewa</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.tglAkhirSewaSepakat || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">PBB Ditanggung</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.kesepakatanPbb || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">PPh Ditanggung</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.kesepakatanPph || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Biaya Notaris</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.kesepakatanNotaris || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Penanggung jawab Negosiasi</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}</div>
                                    </div>
                                  </div>
                                </div>

                                {/* Riwayat Putaran Sebelumnya jika ada - Accordion (Default Collapsed) */}
                                {a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0 && (
                                  <div className="border border-slate-200 rounded-xl bg-slate-50/80 overflow-hidden shadow-2xs">
                                    <button
                                      type="button"
                                      onClick={() => setIsRiwayatCabangSubmittedOpen(!isRiwayatCabangSubmittedOpen)}
                                      className="w-full flex items-center justify-between p-3.5 hover:bg-slate-100/80 transition-colors text-left cursor-pointer"
                                    >
                                      <div className="flex items-center gap-2">
                                        <History size={14} className="text-slate-500 shrink-0" />
                                        <span className="font-bold text-slate-800 text-xs">
                                          Riwayat Negosiasi Sebelumnya ({a.negosiasi.riwayat.length} Putaran)
                                        </span>
                                        <span className="text-[10px] text-slate-600 font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                                          History
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                                        <span>{isRiwayatCabangSubmittedOpen ? "Tutup Riwayat" : "Lihat Riwayat"}</span>
                                        {isRiwayatCabangSubmittedOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                      </div>
                                    </button>

                                    {isRiwayatCabangSubmittedOpen && (
                                      <div className="p-3.5 pt-0 border-t border-slate-200 space-y-2.5 mt-2.5">
                                        {a.negosiasi.riwayat.map((item, idx) => (
                                          <div key={`rn-s4-${item.id || idx}-${idx}`} className="bg-white border border-slate-200 rounded-xl p-3 text-xs space-y-2 shadow-2xs">
                                            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                                              <span className="font-bold text-slate-700 text-[11px] bg-slate-100 px-2 py-0.5 rounded-md">
                                                Putaran #{idx + 1} {item.tgl ? `· ${item.tgl}` : ""}
                                              </span>
                                              <span className="text-[10px] text-slate-500">
                                                Negosiator: <strong className="text-slate-700">{item.negoJabatan || ""} {item.negoNama ? `- ${item.negoNama}` : ""}</strong>
                                              </span>
                                            </div>
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                                              <div>
                                                <span className="text-slate-400 text-[10px] block font-medium">Harga Diajukan</span>
                                                <span className="font-bold text-slate-800">
                                                  Rp {item.hargaNegosiasi?.toLocaleString("id-ID") || "0"} / thn
                                                </span>
                                              </div>
                                              <div>
                                                <span className="text-slate-400 text-[10px] block font-medium">Masa Sewa</span>
                                                <span className="font-bold text-slate-800">{item.masaSewaNego ? `${item.masaSewaNego} Thn` : "—"}</span>
                                              </div>
                                              <div>
                                                <span className="text-slate-400 text-[10px] block font-medium">Pajak</span>
                                                <span className="font-semibold text-slate-700">PPh: {item.kesepakatanPph || "—"} · PBB: {item.kesepakatanPbb || "—"}</span>
                                              </div>
                                              <div>
                                                <span className="text-slate-400 text-[10px] block font-medium">Notaris</span>
                                                <span className="font-semibold text-slate-700">{item.kesepakatanNotaris || "—"}</span>
                                              </div>
                                            </div>
                                            {item.alasanNegoUlang && (
                                              <div className="mt-2">
                                                <UniformNoteCard
                                                  title="Catatan Marketing (Ditolak / Nego Ulang)"
                                                  category="tolak"
                                                  text={item.alasanNegoUlang}
                                                  roleLabel="Marketing Pusat"
                                                />
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          }
                        }

                        if (role === "marketing" || role === "staff_mkt" || role === "manajer") {
                          if (!hasSubmitted) {
                            if (a.pendingKabag) {
                              return (
                                <div className="mt-2">
                                  <UniformNoteCard
                                    title="Review Permintaan Nego Ulang dari Staff MKT"
                                    category="revisi"
                                    text={a.negosiasi?.alasanNegoUlangTerakhir || a.negosiasi?.catatanNegoMkt || "Staff MKT merekomendasikan negosiasi ulang ke Cabang dengan target baru."}
                                    authorName={a.staffUploadInfo?.by || "Staff MKT"}
                                    roleLabel="Staff MKT Gedung"
                                    date={a.staffUploadInfo?.tgl}
                                  >
                                    {role === "marketing" || role === "manajer" ? (
                                      <div className="flex flex-col gap-2 pt-2 border-t border-red-200/60">
                                        <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Tambahkan Catatan / Arahan (Opsional)</label>
                                        <textarea
                                          value={catatan}
                                          onChange={(e) => setCatatan(e.target.value)}
                                          placeholder="Catatan tambahan dari Kabag/MM untuk Cabang..."
                                          rows={2}
                                          className="w-full border border-red-200 rounded-xl p-2 bg-white focus:ring-2 focus:ring-red-400/30 text-[11px]"
                                        />
                                        <div className="flex items-center justify-end gap-2 pt-1">
                                          <button
                                            type="button"
                                            onClick={() => setMintaRevisiKabagModalOpen(true)}
                                            className="px-3.5 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                          >
                                            <RotateCcw size={13} /> Tolak Permintaan
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const updatedNego = {
                                                ...a.negosiasi,
                                                catatanNegoMkt: catatan.trim() ? `${a.negosiasi?.catatanNegoMkt ? a.negosiasi.catatanNegoMkt + "\n\n" : ""}Tambahan Kabag: ${catatan.trim()}` : a.negosiasi?.catatanNegoMkt
                                              };
                                              onAction && onAction(a.id, "updateAjuan", {
                                                pendingKabag: false,
                                                negosiasi: updatedNego,
                                                stageLog: [
                                                  ...(a.stageLog || []),
                                                  {
                                                    fromStage: 4,
                                                    toStage: 4,
                                                    date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                    movedBy: role === "manajer" ? `Manajer Marketing (${user.name})` : `Kepala Bagian MKT Gedung (${user.name})`,
                                                    note: `Menyetujui (ACC) permintaan nego ulang ke Cabang dari Staff MKT. ${catatan.trim() ? `Catatan: ${catatan.trim()}` : ""}`
                                                  }
                                                ]
                                              });
                                              if (role === "manajer") {
                                                onNotifMkt(`[${a.id}] Permintaan nego ulang di-ACC MM & perintah dikirim ke Cabang.`);
                                              } else {
                                                onNotifMkt(`[${a.id}] Permintaan nego ulang di-ACC Kabag & perintah dikirim ke Cabang.`);
                                              }
                                              showToast("Permintaan ACC. Perintah nego ulang terkirim ke Cabang.");
                                              onClose();
                                            }}
                                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                                          >
                                            <Check size={14} /> {role === "manajer" ? "ACC MM & Kirim Perintah ke Cabang (Bypass)" : "ACC & Kirim Perintah ke Cabang"}
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="text-[11px] text-red-900 font-semibold italic pt-1">
                                        Menunggu persetujuan (ACC) dari Kepala Bagian MKT Gedung.
                                      </div>
                                    )}
                                  </UniformNoteCard>
                                </div>
                              );
                            }

                            return (
                              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 flex flex-col gap-2">
                                <div className="flex items-center gap-2 font-bold text-slate-800">
                                  <Clock size={16} className="text-slate-400 shrink-0" />
                                  <span>Menunggu Pengisian Hasil Negosiasi oleh Cabang</span>
                                </div>
                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                  Menunggu pengisian hasil negosiasi oleh Cabang atau negosiator yang ditugaskan.
                                </p>
                                <div className="border-t border-slate-200 pt-2 flex items-center justify-between text-[10px] text-slate-500">
                                  <div>
                                    Ditugaskan kepada: <span className="font-bold text-slate-700">{a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}</span>
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm("Reset status penugasan SPN ini? Cabang tidak akan bisa mengisi hasil sampai Anda menugaskan kembali.")) {
                                          const updatedNego = {
                                            ...a.negosiasi,
                                            suratPenugasanUploaded: false,
                                          };
                                          onAction && onAction(a.id, "updateAjuan", { negosiasi: updatedNego });
                                          showToast("Status penugasan SPN berhasil direset.");
                                        }
                                      }}
                                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                                    >
                                      <RotateCcw size={11} /> Reset SPN
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onAction && onAction(a.id, "openKembalikanModal");
                                        onClose();
                                      }}
                                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                                    >
                                      Kembalikan ke Tahap 3
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          } else {
                            return (
                              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                                {/* 1. Informasi Penugasan & Target Negosiasi dari Marketing Pusat (Requirement 4) */}
                                <div className="bg-orange-50/80 border border-orange-200 rounded-xl p-3.5 space-y-3 text-xs shadow-2xs">
                                  <div className="flex items-center justify-between border-b border-orange-200/60 pb-2">
                                    <div className="font-bold text-orange-950 flex items-center gap-1.5">
                                      <SlidersHorizontal size={14} className="text-orange-600" />
                                      <span>1. Penugasan &amp; Target Negosiasi (Dari Tim Marketing Pusat)</span>
                                    </div>
                                    <span className="text-[10px] bg-orange-100 text-orange-800 font-extrabold px-2 py-0.5 rounded-md">
                                      Panduan MKT
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                                    <div className="bg-white p-2.5 rounded-lg border border-orange-200/80">
                                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Penanggung Jawab Negosiasi</span>
                                      <span className="font-bold text-slate-900 text-xs">
                                        {a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}
                                      </span>
                                      {a.negosiasi?.negoKontak && (
                                        <span className="text-slate-500 text-[10px] block">No. HP: {a.negosiasi.negoKontak}</span>
                                      )}
                                    </div>

                                    <div className="bg-white p-2.5 rounded-lg border border-orange-200/80">
                                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Target Range Harga Sewa</span>
                                      <div className="font-extrabold text-slate-900 text-xs">
                                        {a.negosiasi?.targetNegoMin ? `Rp ${a.negosiasi.targetNegoMin.toLocaleString("id-ID")}` : "—"} 
                                        <span className="text-slate-400 font-normal text-xs"> s/d </span>
                                        {a.negosiasi?.targetNegoMax ? `Rp ${a.negosiasi.targetNegoMax.toLocaleString("id-ID")}` : "—"}
                                        <span className="text-[10px] font-medium text-slate-500"> / thn</span>
                                      </div>
                                      <span className="text-[9px] text-slate-400">Usulan awal: Rp {(a.hargaUsulanPerTahun || a.hargaUsulan || 0).toLocaleString("id-ID")}/thn</span>
                                    </div>

                                    <div className="bg-white p-2.5 rounded-lg border border-orange-200/80">
                                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Arahan Tanggungan Beban</span>
                                      <div className="text-[10px] text-slate-700 font-semibold space-y-0.5 mt-0.5">
                                        <div>PPh: <strong className="text-orange-950">{a.negosiasi?.targetPph ? `Ditanggung ${a.negosiasi.targetPph}` : "—"}</strong></div>
                                        <div>PBB: <strong className="text-orange-950">{a.negosiasi?.targetPbb ? `Ditanggung ${a.negosiasi.targetPbb}` : "—"}</strong></div>
                                        <div>Notaris: <strong className="text-orange-950">{a.negosiasi?.targetNotaris ? `Ditanggung ${a.negosiasi.targetNotaris}` : "—"}</strong></div>
                                      </div>
                                    </div>
                                  </div>

                                  {(a.negosiasi?.catatanNegoMkt || a.negosiasi?.alasanNegoUlangTerakhir) && (
                                    <div className="bg-white border border-orange-200/80 rounded-lg p-2.5 text-xs text-slate-700 leading-relaxed">
                                      <span className="font-bold text-orange-950 block text-[10px] uppercase mb-0.5">Catatan &amp; Arahan Penugasan Marketing:</span>
                                      "{a.negosiasi?.alasanNegoUlangTerakhir || a.negosiasi?.catatanNegoMkt}"
                                    </div>
                                  )}
                                </div>

                                {/* 2. Realisasi Hasil Kesepakatan Negosiasi */}
                                <div className="border border-slate-200 rounded-xl p-3.5 space-y-3 bg-slate-50/50">
                                  <div className="text-xs font-bold text-slate-800 border-b border-slate-200/80 pb-2 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <span>2. Realisasi Hasil Kesepakatan Negosiasi (dari Cabang / Petugas)</span>
                                      {((a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0) || a.negosiasi?.alasanNegoUlangTerakhir) && (
                                        <span className="text-[10px] text-emerald-800 bg-emerald-100 border border-emerald-300 font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-2xs">
                                          <Sparkles size={11} className="text-emerald-700" /> Hasil Negosiasi Baru
                                        </span>
                                      )}
                                    </div>
                                    {a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0 && (
                                      <span className="text-[10px] text-indigo-700 bg-indigo-50 border border-indigo-200 font-semibold px-2 py-0.5 rounded-md">
                                        Putaran #{a.negosiasi.riwayat.length + 1}
                                      </span>
                                    )}
                                  </div>
                                  
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3 text-xs">
                                    <div>
                                      <span className="text-slate-500 font-medium block">Harga Kesepakatan</span>
                                      <div className="font-extrabold text-emerald-700 text-sm">Rp {a.negosiasi?.hargaNegosiasi?.toLocaleString("id-ID")} / Tahun</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Masa Sewa</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.masaSewaNego} Tahun</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Tanggal Awal Sewa</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.tglAwalSewaSepakat || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Tanggal Akhir Sewa</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.tglAkhirSewaSepakat || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">PBB Ditanggung</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.kesepakatanPbb || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">PPh Ditanggung</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.kesepakatanPph || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Biaya Notaris Ditanggung</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.kesepakatanNotaris || "—"}</div>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 font-medium block">Penanggung jawab Negosiasi</span>
                                      <div className="font-bold text-slate-800">{a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}</div>
                                    </div>
                                  </div>
                                </div>

                                {/* Catatan Hasil Negosiasi dari Cabang jika ada */}
                                {a.negosiasi?.catatanCabang && (
                                  <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs shadow-2xs">
                                    <div className="flex items-center gap-1.5 font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                                      <MessageSquare size={13} className="text-orange-500" />
                                      <span>Catatan Hasil Negosiasi dari Cabang</span>
                                    </div>
                                    <p className="text-slate-700 text-xs font-semibold leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                      "{a.negosiasi.catatanCabang}"
                                    </p>
                                  </div>
                                )}

                                {/* Riwayat Putaran Negosiasi Sebelumnya untuk Marketing - Accordion (Default Collapsed) */}
                                {a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0 && (
                                  <div className="border border-slate-200 rounded-xl bg-slate-50/80 overflow-hidden shadow-2xs">
                                    <button
                                      type="button"
                                      onClick={() => setIsRiwayatMktOpen(!isRiwayatMktOpen)}
                                      className="w-full flex items-center justify-between p-3 hover:bg-slate-100/80 transition-colors text-left cursor-pointer"
                                    >
                                      <div className="flex items-center gap-2">
                                        <History size={14} className="text-slate-500 shrink-0" />
                                        <span className="font-bold text-slate-800 text-xs">
                                          Riwayat Negosiasi Putaran Sebelumnya ({a.negosiasi.riwayat.length})
                                        </span>
                                        <span className="text-[10px] text-slate-600 font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                                          History
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                                        <span>{isRiwayatMktOpen ? "Tutup Riwayat" : "Lihat Riwayat"}</span>
                                        {isRiwayatMktOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                      </div>
                                    </button>

                                    {isRiwayatMktOpen && (
                                      <div className="p-3 pt-0 border-t border-slate-200 space-y-2 mt-2">
                                        {a.negosiasi.riwayat.map((item, idx) => (
                                          <div key={`rn-s5-${item.id || idx}-${idx}`} className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs space-y-1.5 shadow-2xs">
                                            <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-100 pb-1">
                                              <span className="font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                                                Putaran #{idx + 1} {item.tgl ? `· ${item.tgl}` : ""}
                                              </span>
                                              <span>Negosiator: <strong className="text-slate-700">{item.negoJabatan || ""} {item.negoNama ? `- ${item.negoNama}` : ""}</strong></span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 text-[11px]">
                                              <div>
                                                <span className="text-slate-400 text-[10px] block">Harga</span>
                                                <span className="font-bold text-slate-800">Rp {item.hargaNegosiasi?.toLocaleString("id-ID")}</span>
                                              </div>
                                              <div>
                                                <span className="text-slate-400 text-[10px] block">Masa Sewa</span>
                                                <span className="font-bold text-slate-800">{item.masaSewaNego} Thn</span>
                                              </div>
                                              <div>
                                                <span className="text-slate-400 text-[10px] block">Pajak & Notaris</span>
                                                <span className="text-slate-700">PPh: {item.kesepakatanPph || "—"} / PBB: {item.kesepakatanPbb || "—"}</span>
                                              </div>
                                            </div>
                                            {item.alasanNegoUlang && (
                                              <div className="bg-red-50 text-red-900 text-[10px] p-1.5 rounded border border-red-100">
                                                <strong>Catatan Penolakan:</strong> "{item.alasanNegoUlang}"
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}

                                {a.pendingDiren ? (
                                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-center justify-between flex-wrap gap-3 text-xs mt-3">
                                    <div className="flex items-center gap-2.5">
                                      <Clock size={16} className="text-amber-600 shrink-0" />
                                      <div>
                                        <div className="font-bold text-amber-950">Sedang Dalam Tahap Keputusan Persetujuan Diren / Marketing</div>
                                        <div className="text-[11px] text-amber-800">Hasil negosiasi telah disetujui &amp; diajukan untuk persetujuan Diren / Marketing.</div>
                                      </div>
                                    </div>
                                    {(role === "marketing" || role === "manajer" || role === "diren") && onAction ? (
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onAction(a.id, "openKembalikanModal");
                                            onClose();
                                          }}
                                          className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                          <RotateCcw size={13} className="text-slate-500" /> Kembalikan Tahap Pengajuan
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setDirenTolakModalOpen(true)}
                                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                                        >
                                          <X size={13} /> Tolak Diren / Marketing
                                        </button>
                                        {(role === "marketing" || role === "manajer" || role === "diren") && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              onAction(a.id, "accDiren");
                                              onClose();
                                            }}
                                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                                          >
                                            <Check size={13} /> ACC Diren / Marketing (Lanjut ke Tahap 6)
                                          </button>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="px-3 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-[11px] font-bold">
                                        Menunggu Keputusan Diren / Kepala Bagian MKT Gedung
                                      </span>
                                    )}
                                  </div>
                                ) : !isNegoUlangOpen ? (
                                  a.pendingKabag ? (
                                    <div className="mt-3">
                                      {(() => {
                                        const isStaffNegoUlang = a.staffUploadInfo?.rekomendasi === "nego_ulang" || Boolean(a.staffUploadInfo?.rekomendasiNegoUlang);
                                        const cleanStaffRecNote = getCleanNoteText(a.staffUploadInfo?.catatan || a.catatanHasilNegoMkt);
                                        const recNegoUlang = a.staffUploadInfo?.rekomendasiNegoUlang;

                                        if (isStaffNegoUlang) {
                                          return (
                                            <UniformNoteCard
                                              title="Review Rekomendasi Negosiasi Ulang dari Staff MKT"
                                              category="revisi"
                                              text={cleanStaffRecNote || undefined}
                                              authorName={a.staffUploadInfo?.by || "Staff MKT"}
                                              roleLabel="Staff MKT Gedung"
                                              date={a.staffUploadInfo?.tgl}
                                            >
                                              <div className="bg-red-50/70 border border-red-200/80 rounded-xl p-3 text-xs space-y-2 mb-2">
                                                <div className="font-bold text-red-950 text-[11px] flex items-center justify-between border-b border-red-200/60 pb-1.5">
                                                  <span>Rincian Rekomendasi Negosiasi Ulang</span>
                                                  <span className="text-[10px] bg-red-100 text-red-800 font-extrabold px-2 py-0.5 rounded-full">Usulan Staff MKT</span>
                                                </div>
                                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                                                  <div>
                                                    <span className="text-slate-500 text-[10px] block font-medium">Target Nego</span>
                                                    <span className="font-bold text-slate-900">
                                                      {recNegoUlang?.minNegoNum || recNegoUlang?.maxNegoNum
                                                        ? `Rp ${(recNegoUlang.minNegoNum || 0).toLocaleString("id-ID")} - ${(recNegoUlang.maxNegoNum || 0).toLocaleString("id-ID")}`
                                                        : "Sesuai arahan"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="text-slate-500 text-[10px] block font-medium">Beban Pajak</span>
                                                    <span className="font-semibold text-slate-800">
                                                      PPh: {recNegoUlang?.targetPph || "—"} · PBB: {recNegoUlang?.targetPbb || "—"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="text-slate-500 text-[10px] block font-medium">Notaris</span>
                                                    <span className="font-semibold text-slate-800">
                                                      {recNegoUlang?.targetNotaris || "—"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="text-slate-500 text-[10px] block font-medium">Penugasan Nego</span>
                                                    <span className="font-semibold text-slate-800">
                                                      {recNegoUlang?.negoJabatan || "—"} {recNegoUlang?.negoNama ? `- ${recNegoUlang.negoNama}` : ""}
                                                    </span>
                                                  </div>
                                                </div>
                                              </div>

                                              {role === "marketing" || role === "manajer" ? (
                                                <div className="flex flex-col gap-2 pt-2 border-t border-red-200/60">
                                                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                                                    Tambahkan Catatan / Arahan Tambahan untuk Cabang (Opsional)
                                                  </label>
                                                  <textarea
                                                    value={catatan}
                                                    onChange={(e) => setCatatan(e.target.value)}
                                                    placeholder="Catatan tambahan dari Kabag/MM untuk Cabang..."
                                                    rows={2}
                                                    className="w-full border border-red-200 rounded-xl p-2 bg-white focus:ring-2 focus:ring-red-400/30 text-[11px]"
                                                  />
                                                  <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                                                    <span className="text-[10px] bg-red-100/90 text-red-900 border border-red-300/80 font-extrabold px-2.5 py-0.5 rounded-full">
                                                      Wewenang Kabag MKT
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                      <button
                                                        type="button"
                                                        onClick={() => setMintaRevisiKabagModalOpen(true)}
                                                        className="px-3.5 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                                      >
                                                        <RotateCcw size={13} /> Minta Revisi ke Staff MKT
                                                      </button>
                                                      <button
                                                        type="button"
                                                        onClick={() => {
                                                          onAction && onAction(a.id, "accKabag", { catatan });
                                                          onClose();
                                                        }}
                                                        className="px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                                                      >
                                                        <Check size={14} /> {role === "manajer" ? "ACC MM & Kirim Perintah Nego Ulang ke Cabang (Bypass)" : "ACC & Kirim Perintah Nego Ulang ke Cabang"}
                                                      </button>
                                                    </div>
                                                  </div>
                                                </div>
                                              ) : (
                                                <div className="text-[11px] text-red-900 font-medium italic pt-1">
                                                  Menunggu review dan persetujuan dari Kepala Bagian MKT Gedung.
                                                </div>
                                              )}
                                            </UniformNoteCard>
                                          );
                                        }

                                        return (
                                          <UniformNoteCard
                                            title="Review Rekomendasi Persetujuan (ACC) Hasil Negosiasi dari Staff MKT"
                                            category="info"
                                            text={cleanStaffRecNote || undefined}
                                            authorName={a.staffUploadInfo?.by || "Staff MKT"}
                                            roleLabel="Staff MKT Gedung"
                                            date={a.staffUploadInfo?.tgl}
                                          >
                                            {role === "marketing" || role === "manajer" ? (
                                              <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-blue-200/60">
                                                <span className="text-[10px] bg-blue-100/90 text-blue-900 border border-blue-300/80 font-extrabold px-2.5 py-0.5 rounded-full">
                                                  Wewenang Kabag MKT
                                                </span>
                                                <div className="flex items-center gap-2">
                                                  <button
                                                    type="button"
                                                    onClick={() => setMintaRevisiKabagModalOpen(true)}
                                                    className="px-3.5 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                                  >
                                                    <RotateCcw size={13} /> Minta Revisi ke Staff MKT
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() => setIsNegoUlangOpen(true)}
                                                    className="px-3.5 py-1.5 bg-white border border-amber-300 text-amber-800 hover:bg-amber-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                                  >
                                                    Tolak / Nego Ulang
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      onAction && onAction(a.id, "accKabag", { catatan });
                                                      onClose();
                                                    }}
                                                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                                                  >
                                                    <Check size={14} /> {role === "manajer" ? "ACC MM (Bypass) & Teruskan ke Tahap 5 (Diren)" : "ACC & Teruskan ke Tahap 5 (Diren)"}
                                                  </button>
                                                </div>
                                              </div>
                                            ) : (
                                              <div className="text-[11px] text-blue-900 font-medium italic pt-1">
                                                Menunggu review dan persetujuan dari Kepala Bagian MKT Gedung.
                                              </div>
                                            )}
                                          </UniformNoteCard>
                                        );
                                      })()}
                                    </div>
                                  ) : (
                                    <div className="space-y-3 pt-2 border-t border-slate-100">
                                      {/* Catatan / Keterangan Persetujuan dari Marketing */}
                                      <div className="flex flex-col gap-1.5">
                                        <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                                          <MessageSquare size={13} className="text-emerald-600" />
                                          <span>Catatan Persetujuan Hasil Negosiasi (Marketing)</span>
                                          <span className="text-slate-400 font-normal lowercase">(opsional)</span>
                                        </label>
                                        <textarea
                                          value={catatan}
                                          onChange={(e) => setCatatan(e.target.value)}
                                          placeholder="Tuliskan catatan persetujuan negosiasi untuk tahap Persetujuan Diren..."
                                          rows={2}
                                          className="w-full border border-slate-300 rounded-xl p-3 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-400/30 text-xs text-slate-800 placeholder:text-slate-400"
                                        />
                                      </div>

                                      {role === "staff_mkt" ? (
                                        <div className="flex justify-end gap-2">
                                          <button
                                            type="button"
                                            onClick={() => setIsNegoUlangOpen(true)}
                                            className="px-3.5 py-2 bg-white border border-red-200 text-red-700 font-bold rounded-xl text-xs hover:bg-red-50 transition-colors cursor-pointer"
                                          >
                                            Minta Nego Ulang / Tolak Hasil
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const trimmedCatatan = catatan.trim();
                                              onAction && onAction(a.id, "updateAjuan", {
                                                pendingKabag: true,
                                                catatanKabagRevisi: undefined,
                                                staffUploadInfo: {
                                                  by: user.name,
                                                  tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                  stage: 4,
                                                  catatan: trimmedCatatan || undefined,
                                                  files: {},
                                                  targetDesc: "Rekomendasi Persetujuan Hasil Negosiasi",
                                                  rekomendasi: "acc"
                                                },
                                                stageLog: [
                                                  ...(a.stageLog || []),
                                                  {
                                                    fromStage: 4,
                                                    toStage: 4,
                                                    date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                    movedBy: `Staff MKT (${user.name})`,
                                                    note: `Staff MKT (${user.name}) menyetujui hasil nego & mengajukan review rekomendasi ke Kabag MKT.${trimmedCatatan ? ` Catatan: ${trimmedCatatan}` : ""}`
                                                  }
                                                ]
                                              });
                                              onAddKomentar && onAddKomentar(`[HASIL NEGO] ${user.name} (Staff MKT) mengajukan rekomendasi hasil nego ke Kabag MKT.`);
                                              onNotifMkt && onNotifMkt(`[${a.id}] Staff MKT (${user.name}) mengajukan rekomendasi hasil negosiasi ke Kabag MKT.`);
                                              showToast("Rekomendasi hasil negosiasi diajukan ke Kabag MKT untuk review.");
                                              onClose();
                                            }}
                                            className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer"
                                          >
                                            Ajukan Rekomendasi Hasil Nego ke Kabag MKT
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex justify-end gap-2">
                                          <button
                                            type="button"
                                            onClick={() => setIsNegoUlangOpen(true)}
                                            className="px-3.5 py-2 bg-white border border-red-200 text-red-700 font-bold rounded-xl text-xs hover:bg-red-50 transition-colors cursor-pointer"
                                          >
                                            Minta Nego Ulang / Tolak Hasil
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const noteMkt = catatan.trim()
                                                ? `Marketing menyetujui (ACC) hasil negosiasi sewa — diteruskan ke Tahap 5 (Persetujuan Diren). Catatan: ${catatan.trim()}`
                                                : "Marketing menyetujui (ACC) hasil negosiasi sewa — diteruskan ke Tahap 5 (Persetujuan Diren).";
                                              onLanjutkan
                                                ? onLanjutkan(5, noteMkt, { currentStage: 5, pendingDiren: false, catatanHasilNegoMkt: catatan.trim() || undefined })
                                                : onAction && onAction(a.id, "updateAjuan", { currentStage: 5, pendingDiren: false, catatanHasilNegoMkt: catatan.trim() || undefined });
                                              onNotifMkt(`[${a.id}] Hasil negosiasi sewa telah di-ACC Marketing dan diteruskan ke Tahap 5 (Persetujuan Diren).`);
                                              showToast("Hasil negosiasi di-ACC Marketing & diteruskan ke Persetujuan Diren (Tahap 5).");
                                              onClose();
                                            }}
                                            className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer"
                                          >
                                            {role === "manajer" ? "ACC MM (Bypass) & Lanjut ke Tahap 5 (Diren)" : "ACC Hasil Negosiasi (Lanjut ke Tahap 5 — Persetujuan Diren)"}
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  )
                                ) : (
                                  <div className="border border-red-200 bg-red-50/20 rounded-xl p-4 space-y-4">
                                    <div className="flex items-center justify-between border-b border-red-100 pb-2">
                                      <span className="text-xs font-bold text-red-800 uppercase tracking-wider">Negosiasi Ulang / Penolakan Hasil</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setIsNegoUlangOpen(false);
                                          setActionReason("");
                                        }}
                                        className="text-xs text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
                                      >
                                        Batal
                                      </button>
                                    </div>

                                    {/* Confirmation Section for Negotiator Contact (HANYA MUNCUL KETIKA KLIK MINTA NEGO ULANG) */}
                                    <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 space-y-3 text-xs">
                                      <div className="font-bold text-amber-950 flex items-center justify-between">
                                        <span>Konfirmasi / Verifikasi Informasi Negosiator</span>
                                        <span className="text-[10px] text-amber-800 font-normal">Tentukan penanggung jawab negosiasi ulang</span>
                                      </div>

                                      <div className="flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() => setNegoUlangMode("sama")}
                                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                                            negoUlangMode === "sama"
                                              ? "bg-amber-100 border-amber-400 text-amber-900 shadow-2xs"
                                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                          }`}
                                        >
                                          Negosiator Tetap / Sama ({a.negosiasi?.negoNama || "Sebelumnya"})
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setNegoUlangMode("ganti");
                                            setNegoOleh("Cabang");
                                            setNegoNama("");
                                            setNegoJabatan("");
                                            setNegoKontak("");
                                            setIsManualNego(false);
                                          }}
                                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                                            negoUlangMode === "ganti"
                                              ? "bg-amber-100 border-amber-400 text-amber-900 shadow-2xs"
                                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                          }`}
                                        >
                                          Ganti Negosiator Baru
                                        </button>
                                      </div>

                                      {negoUlangMode === "sama" ? (
                                        <div className="flex flex-col gap-1.5 pt-1 bg-amber-50/60 p-2.5 rounded-lg border border-amber-200">
                                          <div className="text-[10px] text-amber-900 font-bold uppercase tracking-wider">
                                            Penanggung jawab Negosiasi Tetap (Sama seperti sebelumnya)
                                          </div>
                                          <div className="grid grid-cols-2 gap-2 text-xs">
                                            <div className="bg-white/80 border border-amber-200/80 rounded-lg p-2 text-slate-700 font-medium">
                                              <span className="text-[10px] text-slate-400 block font-bold">Jabatan</span>
                                              {a.negosiasi?.negoJabatan || negoJabatan || "-"}
                                            </div>
                                            <div className="bg-white/80 border border-amber-200/80 rounded-lg p-2 text-slate-700 font-medium">
                                              <span className="text-[10px] text-slate-400 block font-bold">Nama Lengkap</span>
                                              {a.negosiasi?.negoNama || negoNama || "-"}
                                            </div>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="bg-white border border-amber-200/80 rounded-lg p-3 space-y-3">
                                          {/* Toggle Pusat vs Cabang */}
                                          <div className="flex flex-col gap-1.5">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                              Pilih Tingkat Penugasan
                                            </label>
                                            <div className="flex gap-2">
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setNegoOleh("Pusat");
                                                  setNegoNama("");
                                                  setNegoJabatan("");
                                                  setNegoKontak("");
                                                  setIsManualNego(false);
                                                }}
                                                className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                                                  negoOleh === "Pusat"
                                                    ? "bg-orange-500 text-white border-orange-600 shadow-2xs"
                                                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                                }`}
                                              >
                                                Pusat
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setNegoOleh("Cabang");
                                                  setNegoNama("");
                                                  setNegoJabatan("");
                                                  setNegoKontak("");
                                                  setIsManualNego(false);
                                                }}
                                                className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                                                  negoOleh === "Cabang"
                                                    ? "bg-orange-500 text-white border-orange-600 shadow-2xs"
                                                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                                }`}
                                              >
                                                Cabang ({a.cabang || "Lokal"})
                                              </button>
                                            </div>
                                          </div>

                                          {/* Searchable Pegawai Select */}
                                          <SearchablePegawaiSelect
                                            label={`Pilih Nama Petugas ${negoOleh === "Cabang" ? `di ${a.cabang || "Cabang"}` : "Pusat"}`}
                                            pegawaiList={matchedPegawai}
                                            selectedNama={negoNama}
                                            selectedJabatan={negoJabatan}
                                            isManual={isManualNego}
                                            negoOleh={negoOleh}
                                            cabangName={a.cabang}
                                            onSelectPegawai={(p) => {
                                              setIsManualNego(false);
                                              setNegoJabatan(p.jabatan);
                                              setNegoNama(p.nama);
                                              setNegoKontak(p.noHp || "");
                                            }}
                                            onSelectManual={(customName) => {
                                              setIsManualNego(true);
                                              if (customName) setNegoNama(customName);
                                            }}
                                            onClear={() => {
                                              setIsManualNego(false);
                                              setNegoNama("");
                                              setNegoJabatan("");
                                              setNegoKontak("");
                                            }}
                                            placeholder={`Cari nama petugas ${negoOleh === "Cabang" ? `Cabang ${a.cabang || ""}` : "Pusat"}...`}
                                          />

                                          {isManualNego && (
                                            <div className="flex flex-col gap-1.5 p-3 bg-amber-50/70 border border-amber-200 rounded-xl">
                                              <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wider flex items-center justify-between">
                                                <span>Ketik Manual (Jabatan &amp; Nama)</span>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setIsManualNego(false);
                                                    setNegoNama("");
                                                    setNegoJabatan("");
                                                  }}
                                                  className="text-[10px] text-amber-700 underline font-semibold hover:text-amber-900 cursor-pointer"
                                                >
                                                  Pilih dari Daftar
                                                </button>
                                              </div>
                                              <div className="grid grid-cols-2 gap-3">
                                                <input
                                                  type="text"
                                                  value={negoJabatan}
                                                  onChange={(e) => setNegoJabatan(e.target.value)}
                                                  placeholder="Jabatan"
                                                  className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                                />
                                                <input
                                                  type="text"
                                                  value={negoNama}
                                                  onChange={(e) => setNegoNama(e.target.value)}
                                                  placeholder="Nama Lengkap"
                                                  className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                                />
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>

                                    <div className="flex flex-col gap-1.5 pt-3 mt-3 border-t border-slate-200/60">
                                      <div className="p-3 border border-slate-200 bg-slate-50/50 rounded-xl space-y-3 mb-2">
                                        <p className="text-xs font-bold text-slate-800 border-b border-slate-200 pb-2">Target Nego Ulang</p>
                                        
                                        <div className="grid grid-cols-2 gap-3">
                                          <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-700">Range Nego Terendah (Batas Bawah)</label>
                                            <input
                                              type="text"
                                              required
                                              value={targetNegoMin}
                                              onChange={(e) => {
                                                const val = e.target.value.replace(/[^0-9]/g, "");
                                                setTargetNegoMin(val ? Number(val).toLocaleString("id-ID") : "");
                                              }}
                                              placeholder="Rp..."
                                              className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white font-semibold focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                            />
                                          </div>
                                          <div className="flex flex-col gap-1">
                                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-700">Range Nego Tertinggi (Plafon)</label>
                                            <input
                                              type="text"
                                              required
                                              value={targetNegoMax}
                                              onChange={(e) => {
                                                const val = e.target.value.replace(/[^0-9]/g, "");
                                                setTargetNegoMax(val ? Number(val).toLocaleString("id-ID") : "");
                                              }}
                                              placeholder="Rp..."
                                              className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white font-semibold focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                                            />
                                          </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2">
                                          <div className="flex flex-col gap-1">
                                            <label className="text-[9px] font-bold uppercase text-slate-600">PPh</label>
                                            <select
                                              required
                                              value={targetPph}
                                              onChange={(e) => setTargetPph(e.target.value as any)}
                                              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-semibold"
                                            >
                                              <option value="">-- Pilih --</option>
                                              <option value="Pemilik">Pemilik</option>
                                              <option value="GO">GO</option>
                                              <option value="Dibagi Dua">Bagi 2</option>
                                            </select>
                                          </div>
                                          <div className="flex flex-col gap-1">
                                            <label className="text-[9px] font-bold uppercase text-slate-600">PBB</label>
                                            <select
                                              required
                                              value={targetPbb}
                                              onChange={(e) => setTargetPbb(e.target.value as any)}
                                              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-semibold"
                                            >
                                              <option value="">-- Pilih --</option>
                                              <option value="Pemilik">Pemilik</option>
                                              <option value="GO">GO</option>
                                              <option value="Dibagi Dua">Bagi 2</option>
                                            </select>
                                          </div>
                                          <div className="flex flex-col gap-1">
                                            <label className="text-[9px] font-bold uppercase text-slate-600">Notaris</label>
                                            <select
                                              required
                                              value={targetNotaris}
                                              onChange={(e) => setTargetNotaris(e.target.value as any)}
                                              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-semibold"
                                            >
                                              <option value="">-- Pilih --</option>
                                              <option value="Pemilik">Pemilik</option>
                                              <option value="GO">GO</option>
                                              <option value="Dibagi Dua">Bagi 2</option>
                                            </select>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Upload SPN Baru */}
                                      <div className="p-3.5 border border-slate-200 bg-white rounded-xl space-y-2.5">
                                        <div className="flex items-center justify-between">
                                          <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                            <FileText size={14} className="text-orange-600 shrink-0" />
                                            <span>Unggah Surat Penugasan Negosiasi (SPN) Baru</span>
                                          </label>
                                          <span className="text-[10px] bg-orange-100 text-orange-800 font-bold px-2 py-0.5 rounded-md">
                                            {spnNegoUlangFiles.length > 0 ? `${spnNegoUlangFiles.length} Berkas Dipilih` : ""}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 leading-relaxed">
                                          {role === "staff_mkt"
                                            ? "Staff MKT dapat mengunggah berkas SPN baru langsung di sini, atau menyiapkannya di formulir Tahap 4. Setelah diajukan, Kabag MKT tinggal melakukan persetujuan (ACC)."
                                            : "Unggah dokumen SPN baru untuk diteruskan ke Cabang / Negosiator, atau siapkan di formulir kerja Tahap 4."}
                                        </p>

                                        <div className="flex items-center gap-2 flex-wrap">
                                          <input
                                            type="file"
                                            id="spn-nego-ulang-file-input"
                                            accept=".pdf,.doc,.docx"
                                            className="hidden"
                                            onChange={(e) => {
                                              if (e.target.files && e.target.files.length > 0) {
                                                const file = e.target.files[0];
                                                setSpnNegoUlangFiles([file.name]);
                                                showToast(`Berkas SPN "${file.name}" berhasil dipilih.`);
                                              }
                                            }}
                                          />
                                          <label
                                            htmlFor="spn-nego-ulang-file-input"
                                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors border border-slate-300"
                                          >
                                            <Upload size={13} /> {spnNegoUlangFiles.length > 0 ? "Ganti Berkas SPN" : "Pilih Berkas SPN Baru (PDF / DOC / DOCX)"}
                                          </label>
                                          {spnNegoUlangFiles.length > 0 && (
                                            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-800">
                                              <FileCheck size={14} className="text-emerald-600 shrink-0" />
                                              <span className="truncate max-w-[220px]">{spnNegoUlangFiles[0]}</span>
                                              <button
                                                type="button"
                                                onClick={() => setSpnNegoUlangFiles([])}
                                                className="text-slate-400 hover:text-red-500 p-0.5 cursor-pointer"
                                                title="Hapus berkas"
                                              >
                                                <X size={12} />
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      <label className="text-[10px] font-bold text-red-900 uppercase">Alasan Penolakan / Catatan Nego Ulang (Wajib)</label>
                                      <textarea
                                        value={actionReason}
                                        onChange={(e) => setActionReason(e.target.value)}
                                        placeholder="Tulis instruksi nego ulang secara detail (misal: negosiasikan harga ke Rp 250jt/thn, durasi sewa minimal 3 tahun)..."
                                        rows={2}
                                        className="w-full border border-red-300 rounded-xl p-3 bg-white focus:ring-2 focus:ring-red-400/30 text-xs font-medium"
                                      />
                                    </div>

                                    {/* Action Buttons for Nego Ulang */}
                                    <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-200/60">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setIsNegoUlangOpen(false);
                                          setActionReason("");
                                          setSpnNegoUlangFiles([]);
                                        }}
                                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                                      >
                                        Batal
                                      </button>

                                      <div className="flex items-center gap-2 flex-wrap">
                                        {/* Button 1: Siapkan & Unggah di Form Tahap 4 */}
                                        {role !== "staff_mkt" && (
                                          <button
                                            type="button"
                                            disabled={!actionReason.trim() || (negoUlangMode === "ganti" && !negoNama)}
                                            onClick={() => {
                                              const minNegoNum = targetNegoMin ? Number(targetNegoMin.replace(/[^0-9]/g, "")) : undefined;
                                              const maxNegoNum = targetNegoMax ? Number(targetNegoMax.replace(/[^0-9]/g, "")) : undefined;
                                              if (minNegoNum && maxNegoNum && maxNegoNum < minNegoNum) {
                                                showToast("Range Nego Tertinggi tidak boleh lebih rendah dari batas bawah.");
                                                return;
                                              }

                                              const finalNegoJabatan = negoUlangMode === "sama" ? (a.negosiasi?.negoJabatan || negoJabatan) : negoJabatan;
                                              const finalNegoNama = negoUlangMode === "sama" ? (a.negosiasi?.negoNama || negoNama) : negoNama;
                                              const finalNegoOleh = negoUlangMode === "sama" ? (a.negosiasi?.negoOleh || negoOleh) : negoOleh;
                                              const finalNegoKontak = negoUlangMode === "sama" ? (a.negosiasi?.negoKontak || negoKontak) : (negoKontak || "");

                                              const riwayatLama = a.negosiasi?.riwayat || [];
                                              const itemRiwayat: RiwayatNegoItem = {
                                                id: `rn-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                                                tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                hargaNegosiasi: a.negosiasi?.hargaNegosiasi,
                                                kesepakatanPph: a.negosiasi?.kesepakatanPph,
                                                kesepakatanPbb: a.negosiasi?.kesepakatanPbb,
                                                kesepakatanNotaris: a.negosiasi?.kesepakatanNotaris,
                                                masaSewaNego: a.negosiasi?.masaSewaNego,
                                                tglAwalSewaSepakat: a.negosiasi?.tglAwalSewaSepakat,
                                                tglAkhirSewaSepakat: a.negosiasi?.tglAkhirSewaSepakat,
                                                targetNegoMin: a.negosiasi?.targetNegoMin,
                                                targetNegoMax: a.negosiasi?.targetNegoMax,
                                                targetPph: a.negosiasi?.targetPph,
                                                targetPbb: a.negosiasi?.targetPbb,
                                                targetNotaris: a.negosiasi?.targetNotaris,
                                                alasanNegoUlang: actionReason.trim(),
                                                dimintaOleh: `${role === "staff_mkt" ? "Staff MKT" : "Marketing"} (${user?.name || "Marketing"})`,
                                                negoNama: finalNegoNama,
                                                negoJabatan: finalNegoJabatan,
                                              };

                                              const updatedNego = {
                                                ...a.negosiasi,
                                                negoOleh: finalNegoOleh,
                                                negoJabatan: finalNegoJabatan,
                                                negoNama: finalNegoNama,
                                                negosiator: finalNegoNama,
                                                negoKontak: finalNegoKontak,
                                                suratPenugasanUploaded: false,
                                                hasilNegosiasiUploaded: false,
                                                alasanNegoUlangTerakhir: actionReason.trim(),
                                                catatanNegoMkt: actionReason.trim(),
                                                riwayat: [...riwayatLama, itemRiwayat],
                                                targetNegoMin: minNegoNum,
                                                targetNegoMax: maxNegoNum,
                                                targetPph: targetPph || undefined,
                                                targetPbb: targetPbb || undefined,
                                                targetNotaris: targetNotaris || undefined
                                              };

                                              const newDokTahap = { ...(a.dokumenTahap || {}) };
                                              delete newDokTahap["SPN"];

                                              onAction && onAction(a.id, "updateAjuan", {
                                                pendingDiren: false,
                                                pendingKabag: false,
                                                currentStage: 4,
                                                negosiasi: updatedNego,
                                                dokumenTahap: newDokTahap,
                                                catatanKabagRevisi: undefined,
                                                stageLog: [
                                                  ...(a.stageLog || []),
                                                  {
                                                    fromStage: 4,
                                                    toStage: 4,
                                                    date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                    movedBy: `${user?.name || "Marketing"} (${role === "staff_mkt" ? "Staff MKT" : "Marketing"})`,
                                                    note: `Membuka formulir Tahap 4 untuk upload berkas SPN baru negosiasi ulang. Instruksi: ${actionReason.trim()}`
                                                  }
                                                ]
                                              });

                                              setUploaded(prev => ({ ...prev, SPN: [] }));
                                              setCatatan(actionReason.trim());
                                              setNegoNama(finalNegoNama);
                                              setNegoJabatan(finalNegoJabatan);
                                              setNegoOleh(finalNegoOleh);
                                              setIsNegoUlangOpen(false);
                                              showToast("Target nego ulang disimpan. Silakan unggah SPN baru di formulir Tahap 4.");
                                            }}
                                            className="px-3.5 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                          >
                                            Siapkan di Form Tahap 4
                                          </button>
                                        )}

                                        {/* Button 2: Direct submission */}
                                        {role === "staff_mkt" ? (
                                          <button
                                            type="button"
                                            disabled={!actionReason.trim() || (negoUlangMode === "ganti" && !negoNama)}
                                            onClick={() => {
                                              const minNegoNum = targetNegoMin ? Number(targetNegoMin.replace(/[^0-9]/g, "")) : undefined;
                                              const maxNegoNum = targetNegoMax ? Number(targetNegoMax.replace(/[^0-9]/g, "")) : undefined;
                                              if (minNegoNum && maxNegoNum && maxNegoNum < minNegoNum) {
                                                showToast("Range Nego Tertinggi tidak boleh lebih rendah dari batas bawah.");
                                                return;
                                              }

                                              const finalNegoJabatan = negoUlangMode === "sama" ? (a.negosiasi?.negoJabatan || negoJabatan) : negoJabatan;
                                              const finalNegoNama = negoUlangMode === "sama" ? (a.negosiasi?.negoNama || negoNama) : negoNama;
                                              const finalNegoOleh = negoUlangMode === "sama" ? (a.negosiasi?.negoOleh || negoOleh) : negoOleh;
                                              const finalNegoKontak = negoUlangMode === "sama" ? (a.negosiasi?.negoKontak || negoKontak) : (negoKontak || "");

                                              onAction && onAction(a.id, "updateAjuan", {
                                                pendingDiren: false,
                                                pendingKabag: true,
                                                currentStage: 4,
                                                catatanKabagRevisi: undefined,
                                                staffUploadInfo: {
                                                  by: user?.name || "Staff MKT",
                                                  tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                  stage: 4,
                                                  catatan: actionReason.trim(),
                                                  files: spnNegoUlangFiles.length > 0 ? { SPN: spnNegoUlangFiles } : {},
                                                  targetDesc: "Rekomendasi Negosiasi Ulang",
                                                  rekomendasi: "nego_ulang",
                                                  rekomendasiNegoUlang: {
                                                    alasan: actionReason.trim(),
                                                    minNegoNum,
                                                    maxNegoNum,
                                                    targetPph: targetPph || undefined,
                                                    targetPbb: targetPbb || undefined,
                                                    targetNotaris: targetNotaris || undefined,
                                                    negoNama: finalNegoNama,
                                                    negoJabatan: finalNegoJabatan,
                                                    negoOleh: finalNegoOleh,
                                                    negoKontak: finalNegoKontak,
                                                    spnFiles: spnNegoUlangFiles
                                                  }
                                                },
                                                stageLog: [
                                                  ...(a.stageLog || []),
                                                  {
                                                    fromStage: 4,
                                                    toStage: 4,
                                                    date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                    movedBy: `Staff MKT (${user?.name || "Staff MKT"})`,
                                                    note: `Staff MKT (${user?.name || "Staff MKT"}) mengajukan rekomendasi Nego Ulang ke Kabag MKT.${minNegoNum || maxNegoNum ? ` Target: Rp ${(minNegoNum || 0).toLocaleString('id-ID')} s/d Rp ${(maxNegoNum || 0).toLocaleString('id-ID')}.` : ""} Catatan: ${actionReason.trim()}`
                                                  }
                                                ]
                                              });

                                              onNotifMkt(`[${a.id}] Staff MKT (${user?.name || "Staff MKT"}) mengajukan rekomendasi Nego Ulang ke Kabag MKT.`);
                                              showToast("Rekomendasi Nego Ulang diajukan ke Kabag MKT untuk direview.");
                                              setIsNegoUlangOpen(false);
                                              onClose();
                                            }}
                                            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                                          >
                                            <Send size={13} /> Ajukan Rekomendasi Nego Ulang ke Kabag MKT
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            disabled={!actionReason.trim() || (negoUlangMode === "ganti" && !negoNama)}
                                            onClick={() => {
                                              const minNegoNum = targetNegoMin ? Number(targetNegoMin.replace(/[^0-9]/g, "")) : undefined;
                                              const maxNegoNum = targetNegoMax ? Number(targetNegoMax.replace(/[^0-9]/g, "")) : undefined;
                                              if (minNegoNum && maxNegoNum && maxNegoNum < minNegoNum) {
                                                showToast("Range Nego Tertinggi tidak boleh lebih rendah dari batas bawah.");
                                                return;
                                              }

                                              const finalNegoJabatan = negoUlangMode === "sama" ? (a.negosiasi?.negoJabatan || negoJabatan) : negoJabatan;
                                              const finalNegoNama = negoUlangMode === "sama" ? (a.negosiasi?.negoNama || negoNama) : negoNama;
                                              const finalNegoOleh = negoUlangMode === "sama" ? (a.negosiasi?.negoOleh || negoOleh) : negoOleh;
                                              const finalNegoKontak = negoUlangMode === "sama" ? (a.negosiasi?.negoKontak || negoKontak) : (negoKontak || "");

                                              const riwayatLama = a.negosiasi?.riwayat || [];
                                              const itemRiwayat: RiwayatNegoItem = {
                                                id: `rn-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                                                tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                hargaNegosiasi: a.negosiasi?.hargaNegosiasi,
                                                kesepakatanPph: a.negosiasi?.kesepakatanPph,
                                                kesepakatanPbb: a.negosiasi?.kesepakatanPbb,
                                                kesepakatanNotaris: a.negosiasi?.kesepakatanNotaris,
                                                masaSewaNego: a.negosiasi?.masaSewaNego,
                                                tglAwalSewaSepakat: a.negosiasi?.tglAwalSewaSepakat,
                                                tglAkhirSewaSepakat: a.negosiasi?.tglAkhirSewaSepakat,
                                                targetNegoMin: a.negosiasi?.targetNegoMin,
                                                targetNegoMax: a.negosiasi?.targetNegoMax,
                                                targetPph: a.negosiasi?.targetPph,
                                                targetPbb: a.negosiasi?.targetPbb,
                                                targetNotaris: a.negosiasi?.targetNotaris,
                                                alasanNegoUlang: actionReason.trim(),
                                                dimintaOleh: `${role === "manajer" ? "Manajer Marketing" : "Kabag MKT"} (${user?.name || "Marketing"})`,
                                                negoNama: finalNegoNama,
                                                negoJabatan: finalNegoJabatan,
                                              };

                                              const hasSPN = spnNegoUlangFiles.length > 0;

                                              const updatedNego = {
                                                ...a.negosiasi,
                                                negoOleh: finalNegoOleh,
                                                negoJabatan: finalNegoJabatan,
                                                negoNama: finalNegoNama,
                                                negosiator: finalNegoNama,
                                                negoKontak: finalNegoKontak,
                                                suratPenugasanUploaded: true,
                                                hasilNegosiasiUploaded: false,
                                                alasanNegoUlangTerakhir: actionReason.trim(),
                                                catatanNegoMkt: actionReason.trim(),
                                                riwayat: [...riwayatLama, itemRiwayat],
                                                targetNegoMin: minNegoNum,
                                                targetNegoMax: maxNegoNum,
                                                targetPph: targetPph || undefined,
                                                targetPbb: targetPbb || undefined,
                                                targetNotaris: targetNotaris || undefined
                                              };

                                              const newDokTahap = {
                                                ...(a.dokumenTahap || {}),
                                                ...(hasSPN ? { SPN: spnNegoUlangFiles } : {})
                                              };

                                              onAction && onAction(a.id, "updateAjuan", {
                                                pendingDiren: false,
                                                pendingKabag: false,
                                                currentStage: 4,
                                                negosiasi: updatedNego,
                                                dokumenTahap: newDokTahap,
                                                catatanKabagRevisi: undefined,
                                                stageLog: [
                                                  ...(a.stageLog || []),
                                                  {
                                                    fromStage: 4,
                                                    toStage: 4,
                                                    date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                                    movedBy: `${user?.name || "Marketing"} (${role === "manajer" ? "MM" : "Kabag MKT"})`,
                                                    note: `Marketing menolak hasil negosiasi & mengirimkan perintah nego ulang${hasSPN ? " serta SPN baru" : ""} ke Cabang. Catatan: ${actionReason.trim()}`
                                                  }
                                                ]
                                              });

                                              onNotifMkt(`[${a.id}] Hasil negosiasi ditolak oleh Marketing. Perintah nego ulang${hasSPN ? " dan SPN baru" : ""} telah dikirimkan ke Cabang.`);
                                              showToast(`Perintah nego ulang${hasSPN ? " dan SPN baru" : ""} berhasil dikirim ke Cabang.`);
                                              setIsNegoUlangOpen(false);
                                              onClose();
                                            }}
                                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                                          >
                                            <Send size={13} /> Kirim Perintah Nego Ulang ke Cabang
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          }
                        }

                        // Fallback/view only for other roles
                        return (
                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-800 space-y-2">
                            <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 flex justify-between items-center">
                              <span>Detail Pelaksanaan Negosiasi</span>
                              <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-sm font-semibold">Stage 4</span>
                            </div>
                            <p className="text-[11px] text-slate-600">
                              Proses negosiasi sedang berjalan.
                            </p>
                            <div className="text-[11px] text-slate-700">
                              <div>Penanggung jawab Negosiasi: <span className="font-bold text-slate-900">{a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}</span></div>
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </>
                ) : null}

                    {/* GENERAL STAGE UI (Stage 3, 5, 6, 7, 8, 9, 10, etc.) */}
                    {a.currentStage !== 4 && (
                      <>
                        {/* CUSTOM VIEW FOR STAGE 5: PERSETUJUAN DIREN */}
                        {a.currentStage === 5 ? (
                          <div className="space-y-3">
                            {/* Card: Hasil Kesepakatan Negosiasi Terakhir (Telah Di-ACC Marketing) */}
                            <div className="border border-emerald-300/80 bg-white rounded-xl p-3 space-y-2.5 shadow-2xs">
                              <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                                <div className="flex items-center gap-2">
                                  <div className="p-1.5 bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                                    <Handshake size={15} />
                                  </div>
                                  <div>
                                    <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm">
                                      Hasil Kesepakatan Negosiasi (Telah Di-ACC Marketing)
                                    </h4>
                                    <p className="text-[10px] text-slate-500 font-medium">
                                      Data kesepakatan final yang diajukan untuk disetujui (ACC) oleh Diren / Marketing
                                    </p>
                                  </div>
                                </div>
                                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                                  Menunggu Persetujuan Diren
                                </span>
                              </div>

                              {/* Grid Data Kesepakatan Compact */}
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                                {/* 1. Harga Sewa */}
                                <div className="bg-emerald-50/50 border border-emerald-200/70 rounded-lg p-2.5 space-y-0.5">
                                  <span className="text-[9px] font-bold text-emerald-900 uppercase tracking-wider block">
                                    Harga Sewa Disepakati
                                  </span>
                                  <div className="text-sm font-extrabold text-emerald-700">
                                    Rp {(a.negosiasi?.hargaNegosiasi || a.hargaSewaTahunan || 0).toLocaleString("id-ID")}
                                    <span className="text-[10px] font-semibold text-emerald-600"> / thn</span>
                                  </div>
                                  <div className="text-[9px] text-slate-500 font-medium">
                                    Total: <strong className="text-slate-700">Rp {(((a.negosiasi?.hargaNegosiasi || a.hargaSewaTahunan || 0) * (a.negosiasi?.masaSewaNego || a.masaSewa || 1))).toLocaleString("id-ID")}</strong> ({a.negosiasi?.masaSewaNego || a.masaSewa || 1} Thn)
                                  </div>
                                </div>

                                {/* 2. Masa Sewa & Periode */}
                                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-0.5">
                                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                                    Masa Sewa &amp; Periode
                                  </span>
                                  <div className="text-xs font-extrabold text-slate-800">
                                    {a.negosiasi?.masaSewaNego || a.masaSewa || 1} Tahun
                                  </div>
                                  <div className="text-[9px] text-slate-600 font-medium">
                                    {a.negosiasi?.tglAwalSewaSepakat || a.tglAwalUsulan || "—"} s/d {a.negosiasi?.tglAkhirSewaSepakat || a.tglAkhirUsulan || "—"}
                                  </div>
                                </div>

                                {/* 3. Pajak PPh & PBB */}
                                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-0.5">
                                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                                    Kesepakatan Pajak
                                  </span>
                                  <div className="text-[11px] font-semibold text-slate-800">
                                    PPh: {a.negosiasi?.kesepakatanPph || "—"}
                                  </div>
                                  <div className="text-[11px] font-semibold text-slate-800">
                                    PBB: {a.negosiasi?.kesepakatanPbb || "—"}
                                  </div>
                                </div>

                                {/* 4. Biaya Notaris */}
                                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-0.5">
                                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                                    Biaya Notaris
                                  </span>
                                  <div className="text-[11px] font-semibold text-slate-800">
                                    {a.negosiasi?.kesepakatanNotaris || "—"}
                                  </div>
                                </div>

                                {/* 5. Negosiator */}
                                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-0.5">
                                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                                    Penanggung Jawab Negosiasi
                                  </span>
                                  <div className="text-[11px] font-semibold text-slate-800 truncate">
                                    {a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}
                                  </div>
                                </div>

                                {/* 6. Dokumen Negosiasi */}
                                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between">
                                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                                    Dokumen Negosiasi
                                  </span>
                                  <div className="flex flex-wrap gap-1 pt-0.5">
                                    {(a.dokumenTahap?.["SPN"] || a.negosiasi?.suratPenugasanUploaded) && (
                                      <button
                                        type="button"
                                        onClick={() => setPreviewDocModal({
                                          code: "SPN",
                                          isAttached: true,
                                          title: "Surat Penugasan Negosiasi (SPN)",
                                          fileName: a.dokumenTahap?.["SPN"] || "SPN_Negosiasi.pdf"
                                        })}
                                        className="px-1.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded font-bold text-[9px] hover:bg-blue-100 transition-colors cursor-pointer flex items-center gap-1"
                                      >
                                        <FileText size={9} /> SPN
                                      </button>
                                    )}
                                    {(a.dokumenTahap?.["SPK"] || a.dokumenTahap?.["BA_NEGO"] || a.negosiasi?.hasilNegosiasiUploaded) && (
                                      <button
                                        type="button"
                                        onClick={() => setPreviewDocModal({
                                          code: "SPK",
                                          isAttached: true,
                                          title: "Surat Hasil Kesepakatan Negosiasi",
                                          fileName: a.dokumenTahap?.["SPK"] || a.dokumenTahap?.["BA_NEGO"] || "Hasil_Negosiasi.pdf"
                                        })}
                                        className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-bold text-[9px] hover:bg-emerald-100 transition-colors cursor-pointer flex items-center gap-1"
                                      >
                                        <FileText size={9} /> Hasil Nego
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Accordion: Riwayat Negosiasi Sebelumnya (Default Collapsed) */}
                            {((a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0) || a.negosiasi?.hargaNegosiasi) && (
                              <div className="border border-slate-200 rounded-xl bg-slate-50/80 overflow-hidden shadow-2xs">
                                <button
                                  type="button"
                                  onClick={() => setIsRiwayatStage5Open(!isRiwayatStage5Open)}
                                  className="w-full flex items-center justify-between p-3.5 hover:bg-slate-100/80 transition-colors text-left cursor-pointer"
                                >
                                  <div className="flex items-center gap-2">
                                    <History size={14} className="text-slate-500 shrink-0" />
                                    <span className="font-bold text-slate-800 text-xs">
                                      Riwayat Negosiasi ({a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0 ? `${a.negosiasi.riwayat.length} Putaran Sebelumnya` : "Putaran Negosiasi"})
                                    </span>
                                    <span className="text-[10px] text-slate-600 font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                                      History
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                                    <span>{isRiwayatStage5Open ? "Tutup Riwayat" : "Lihat Riwayat"}</span>
                                    {isRiwayatStage5Open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                  </div>
                                </button>

                                {isRiwayatStage5Open && (
                                  <div className="p-3.5 pt-0 border-t border-slate-200 space-y-2.5 mt-2.5">
                                    {a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0 ? (
                                      a.negosiasi.riwayat.map((item, idx) => (
                                        <div key={`rn-s5-acc-${item.id || idx}-${idx}`} className="bg-white border border-slate-200 rounded-xl p-3 text-xs space-y-2 shadow-2xs">
                                          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                                            <span className="font-bold text-slate-700 text-[11px] bg-slate-100 px-2 py-0.5 rounded-md">
                                              Putaran #{idx + 1} {item.tgl ? `· ${item.tgl}` : ""}
                                            </span>
                                            <span className="text-[10px] text-slate-500">
                                              Negosiator: <strong className="text-slate-700">{item.negoJabatan || ""} {item.negoNama ? `- ${item.negoNama}` : ""}</strong>
                                            </span>
                                          </div>
                                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                                            <div>
                                              <span className="text-slate-400 text-[10px] block font-medium">Harga Diajukan</span>
                                              <span className="font-bold text-slate-800">
                                                Rp {item.hargaNegosiasi?.toLocaleString("id-ID") || "0"} / thn
                                              </span>
                                            </div>
                                            <div>
                                              <span className="text-slate-400 text-[10px] block font-medium">Masa Sewa</span>
                                              <span className="font-bold text-slate-800">{item.masaSewaNego ? `${item.masaSewaNego} Thn` : "—"}</span>
                                            </div>
                                            <div>
                                              <span className="text-slate-400 text-[10px] block font-medium">Pajak</span>
                                              <span className="font-semibold text-slate-700">PPh: {item.kesepakatanPph || "—"} · PBB: {item.kesepakatanPbb || "—"}</span>
                                            </div>
                                            <div>
                                              <span className="text-slate-400 text-[10px] block font-medium">Notaris</span>
                                              <span className="font-semibold text-slate-700">{item.kesepakatanNotaris || "—"}</span>
                                            </div>
                                          </div>
                                          {item.alasanNegoUlang && (
                                            <div className="bg-red-50/60 border border-red-200/60 rounded-md p-2 text-[10px] text-red-900 leading-relaxed">
                                              <span className="font-bold text-red-950">Catatan Marketing (Ditolak): </span>
                                              "{item.alasanNegoUlang}"
                                            </div>
                                          )}
                                        </div>
                                      ))
                                    ) : (
                                      <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-600">
                                        Negosiasi berhasil disepakati pada putaran pertama tanpa penolakan nego ulang.
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ) : a.currentStage === 7 ? (
                          <div className="space-y-4 bg-white border border-slate-200 rounded-xl p-4">
                            <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                              <span>Tahap 7 — Pembuatan Draft Akta</span>
                              <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-md">
                                {role === "cabang" ? "Wewenang Cabang" : "Wewenang Marketing Pusat"}
                              </span>
                            </div>

                            {/* History of Draft Akta versions grouped by Cabang vs Marketing */}
                            {a.draftAktaRiwayat && a.draftAktaRiwayat.length > 0 && (
                              <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
                                <div className="text-[11px] font-bold text-slate-700">Perbandingan / Riwayat Draft Akta:</div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {/* Cabang drafts */}
                                  <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-slate-200">
                                    <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-1">Draft Akta Hasil Cabang</div>
                                    {(a.draftAktaRiwayat || []).filter(i => i.uploader === "cabang").length === 0 ? (
                                      <div className="text-[10px] text-slate-400 italic">Belum ada draft dari Cabang</div>
                                    ) : (
                                      (a.draftAktaRiwayat || []).filter(i => i.uploader === "cabang").map((item, idx) => (
                                        <div key={`dac-${item.version || idx}-${idx}`} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                                          <div className="flex items-center gap-1.5 truncate">
                                            <FileText size={12} className="text-blue-600 shrink-0" />
                                            <span className="font-bold truncate">v.{item.version} ({item.fileName})</span>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => setPreviewDocModal({ code: "DA", isAttached: true, title: `Draft Akta v.${item.version} (Cabang)`, fileName: item.fileName })}
                                            className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded font-bold text-[10px] hover:bg-blue-100 shrink-0 cursor-pointer"
                                          >
                                            Lihat
                                          </button>
                                        </div>
                                      ))
                                    )}
                                  </div>

                                  {/* Marketing drafts */}
                                  <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-slate-200">
                                    <div className="text-[10px] font-bold text-purple-700 uppercase tracking-wider mb-1">Draft Akta Hasil Marketing Pusat</div>
                                    {(a.draftAktaRiwayat || []).filter(i => i.uploader === "marketing").length === 0 ? (
                                      <div className="text-[10px] text-slate-400 italic">Belum ada draft dari Marketing Pusat</div>
                                    ) : (
                                      (a.draftAktaRiwayat || []).filter(i => i.uploader === "marketing").map((item, idx) => (
                                        <div key={`dam-${item.version || idx}-${idx}`} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                                          <div className="flex items-center gap-1.5 truncate">
                                            <FileText size={12} className="text-purple-600 shrink-0" />
                                            <span className="font-bold truncate">v.{item.version} ({item.fileName})</span>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => setPreviewDocModal({ code: "DA", isAttached: true, title: `Draft Akta v.${item.version} (Marketing Pusat)`, fileName: item.fileName })}
                                            className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded font-bold text-[10px] hover:bg-purple-100 shrink-0 cursor-pointer"
                                          >
                                            Lihat
                                          </button>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Upload / Replace Draft Akta */}
                            {(role === "marketing" || role === "staff_mkt" || !a.draftAktaMktUploaded || (role === "cabang" && a.draftAktaMktUploaded && showCabangRejectUpload)) && (
                              <div className="space-y-2">
                                <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
                                  <span>{role === "cabang" ? "Upload / Perbarui Draft Akta (Opsional jika ingin revisi):" : "Upload Draft Akta Revisi / Catatan:"}</span>
                                  {role === "cabang" && a.draftAktaMktUploaded && (
                                    <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                      Cabang tidak wajib upload jika setuju (bisa langsung ACC di bawah)
                                    </span>
                                  )}
                                </div>
                                {docs.map((doc) => (
                                  <MultiFileStageUpload
                                    key={doc.code}
                                    doc={doc}
                                    uploadedFiles={uploaded[doc.code] || []}
                                    isMyTurn={isMyTurn}
                                    role={role}
                                    onUpload={handleMultiUpload}
                                    onRemoveFile={handleRemoveStageFile}
                                    onPreview={(code, fn) => {
                                      setPreviewDocModal({
                                        code,
                                        isAttached: true,
                                        title: doc.label,
                                        fileName: fn
                                      });
                                    }}
                                    accept=".pdf,.doc,.docx"
                                  />
                                ))}
                              </div>
                            )}

                          </div>
                        ) : role === "cabang" && a.currentStage === 3 ? (
                          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-2.5 rounded-xl">
                            <Clock size={15} className="text-amber-600 shrink-0" />
                            <span>Menunggu Proses Tahap 3 (PPT Pembahasan)</span>
                          </div>
                        ) : role === "manajer" && a.currentStage === 3 && !a.pendingMM ? (
                          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-2.5 rounded-xl">
                            <Clock size={15} className="text-amber-600 shrink-0" />
                            <span>Menunggu Review PPT Pembahasan oleh Kepala Bagian MKT Gedung</span>
                          </div>
                        ) : (
                          <>
                            {/* View for MM */}
                            {isManajerMM &&
                              (a.dokumenPPT || [`PPT_Pembahasan_${a.id}.pptx`]).map((fn, i) => (
                                <div
                                  key={i}
                                  className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-3"
                                >
                                  <div className="flex items-center gap-2.5">
                                    <FileText size={16} className="text-orange-500" />
                                    <div>
                                      <div className="font-bold text-slate-800 text-xs">PPT Pembahasan Gedung</div>
                                      <div className="text-[10px] text-teal-600 font-medium">{fn}</div>
                                    </div>
                                  </div>
                                  <button
                                    onClick={onG01}
                                    className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 flex items-center gap-1 text-xs cursor-pointer"
                                  >
                                    <Eye size={12} /> Lihat
                                  </button>
                                </div>
                              ))}

                            {/* Penutupan Stage 10/11 Received Marketing Documents Box */}
                            {a.jenis === "Penutupan" && (a.currentStage === 10 || a.currentStage === 11) && (
                              <div className="bg-sky-50/90 border border-sky-200 rounded-xl p-3.5 space-y-2 mb-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2 font-bold text-sky-950 text-xs">
                                    <FileCheck size={16} className="text-sky-600 shrink-0" />
                                    <span>Berkas Dokumen Keputusan Marketing ({role === "cabang" ? "Surat ACC & Surat Informasi" : "Surat ACC, Informasi, SIP, Pajak & SK Diren"})</span>
                                  </div>
                                  <span className="text-[10px] bg-sky-200/80 text-sky-900 font-extrabold px-2 py-0.5 rounded-full">
                                    File Diterima Cabang
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                                  {[
                                    { code: "SACC", label: "Surat ACC" },
                                    { code: "SINF", label: "Surat Informasi" },
                                    { code: "SIP", label: "Surat Izin Prinsip (Arsip Internal)", internalOnly: true },
                                    { code: "HP", label: "Hitungan Pajak (Arsip Internal)", internalOnly: true },
                                    { code: "SKD", label: "SK Diren (Dapat Menyusul)", internalOnly: true }
                                  ]
                                  .filter(d => role !== "cabang" || !d.internalOnly)
                                  .map((d) => {
                                    const rawFn = a.dokumenTahap?.[d.code];
                                    const fn = Array.isArray(rawFn) ? rawFn[0] : (rawFn || (d.code === "SKD" ? "Belum ada file SK Diren (Dapat Menyusul)" : `${d.code}_${a.id}.pdf`));
                                    const isNotUploaded = fn.includes("Belum ada file");
                                    return (
                                      <div key={d.code} className="flex items-center justify-between bg-white border border-sky-100 rounded-lg p-2 text-[11px] shadow-2xs">
                                        <span className="font-semibold text-slate-700 truncate">{d.label}</span>
                                        {isNotUploaded ? (
                                          <span className="text-slate-400 italic text-[10px]">Belum Diunggah</span>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setPreviewDocModal({
                                                code: d.code,
                                                isAttached: true,
                                                title: d.label,
                                                fileName: fn
                                              });
                                            }}
                                            className="text-sky-700 font-bold hover:underline flex items-center gap-1 cursor-pointer shrink-0 ml-2 text-[11px]"
                                          >
                                            <Eye size={12} /> Lihat
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                                <div className="pt-2 flex items-center justify-between border-t border-sky-200/50">
                                  <div className="text-[11px] text-sky-900 font-medium italic">
                                    Cabang dapat meninjau seluruh dokumen di atas sebelum melanjutkan ke pengembalian gedung.
                                  </div>
                                  {a.fileDiterimaCabang ? (
                                    <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-lg border border-emerald-300 shrink-0 shadow-2xs">
                                      <CheckCircle2 size={14} className="text-emerald-600" />
                                      <span>Sudah Dikonfirmasi Diterima</span>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (onAction) {
                                          onAction(a.id, "updateAjuan", { fileDiterimaCabang: true, tglFileDiterima: TODAY });
                                        }
                                        showToast && showToast("File telah dikonfirmasi diterima & dibaca oleh Cabang.");
                                      }}
                                      className="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-lg flex items-center gap-1 shadow-2xs transition-colors cursor-pointer shrink-0"
                                    >
                                      <Check size={13} /> OK (Tanda File Diterima)
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Standard Document upload row */}
                            {!isManajerMM && role !== "manajer" && docs && docs.length > 0 &&
                              docs.map((doc) => {
                                const acceptExts =
                                  doc.code === "SIP" || doc.code === "SACC" || doc.code === "SINF" || doc.code === "SKD"
                                    ? ".pdf,.doc,.docx"
                                    : doc.code === "HP"
                                    ? ".pdf,.doc,.docx,.xls,.xlsx"
                                    : doc.code === "PPT"
                                    ? ".ppt,.pptx"
                                    : ".ppt,.pptx,.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx";

                                return (
                                  <MultiFileStageUpload
                                    key={doc.code}
                                    doc={doc}
                                    uploadedFiles={uploaded[doc.code] || []}
                                    isMyTurn={isMyTurn}
                                    role={role}
                                    onUpload={handleMultiUpload}
                                    onRemoveFile={handleRemoveStageFile}
                                    onPreview={(code, fn) => {
                                      setPreviewDocModal({
                                        code,
                                        isAttached: true,
                                        title: doc.label,
                                        fileName: fn
                                      });
                                    }}
                                    accept={acceptExts}
                                  />
                                );
                              })}
                          </>
                        )}
                      </>
                    )}
                  </div>

                  {/* Catatan Input for MM / Marketing */}
                  {(isMyTurn || isManajerMM) && a.currentStage !== 4 && a.currentStage !== 5 && (
                    <textarea
                      value={catatan}
                      onChange={(e) => setCatatan(e.target.value)}
                      placeholder="Catatan / masukan tambahan (opsional)..."
                      rows={2}
                      className="w-full border border-slate-300 rounded-xl p-3 bg-white focus:ring-2 focus:ring-orange-400/30 text-xs font-medium"
                    />
                  )}

                  {/* Action buttons in active slot for Stage 3 */}
                  {isMyTurn && a.currentStage === 3 && (
                    <>
                      {a.pendingKabag ? (
                        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-3 w-full">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 font-extrabold text-amber-950 text-xs">
                              <Clock size={16} className="text-amber-600 shrink-0" />
                              <span>Review PPT Pembahasan dari Staff MKT Gedung</span>
                            </div>
                            <span className="text-[10px] bg-amber-200 text-amber-900 font-extrabold px-2.5 py-0.5 rounded-full">
                              Wewenang Kabag MKT Gedung
                            </span>
                          </div>
                          <p className="text-xs text-amber-900 font-medium leading-relaxed">
                            PPT Pembahasan telah siap untuk ditinjau, dikembalikan untuk revisi, ditolak, atau disetujui (ACC).
                          </p>
                          {role === "marketing" ? (
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200">
                              <button
                                type="button"
                                onClick={() => setMintaRevisiKabagModalOpen(true)}
                                className="px-3.5 py-2 bg-white border border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <RotateCcw size={13} /> Kembalikan ke Staff MKT
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPendingAction({ type: "tolak" });
                                  setActionReason("");
                                  setActionReasonError(false);
                                }}
                                className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                              >
                                <X size={13} /> Tolak (Ajuan Selesai)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onAction && onAction(a.id, "accKabag", { catatan });
                                  onClose();
                                }}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <Check size={14} /> ACC &amp; Teruskan ke MM
                              </button>
                            </div>
                          ) : (
                            <div className="text-[11px] text-amber-800 font-semibold italic">
                              Menunggu review dan keputusan dari Kepala Bagian MKT Gedung sebelum diteruskan ke MM.
                            </div>
                          )}
                        </div>
                      ) : (
                        role === "marketing" ? (
                          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 w-full space-y-3">
                            <div className="flex items-start gap-2.5">
                              <Clock className="text-amber-600 shrink-0 mt-0.5" size={18} />
                              <div className="space-y-1">
                                <p className="text-xs text-amber-950 font-bold">
                                  Menunggu Unggahan PPT Pembahasan dari Staff MKT Gedung
                                </p>
                                <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
                                  Secara alur standar, sistem menunggu Staff MKT Gedung untuk menyiapkan &amp; mengunggah PPT Pembahasan sebelum Anda review/ACC. Namun, Anda sebagai Kabag MKT juga dapat langsung mengunggah file PPT di atas dan mengajukannya sendiri ke Manajer Marketing (MM).
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-amber-200/80">
                              <button
                                type="button"
                                onClick={handleSaveDraftStage}
                                className="px-3.5 py-2 bg-white border border-amber-300 text-amber-900 hover:bg-amber-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                              >
                                <FileCheck size={13} /> Simpan Draft
                              </button>
                              <button
                                type="button"
                                onClick={() => onAction && onAction(a.id, "openKembalikanModal")}
                                className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 text-xs transition-colors cursor-pointer"
                              >
                                Kembalikan ke Cabang
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onAction && onAction(a.id, "lanjutkan", { catatan, uploaded });
                                  onClose();
                                }}
                                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-xs text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                              >
                                <Check size={14} /> {role === "manajer" ? "Upload & ACC Langsung ke Tahap 4 (Bypass MM)" : "Upload Sendiri & Ajukan ke MM"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2 pt-2 border-t border-orange-200/40">
                            <button
                              type="button"
                              onClick={handleSaveDraftStage}
                              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                            >
                              <FileCheck size={13} /> Simpan Draft
                            </button>
                            <button
                              type="button"
                              onClick={() => onAction && onAction(a.id, "openKembalikanModal")}
                              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 text-xs transition-colors cursor-pointer"
                            >
                              Kembalikan ke Cabang
                            </button>
                            <button
                              type="button"
                              onClick={() => onAction && onAction(a.id, "lanjutkan", { catatan, uploaded })}
                              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-xs text-xs transition-colors cursor-pointer"
                            >
                              Ajukan ke Kabag MKT Gedung
                            </button>
                          </div>
                        )
                      )}
                    </>
                  )}

                  {/* Action buttons & info for Stage 5 (Persetujuan Diren) */}
                  {a.currentStage === 5 && (
                    <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 space-y-3 mt-3 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-extrabold text-amber-950 text-xs">
                          <Clock size={16} className="text-amber-600 shrink-0" />
                          <span>Tahap 5 — Persetujuan Diren</span>
                        </div>
                        <span className="text-[10px] bg-amber-200/80 text-amber-900 font-extrabold px-2.5 py-0.5 rounded-full">
                          Wewenang Kabag MKT / Manajer
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-900 leading-relaxed font-medium">
                        Menunggu keputusan persetujuan hasil negosiasi.
                      </p>
                      {(role === "marketing" || role === "manajer" || role === "diren") && onAction ? (
                        <div className="space-y-3 pt-2 border-t border-amber-200/70">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-amber-950 flex items-center justify-between">
                              <span>Catatan Diren / Marketing (Opsional):</span>
                            </label>
                            <textarea
                              value={catatanDirenInput}
                              onChange={(e) => setCatatanDirenInput(e.target.value)}
                              placeholder="Masukkan catatan / arahan persetujuan Diren (opsional)..."
                              rows={2}
                              className="w-full text-xs p-2.5 border border-amber-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-400 bg-white"
                            />
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onAction(a.id, "openKembalikanModal");
                                onClose();
                              }}
                              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <RotateCcw size={14} className="text-slate-500" /> Kembalikan Tahap
                            </button>
                            <button
                              type="button"
                              onClick={() => setDirenTolakModalOpen(true)}
                              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                            >
                              <X size={14} className="text-red-600" /> Tolak Diren
                            </button>
                            {(role === "marketing" || role === "manajer" || role === "diren") && (
                              <button
                                type="button"
                                onClick={() => {
                                  onAction(a.id, "accDiren", { catatan: catatanDirenInput });
                                  onClose();
                                }}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <Check size={14} /> ACC Diren / Marketing (Lanjut ke Tahap 6)
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-[11px] text-amber-800 font-semibold bg-white/70 p-2.5 rounded-xl border border-amber-200/50">
                          Pengajuan sedang dalam proses persetujuan Diren / Kepala Bagian MKT Gedung.
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action buttons in active slot for Stage 6+ generic (excluding Stage 7) */}
                  {isMyTurn && a.currentStage > 5 && a.currentStage !== 7 && (
                    <>
                      {a.pendingKabag ? (
                        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-3 w-full">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 font-extrabold text-amber-950 text-xs">
                              <Clock size={16} className="text-amber-600 shrink-0" />
                              <span>Review Dokumen Tahap {a.currentStage} dari Staff MKT</span>
                            </div>
                            <span className="text-[10px] bg-amber-200 text-amber-900 font-extrabold px-2.5 py-0.5 rounded-full">
                              Wewenang Kabag MKT
                            </span>
                          </div>
                          <p className="text-xs text-amber-900 font-medium leading-relaxed">
                            Berkas pengajuan telah siap untuk ditinjau dan disetujui.
                          </p>
                          {role === "marketing" ? (
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200">
                              <button
                                type="button"
                                onClick={() => setMintaRevisiKabagModalOpen(true)}
                                className="px-3.5 py-2 bg-white border border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <RotateCcw size={13} /> Minta Revisi ke Staff MKT
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onAction && onAction(a.id, "accKabag", { catatan });
                                  onClose();
                                }}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <Check size={14} /> ACC &amp; Selesaikan Tahap
                              </button>
                            </div>
                          ) : (
                            <div className="text-[11px] text-amber-800 font-semibold italic">
                              Menunggu review dan persetujuan dari Kepala Bagian MKT Gedung.
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-orange-200/40">
                          <button
                            type="button"
                            onClick={handleSaveDraftStage}
                            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                          >
                            <FileCheck size={13} /> Simpan Draft
                          </button>
                          <button
                            onClick={() => {
                              const targetStage = a.currentStage - 1;
                              onAction && onAction(a.id, "updateAjuan", { currentStage: targetStage });
                              onAddKomentar(`[KEMBALIKAN] ${user.name} mengembalikan pengajuan ke Tahap ${targetStage}. Catatan: ${catatan || "—"}`);
                              showToast(`Pengajuan dikembalikan ke Tahap ${targetStage}.`);
                              onClose();
                            }}
                            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 text-xs transition-colors cursor-pointer"
                          >
                            Kembalikan Tahap
                          </button>
                          {role === "staff_mkt" ? (
                            <button
                              type="button"
                              onClick={() => {
                                onAction && onAction(a.id, "updateAjuan", {
                                  pendingKabag: true,
                                  catatanKabagRevisi: undefined,
                                  staffUploadInfo: {
                                    by: user.name,
                                    tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                    stage: a.currentStage,
                                    catatan: catatan.trim() || "-",
                                    files: uploaded,
                                    targetDesc: `Dokumen Tahap ${a.currentStage}`
                                  },
                                  dokumenTahap: { ...(a.dokumenTahap || {}), ...uploaded },
                                  stageLog: [
                                    ...(a.stageLog || []),
                                    {
                                      fromStage: a.currentStage,
                                      toStage: a.currentStage,
                                      date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                                      movedBy: user.name,
                                      note: `Staff MKT (${user.name}) mengunggah berkas Tahap ${a.currentStage} & mengajukan review ke Kabag MKT. Catatan: ${catatan.trim() || "-"}`
                                    }
                                  ]
                                });
                                onAddKomentar && onAddKomentar(`[TAHAP ${a.currentStage}] ${user.name} (Staff MKT) mengunggah berkas & mengajukan ke Kabag MKT untuk review.`);
                                onNotifMkt && onNotifMkt(`[${a.id}] Staff MKT (${user.name}) mengunggah berkas Tahap ${a.currentStage} dan mengajukan review ke Kabag MKT.`);
                                showToast(`Berkas Tahap ${a.currentStage} diajukan ke Kabag MKT untuk review.`);
                                onClose();
                              }}
                              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-xs text-xs transition-colors cursor-pointer"
                            >
                              Ajukan ke Kabag MKT
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                if (a.jenis === "Penutupan") {
                                  if (a.currentStage === 6) {
                                    const targetStage = 10;
                                    onLanjutkan(targetStage, catatan || `Penyelesaian Tahap 6 Penutupan oleh ${user.name} — berkas dikirim ke Cabang (Tahap 11a File Diterima).`);
                                    return;
                                  }
                                  if (a.currentStage === 10) {
                                    const hasDok = uploaded["DOK_BALIK"] || a.dokumenTahap?.["DOK_BALIK"];
                                    const hasBA = uploaded["BA_BALIK"] || a.dokumenTahap?.["BA_BALIK"];
                                    if (!hasDok && !hasBA) {
                                      showToast("Mohon upload Dokumentasi Gedung dikembalikan & Surat Berita Acara Pengembalian Gedung terlebih dahulu.");
                                      return;
                                    }
                                    const targetStage = 11;
                                    onLanjutkan(targetStage, catatan || `Penyelesaian Tahap 11a Penutupan — Cabang telah mengunggah dokumentasi gedung & berita acara. Pengajuan Penutupan Selesai (Tahap 11b).`);
                                    return;
                                  }
                                  if (a.currentStage === 11) {
                                    const targetStage = 12;
                                    onLanjutkan(targetStage, catatan || `Penyelesaian Tahap 11b Penutupan oleh ${user.name}.`);
                                    return;
                                  }
                                }
                                if (a.currentStage === 8) {
                                  const hasFttd = uploaded["FTTD"] || a.dokumenTahap?.["FTTD"];
                                  const hasDttd = uploaded["DTTD"] || a.dokumenTahap?.["DTTD"];
                                  if (!hasFttd && !hasDttd) {
                                    showToast("Mohon upload Foto Proses TTD atau Dokumen yang Sudah TTD terlebih dahulu.");
                                    return;
                                  }
                                }
                                if (a.currentStage === 10) {
                                  const hasAst = uploaded["AST"] || a.dokumenTahap?.["AST"];
                                  if (!hasAst) {
                                    showToast("Mohon upload file Akta Sewa Terbaru (AST) terlebih dahulu sebelum menyelesaikan tahap ini.");
                                    return;
                                  }
                                }
                                const targetStage = a.currentStage + 1;
                                onLanjutkan(targetStage, catatan || `Penyelesaian Tahap ${a.currentStage} oleh ${user.name}.`);
                              }}
                              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-xs text-xs transition-colors cursor-pointer"
                            >
                              {a.jenis === "Penutupan" && a.currentStage === 6
                                ? "Selesaikan & Lanjut ke Terima File (Tahap 11a)"
                                : a.jenis === "Penutupan" && a.currentStage === 10
                                ? "Upload & Selesaikan Pengembalian Gedung (Tahap 11b)"
                                : a.jenis === "Penutupan" && a.currentStage === 11
                                ? "Selesaikan & Tuntaskan Pengajuan (Selesai)"
                                : a.currentStage === 6
                                ? "Selesaikan & Lanjut ke Draft Akta (Tahap 7)"
                                : a.currentStage === 8
                                ? "Selesaikan & Lanjut ke Pembayaran (Tahap 9)"
                                : a.currentStage === 9
                                ? "Konfirmasi Bayar Selesai (Lanjut ke Tahap 10)"
                                : a.currentStage === 10
                                ? "Selesaikan & Tuntaskan Pengajuan (Tahap 10)"
                                : "Selesaikan & Lanjutkan"}
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {/* Stage 7 Action Buttons */}
                  {isMyTurn && a.currentStage === 7 && (
                    <div className="flex flex-col gap-3 pt-2 border-t border-orange-200/40">
                      {role === "cabang" && a.draftAktaMktUploaded ? (
                        <>
                          {!showCabangRejectUpload ? (
                            <div className="flex items-center justify-between">
                              <div className="text-[11px] text-amber-800 font-medium">
                                Marketing telah mengunggah Draft Akta. Silakan setujui atau tolak (jika ingin revisi).
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setShowCabangRejectUpload(true)}
                                  className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                                >
                                  <X size={14} /> Tolak (Revisi)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStage7Submit(true)}
                                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                                >
                                  <Check size={14} /> Setuju
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => setShowCabangRejectUpload(false)}
                                className="px-3 py-2 text-slate-500 hover:text-slate-700 font-medium text-xs cursor-pointer"
                              >
                                Kembali
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStage7Submit(false)}
                                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                              >
                                <Send size={14} /> Kirim Revisi
                              </button>
                            </div>
                          )}
                        </>
                      ) : a.pendingKabag ? (
                        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 font-extrabold text-amber-950 text-xs">
                              <Clock size={16} className="text-amber-600 shrink-0" />
                              <span>Review Draft Akta dari Staff MKT</span>
                            </div>
                            <span className="text-[10px] bg-amber-200 text-amber-900 font-extrabold px-2.5 py-0.5 rounded-full">
                              Wewenang Kabag MKT
                            </span>
                          </div>
                          <p className="text-xs text-amber-900 font-medium leading-relaxed">
                            Draft Akta sewa gedung telah siap untuk ditinjau dan disetujui.
                          </p>
                          {role === "marketing" ? (
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200">
                              <button
                                type="button"
                                onClick={() => setMintaRevisiKabagModalOpen(true)}
                                className="px-3.5 py-2 bg-white border border-red-200 text-red-700 hover:bg-red-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <RotateCcw size={13} /> Minta Revisi ke Staff MKT
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onAction && onAction(a.id, "accKabag", { catatan });
                                  onClose();
                                }}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <Check size={14} /> ACC &amp; Kirim ke Cabang
                              </button>
                            </div>
                          ) : (
                            <div className="text-[11px] text-amber-800 font-semibold italic">
                              Draft Akta sedang menunggu review dan persetujuan dari Kepala Bagian MKT Gedung sebelum dikirim ke Cabang.
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={handleSaveDraftStage}
                            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                          >
                            <FileCheck size={13} /> Simpan Draft
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStage7Submit(false)}
                            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                          >
                            <Send size={14} /> {role === "staff_mkt" ? "Ajukan ke Kabag MKT" : "Kirim"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {isManajerMM && (
                    <div className="space-y-3 pt-2 border-t border-orange-200/80">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPendingAction({ type: "kembalikan" });
                            setActionReason("");
                            setActionReasonError(false);
                          }}
                          className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl flex items-center gap-1.5 cursor-pointer text-xs transition-colors"
                        >
                          <RotateCcw size={13} className="text-amber-600" /> Kembalikan ke PPT Pembahasan
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPendingAction({ type: "tolak" });
                            setActionReason("");
                            setActionReasonError(false);
                          }}
                          className="px-3.5 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold rounded-xl flex items-center gap-1.5 cursor-pointer text-xs transition-colors"
                        >
                          <XCircle size={13} className="text-red-600" /> Tolak Pengajuan
                        </button>

                        <button
                          type="button"
                          onClick={() => onAccTolakMM && onAccTolakMM("acc", a, catatan)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-2xs text-xs transition-colors"
                        >
                          <Check size={14} /> {a.jenis === "Penutupan" ? "ACC MM & Lanjut ke Tahap 5 (Persetujuan Diren)" : "ACC MM & Lanjut ke Tahap 4 (Negosiasi)"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

          {/* Stage 1 Cabang Action (Kelengkapan Dokumen) */}
          {a.currentStage === 1 && !a.ditolak && (
            <div className="space-y-2">
              {activeReturn && activeReturn.isReturned && activeReturn.toStage === 1 && (
                <div className="space-y-2 mb-2">
                  {(() => {
                    const authorInfo = extractAuthorAndRole(activeReturn.by || "Marketing", "Marketing");
                    return (
                      <UniformNoteCard
                        title="Catatan Pengembalian Dokumen dari Marketing"
                        category="revisi"
                        text={activeReturn.reason}
                        authorName={authorInfo.name}
                        roleLabel={authorInfo.role}
                        date={activeReturn.date}
                      />
                    );
                  })()}
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 font-medium">
                    Silakan lengkapi atau perbaiki dokumen yang diminta, kemudian klik tombol <strong>"Kirim ke Marketing (Tahap 2)"</strong> setelah seluruh dokumen siap.
                  </p>
                </div>
              )}

              {(a.jenis === "Penutupan"
                ? (a.lampiran?.g01 && a.lampiran?.g02 && a.lampiran?.g03a)
                : (a.lampiran?.g01 && a.lampiran?.g02 && a.lampiran?.g03a && a.lampiran?.g03b)) ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-300 rounded-xl p-3">
                  <div className="flex items-center gap-2 text-emerald-950">
                    <Check size={16} className="text-emerald-600 shrink-0" />
                    <span className="font-bold text-xs text-emerald-900">
                      Dokumen Lampiran Pengajuan Lengkap
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      onLanjutkan(2, "Dokumen lampiran pengajuan dikirim ke Marketing.")
                    }
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer shrink-0 shadow-2xs text-xs"
                  >
                    <Check size={13} /> Kirim ke Marketing (Tahap 2)
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <div className="flex items-center gap-2 text-amber-950">
                    <Bell size={16} className="text-amber-600 shrink-0" />
                    <span className="font-bold text-xs text-amber-900">
                      Tahap 1 — Dokumen Lampiran Pengajuan
                    </span>
                  </div>
                  {onAction && role === "cabang" && (
                    <button
                      onClick={() => onAction(a.id, "lengkapi")}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer shrink-0 text-xs shadow-2xs"
                    >
                      <FileText size={12} /> Form Lengkapi File
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Marketing Stage 2 Action */}
          {a.currentStage === 2 && (role === "marketing" || role === "staff_mkt" || role === "manajer") && !a.ditolak && (
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-orange-950">
                  <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center font-bold shrink-0">
                    <Check size={18} />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-orange-900 block">
                      Tahap 2 — Evaluasi &amp; Verifikasi Pengajuan {role === "manajer" && <span className="text-orange-600 font-extrabold">(Wewenang MM / Bypass)</span>}
                    </span>
                    <span className="text-[11px] text-slate-600">
                      {a.jenis === "Penutupan"
                        ? "Dokumen lampiran pengajuan penutupan telah diunggah. Tentukan keputusan Marketing:"
                        : "Dokumen lampiran pengajuan telah diunggah. Tentukan keputusan Marketing:"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Catatan Field (Opsional) */}
              <div className="space-y-1 mt-1 bg-white p-3 rounded-xl border border-orange-100">
                <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  Catatan Verifikasi (Opsional)
                </label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Ketik catatan / rekomendasi evaluasi untuk tahap berikutnya..."
                  rows={2}
                  className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-orange-400/30 text-xs font-medium text-slate-700 outline-hidden transition-all"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-orange-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setPendingAction({ type: "kembalikan" });
                    setActionReason("");
                    setActionReasonError(false);
                  }}
                  className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl flex items-center gap-1.5 cursor-pointer text-xs transition-colors"
                >
                  <RotateCcw size={13} className="text-amber-600" /> Dikembalikan ke Tahap 1
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPendingAction({ type: "tolak" });
                    setActionReason("");
                    setActionReasonError(false);
                  }}
                  className="px-3.5 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold rounded-xl flex items-center gap-1.5 cursor-pointer text-xs transition-colors"
                >
                  <XCircle size={13} className="text-red-600" /> Tolak Pengajuan
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const actor = role === "manajer" ? "Manajer Marketing (Bypass)" : "Marketing";
                    const defaultNote = a.jenis === "Penutupan"
                      ? `${actor} menyetujui pengajuan penutupan — lanjut ke proses pembahasan (Tahap 3).`
                      : `${actor} menyetujui pengajuan — lanjut ke pembuatan PPT Pembahasan (Tahap 3).`;
                    const finalNote = catatan.trim()
                      ? `${actor} menyetujui pengajuan (Tahap 2) — lanjut ke Tahap 3 (PPT Pembahasan). Catatan: ${catatan.trim()}`
                      : defaultNote;
                    onLanjutkan(3, finalNote, { catatanVerifikasiMkt: catatan.trim() || undefined });
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-2xs text-xs transition-colors"
                >
                  <Check size={14} /> {role === "manajer" ? "ACC MM & Lanjut ke Tahap 3 (Bypass)" : "ACC & Lanjut ke Tahap 3"}
                </button>
              </div>
            </div>
          )}

          {/* Cabang Stage 2 Info Banner */}
          {a.currentStage === 2 && role === "cabang" && !a.ditolak && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-2.5 rounded-xl">
              <Clock size={15} className="text-amber-600 shrink-0" />
              <span>Menunggu Verifikasi Marketing (Tahap 2)</span>
            </div>
          )}

          {/* Building Specifications Grid (Informasi Baseline & Kontrak Lama) */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-bold text-slate-700 text-xs uppercase tracking-wider">
                Detail Informasi Gedung &amp; Pengajuan (Baseline)
              </span>
              {a.gedungId && onGedung && (
                <button
                  onClick={() => onGedung(a.gedungId!)}
                  className="text-[11px] font-bold text-orange-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Building2 size={12} /> Profil Lengkap Gedung
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <div className="text-slate-400 font-medium">Cabang</div>
                <div className="font-bold text-slate-800">{a.cabang}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Kota</div>
                <div className="font-bold text-slate-800">{a.kota}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Sekretariat</div>
                <div className="font-bold text-slate-800">{a.sekretariat || "-"}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Gedung</div>
                <div className="font-bold text-slate-800">{a.gedung}</div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Jenis Pengajuan</div>
                <div className="font-bold text-slate-900 bg-orange-100 text-orange-800 px-2 py-0.5 rounded-md inline-block mt-0.5">
                  {a.jenis}
                </div>
              </div>
              <div>
                <div className="text-slate-400 font-medium">Tanggal Dibuat</div>
                <div className="font-bold text-slate-800">{fmtDate(a.tglAjuan)}</div>
              </div>
              {a.tglAwalSewa && (
                <div>
                  <div className="text-slate-400 font-medium">Awal Sewa (Kontrak Lama)</div>
                  <div className="font-bold text-slate-800">{fmtDate(a.tglAwalSewa)}</div>
                </div>
              )}
              {a.tglAkhirSewa && (
                <div>
                  <div className="text-slate-400 font-medium">Akhir Sewa (Kontrak Lama)</div>
                  <div className="font-bold text-slate-800">{fmtDate(a.tglAkhirSewa)}</div>
                </div>
              )}
              {a.hargaLama && a.hargaLama > 0 && a.jenis !== "Penutupan" ? (
                <div>
                  <div className="text-slate-400 font-medium">Harga Sewa Lama / Thn</div>
                  <div className="font-bold text-slate-800">{fmtRupiah(a.hargaLama)}</div>
                </div>
              ) : null}
              {a.masaSewaLama && a.jenis !== "Penutupan" ? (
                <div>
                  <div className="text-slate-400 font-medium">Masa Sewa Lama</div>
                  <div className="font-bold text-slate-800">{a.masaSewaLama}</div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Proposal Specifications Grid (Usulan Sewa Baru / Rincian Pengajuan) - Collapsible (Default Closed) */}
          <div className="border border-slate-200 rounded-2xl p-3.5 bg-white shadow-2xs">
            <div
              onClick={() => setShowUsulan(!showUsulan)}
              className="flex items-center justify-between cursor-pointer select-none py-0.5"
            >
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                  {a.jenis === "Penutupan"
                    ? "Rincian Informasi Pengajuan Penutupan"
                    : "Rincian Usulan Pengajuan"}
                </span>
                {a.jenis === "Penutupan" ? (
                  <span className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                    Penutupan Gedung
                  </span>
                ) : (a.hargaUsulanPerTahun || a.hargaUsulan) && (a.hargaUsulanPerTahun || a.hargaUsulan)! > 0 ? (
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {fmtRupiah(a.hargaUsulanPerTahun || a.hargaUsulan || 0)}/Thn {a.masaSewaUsulan ? `· ${a.masaSewaUsulan}` : ""}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {a.jenis}
                  </span>
                )}
              </div>
              <button
                type="button"
                className="text-xs font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 px-2.5 py-1 rounded-xl border border-orange-200 transition-colors flex items-center gap-1 cursor-pointer"
              >
                {showUsulan ? "Sembunyikan Rincian" : "Buka Rincian"}
                {showUsulan ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
            </div>

            {showUsulan && (
              <div className="space-y-3 pt-3 border-t border-slate-100 mt-2">
                {a.jenis === "Penutupan" ? (
                  /* Khusus Pengajuan Penutupan: Tidak menampilkan harga sewa, masa sewa usulan, estimasi biaya */
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                      {a.namaPemilik && (
                        <div>
                          <div className="text-slate-400 font-medium">Nama Pemilik Gedung</div>
                          <div className="font-bold text-slate-800">{a.namaPemilik}</div>
                        </div>
                      )}
                      {a.kontakPemilik && (
                        <div>
                          <div className="text-slate-400 font-medium">Kontak Pemilik</div>
                          <div className="font-bold text-slate-800">{a.kontakPemilik}</div>
                        </div>
                      )}
                      <div className="sm:col-span-2">
                        <div className="text-slate-400 font-medium">Alamat Gedung yang Ditutup</div>
                        <div className="font-bold text-slate-800">{a.alamatUsulan || a.gedung}</div>
                      </div>
                      {(a.provinsiBaru || a.kotaKabBaru || a.alamatBaru) && (
                        <div className="sm:col-span-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-700">
                          <div className="text-[10px] font-bold text-slate-500 uppercase">Detail Alamat Lengkap</div>
                          <div className="font-medium mt-0.5">
                            {a.alamatBaru ? `${a.alamatBaru}, ` : ""}
                            {a.rtBaru ? `RT ${a.rtBaru} ` : ""}
                            {a.rwBaru ? `RW ${a.rwBaru}, ` : ""}
                            {a.kelurahanBaru ? `Kel. ${a.kelurahanBaru}, ` : ""}
                            {a.kecamatanBaru ? `Kec. ${a.kecamatanBaru}, ` : ""}
                            {a.kotaKabBaru ? `${a.kotaKabBaru}, ` : ""}
                            {a.provinsiBaru || ""}
                          </div>
                        </div>
                      )}
                    </div>

                    {a.alasan && (
                      <div className="pt-2 border-t border-slate-100">
                        <div className="text-slate-500 font-bold mb-1 text-xs">Alasan / Justifikasi Penutupan Gedung:</div>
                        <div className="font-medium text-slate-800 bg-red-50/50 p-3 rounded-xl border border-red-100 text-xs leading-relaxed">
                          {a.alasan}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Pengajuan Selain Penutupan (Perpanjangan, Pembukaan Baru, Perpindahan) */
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs">
                      {a.tglAwalUsulan && (
                        <div>
                          <div className="text-slate-400 font-medium">Tgl Awal Usulan</div>
                          <div className="font-bold text-slate-800">{fmtDate(a.tglAwalUsulan)}</div>
                        </div>
                      )}
                      {a.tglAkhirUsulan && (
                        <div>
                          <div className="text-slate-400 font-medium">Tgl Akhir Usulan</div>
                          <div className="font-bold text-slate-800">{fmtDate(a.tglAkhirUsulan)}</div>
                        </div>
                      )}
                      {a.masaSewaUsulan && (
                        <div>
                          <div className="text-slate-400 font-medium">Durasi Usulan</div>
                          <div className="font-bold text-slate-800">{a.masaSewaUsulan}</div>
                        </div>
                      )}
                      {(a.hargaUsulanPerTahun || a.hargaUsulan) && (a.hargaUsulanPerTahun || a.hargaUsulan)! > 0 ? (
                        <>
                          <div>
                            <div className="text-slate-400 font-medium">Harga Usulan / Thn</div>
                            <div className="font-bold text-slate-800">
                              {fmtRupiah(a.hargaUsulanPerTahun || a.hargaUsulan || 0)}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400 font-medium">Harga / Bulan (Est.)</div>
                            <div className="font-bold text-slate-800">
                              {fmtRupiah(a.hargaPerBulan || Math.round((a.hargaUsulanPerTahun || a.hargaUsulan || 0) / 12))}
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400 font-medium">Total Estimasi Biaya</div>
                            <div className="font-bold text-orange-600">
                              {fmtRupiah(a.totalBiaya || ((a.hargaUsulanPerTahun || a.hargaUsulan || 0) * (parseInt(a.masaSewaUsulan || "1") || 1)))}
                            </div>
                          </div>
                        </>
                      ) : null}

                      <div>
                        <div className="text-slate-400 font-medium">
                          {a.ubahPemilik ? "Nama Pemilik Baru" : "Nama Pemilik"}
                        </div>
                        <div className="font-bold text-slate-800 flex items-center gap-1">
                          {a.namaPemilik || "Pemilik Gedung Ex."}
                          {a.ubahPemilik && (
                            <span className="text-[9px] bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.5 rounded-full">
                              BERUBAH
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="text-slate-400 font-medium">
                          {a.ubahPemilik ? "Kontak Pemilik Baru" : "Kontak Pemilik"}
                        </div>
                        <div className="font-bold text-slate-800">{a.kontakPemilik || "-"}</div>
                      </div>

                      <div>
                        <div className="text-slate-400 font-medium">Status Kepemilikan</div>
                        <div className={`font-semibold text-xs ${a.ubahPemilik ? "text-amber-700" : "text-emerald-700"}`}>
                          {a.ubahPemilik ? "⚠️ Pergantian Kepemilikan" : "🔒 Pemilik Tetap (Kontrak Sesuai)"}
                        </div>
                      </div>

                      {a.ubahPemilik && (
                        <>
                          <div>
                            <div className="text-slate-400 font-medium">Pemilik Sebelumnya (Lama)</div>
                            <div className="font-semibold text-slate-600 text-xs">
                              {a.namaPemilikLama || "Pemilik Lama Ex."} {a.kontakPemilikLama ? `(${a.kontakPemilikLama})` : ""}
                            </div>
                          </div>
                          <div>
                            <div className="text-amber-700 font-bold text-[11px]">Jenis Dokumen Legalitas Pemilik</div>
                            <div className="font-semibold text-slate-800 text-xs">{a.jenisDokumenPemilik || "Surat Wasiat / AJB / Sertifikat"}</div>
                          </div>
                        </>
                      )}

                      <div className="sm:col-span-3">
                        <div className="text-slate-400 font-medium">Alamat Usulan Gedung</div>
                        <div className="font-bold text-slate-800">{a.alamatUsulan || a.gedung}</div>
                      </div>

                      {(a.provinsiBaru || a.kotaKabBaru || a.alamatBaru) && (
                        <div className="sm:col-span-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-700">
                          <div className="text-[10px] font-bold text-slate-500 uppercase">Detail Alamat Lengkap</div>
                          <div className="font-medium mt-0.5">
                            {a.alamatBaru ? `${a.alamatBaru}, ` : ""}
                            {a.rtBaru ? `RT ${a.rtBaru} ` : ""}
                            {a.rwBaru ? `RW ${a.rwBaru}, ` : ""}
                            {a.kelurahanBaru ? `Kel. ${a.kelurahanBaru}, ` : ""}
                            {a.kecamatanBaru ? `Kec. ${a.kecamatanBaru}, ` : ""}
                            {a.kotaKabBaru ? `${a.kotaKabBaru}, ` : ""}
                            {a.provinsiBaru || ""}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dokumen Lampiran Pengajuan */}
          <div className="border border-slate-200 rounded-2xl p-3 bg-white shadow-2xs">
            {(() => {
              const fileList: Array<{
                id: string;
                namaDokumen: string;
                namaFile: string;
                isOtomatis: boolean;
                docCode: string;
                categoryKey?: string;
                index?: number;
              }> = [
                {
                  id: "surat_pengajuan_gedung",
                  namaDokumen: "Surat Pengajuan Gedung",
                  namaFile: `Surat_Pengajuan_${a.id || "AJ-NEW"}.pdf`,
                  isOtomatis: true,
                  docCode: "G01"
                }
              ];

              Object.entries(lampiranDocs).forEach(([namaDokumen, rawFile]) => {
                const files = Array.isArray(rawFile) ? rawFile : (typeof rawFile === "string" ? [rawFile] : []);
                files.forEach((fileVal, idx) => {
                  const namaFile = typeof fileVal === "string" ? fileVal.trim() : "";
                  if (namaFile) {
                    let docCode = "CUSTOM";
                    let displayName = namaDokumen;
                    if (namaDokumen === "Data Pendukung Pengajuan Gedung") docCode = "G02";
                    else if (namaDokumen === "Akta Sewa Sebelumnya") docCode = "G03A";
                    else if (namaDokumen === "Sertifikat Tanah") docCode = "G03B";
                    else if (namaDokumen === "Izin Mendirikan Bangunan") docCode = "G03C";
                    else if (namaDokumen === "Dokumen Perubahan Kepemilikan") {
                      docCode = "G03D";
                      displayName = a.jenisDokumenPemilik || "Dokumen Perubahan Kepemilikan";
                    }

                    fileList.push({
                      id: `${namaDokumen}-${idx}`,
                      categoryKey: namaDokumen,
                      index: idx,
                      namaDokumen: files.length > 1 ? `${displayName} (${idx + 1})` : displayName,
                      namaFile,
                      isOtomatis: false,
                      docCode
                    });
                  }
                });
              });

              const stageDocsMapping: Record<string, string> = {
                SPN: "Surat Penugasan Negosiasi",
                HN: "Berita Acara Hasil Negosiasi",
                SIP: "Surat Izin Prinsip",
                SACC: "Surat ACC",
                SINF: "Surat Informasi",
                HP: "Hitungan Pajak",
                SKD: "SK Diren",
                AST: "Akta Sewa Terbaru",
                FTTD: "Foto Proses TTD",
                DTTD: "Dokumen yang Sudah TTD"
              };
              if (a.dokumenTahap) {
                Object.entries(a.dokumenTahap).forEach(([code, fileName]) => {
                  const fName = typeof fileName === "string" ? fileName.trim() : "";
                  if (fName && stageDocsMapping[code]) {
                    if (!fileList.some(f => f.docCode === code)) {
                      fileList.push({
                        id: `stage-doc-${code}`,
                        namaDokumen: stageDocsMapping[code],
                        namaFile: fName,
                        isOtomatis: false,
                        docCode: code
                      });
                    }
                  }
                });
              }

              if (a.draftAktaRiwayat && a.draftAktaRiwayat.length > 0) {
                a.draftAktaRiwayat.forEach((item) => {
                  fileList.push({
                    id: `draft-akta-v${item.version}`,
                    namaDokumen: `Draft Akta v.${item.version} (${item.uploader === "cabang" ? "Cabang" : "Marketing"})`,
                    namaFile: item.fileName,
                    isOtomatis: false,
                    docCode: `DA_V${item.version}`
                  });
                });
              } else if (a.dokumenTahap?.["DA"]) {
                fileList.push({
                  id: `stage-doc-DA`,
                  namaDokumen: "Draft Akta",
                  namaFile: a.dokumenTahap["DA"],
                  isOtomatis: false,
                  docCode: "DA"
                });
              }

              const finalFileList = role === "cabang"
                ? fileList.filter(f => f.docCode !== "PPT" && f.docCode !== "SIP" && f.docCode !== "HP" && !f.namaDokumen.toLowerCase().includes("ppt") && !f.namaDokumen.toLowerCase().includes("izin prinsip") && !f.namaDokumen.toLowerCase().includes("hitungan pajak"))
                : fileList;

              return (
                <>
                  <div
                    onClick={() => setShowLampiran(!showLampiran)}
                    className="flex items-center justify-between cursor-pointer select-none py-1"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                        Dokumen Lampiran Pengajuan
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        {finalFileList.length} Terlampir
                      </span>
                    </div>
                    <button
                      type="button"
                      className="text-xs font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 px-2.5 py-1 rounded-xl border border-orange-200 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      {showLampiran ? "Sembunyikan" : `Tampilkan Dokumen (${finalFileList.length})`}
                      {showLampiran ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>

                  {showLampiran && (
                    <div className="space-y-2 pt-3 border-t border-slate-100 mt-2">
                      {finalFileList.map((doc) => {
                        return (
                          <div
                            key={doc.id}
                            className={`flex items-center justify-between border rounded-xl p-2.5 transition-colors text-xs ${
                              doc.isOtomatis
                                ? "bg-blue-50/70 border-blue-200"
                                : "bg-emerald-50/50 border-emerald-200"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  doc.isOtomatis
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-emerald-100 text-emerald-700"
                                }`}
                              >
                                <FileText size={16} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                                  <span>{doc.namaDokumen}</span>
                                  {doc.isOtomatis ? (
                                    <span className="text-[9px] font-extrabold bg-blue-200 text-blue-800 px-1.5 py-0.2 rounded-full">
                                      OTOMATIS
                                    </span>
                                  ) : (
                                    <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                                      <Check size={10} /> Terlampir
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500 break-all mt-0.5">
                                  {doc.isOtomatis
                                    ? "Surat resmi pengajuan otomatis oleh sistem"
                                    : `File: ${doc.namaFile}`}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 ml-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (doc.isOtomatis) {
                                    onG01();
                                  } else {
                                    setPreviewDocModal({
                                      code: doc.docCode,
                                      isAttached: true,
                                      title: doc.namaDokumen,
                                      fileName: doc.namaFile
                                    });
                                  }
                                }}
                                className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                                title="Buka / Lihat File"
                              >
                                <Eye size={12} /> Buka Dokumen
                              </button>

                              {!doc.isOtomatis && role === "cabang" && (a.currentStage <= 2 || doc.namaDokumen === "Izin Mendirikan Bangunan") && (
                                <>
                                  <label className="cursor-pointer">
                                    <input
                                      type="file"
                                      className="hidden"
                                      accept=".pdf,.jpg,.jpeg,.png,.ppt,.pptx"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          const originalKey = doc.categoryKey || doc.namaDokumen;
                                          const originalIdx = doc.index !== undefined ? doc.index : 0;
                                          
                                          const currentVals = [...(lampiranDocs[originalKey] || [])];
                                          if (currentVals.length > originalIdx) {
                                            currentVals[originalIdx] = file.name;
                                          } else {
                                            currentVals.push(file.name);
                                          }

                                          const updatedDocs = {
                                            ...lampiranDocs,
                                            [originalKey]: currentVals
                                          };
                                          setLampiranDocs(updatedDocs);
                                          const updatedLampiran = { ...(a.lampiran || { g01: true }) };
                                          if (originalKey === "Data Pendukung Pengajuan Gedung") updatedLampiran.g02 = true;
                                          if (originalKey === "Akta Sewa Sebelumnya") updatedLampiran.g03a = true;
                                          if (originalKey === "Sertifikat Tanah") updatedLampiran.g03b = true;
                                          if (originalKey === "Izin Mendirikan Bangunan") updatedLampiran.g03c = true;

                                          if (onUpdateLampiran) {
                                            onUpdateLampiran(a.id, updatedLampiran);
                                          }
                                          if (onAction) {
                                            onAction(a.id, "updateAjuan", {
                                              dokumenLampiran: updatedDocs,
                                              lampiran: updatedLampiran
                                            });
                                          }
                                          showToast(`File untuk "${doc.namaDokumen}" berhasil diganti menjadi ${file.name}.`);
                                        }
                                        e.target.value = "";
                                      }}
                                    />
                                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100">
                                      <Upload size={12} /> Ganti File
                                    </span>
                                  </label>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (confirm(`Hapus lampiran "${doc.namaDokumen}"?`)) {
                                        const originalKey = doc.categoryKey || doc.namaDokumen;
                                        const originalIdx = doc.index !== undefined ? doc.index : 0;
                                        
                                        const currentVals = [...(lampiranDocs[originalKey] || [])];
                                        const filteredVals = currentVals.filter((_, idx) => idx !== originalIdx);

                                        const updatedDocs = { ...lampiranDocs };
                                        if (filteredVals.length > 0) {
                                          updatedDocs[originalKey] = filteredVals;
                                        } else {
                                          delete updatedDocs[originalKey];
                                        }
                                        setLampiranDocs(updatedDocs);

                                        const updatedLampiran = { ...(a.lampiran || { g01: true }) };
                                        const stillHasDocs = filteredVals.length > 0;
                                        if (originalKey === "Data Pendukung Pengajuan Gedung") updatedLampiran.g02 = stillHasDocs;
                                        if (originalKey === "Akta Sewa Sebelumnya") updatedLampiran.g03a = stillHasDocs;
                                        if (originalKey === "Sertifikat Tanah") updatedLampiran.g03b = stillHasDocs;
                                        if (originalKey === "Izin Mendirikan Bangunan") updatedLampiran.g03c = stillHasDocs;

                                        if (onUpdateLampiran) {
                                          onUpdateLampiran(a.id, updatedLampiran);
                                        }
                                        if (onAction) {
                                          onAction(a.id, "updateAjuan", {
                                            dokumenLampiran: updatedDocs,
                                            lampiran: updatedLampiran
                                          });
                                        }
                                        showToast(`Dokumen "${doc.namaDokumen}" telah dihapus.`);
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                                    title={`Hapus Dokumen ${doc.namaDokumen}`}
                                  >
                                    <Trash2 size={12} /> Hapus
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {fileList.length <= 1 && (
                        <div className="text-center py-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-500 text-xs">
                          Belum ada dokumen lampiran tambahan yang diunggah.
                        </div>
                      )}

                      {/* Add New Attachment Button & Form for Cabang (All stages for IMB, stage <=2 for all docs) */}
                      {role === "cabang" && (
                        <div className="pt-2 border-t border-slate-100">
                          {!showAddDocForm ? (
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddDocForm(true);
                                if (a.currentStage > 2) {
                                  setNewDocName("Izin Mendirikan Bangunan");
                                }
                              }}
                              className="w-full py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-dashed border-orange-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Upload size={13} />
                              {a.currentStage > 2 ? "+ Unggah Dokumen Izin Mendirikan Bangunan (IMB)" : "+ Unggah Dokumen Lampiran Baru"}
                            </button>
                          ) : (
                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                              <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                                <span>Tambah Dokumen Lampiran Baru</span>
                                {a.currentStage > 2 && (
                                  <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-300">
                                    Khusus IMB (Tahap {a.currentStage})
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                                    Jenis Dokumen
                                  </label>
                                  {a.currentStage <= 2 ? (
                                    <select
                                      value={newDocName}
                                      onChange={(e) => setNewDocName(e.target.value)}
                                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-medium"
                                    >
                                      <option value="Data Pendukung Pengajuan Gedung">Data Pendukung Pengajuan Gedung</option>
                                      <option value="Akta Sewa Sebelumnya">Akta Sewa Sebelumnya</option>
                                      {a.jenis !== "Penutupan" && (
                                        <>
                                          <option value="Sertifikat Tanah">Sertifikat Tanah</option>
                                          <option value="Izin Mendirikan Bangunan">Izin Mendirikan Bangunan</option>
                                        </>
                                      )}
                                      <option value="Dokumen Perubahan Kepemilikan">Dokumen Perubahan Kepemilikan</option>
                                      <option value="Lainnya">Dokumen Lampiran Lainnya</option>
                                    </select>
                                  ) : (
                                    <input
                                      type="text"
                                      readOnly
                                      value="Izin Mendirikan Bangunan"
                                      className="w-full bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-bold"
                                    />
                                  )}
                                </div>
                                {a.currentStage <= 2 && newDocName === "Lainnya" && (
                                  <div>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                                      Nama Dokumen Khusus
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="Misal: Surat Kuasa Ahli Waris"
                                      value={customDocNameInput}
                                      onChange={(e) => setCustomDocNameInput(e.target.value)}
                                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-medium"
                                    />
                                  </div>
                                )}
                              </div>
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                                  Pilih File Dokumen
                                </label>
                                <input
                                  type="file"
                                  multiple
                                  accept=".pdf,.jpg,.jpeg,.png,.ppt,.pptx"
                                  onChange={(e) => {
                                    if (e.target.files) {
                                      setNewDocFiles(Array.from(e.target.files));
                                    }
                                  }}
                                  className="w-full text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200 cursor-pointer"
                                />
                              </div>
                              <div className="flex items-center justify-end gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowAddDocForm(false);
                                    setNewDocFiles([]);
                                    setCustomDocNameInput("");
                                  }}
                                  className="px-3 py-1.5 bg-white border border-slate-300 text-slate-600 hover:bg-slate-100 rounded-lg text-xs font-semibold"
                                >
                                  Batal
                                </button>
                                <button
                                  type="button"
                                  disabled={newDocFiles.length === 0}
                                  onClick={() => {
                                    if (newDocFiles.length === 0) return;
                                    const selectedName = a.currentStage > 2 ? "Izin Mendirikan Bangunan" : newDocName;
                                    const finalDocName = selectedName === "Lainnya"
                                      ? (customDocNameInput.trim() || "Dokumen Lampiran Tambahan")
                                      : selectedName;

                                    const currentVals = [...(lampiranDocs[finalDocName] || [])];
                                    newDocFiles.forEach(f => {
                                      currentVals.push(f.name);
                                    });

                                    const updatedDocs = {
                                      ...lampiranDocs,
                                      [finalDocName]: currentVals
                                    };
                                    setLampiranDocs(updatedDocs);

                                    const updatedLampiran = { ...(a.lampiran || { g01: true }) };
                                    if (finalDocName === "Data Pendukung Pengajuan Gedung") updatedLampiran.g02 = true;
                                    if (finalDocName === "Akta Sewa Sebelumnya") updatedLampiran.g03a = true;
                                    if (finalDocName === "Sertifikat Tanah") updatedLampiran.g03b = true;
                                    if (finalDocName === "Izin Mendirikan Bangunan") updatedLampiran.g03c = true;

                                    if (onUpdateLampiran) {
                                      onUpdateLampiran(a.id, updatedLampiran);
                                    }
                                    if (onAction) {
                                      onAction(a.id, "updateAjuan", {
                                        dokumenLampiran: updatedDocs,
                                        lampiran: updatedLampiran
                                      });
                                    }

                                    const filesNamesStr = newDocFiles.map(f => f.name).join(", ");
                                    showToast(`Dokumen "${finalDocName}" (${filesNamesStr}) berhasil dilampirkan.`);
                                    setShowAddDocForm(false);
                                    setNewDocFiles([]);
                                    setCustomDocNameInput("");
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                                    newDocFiles.length > 0
                                      ? "bg-orange-600 hover:bg-orange-700 text-white cursor-pointer"
                                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                                  }`}
                                >
                                  Simpan Dokumen
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Stage Log / Audit Trail - Collapsible (Default Closed) */}
          {a.stageLog && a.stageLog.length > 0 && (
            <div className="border border-slate-200 rounded-2xl p-3.5 bg-slate-50/30 shadow-2xs">
              <div
                onClick={() => setShowRiwayat(!showRiwayat)}
                className="flex items-center justify-between cursor-pointer select-none py-0.5"
              >
                <div className="flex items-center gap-2">
                  <History size={15} className="text-slate-500" />
                  <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                    Riwayat Perubahan Tahap
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {a.stageLog.length} Catatan
                  </span>
                </div>
                <button
                  type="button"
                  className="text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  {showRiwayat ? "Sembunyikan Riwayat" : `Buka Riwayat (${a.stageLog.length})`}
                  {showRiwayat ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
              </div>

              {showRiwayat && (
                <div className="pt-3 border-t border-slate-200 mt-2">
                  <ol className="relative border-l-2 border-slate-200 ml-2 space-y-3">
                    {[...(a.stageLog || [])].reverse().map((h, i) => (
                      <li key={`stagelog-${h.fromStage}-${h.toStage}-${h.date}-${i}`} className="ml-4 pl-1 relative">
                        <div className="absolute -left-[1.35rem] top-1 w-2.5 h-2.5 rounded-full bg-slate-400 border-2 border-white" />
                        <div className="font-bold text-slate-800 text-xs">
                          Tahap {h.fromStage} → Tahap {h.toStage} ({stageInfo(h.toStage).label})
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Oleh {h.movedBy} · {fmtDate(h.date)}
                        </div>
                        {isCustomReason(h.note) && (
                          <div className="text-red-700 font-semibold text-[11px] mt-1 bg-red-50 border border-red-100 rounded-lg px-2.5 py-1 inline-block">
                            Alasan: {h.note}
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Tombol Batalkan Ajuan untuk Cabang di Footer */}
            {role === "cabang" && !a.batal && !a.ditolak && a.currentStage <= 10 && (
              a.pembatalan?.status === "pending" ? (
                <span className="px-3 py-2 bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <Clock size={13} className="text-amber-600" /> Menunggu ACC Batal (MKT/MM)
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowBatalModal(true)}
                  className="px-3.5 py-2 bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Ban size={14} /> Batalkan Ajuan
                </button>
              )
            )}

          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 text-white rounded-xl font-bold text-xs hover:bg-slate-900 cursor-pointer ml-auto"
          >
            Tutup
          </button>
        </div>

        {showCompare && (
          <AjuanCompareModal ajuan={a} onClose={() => setShowCompare(false)} />
        )}

        {previewDocModal && (
          <DocPreviewModal
            docCode={previewDocModal.code}
            ajuan={a}
            isAttached={previewDocModal.isAttached}
            title={previewDocModal.title}
            fileName={previewDocModal.fileName}
            onClose={() => setPreviewDocModal(null)}
            onUpdateLampiran={onUpdateLampiran}
            onAction={onAction}
            role={role}
          />
        )}

        {/* Modal Pengisian Alasan Keputusan Marketing */}
        {pendingAction && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold shrink-0 ${
                  pendingAction.type === "tolak" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
                }`}>
                  {pendingAction.type === "tolak" ? <XCircle size={22} /> : <RotateCcw size={22} />}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {pendingAction.type === "tolak" ? "Yakin Ingin Menolak Pengajuan?" : "Yakin Ingin Mengembalikan Pengajuan?"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">{a.id} — {a.gedung} ({a.cabang})</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Alasan {pendingAction.type === "tolak" ? "Penolakan" : "Pengembalian"} <span className="text-red-500">* Wajib diisi</span>
                </label>
                <textarea
                  value={actionReason}
                  onChange={(e) => {
                    setActionReason(e.target.value);
                    if (e.target.value.trim()) setActionReasonError(false);
                  }}
                  placeholder={pendingAction.type === "tolak" 
                    ? "Tuliskan alasan penolakan secara rinci agar dipahami cabang..." 
                    : "Tuliskan dokumen apa yang kurang atau perbaikan apa yang harus dilengkapi cabang..."
                  }
                  rows={4}
                  className={`w-full border rounded-xl p-3 text-xs focus:ring-2 outline-none resize-none transition-all ${
                    actionReasonError 
                      ? "border-red-500 focus:ring-red-400/30 focus:border-red-500" 
                      : "border-slate-300 focus:ring-orange-400/30 focus:border-orange-500"
                  }`}
                />
                {actionReasonError && (
                  <p className="text-red-600 text-[10px] font-bold animate-pulse">Alasan wajib diisi!</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setPendingAction(null);
                    setActionReason("");
                    setActionReasonError(false);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = actionReason.trim();
                    if (!trimmed) {
                      setActionReasonError(true);
                      return;
                    }
                    setActionReasonError(false);
                    const isTolak = pendingAction.type === "tolak";
                    
                    if (isManajerMM) {
                      if (onAccTolakMM) {
                        onAccTolakMM(isTolak ? "tolak" : "kembalikan", a, trimmed);
                      }
                    } else {
                      if (isTolak) {
                        if (onAction) onAction(a.id, "tolak", { catatan: trimmed });
                      } else {
                        if (onAction) onAction(a.id, "kembalikan", { catatan: trimmed });
                        else onLanjutkan(1, trimmed);
                      }
                    }
                    
                    setPendingAction(null);
                    setActionReason("");
                  }}
                  className={`px-4 py-2 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                    pendingAction.type === "tolak" 
                      ? "bg-red-600 hover:bg-red-700" 
                      : "bg-amber-600 hover:bg-amber-700"
                  }`}
                >
                  {pendingAction.type === "tolak" 
                    ? "Ya, Tolak Pengajuan" 
                    : isManajerMM 
                    ? "Ya, Kembalikan ke PPT Pembahasan" 
                    : "Ya, Kembalikan ke Tahap 1"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Alasan Penolakan Diren (Opsional) */}
        {direnTolakModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[95] animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center font-bold shrink-0">
                  <XCircle size={22} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Konfirmasi Penolakan Diren / Marketing</h3>
                  <p className="text-xs text-slate-500 font-medium">{a.id} — {a.gedung} ({a.cabang})</p>
                </div>
              </div>

              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900">
                Ajuan ini akan ditolak resmi atas nama Diren / Marketing dan status ajuan akan <strong>dihentikan secara permanen</strong>.
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Alasan Penolakan Diren / Marketing <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <textarea
                  value={direnTolakAlasan}
                  onChange={(e) => setDirenTolakAlasan(e.target.value)}
                  placeholder="Tuliskan catatan atau alasan penolakan (jika ada)..."
                  rows={3}
                  className="w-full border border-slate-300 rounded-xl p-3 text-xs focus:ring-2 focus:ring-red-400/30 outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setDirenTolakModalOpen(false);
                    setDirenTolakAlasan("");
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onAction) {
                      onAction(a.id, "tolakDiren", { catatan: direnTolakAlasan.trim() });
                    }
                    setDirenTolakModalOpen(false);
                    setDirenTolakAlasan("");
                    onClose();
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors font-extrabold"
                >
                  <X size={14} /> Ya, Tolak Ajuan Permanen
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Minta Revisi ke Staff MKT dari Kabag */}
        {mintaRevisiKabagModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[95] animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold shrink-0">
                  <RotateCcw size={22} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Minta Revisi ke Staff MKT</h3>
                  <p className="text-xs text-slate-500 font-medium">{a.id} — {a.gedung} ({a.cabang})</p>
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed font-medium">
                Pengajuan akan dikembalikan ke <strong>Staff MKT Gedung</strong> untuk perbaikan/revisi berkas sesuai catatan Anda.
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Catatan Revisi / Perbaikan <span className="text-red-500">* Wajib diisi</span>
                </label>
                <textarea
                  value={alasanRevisiKabag}
                  onChange={(e) => setAlasanRevisiKabag(e.target.value)}
                  placeholder="Tuliskan bagian atau dokumen apa yang perlu diperbaiki oleh Staff MKT..."
                  rows={3}
                  className="w-full border border-slate-300 rounded-xl p-3 text-xs focus:ring-2 focus:ring-amber-400/30 outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMintaRevisiKabagModalOpen(false);
                    setAlasanRevisiKabag("");
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={!alasanRevisiKabag.trim()}
                  onClick={() => {
                    if (onAction) {
                      onAction(a.id, "revisiKabag", { catatan: alasanRevisiKabag.trim() });
                    }
                    setMintaRevisiKabagModalOpen(false);
                    setAlasanRevisiKabag("");
                    onClose();
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors font-extrabold"
                >
                  <RotateCcw size={14} /> Kembalikan ke Staff MKT
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Side Discussion Pop-Up Panel */}
      {showDiskusiDrawer && (
        <div className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 my-6 border border-slate-200 flex flex-col h-[80vh] overflow-hidden shrink-0 animate-in fade-in slide-in-from-left-4 duration-200">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 bg-slate-50 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold">
                <MessageSquare size={15} />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-slate-800">Catatan & Diskusi</h4>
                <p className="text-[10px] text-slate-500 font-medium">{a.id} — {a.gedung}</p>
              </div>
            </div>
            <button
              onClick={() => setShowDiskusiDrawer(false)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Diskusi List */}
          <div className="p-4 flex-1 overflow-y-auto space-y-3 text-xs bg-slate-50/50">
            {(() => {
              const formatAuthorName = (name: string, role?: string) => {
                if (!name) return "Sistem";
                if (name.includes("(")) return name;
                if (!role) return name;
                const roleMap: Record<string, string> = {
                  cabang: "Cabang",
                  staff_mkt: "Staff MKT Gedung",
                  marketing: "Kabag MKT Gedung",
                  manajer: "Manajer Marketing",
                  admin: "Admin",
                  diren: "Direktorat Perencanaan"
                };
                return `${name} (${roleMap[role] || role})`;
              };

              const mergedNotes: any[] = [];

              // 1. Initial Submission Justification Note
              if (a.alasan && a.alasan.trim()) {
                mergedNotes.push({
                  type: "alasan",
                  date: parseIndonesianDateStr(a.tanggal),
                  id: "alasan-awal",
                  penulis: `${a.pengaju || "Cabang"} (Cabang)`,
                  tgl: a.tanggal,
                  teks: a.alasan.trim()
                });
              }

              // 2. Chat/Komentar Notes
              if (a.komentar) {
                a.komentar.forEach((k, i) => {
                  if (k.teks && k.teks.trim()) {
                    mergedNotes.push({
                      type: "komentar",
                      date: parseIndonesianDateStr(k.tgl),
                      id: `kom-${k.id || i}`,
                      penulis: formatAuthorName(k.penulis, k.role),
                      tgl: k.tgl,
                      teks: k.teks.trim()
                    });
                  }
                });
              }

              // 3. Stage Log Notes
              if (a.stageLog) {
                a.stageLog.forEach((l, i) => {
                  if (l.note && l.note.trim()) {
                    const cleanNote = getCleanNoteText(l.note);
                    if (cleanNote) {
                      mergedNotes.push({
                        type: "stage",
                        date: parseIndonesianDateStr(l.date),
                        id: `stage-${i}`,
                        penulis: formatAuthorName(l.movedBy, l.role),
                        tgl: l.date,
                        teks: cleanNote,
                        rawNote: l.note,
                        fromStage: l.fromStage,
                        toStage: l.toStage
                      });
                    }
                  }
                });
              }

              // 4. Catatan PPT (if not duplicate)
              if (a.catatanPPT && a.catatanPPT.trim()) {
                const cleanPPT = getCleanNoteText(a.catatanPPT);
                const isAlreadyPushed = mergedNotes.some(m => m.teks === cleanPPT);
                if (!isAlreadyPushed) {
                  mergedNotes.push({
                    type: "stage",
                    date: parseIndonesianDateStr(a.staffUploadInfo?.tgl),
                    id: "stage-old-ppt",
                    penulis: formatAuthorName(a.staffUploadInfo?.by || "Staff MKT", "staff_mkt"),
                    tgl: a.staffUploadInfo?.tgl || new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                    teks: cleanPPT,
                    fromStage: 3,
                    toStage: 3
                  });
                }
              }

              // 5. Catatan Kabag ke MM (if not duplicate)
              if (a.catatanKabagKeMM && a.catatanKabagKeMM.trim()) {
                const cleanKabag = getCleanNoteText(a.catatanKabagKeMM);
                const isAlreadyPushed = mergedNotes.some(m => m.teks === cleanKabag);
                if (!isAlreadyPushed) {
                  mergedNotes.push({
                    type: "stage",
                    date: parseIndonesianDateStr(undefined),
                    id: "stage-old-mm",
                    penulis: formatAuthorName("Manajer Marketing", "manajer"),
                    tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                    teks: cleanKabag,
                    fromStage: 3,
                    toStage: 4
                  });
                }
              }

              // Sort chronologically from first input to last
              mergedNotes.sort((x, y) => x.date.getTime() - y.date.getTime());

              const visibleNotes = mergedNotes.filter(item => {
                if (role !== "cabang") return true; // non-cabang sees all
                if (item.type === "alasan") return true;
                if (item.type === "komentar") {
                  return item.penulis === user.name || item.penulis.includes(user.name);
                }
                if (item.type === "stage") {
                  const targetPic = stageInfo(item.toStage, a.jenis).pic;
                  const fromPic = stageInfo(item.fromStage, a.jenis).pic;
                  const isTargetingCabang = targetPic === "cabang";
                  const isFromCabang = fromPic === "cabang" && (item.penulis === user.name || item.penulis.includes(user.name));
                  return isTargetingCabang || isFromCabang;
                }
                return true;
              });

              if (visibleNotes.length === 0) {
                return (
                  <div className="text-slate-400 italic text-center py-12 text-xs">
                    Belum ada catatan diskusi.
                  </div>
                );
              }

              return visibleNotes.map((k) => {
                let category: "info" | "acc" | "revisi" | "tolak" | "diskusi" = "diskusi";
                let title = "Catatan Diskusi";
                const authorInfo = extractAuthorAndRole(k.penulis, k.type === "alasan" ? "Cabang" : k.type === "stage" ? "Marketing" : "Diskusi");

                if (k.type === "alasan") {
                  category = "info";
                  title = "Catatan Justifikasi Pengajuan (Awal)";
                } else if (k.type === "stage") {
                  category = "info";
                  title = `Catatan Tahap ${k.fromStage}${k.toStage && k.toStage !== k.fromStage ? ` → Tahap ${k.toStage}` : ""}`;
                  const checkText = `${k.rawNote || ""} ${k.teks}`.toLowerCase();
                  if (checkText.includes("tolak") || checkText.includes("ditolak")) category = "tolak";
                  else if (checkText.includes("revisi") || checkText.includes("kembalikan") || checkText.includes("dikembalikan")) category = "revisi";
                  else if (checkText.includes("acc") || checkText.includes("setuju") || checkText.includes("disetujui")) category = "acc";
                }

                return (
                  <UniformNoteCard
                    key={k.id}
                    title={title}
                    category={category}
                    text={k.teks}
                    authorName={authorInfo.name}
                    roleLabel={authorInfo.role}
                    date={k.tgl}
                  />
                );
              });
            })()}
          </div>

          {/* Input Textarea & Send */}
          <div className="p-3 bg-white border-t border-slate-200 space-y-2 shrink-0">
            <textarea
              value={komentarInput}
              onChange={(e) => setKomentarInput(e.target.value)}
              placeholder="Tulis catatan atau diskusi..."
              rows={2}
              className="w-full border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-orange-400/30 focus:border-orange-500 outline-none resize-none"
            />
            <div className="flex justify-end">
              <button
                onClick={submitKomentar}
                disabled={!komentarInput.trim()}
                className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl disabled:opacity-50 flex items-center gap-1.5 text-xs cursor-pointer shadow-2xs"
              >
                <Send size={13} /> Kirim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
);
};
