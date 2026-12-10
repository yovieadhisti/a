import React, { useState, useRef } from "react";
import { X, FileText, Download, CheckCircle, AlertCircle, Upload, Trash2 } from "lucide-react";
import { Ajuan } from "../types";
import { fmtDate, fmtRupiah } from "../data/buildings";
import { G01Modal } from "./G01Modal";
import { normalizeDocFiles } from "../utils/fileUtils";

interface DocPreviewModalProps {
  docCode: "G01" | "G02" | "G03A" | "G03B" | "G03C" | string;
  ajuan?: Partial<Ajuan>;
  isAttached?: boolean;
  onClose: () => void;
  onUpdateLampiran?: (id: string, newLampiran: any) => void;
  onAction?: (id: string, type: string, extra?: any) => void;
  role?: string;
  title?: string;
  fileName?: string;
}

export const DocPreviewModal: React.FC<DocPreviewModalProps> = ({
  docCode,
  ajuan: aRaw = {},
  isAttached = true,
  onClose,
  onUpdateLampiran,
  onAction,
  role = "cabang",
  title: customTitle,
  fileName: customFileName
}) => {
  const a: Partial<Ajuan> = aRaw;
  const [activeSlide, setActiveSlide] = useState(1);
  const [attached, setAttached] = useState(isAttached);
  const [fileList, setFileList] = useState<string[]>(() => {
    if (customFileName) return [customFileName];
    if (docCode === "PPT" && a.dokumenPPT) {
      return normalizeDocFiles(a.dokumenPPT);
    }
    const keyMap: Record<string, string> = {
      G02: "Data Pendukung Pengajuan Gedung",
      G03A: "Akta Sewa Sebelumnya",
      G03B: "Sertifikat Tanah",
      G03C: "Izin Mendirikan Bangunan",
      G03D: "Dokumen Perubahan Kepemilikan"
    };
    const lampiranKey = keyMap[docCode];
    if (lampiranKey && a.dokumenLampiran?.[lampiranKey]) {
      return normalizeDocFiles(a.dokumenLampiran[lampiranKey]);
    }
    if (docCode === "G03D" && a.dokumenPerubahanPemilik) {
      return normalizeDocFiles(a.dokumenPerubahanPemilik);
    }
    return normalizeDocFiles(a.dokumenTahap?.[docCode]);
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (docCode === "G01") {
    return <G01Modal ajuan={a} onClose={onClose} />;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []) as File[];
    if (selected.length > 0) {
      const newNames = selected.map(f => f.name);
      const updatedList = [...fileList];
      newNames.forEach(fn => {
        if (!updatedList.includes(fn)) {
          updatedList.push(fn);
        }
      });
      setFileList(updatedList);
      setAttached(true);

      const docKeyMap: Record<string, string> = {
        G02: "g02",
        G03A: "g03a",
        G03B: "g03b",
        G03C: "g03c"
      };
      const key = docKeyMap[docCode];
      if (key) {
        const updatedLampiran = {
          ...(a.lampiran || { g01: true }),
          [key]: true
        };
        if (onUpdateLampiran && a.id) {
          onUpdateLampiran(a.id, updatedLampiran);
        }
      }

      const lampiranNameMap: Record<string, string> = {
        G02: "Data Pendukung Pengajuan Gedung",
        G03A: "Akta Sewa Sebelumnya",
        G03B: "Sertifikat Tanah",
        G03C: "Izin Mendirikan Bangunan",
        G03D: "Dokumen Perubahan Kepemilikan"
      };
      const lampDocKey = lampiranNameMap[docCode];

      if (onAction && a.id) {
        const patch: any = {};
        if (docCode === "PPT") {
          patch.dokumenPPT = updatedList;
          patch.dokumenTahap = {
            ...(a.dokumenTahap || {}),
            PPT: updatedList.length === 1 ? updatedList[0] : updatedList
          };
        } else {
          patch.dokumenTahap = {
            ...(a.dokumenTahap || {}),
            [docCode]: updatedList.length === 1 ? updatedList[0] : updatedList
          };
        }

        if (lampDocKey) {
          patch.dokumenLampiran = {
            ...(a.dokumenLampiran || {}),
            [lampDocKey]: updatedList.length === 1 ? updatedList[0] : updatedList
          };
          if (docCode === "G03D") {
            patch.dokumenPerubahanPemilik = updatedList.length === 1 ? updatedList[0] : updatedList;
          }
        }

        onAction(a.id, "updateAjuan", patch);
      }
    }
  };

  const handleRemoveSingleFile = (fileName: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus file "${fileName}"?`)) {
      const updatedList = fileList.filter(f => f !== fileName);
      setFileList(updatedList);
      const isStillAttached = updatedList.length > 0;
      setAttached(isStillAttached);

      const docKeyMap: Record<string, string> = {
        G02: "g02",
        G03A: "g03a",
        G03B: "g03b",
        G03C: "g03c"
      };
      const key = docKeyMap[docCode];
      if (key) {
        const updatedLampiran = {
          ...(a.lampiran || { g01: true }),
          [key]: isStillAttached
        };
        if (onUpdateLampiran && a.id) {
          onUpdateLampiran(a.id, updatedLampiran);
        }
      }

      const lampiranNameMap: Record<string, string> = {
        G02: "Data Pendukung Pengajuan Gedung",
        G03A: "Akta Sewa Sebelumnya",
        G03B: "Sertifikat Tanah",
        G03C: "Izin Mendirikan Bangunan",
        G03D: "Dokumen Perubahan Kepemilikan"
      };
      const lampDocKey = lampiranNameMap[docCode];

      if (onAction && a.id) {
        const patch: any = {};
        if (docCode === "PPT") {
          patch.dokumenPPT = updatedList;
          patch.dokumenTahap = {
            ...(a.dokumenTahap || {}),
            PPT: updatedList.length === 0 ? "" : (updatedList.length === 1 ? updatedList[0] : updatedList)
          };
        } else {
          patch.dokumenTahap = {
            ...(a.dokumenTahap || {}),
            [docCode]: updatedList.length === 0 ? "" : (updatedList.length === 1 ? updatedList[0] : updatedList)
          };
        }

        if (lampDocKey) {
          patch.dokumenLampiran = {
            ...(a.dokumenLampiran || {}),
            [lampDocKey]: updatedList.length === 0 ? "" : (updatedList.length === 1 ? updatedList[0] : updatedList)
          };
          if (docCode === "G03D") {
            patch.dokumenPerubahanPemilik = updatedList.length === 0 ? "" : (updatedList.length === 1 ? updatedList[0] : updatedList);
          }
        }

        onAction(a.id, "updateAjuan", patch);
      }
    }
  };

  const handleRemoveFile = () => {
    if (confirm(`Apakah Anda yakin ingin menghapus / menolak semua file untuk ${docCode}? Semua file harus diunggah ulang.`)) {
      setAttached(false);
      setFileList([]);
      const docKeyMap: Record<string, string> = {
        G02: "g02",
        G03A: "g03a",
        G03B: "g03b",
        G03C: "g03c"
      };
      const key = docKeyMap[docCode];
      if (key) {
        const updatedLampiran = {
          ...(a.lampiran || { g01: true }),
          [key]: false
        };
        if (onUpdateLampiran && a.id) {
          onUpdateLampiran(a.id, updatedLampiran);
        }
      }

      const lampiranNameMap: Record<string, string> = {
        G02: "Data Pendukung Pengajuan Gedung",
        G03A: "Akta Sewa Sebelumnya",
        G03B: "Sertifikat Tanah",
        G03C: "Izin Mendirikan Bangunan",
        G03D: "Dokumen Perubahan Kepemilikan"
      };
      const lampDocKey = lampiranNameMap[docCode];

      if (onAction && a.id) {
        const patch: any = {};
        if (docCode === "PPT") {
          patch.dokumenPPT = [];
          patch.dokumenTahap = {
            ...(a.dokumenTahap || {}),
            PPT: ""
          };
        } else {
          patch.dokumenTahap = {
            ...(a.dokumenTahap || {}),
            [docCode]: ""
          };
        }

        if (lampDocKey) {
          patch.dokumenLampiran = {
            ...(a.dokumenLampiran || {}),
            [lampDocKey]: ""
          };
          if (docCode === "G03D") {
            patch.dokumenPerubahanPemilik = "";
          }
        }

        onAction(a.id, "updateAjuan", patch);
      }
    }
  };

  const defaultFileDisplay = fileList.length > 0 ? fileList.join(", ") : "";

  const docTitles: Record<string, { title: string; subtitle: string; format: string; defaultFile: string }> = {
    G02: {
      title: "Data Pendukung Pengajuan Gedung",
      subtitle: "Presentasi Analisa Kebutuhan, Demografi & Studi Kelayakan Lokasi",
      format: "PPTX Presentation",
      defaultFile: defaultFileDisplay || `Data_Pendukung_${a.id || "AJ-NEW"}.pptx`
    },
    G03A: {
      title: "Akta Sewa Sebelumnya",
      subtitle: "Salinan Dokumen Perjanjian Legal Notaris & Hak Pakai Gedung",
      format: "PDF Document (Legal)",
      defaultFile: defaultFileDisplay || `Akta_Sewa_${a.id || "AJ-NEW"}.pdf`
    },
    G03B: {
      title: "Sertifikat Tanah",
      subtitle: "Dokumen Resmi BPN / Bukti Kepemilikan Lahan Bangunan",
      format: "PDF / JPEG High Resolution",
      defaultFile: defaultFileDisplay || `Sertifikat_Tanah_${a.id || "AJ-NEW"}.pdf`
    },
    G03C: {
      title: "Izin Mendirikan Bangunan",
      subtitle: "Surat Izin Resmi Tata Kota & kelayakan bangunan gedung",
      format: "PDF / JPEG High Resolution",
      defaultFile: defaultFileDisplay || `Dokumen_IMB_${a.id || "AJ-NEW"}.pdf`
    },
    G03D: {
      title: "Dokumen Perubahan Kepemilikan",
      subtitle: "Surat Kematian, Surat Wasiat, Akta Jual Beli, atau Dokumen Ahli Waris",
      format: "PDF / JPEG Document",
      defaultFile: defaultFileDisplay || `Perubahan_Pemilik_${a.id || "AJ-NEW"}.pdf`
    },
    PPT: {
      title: "Materi Presentasi Pembahasan",
      subtitle: "Bahan Presentasi PPT Pembahasan Kelayakan Gedung oleh Marketing",
      format: "PPTX Presentation",
      defaultFile: defaultFileDisplay || `PPT_Pembahasan_${a.id || "AJ-NEW"}.pptx`
    },
    SPN: {
      title: "Surat Penugasan Negosiasi",
      subtitle: "Surat Instruksi Penugasan Negosiasi dari Marketing ke Cabang",
      format: "PDF / DOCX Document",
      defaultFile: defaultFileDisplay || `SPN_Penugasan_${a.id || "AJ-NEW"}.pdf`
    },
    HN: {
      title: "Hasil Kesepakatan Negosiasi",
      subtitle: "Berita Acara / Dokumen Hasil Negosiasi Harga & Kesepakatan Sewa",
      format: "PDF / DOCX Document",
      defaultFile: defaultFileDisplay || `HN_Hasil_Negosiasi_${a.id || "AJ-NEW"}.pdf`
    },
    SIP: {
      title: "Surat Izin Prinsip",
      subtitle: "Surat Izin Prinsip resmi yang diterbitkan Direktur",
      format: "PDF Document",
      defaultFile: defaultFileDisplay || `Surat_Izin_Prinsip_${a.id || "AJ-NEW"}.pdf`
    },
    SACC: {
      title: "Surat ACC",
      subtitle: "Surat Persetujuan ACC Sewa Gedung dari Direksi",
      format: "PDF Document",
      defaultFile: defaultFileDisplay || `Surat_ACC_${a.id || "AJ-NEW"}.pdf`
    },
    SINF: {
      title: "Surat Informasi",
      subtitle: "Surat Informasi pelaksanaan dan ketentuan sewa",
      format: "PDF Document",
      defaultFile: defaultFileDisplay || `Surat_Informasi_${a.id || "AJ-NEW"}.pdf`
    },
    HP: {
      title: "Hitungan Pajak",
      subtitle: "Rincian kalkulasi PPh & PBB sewa gedung",
      format: "PDF / XLS Document",
      defaultFile: defaultFileDisplay || `Hitungan_Pajak_${a.id || "AJ-NEW"}.pdf`
    },
    SKD: {
      title: "SK Diren",
      subtitle: "Surat Keputusan Direktur mengenai sewa gedung",
      format: "PDF Document",
      defaultFile: defaultFileDisplay || `SK_Diren_${a.id || "AJ-NEW"}.pdf`
    },
    DA: {
      title: "Draft Akta",
      subtitle: "Draft Perjanjian Sewa Menyewa dari Notaris",
      format: "PDF / WORD Document",
      defaultFile: defaultFileDisplay || `Draft_Akta_${a.id || "AJ-NEW"}.pdf`
    },
    FTTD: {
      title: "Foto Proses TTD",
      subtitle: "Dokumentasi Foto Penandatanganan Akta Sewa",
      format: "JPEG / PNG Image",
      defaultFile: defaultFileDisplay || `Foto_TTD_${a.id || "AJ-NEW"}.jpg`
    },
    DTTD: {
      title: "Dokumen yang Sudah TTD",
      subtitle: "Dokumen Akta Perjanjian Sewa yang Telah Ditandatangani",
      format: "PDF Document",
      defaultFile: defaultFileDisplay || `Dokumen_Sudah_TTD_${a.id || "AJ-NEW"}.pdf`
    }
  };

  const currentMeta = docTitles[docCode] || {
    title: customTitle || "Dokumen Lampiran Pengajuan",
    subtitle: "Dokumen Pendukung Pengajuan Gedung Ganesha Operation",
    format: "PDF / Document",
    defaultFile: defaultFileDisplay || `Lampiran_${a.id || "AJ-NEW"}.pdf`
  };

  const handleDownloadSim = () => {
    alert(`Mengunduh file: ${currentMeta.defaultFile}...`);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[80] overflow-y-auto">
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept={
          docCode === "G02" || docCode === "PPT"
            ? ".ppt,.pptx"
            : docCode === "HP"
            ? ".pdf,.doc,.docx,.xls,.xlsx"
            : ".pdf,.jpg,.jpeg,.png,.doc,.docx"
        }
        className="hidden"
      />

      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8 overflow-hidden border border-slate-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold shrink-0">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                {currentMeta.title}
                {attached ? (
                  <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-300">
                    <CheckCircle size={10} /> Terlampir ({fileList.length} File)
                  </span>
                ) : (
                  <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1 border border-amber-300">
                    <AlertCircle size={10} /> Belum Ada File
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-500">{currentMeta.subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto bg-slate-50 space-y-4">
          {/* Metadata Card */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Jumlah File:</span>
              <span className="font-bold text-slate-800 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200 mt-1 inline-block">
                {fileList.length} File Terlampir
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Format:</span>
              <span className="font-semibold text-slate-700">{currentMeta.format}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Status Ajuan:</span>
              <span className="font-semibold text-slate-700">{a.id || "DRAFT"} ({a.gedung || "Gedung"})</span>
            </div>
          </div>

          {/* List of Files Card */}
          {fileList.length > 0 && (
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-2.5">
              <span className="text-slate-500 block text-[10px] uppercase font-bold tracking-wider">Daftar File Dokumen:</span>
              <div className="space-y-1.5">
                {fileList.map((fn, idx) => (
                  <div key={`${fn}-${idx}`} className="flex items-center justify-between bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg px-3 py-2 text-xs transition-all">
                    <div className="flex items-center gap-2 truncate pr-2">
                      <FileText size={14} className="text-orange-600 shrink-0" />
                      <span className="font-semibold text-slate-800 truncate" title={fn}>{fn}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob([`Simulasi unduhan berkas: ${fn}\nID Ajuan: ${a.id || "DRAFT"}`], { type: "text/plain" });
                          const url = URL.createObjectURL(blob);
                          const anchor = document.createElement("a");
                          anchor.href = url;
                          anchor.download = fn;
                          document.body.appendChild(anchor);
                          anchor.click();
                          document.body.removeChild(anchor);
                          URL.revokeObjectURL(url);
                        }}
                        className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md cursor-pointer"
                        title="Download file ini"
                      >
                        <Download size={13} />
                      </button>
                      {(() => {
                        const canUploadThisDoc =
                          docCode === "G03C"
                            ? role === "cabang"
                            : role === "cabang"
                            ? (a.currentStage || 1) <= 2
                            : (role === "marketing" || role === "staff_mkt")
                            ? docCode === "PPT" || docCode === "SPN"
                            : role === "manajer"
                            ? docCode === "SIP"
                            : role === "diren"
                            ? ["SACC", "SINF", "HP", "SKD", "DA", "FTTD", "DTTD", "HN"].includes(docCode)
                            : true;

                        return canUploadThisDoc && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSingleFile(fn)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                            title="Hapus file ini"
                          >
                            <Trash2 size={13} />
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!attached ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="bg-white rounded-2xl border-2 border-dashed border-orange-300 hover:border-orange-500 hover:bg-orange-50/50 p-8 text-center space-y-3 cursor-pointer transition-all shadow-2xs group"
            >
              <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto font-bold group-hover:scale-110 transition-transform">
                <Upload size={22} />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Unggah {currentMeta.title}</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Klik di sini untuk memilih dan mengunggah file {currentMeta.title} ({docCode === "G02" || docCode === "PPT" ? "Format PPT / PPTX" : "Format PDF / JPEG / PNG"}).
                </p>
              </div>
              <button
                type="button"
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-colors shadow-2xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload size={14} /> Pilih & Unggah File
              </button>
            </div>
          ) : (
            <>
              {/* Document Specific Simulated Previews */}
              {docCode === "G02" && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="bg-slate-900 text-white px-4 py-2.5 text-xs flex items-center justify-between font-mono">
                    <span>PRESENTASI KEBUTUHAN & ANALISA LOKASI (G02)</span>
                    <span className="text-slate-400">Slide {activeSlide} / 3</span>
                  </div>

                  <div className="p-6 bg-slate-100 min-h-[300px] flex flex-col justify-between">
                    {activeSlide === 1 && (
                      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-md space-y-4">
                        <div className="border-b border-slate-200 pb-3">
                          <span className="text-[10px] font-bold uppercase text-orange-600 tracking-wider">SLIDE 1 — PROFIL & JUSTIFIKASI</span>
                          <h4 className="text-base font-extrabold text-slate-900 mt-1">Analisa Kelayakan Lokasi & Kebutuhan Gedung</h4>
                          <p className="text-xs text-slate-600 mt-0.5">Pengajuan {a.jenis || "Gedung"} — Cabang {a.cabang || "GO"}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                            <span className="font-bold text-orange-900 block mb-1">Target Siswa Baru</span>
                            <span className="text-slate-700">{a.okupansi || 450} Siswa Aktif / Target {a.kapasitas || 600} Siswa</span>
                          </div>
                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                            <span className="font-bold text-blue-900 block mb-1">Estimasi Biaya Sewa</span>
                            <span className="text-slate-700">{a.hargaUsulan ? fmtRupiah(a.hargaUsulan) : "Rp 500.000.000"} / Tahun</span>
                          </div>
                        </div>
                        <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                          <strong>Alasan Utama:</strong> {a.alasan || "Lokasi strategis dekat dengan pusat sekolah favorit, akses jalan raya 2 jalur, dan area parkir memadai."}
                        </div>
                      </div>
                    )}

                    {activeSlide === 2 && (
                      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-md space-y-4">
                        <div className="border-b border-slate-200 pb-3">
                          <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider">SLIDE 2 — DEMOGRAFI & KOMPETITOR</span>
                          <h4 className="text-base font-extrabold text-slate-900 mt-1">Peta Radius Sekolah & Potensi Siswa</h4>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg">
                            <span className="font-semibold text-slate-700">SMAN 1 & SMPN 1 Kota</span>
                            <span className="text-emerald-700 font-bold">Jarak: 350 meter (Sangat Dekat)</span>
                          </div>
                          <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg">
                            <span className="font-semibold text-slate-700">Akses Transportasi Umum</span>
                            <span className="text-emerald-700 font-bold">Dilalui 3 Trayek Angkot & Bus</span>
                          </div>
                          <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg">
                            <span className="font-semibold text-slate-700">Kapasitas Parkir Motor/Mobil</span>
                            <span className="text-slate-700">~40 Motor, 6 Mobil</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSlide === 3 && (
                      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-md space-y-4">
                        <div className="border-b border-slate-200 pb-3">
                          <span className="text-[10px] font-bold uppercase text-emerald-600 tracking-wider">SLIDE 3 — KESIMPULAN & REKOMENDASI</span>
                          <h4 className="text-base font-extrabold text-slate-900 mt-1">Rekomendasi Tim Cabang & Marketing</h4>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          Gedung ini sangat layak untuk ditindaklanjuti ke tahap pembahasan Komite Manajemen (Tahap 3). Negosiasi harga usulan dari pemilik disarankan berada pada kisaran {a.hargaUsulan ? fmtRupiah(a.hargaUsulan) : "harga usulan"}.
                        </p>
                      </div>
                    )}

                    {/* Slide Selector */}
                    <div className="flex justify-center items-center gap-2 mt-4">
                      {[1, 2, 3].map((s) => (
                        <button
                          key={s}
                          onClick={() => setActiveSlide(s)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            activeSlide === s
                              ? "bg-slate-900 text-white"
                              : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-200"
                          }`}
                        >
                          Slide {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {docCode === "G03A" && (
                <div className="bg-white rounded-2xl border border-slate-300 p-6 shadow-2xs font-serif text-slate-800 text-xs space-y-4">
                  <div className="text-center border-b-2 border-slate-900 pb-3">
                    <h4 className="font-bold text-sm tracking-wider uppercase text-slate-900">AKTA PERJANJIAN SEWA MENYEWA (G03A)</h4>
                    <p className="text-[10px] text-slate-600 font-sans mt-0.5">Notaris: Hj. Ratna Juwita, S.H., M.Kn. · No. Akta: 142/LEG/2024</p>
                  </div>
                  <p className="leading-relaxed">
                    Pada hari ini, telah disepakati Perjanjian Sewa Menyewa Bangunan Gedung antara Pihak Pertama (Pemilik Gedung: <strong>{a.namaPemilik || "Pemilik Gedung"}</strong>) dan Pihak Kedua (<strong>Ganesha Operation Cabang {a.cabang || "Cabang"}</strong>).
                  </p>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 font-sans space-y-1 text-[11px]">
                    <div><strong>Alamat Objek Sewa:</strong> {a.alamatUsulan || a.gedung || "Alamat Gedung"}</div>
                    <div><strong>Masa Berlaku Sewa:</strong> {a.masaSewaUsulan || "3 Tahun"} ({fmtDate(a.tglAwalUsulan || a.tglAwalSewa)} s/d {fmtDate(a.tglAkhirUsulan || a.tglAkhirSewa)})</div>
                    <div><strong>Nilai Sewa Disepakati:</strong> {a.hargaUsulan ? fmtRupiah(a.hargaUsulan) : "Rp 450.000.000"} / Tahun</div>
                  </div>
                  <p className="text-[10px] italic text-slate-500 font-sans text-center border-t border-slate-200 pt-3">
                    *** Dokumen terlegalisir dan tersimpan di database arsip Sekretariat GO Pusat ***
                  </p>
                </div>
              )}

              {docCode === "G03B" && (
                <div className="bg-emerald-50/60 rounded-2xl border border-emerald-300 p-6 shadow-2xs text-slate-800 text-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-emerald-300 pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">BADAN PERTANAHAN NASIONAL (BPN)</span>
                      <h4 className="font-bold text-sm text-emerald-950">SERTIFIKAT HAK MILIK / HAK GUNA BANGUNAN (G03B)</h4>
                    </div>
                    <span className="text-xs font-mono font-bold bg-emerald-200 text-emerald-900 px-2 py-1 rounded-lg">
                      SHM No. 04821
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 font-sans text-[11px]">
                    <div className="bg-white p-3 rounded-xl border border-emerald-200">
                      <span className="text-slate-400 block text-[10px]">Atas Nama Pemilik:</span>
                      <strong className="text-slate-800 text-xs">{a.namaPemilik || "Pemilik Lahan"}</strong>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-200">
                      <span className="text-slate-400 block text-[10px]">Luas Tanah & Bangunan:</span>
                      <strong className="text-slate-800 text-xs">480 m² (2 Lantai)</strong>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-emerald-200 font-sans text-[11px]">
                    <span className="text-slate-400 block text-[10px]">Lokasi Persil:</span>
                    <span className="text-slate-800">{a.alamatUsulan || a.gedung || "Lokasi Bangunan Gedung Cabang"}</span>
                  </div>
                </div>
              )}

              {docCode === "G03C" && (
                <div className="bg-blue-50/60 rounded-2xl border border-blue-300 p-6 shadow-2xs text-slate-800 text-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-blue-300 pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">DINAS PENANAMAN MODAL & TATA KOTA</span>
                      <h4 className="font-bold text-sm text-blue-950">IZIN MENDIRIKAN BANGUNAN / PBG (G03C)</h4>
                    </div>
                    <span className="text-xs font-mono font-bold bg-blue-200 text-blue-900 px-2 py-1 rounded-lg">
                      IMB No. 503/641.1/PBG/2023
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-blue-200 font-sans text-[11px] space-y-1">
                    <div><strong>Fungsi Bangunan:</strong> Bangunan Usaha / Bimbingan Belajar & Pendidikan</div>
                    <div><strong>Jumlah Lantai:</strong> 2 (Dua) Lantai Permanen</div>
                    <div><strong>Kelayakan Struktur:</strong> Lolos Uji Kelayakan Konstruksi & Resiko Kebakaran</div>
                  </div>
                </div>
              )}

              {docCode === "PPT" && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="bg-slate-900 text-white px-4 py-2.5 text-xs flex items-center justify-between font-mono">
                    <span>PPT PEMBAHASAN KOMITE MANAJEMEN (PPT)</span>
                    <span className="text-slate-400">Halaman Tunggal</span>
                  </div>
                  <div className="p-6 bg-slate-100 min-h-[250px] flex flex-col justify-between">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-md space-y-4">
                      <div className="border-b border-slate-200 pb-3">
                        <span className="text-[10px] font-bold uppercase text-orange-600 tracking-wider">PPT PEMBAHASAN — MARKETING PUSAT</span>
                        <h4 className="text-base font-extrabold text-slate-900 mt-1">Bahan Presentasi PPT Pembahasan Kelayakan Gedung</h4>
                        <p className="text-xs text-slate-600 mt-0.5">Pengajuan {a.id || "AJ-NEW"} — Gedung {a.gedung || "Gedung"}</p>
                      </div>
                      <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                        <div><strong>Catatan PPT:</strong> {a.catatanPPT || "—"}</div>
                        <div><strong>Total Dokumen Diunggah:</strong> {a.dokumenPPT?.length || 0} file PPT</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {docCode === "SPN" && (
                <div className="bg-amber-50/60 rounded-2xl border border-amber-300 p-6 shadow-2xs text-slate-800 text-xs space-y-4">
                  <div className="text-center border-b-2 border-slate-900 pb-3 font-sans">
                    <h4 className="font-bold text-sm tracking-wider uppercase text-slate-900">SURAT PENUGASAN NEGOSIASI</h4>
                    <p className="text-[10px] text-slate-600 mt-0.5">Diterbitkan oleh Tim Marketing Pusat</p>
                  </div>
                  <div className="space-y-2 font-sans text-xs">
                    <p>Kepada Yth,</p>
                    <p className="font-bold">Penanggung jawab Negosiasi: {a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}</p>
                    <p className="leading-relaxed">
                      Dengan ini Marketing Pusat menugaskan Saudara untuk melaksanakan proses negosiasi sewa gedung dengan pemilik atas objek gedung <strong>{a.gedung}</strong> ({a.cabang}) dengan target sewa terbaik dan memenuhi kriteria kelayakan Ganesha Operation.
                    </p>
                  </div>
                </div>
              )}

              {docCode === "HN" && (
                <div className="bg-emerald-50/60 rounded-2xl border border-emerald-300 p-6 shadow-2xs text-slate-800 text-xs space-y-4">
                  <div className="text-center border-b-2 border-slate-900 pb-3 font-sans">
                    <h4 className="font-bold text-sm tracking-wider uppercase text-slate-900">BERITA ACARA HASIL NEGOSIASI</h4>
                    <p className="text-[10px] text-slate-600 mt-0.5">Disusun dan Diunggah oleh Tim Cabang / Negosiator</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-sans text-[11px]">
                    <div className="bg-white p-3 rounded-xl border border-emerald-200">
                      <span className="text-slate-400 block text-[10px]">Harga Kesepakatan:</span>
                      <strong className="text-emerald-700 text-sm">Rp {a.negosiasi?.hargaNegosiasi?.toLocaleString("id-ID")} / Tahun</strong>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-200">
                      <span className="text-slate-400 block text-[10px]">Masa Sewa:</span>
                      <strong className="text-slate-800 text-xs">{a.negosiasi?.masaSewaNego} Tahun</strong>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-200">
                      <span className="text-slate-400 block text-[10px]">Tanggal Awal Sewa:</span>
                      <strong className="text-slate-800 text-xs">{a.negosiasi?.tglAwalSewaSepakat || "—"}</strong>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-emerald-200">
                      <span className="text-slate-400 block text-[10px]">Tanggal Akhir Sewa:</span>
                      <strong className="text-slate-800 text-xs">{a.negosiasi?.tglAkhirSewaSepakat || "—"}</strong>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-emerald-200 font-sans text-[11px] space-y-1">
                    <div><strong>Penanggung jawab Negosiasi:</strong> {a.negosiasi?.negoJabatan || "—"} - {a.negosiasi?.negoNama || "—"}</div>
                    <div><strong>Notaris Ditanggung:</strong> {a.negosiasi?.kesepakatanNotaris || "—"}</div>
                    <div><strong>PBB Ditanggung:</strong> {a.negosiasi?.kesepakatanPbb || "—"}</div>
                    <div><strong>PPh Ditanggung:</strong> {a.negosiasi?.kesepakatanPph || "—"}</div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-200">
          <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
            <span>Dokumen {currentMeta.title} Pengajuan {a.id || "DRAFT"}</span>
            {docCode === "G03C" && (
              <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-300">
                IMB — Opsional
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {(() => {
              const canUploadThisDoc =
                docCode === "G03C"
                  ? role === "cabang"
                  : role === "cabang"
                  ? (a.currentStage || 1) <= 2
                  : (role === "marketing" || role === "staff_mkt")
                  ? docCode === "PPT" || docCode === "SPN"
                  : role === "manajer"
                  ? docCode === "SIP"
                  : role === "diren"
                  ? ["SACC", "SINF", "HP", "SKD", "DA", "FTTD", "DTTD", "HN"].includes(docCode)
                  : true;

              return (
                <>
                  {canUploadThisDoc && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold border border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload size={14} /> {attached ? `+ Tambah File ${docCode}` : `Unggah File ${currentMeta.title}`}
                    </button>
                  )}
                  {attached && (
                    <>
                      {canUploadThisDoc && (
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                          title="Hapus / Tolak Semua File"
                        >
                          <Trash2 size={14} /> Hapus Semua
                        </button>
                      )}
                    </>
                  )}
                </>
              );
            })()}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
