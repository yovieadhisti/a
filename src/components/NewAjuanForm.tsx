import React, { useState } from "react";
import {
  X,
  Building2,
  MapPin,
  DollarSign,
  Upload,
  FileText,
  Send,
  Eye,
  RotateCcw,
  Lock,
  FileUp,
  FileCheck,
  AlertCircle,
  MessageSquare,
  Trash2,
  History
} from "lucide-react";
import { Building, Ajuan, JenisAjuan, LampiranState } from "../types";
import { fmtRupiah, hitungMasaSewa, hitungDetailMasaSewa, fmtDate } from "../data/buildings";
import { G01Modal } from "./G01Modal";
import { normalizeDocFiles } from "../utils/fileUtils";
import { getActiveStageReturnDetails } from "../utils/returnHelper";

interface NewAjuanFormProps {
  jenis: JenisAjuan;
  prefill: Building | null;
  existingAjuan?: Ajuan | null;
  isResubmit?: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  onLihatProfil?: () => void;
  onAddKomentar?: (teks: string) => void;
}

export const NewAjuanForm: React.FC<NewAjuanFormProps> = ({
  jenis,
  prefill,
  existingAjuan,
  isResubmit,
  onClose,
  onSubmit,
  onLihatProfil,
  onAddKomentar
}) => {
  const butuhAlamatBaru = jenis === "Perpindahan" || jenis === "Pembukaan Baru";
  const ex = existingAjuan;

  const [form, setForm] = useState({
    cabang: prefill?.cabang || ex?.cabang || "",
    kota: prefill?.kota || ex?.kota || "",
    sekretariat: prefill?.sekretariat || ex?.sekretariat || "",
    namaGedungSuperapps: prefill?.gedung || ex?.gedung || "",
    alamatGedungLama: prefill?.alamat || ex?.alamatUsulan || "",
    tglAwalSewaLama: prefill?.tglAwal || ex?.tglAwalSewa || "",
    tglAkhirSewaLama: prefill?.tglAkhir || ex?.tglAkhirSewa || "",
    tglAwalUsulan: ex?.tglAwalUsulan || prefill?.tglAkhir || "",
    tglAkhirUsulan: ex?.tglAkhirUsulan || "",
    hargaUsulanPerTahun: ex?.hargaUsulanPerTahun
      ? String(ex.hargaUsulanPerTahun)
      : ex?.hargaUsulan
      ? String(ex.hargaUsulan)
      : "",
    provinsiBaru: ex?.provinsiBaru || "",
    kotaKabBaru: ex?.kotaKabBaru || "",
    kecamatanBaru: ex?.kecamatanBaru || "",
    kelurahanBaru: ex?.kelurahanBaru || "",
    rwBaru: ex?.rwBaru || "",
    rtBaru: ex?.rtBaru || "",
    alamatBaru: ex?.alamatBaru || "",
    koordinat: ex?.koordinat || "",
    namaPemilik: ex?.namaPemilikLama || ex?.namaPemilik || (jenis === "Perpanjangan" || jenis === "Penutupan" ? "H. Ahmad Sanusi" : ""),
    kontakPemilik: ex?.kontakPemilikLama || ex?.kontakPemilik || (jenis === "Perpanjangan" || jenis === "Penutupan" ? "0812-3456-7890" : ""),
    alasan: ex?.alasan || ""
  });

  const [ubahPemilik, setUbahPemilik] = useState(ex?.ubahPemilik || false);
  const [jenisDokumenPemilik, setJenisDokumenPemilik] = useState<string>(
    ex?.jenisDokumenPemilik || "Surat Wasiat & Penetapan Ahli Waris"
  );
  const [dokumenPemilikFiles, setDokumenPemilikFiles] = useState<File[]>([]);
  const [existingDokumenPemilik, setExistingDokumenPemilik] = useState<string[]>(() =>
    normalizeDocFiles(ex?.dokumenPerubahanPemilik || ex?.dokumenLampiran?.["Dokumen Perubahan Kepemilikan"])
  );
  const [namaPemilikBaru, setNamaPemilikBaru] = useState<string>(ex?.namaPemilikBaru || "");
  const [kontakPemilikBaru, setKontakPemilikBaru] = useState<string>(ex?.kontakPemilikBaru || "");
  const [showDiskusiDrawer, setShowDiskusiDrawer] = useState(false);
  const [komentarText, setKomentarText] = useState("");

  const [files, setFiles] = useState<Record<string, File[]>>({
    g02: [],
    g03a: [],
    g03b: [],
    g03c: []
  });

  const [existingFiles, setExistingFiles] = useState<Record<string, string[]>>(() => ({
    g02: normalizeDocFiles(ex?.dokumenLampiran?.["Data Pendukung Pengajuan Gedung"]),
    g03a: normalizeDocFiles(ex?.dokumenLampiran?.["Akta Sewa Sebelumnya"]),
    g03b: normalizeDocFiles(ex?.dokumenLampiran?.["Sertifikat Tanah"]),
    g03c: normalizeDocFiles(ex?.dokumenLampiran?.["Izin Mendirikan Bangunan"])
  }));

  const [g01Preview, setG01Preview] = useState(false);

  // Dynamic Section Numbering
  let currentSectionIdx = 1;
  const secGedungInfo = currentSectionIdx++;
  const secLokasiBaru = butuhAlamatBaru ? currentSectionIdx++ : null;
  const secHargaUsulan = jenis !== "Penutupan" ? currentSectionIdx++ : null;
  const secPemilikGedung = currentSectionIdx++;
  const secLampiranDokumen = currentSectionIdx++;

  function set(k: string, v: any) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function pickDokumenPemilik() {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = ".pdf,.jpg,.jpeg,.png";
    input.onchange = (e: any) => {
      const selected = Array.from(e.target.files || []) as File[];
      if (selected.length > 0) {
        setDokumenPemilikFiles((prev) => [...prev, ...selected]);
      }
    };
    input.click();
  }

  const isAwalMundur = Boolean(
    form.tglAwalUsulan &&
    form.tglAwalSewaLama &&
    form.tglAwalUsulan < form.tglAwalSewaLama
  );
  const isOverlappingLama = Boolean(
    form.tglAwalUsulan &&
    form.tglAkhirSewaLama &&
    form.tglAwalUsulan < form.tglAkhirSewaLama
  );
  const isAkhirLebihKecil = Boolean(
    form.tglAwalUsulan &&
    form.tglAkhirUsulan &&
    form.tglAkhirUsulan <= form.tglAwalUsulan
  );

  const masaSewaLama = hitungMasaSewa(form.tglAwalSewaLama, form.tglAkhirSewaLama);

  // Auto calculate duration (years & months) and pricing
  const detailMasaSewaUsulan = hitungDetailMasaSewa(form.tglAwalUsulan, form.tglAkhirUsulan);
  const totalMonthsUsulan = detailMasaSewaUsulan ? detailMasaSewaUsulan.totalMonths : 0;
  const masaSewaUsulanStr = detailMasaSewaUsulan ? detailMasaSewaUsulan.label : undefined;

  const hargaPerTahun = Number(form.hargaUsulanPerTahun) || 0;
  const hargaPerBulan = Math.round(hargaPerTahun / 12);
  const totalBiaya =
    totalMonthsUsulan > 0 && hargaPerTahun > 0
      ? (totalMonthsUsulan % 12 === 0
          ? hargaPerTahun * (totalMonthsUsulan / 12)
          : Math.round((hargaPerTahun / 12) * totalMonthsUsulan))
      : undefined;

  const currentNamaPemilik = (jenis === "Perpanjangan" && ubahPemilik) ? (namaPemilikBaru || form.namaPemilik) : form.namaPemilik;
  const currentKontakPemilik = (jenis === "Perpanjangan" && ubahPemilik) ? (kontakPemilikBaru || form.kontakPemilik) : form.kontakPemilik;

  const allDokumenPemilikNames = [
    ...existingDokumenPemilik,
    ...dokumenPemilikFiles.map((f) => f.name)
  ];

  const draftAjuan: Partial<Ajuan> = {
    id: ex?.id || "DRAFT",
    jenis,
    cabang: form.cabang || prefill?.cabang,
    kota: form.kota || prefill?.kota,
    gedung: form.namaGedungSuperapps || prefill?.gedung,
    sekretariat: prefill?.sekretariat,
    tglAwalSewa: form.tglAwalSewaLama,
    tglAkhirSewa: form.tglAkhirSewaLama,
    tglAwalUsulan: form.tglAwalUsulan,
    tglAkhirUsulan: form.tglAkhirUsulan,
    ruangan: prefill?.ruangan,
    kapasitas: prefill?.kapasitas,
    okupansi: prefill?.okupansi,
    hargaUsulanPerTahun: hargaPerTahun || undefined,
    hargaUsulan: hargaPerTahun || undefined,
    hargaPerBulan: hargaPerBulan || undefined,
    masaSewaUsulan: masaSewaUsulanStr,
    totalBiaya,
    namaPemilik: currentNamaPemilik,
    kontakPemilik: currentKontakPemilik,
    namaPemilikLama: form.namaPemilik,
    kontakPemilikLama: form.kontakPemilik,
    ubahPemilik: jenis === "Perpanjangan" ? ubahPemilik : false,
    jenisDokumenPemilik: ubahPemilik ? jenisDokumenPemilik : undefined,
    dokumenPerubahanPemilik: ubahPemilik && allDokumenPemilikNames.length > 0 ? (allDokumenPemilikNames.length === 1 ? allDokumenPemilikNames[0] : allDokumenPemilikNames) : undefined,
    namaPemilikBaru: ubahPemilik ? namaPemilikBaru : undefined,
    kontakPemilikBaru: ubahPemilik ? kontakPemilikBaru : undefined,
    alasan: form.alasan,
    alamatUsulan: form.alamatBaru || undefined
  };

  function pickFile(key: string) {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = key === "g02" ? ".ppt,.pptx,.pdf" : ".pdf,.jpg,.jpeg,.png";
    input.onchange = (e: any) => {
      const selected = Array.from(e.target.files || []) as File[];
      if (selected.length > 0) {
        setFiles((prev) => ({
          ...prev,
          [key]: [...(prev[key] || []), ...selected]
        }));
      }
    };
    input.click();
  }

  function removeSelectedFile(key: string, index: number) {
    setFiles((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((_, i) => i !== index)
    }));
  }

  function removeExistingFile(key: string, fileName: string) {
    setExistingFiles((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((f) => f !== fileName)
    }));
  }

  function clearAllFiles(key: string) {
    setFiles((prev) => ({ ...prev, [key]: [] }));
    setExistingFiles((prev) => ({ ...prev, [key]: [] }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();

    if (jenis === "Perpanjangan" && ubahPemilik) {
      if (allDokumenPemilikNames.length === 0) {
        alert("Wajib mengunggah Dokumen Legalitas Pendukung (Surat Wasiat, Surat Kematian, AJB, dll) untuk mengubah data pemilik gedung!");
        return;
      }
      if (!namaPemilikBaru.trim()) {
        alert("Silakan isi Nama Pemilik Baru!");
        return;
      }
      if (!kontakPemilikBaru.trim()) {
        alert("Silakan isi Kontak Pemilik Baru!");
        return;
      }
    }

    const alamatUsulan = butuhAlamatBaru
      ? `${form.alamatBaru}, RT ${form.rtBaru}/RW ${form.rwBaru}, ${form.kelurahanBaru}, ${form.kecamatanBaru}, ${form.kotaKabBaru}, ${form.provinsiBaru}`
      : undefined;
    const okupansiTA2627 = prefill?.okupansi ? Math.round((prefill.okupansi || 0) * 0.93) : undefined;

    const isPenutupan = jenis === "Penutupan";

    const g02List = [...(existingFiles.g02 || []), ...(files.g02 || []).map((f) => f.name)];
    const g03aList = [...(existingFiles.g03a || []), ...(files.g03a || []).map((f) => f.name)];
    const g03bList = [...(existingFiles.g03b || []), ...(files.g03b || []).map((f) => f.name)];
    const g03cList = [...(existingFiles.g03c || []), ...(files.g03c || []).map((f) => f.name)];
    const pemilikList = allDokumenPemilikNames;

    const lampiran: LampiranState = {
      g01: true,
      g02: g02List.length > 0,
      g03a: g03aList.length > 0,
      g03b: isPenutupan ? false : g03bList.length > 0,
      g03c: isPenutupan ? false : g03cList.length > 0
    };

    const dokumenLampiran: Record<string, string | string[]> = { ...(ex?.dokumenLampiran || {}) };
    if (g02List.length > 0) dokumenLampiran["Data Pendukung Pengajuan Gedung"] = g02List.length === 1 ? g02List[0] : g02List;
    else delete dokumenLampiran["Data Pendukung Pengajuan Gedung"];

    if (g03aList.length > 0) dokumenLampiran["Akta Sewa Sebelumnya"] = g03aList.length === 1 ? g03aList[0] : g03aList;
    else delete dokumenLampiran["Akta Sewa Sebelumnya"];

    if (!isPenutupan && g03bList.length > 0) dokumenLampiran["Sertifikat Tanah"] = g03bList.length === 1 ? g03bList[0] : g03bList;
    else delete dokumenLampiran["Sertifikat Tanah"];

    if (!isPenutupan && g03cList.length > 0) dokumenLampiran["Izin Mendirikan Bangunan"] = g03cList.length === 1 ? g03cList[0] : g03cList;
    else delete dokumenLampiran["Izin Mendirikan Bangunan"];

    if (pemilikList.length > 0) {
      dokumenLampiran["Dokumen Perubahan Kepemilikan"] = pemilikList.length === 1 ? pemilikList[0] : pemilikList;
    }

    const docPemilikFinal = ubahPemilik && pemilikList.length > 0
      ? (pemilikList.length === 1 ? pemilikList[0] : pemilikList)
      : undefined;

    onSubmit({
      ...form,
      namaPemilik: (jenis === "Perpanjangan" && ubahPemilik) ? namaPemilikBaru : form.namaPemilik,
      kontakPemilik: (jenis === "Perpanjangan" && ubahPemilik) ? kontakPemilikBaru : form.kontakPemilik,
      namaPemilikLama: form.namaPemilik,
      kontakPemilikLama: form.kontakPemilik,
      ubahPemilik: jenis === "Perpanjangan" ? ubahPemilik : false,
      jenisDokumenPemilik: ubahPemilik ? jenisDokumenPemilik : undefined,
      dokumenPerubahanPemilik: docPemilikFinal,
      namaPemilikBaru: ubahPemilik ? namaPemilikBaru : undefined,
      kontakPemilikBaru: ubahPemilik ? kontakPemilikBaru : undefined,
      tglAwalUsulan: form.tglAwalUsulan || undefined,
      tglAkhirUsulan: form.tglAkhirUsulan || undefined,
      hargaUsulanPerTahun: hargaPerTahun || undefined,
      hargaUsulan: hargaPerTahun || undefined,
      hargaPerBulan: hargaPerBulan || undefined,
      masaSewaUsulan: masaSewaUsulanStr,
      totalBiaya,
      alamatUsulan,
      okupansiTA2627,
      isDraft: false,
      lampiran,
      dokumenLampiran
    });
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="flex gap-4 max-w-7xl w-full items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-6 overflow-hidden border border-slate-200">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                <Building2 size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  {isResubmit
                    ? `Ajukan Ulang — ${existingAjuan?.id}`
                    : existingAjuan
                    ? `Lengkapi Data — ${existingAjuan.id}`
                    : `Form Pengajuan Baru — ${jenis}`}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {prefill ? `${prefill.gedung} (${prefill.cabang})` : "Isi rincian pengajuan sewa gedung"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {existingAjuan && (
                <button
                  type="button"
                  onClick={() => setShowDiskusiDrawer(!showDiskusiDrawer)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                    showDiskusiDrawer
                      ? "bg-orange-100 text-orange-700 border-orange-300 shadow-2xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                  }`}
                  title="Buka Catatan & Diskusi"
                >
                  <MessageSquare size={14} className="text-orange-500" />
                  <span>Catatan &amp; Diskusi</span>
                  {existingAjuan.komentar && existingAjuan.komentar.length > 0 && (
                    <span className="bg-orange-500 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                      {existingAjuan.komentar.length}
                    </span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <form onSubmit={submit} className="p-6 max-h-[80vh] overflow-y-auto space-y-6">
          {/* Catatan Pengembalian / Revisi di dalam form */}
          {(() => {
            const activeReturn = existingAjuan ? getActiveStageReturnDetails(existingAjuan) : null;
            if (!activeReturn || !activeReturn.isReturned) return null;
            return (
              <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-rose-950 font-bold text-xs">
                    <div className="w-6 h-6 rounded-lg bg-rose-200 text-rose-800 flex items-center justify-center shrink-0">
                      <RotateCcw size={14} className="stroke-[2.5]" />
                    </div>
                    <span>{activeReturn.title || "Catatan Pengembalian Pengajuan"}</span>
                  </div>
                  {activeReturn.by && (
                    <span className="text-[11px] text-rose-800 font-medium">
                      Oleh: <strong>{activeReturn.by}</strong> {activeReturn.date ? `• ${activeReturn.date}` : ""}
                    </span>
                  )}
                </div>
                {activeReturn.reason && (
                  <div className="bg-white/95 border border-rose-200 rounded-xl p-3 text-xs font-semibold text-slate-800 space-y-1">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-800 flex items-center gap-1">
                      <AlertCircle size={12} className="text-rose-600 shrink-0" />
                      <span>Alasan Pengembalian / Catatan Perbaikan:</span>
                    </div>
                    <p className="text-xs font-bold text-slate-800 leading-relaxed whitespace-pre-wrap">
                      "{activeReturn.reason}"
                    </p>
                  </div>
                )}
                <p className="text-[11px] text-rose-700 font-medium">
                  Silakan perbaiki data atau lengkapi dokumen yang diminta di bawah ini sebelum mengirimkan kembali formulir.
                </p>
              </div>
            );
          })()}

          {isResubmit && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-800">
              <RotateCcw size={16} className="text-amber-600 mt-0.5 shrink-0" />
              <div>
                <strong>Pengajuan Ulang:</strong> Data telah diisi otomatis dari ajuan sebelumnya ({existingAjuan?.id}). Perbarui informasi yang perlu direvisi sebelum mengirimkan kembali.
              </div>
            </div>
          )}

          {/* Gedung Info Header */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {secGedungInfo}. Informasi Gedung
            </span>
            {prefill && onLihatProfil && (
              <button
                type="button"
                onClick={onLihatProfil}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
              >
                <Building2 size={12} />
                Lihat Profil Gedung
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nama Cabang *</label>
              <input
                required
                disabled={!!prefill}
                value={form.cabang}
                onChange={(e) => set("cabang", e.target.value)}
                placeholder="mis. ACEH"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nama Kota *</label>
              <input
                required
                disabled={!!prefill}
                value={form.kota}
                onChange={(e) => set("kota", e.target.value)}
                placeholder="mis. BANDA ACEH"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Sekretariat</label>
              <input
                disabled={!!prefill}
                value={form.sekretariat}
                onChange={(e) => set("sekretariat", e.target.value)}
                placeholder="mis. Lueng Bata"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nama Gedung di Superapps *</label>
              <input
                required
                disabled={!!prefill}
                value={form.namaGedungSuperapps}
                onChange={(e) => set("namaGedungSuperapps", e.target.value)}
                placeholder="mis. LUENG BATA 2A"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">Alamat Gedung Saat Ini</label>
              <input
                disabled={!!prefill}
                value={form.alamatGedungLama}
                onChange={(e) => set("alamatGedungLama", e.target.value)}
                placeholder="Alamat lengkap gedung"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Tgl Awal Sewa Lama</label>
              <input
                type="date"
                disabled={!!prefill}
                value={form.tglAwalSewaLama}
                onChange={(e) => set("tglAwalSewaLama", e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Tgl Akhir Sewa Lama</label>
              <input
                type="date"
                disabled={!!prefill}
                value={form.tglAkhirSewaLama}
                onChange={(e) => set("tglAkhirSewaLama", e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Lama Masa Sewa Selesai</label>
              <input
                disabled
                value={masaSewaLama}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold bg-slate-100 text-slate-600"
              />
            </div>

            {prefill?.okupansi != null && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Okupansi Siswa Aktif</label>
                <input
                  disabled
                  value={`${prefill.okupansi} Siswa`}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold bg-slate-100 text-slate-600"
                />
                <p className="text-[11px] font-semibold text-slate-500 mt-1">
                  Kapasitas Gedung: {prefill.kapasitas} siswa
                </p>
              </div>
            )}
          </div>

          {/* Section: Alamat Gedung Baru (For Perpindahan / Pembukaan Baru) */}
          {butuhAlamatBaru && secLokasiBaru && (
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {secLokasiBaru}. Lokasi Gedung Baru
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Provinsi *</label>
                  <input
                    required
                    value={form.provinsiBaru}
                    onChange={(e) => set("provinsiBaru", e.target.value)}
                    placeholder="mis. Jawa Barat"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Kota / Kabupaten *</label>
                  <input
                    required
                    value={form.kotaKabBaru}
                    onChange={(e) => set("kotaKabBaru", e.target.value)}
                    placeholder="mis. Kota Bandung"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Kecamatan *</label>
                  <input
                    required
                    value={form.kecamatanBaru}
                    onChange={(e) => set("kecamatanBaru", e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Kelurahan *</label>
                  <input
                    required
                    value={form.kelurahanBaru}
                    onChange={(e) => set("kelurahanBaru", e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">RT *</label>
                  <input
                    required
                    value={form.rtBaru}
                    onChange={(e) => set("rtBaru", e.target.value)}
                    placeholder="RT 02"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">RW *</label>
                  <input
                    required
                    value={form.rwBaru}
                    onChange={(e) => set("rwBaru", e.target.value)}
                    placeholder="RW 05"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Alamat Jalan & No. Gedung Baru *</label>
                  <textarea
                    required
                    rows={2}
                    value={form.alamatBaru}
                    onChange={(e) => set("alamatBaru", e.target.value)}
                    placeholder="Nama jalan, nomor, patokan dekat..."
                    className="w-full border border-slate-300 rounded-xl p-3 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Titik Koordinat Google Maps *</label>
                  <input
                    required
                    value={form.koordinat}
                    onChange={(e) => set("koordinat", e.target.value)}
                    placeholder="mis. -6.2088, 106.8456"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Section: Harga & Rincian Usulan */}
          {jenis !== "Penutupan" && secHargaUsulan && (
            <div className="space-y-4">
              <div className="border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {secHargaUsulan}. Usulan Harga &amp; Durasi Sewa
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tanggal Awal Sewa Usulan *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.tglAwalUsulan}
                    onChange={(e) => set("tglAwalUsulan", e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Tanggal Akhir Sewa Usulan *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.tglAkhirUsulan}
                    onChange={(e) => set("tglAkhirUsulan", e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>

                {/* Warning Kriteria Tanggal Sewa */}
                {(isAwalMundur || isOverlappingLama || isAkhirLebihKecil) && (
                  <div className="sm:col-span-2 bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900 space-y-1 animate-in fade-in duration-150">
                    <div className="font-bold flex items-center gap-1.5 text-amber-950">
                      <AlertCircle size={15} className="text-amber-600 shrink-0" />
                      <span>Peringatan Kriteria Tanggal Sewa:</span>
                    </div>
                    {isAwalMundur && (
                      <p className="pl-5">• Tanggal Awal Sewa Usulan ({form.tglAwalUsulan}) tidak boleh mundur dari tanggal awal sewa lama ({form.tglAwalSewaLama}).</p>
                    )}
                    {isOverlappingLama && (
                      <p className="pl-5">• Tanggal Awal Sewa Usulan ({form.tglAwalUsulan}) tidak boleh tumpang tindih (overlapping) dengan Tanggal Akhir Sewa Lama ({form.tglAkhirSewaLama}). Seharusnya dimulai setelah sewa lama berakhir.</p>
                    )}
                    {isAkhirLebihKecil && (
                      <p className="pl-5">• Tanggal Akhir Sewa Usulan ({form.tglAkhirUsulan || "—"}) harus lebih besar daripada Tanggal Awal Sewa Usulan ({form.tglAwalUsulan}).</p>
                    )}
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Harga Usulan Sewa / Tahun (Rp) *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.hargaUsulanPerTahun ? Number(form.hargaUsulanPerTahun.replace(/[^0-9]/g, "")).toLocaleString("id-ID") : ""}
                    onChange={(e) => {
                      const cleanValue = e.target.value.replace(/[^0-9]/g, "");
                      set("hargaUsulanPerTahun", cleanValue);
                    }}
                    placeholder="mis. 120.000.000"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-semibold focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
              </div>



              {/* Dynamic Calculation Breakdown */}
              {detailMasaSewaUsulan ? (
                <div className="bg-orange-50/80 border border-orange-200 rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between items-center border-b border-orange-200/80 pb-2">
                    <span className="text-slate-700 font-semibold">Hasil Hitung Durasi Sewa:</span>
                    <span className="font-bold text-orange-950 bg-orange-200/80 px-2.5 py-1 rounded-md">
                      {detailMasaSewaUsulan.label} ({detailMasaSewaUsulan.totalMonths} Bulan)
                    </span>
                  </div>

                  {hargaPerTahun > 0 ? (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between items-center text-slate-600">
                        <span>Harga Usulan per Tahun:</span>
                        <span className="font-semibold text-slate-800">{fmtRupiah(hargaPerTahun)}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-600">
                        <span>Harga per Bulan (÷ 12 bulan):</span>
                        <span className="font-semibold text-slate-800">{fmtRupiah(hargaPerBulan)}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-orange-200 text-sm">
                        <span className="text-orange-950 font-bold">
                          Total Biaya Sewa ({detailMasaSewaUsulan.label}):
                        </span>
                        <span className="font-extrabold text-orange-700 text-base">
                          {fmtRupiah(totalBiaya)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-500 italic text-[11px] pt-1">
                      * Silakan isi Harga Usulan per Tahun untuk menghitung estimasi biaya sewa.
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-500 italic">
                  * Isi Tanggal Awal dan Akhir Sewa Usulan untuk menghitung otomatis durasi sewa (tahun &amp; bulan) serta total harganya.
                </div>
              )}
            </div>
          )}

          {/* Section: Owner & Justification */}
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {secPemilikGedung}. Pemilik Gedung &amp; Justification
              </span>
            </div>

            {jenis === "Perpanjangan" ? (
              <div className="space-y-3">
                {/* Locked Owner Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <Lock size={14} className="text-slate-500" />
                      Data Pemilik Gedung (Sesuai Kontrak)
                    </div>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 bg-slate-200 text-slate-700 rounded-md flex items-center gap-1">
                      <Lock size={10} /> TERKUNCI
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Nama Pemilik (Lama / Terdaftar)
                      </label>
                      <div className="w-full bg-slate-100 border border-slate-300/80 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 flex items-center justify-between">
                        <span>{form.namaPemilik}</span>
                        <Lock size={12} className="text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Kontak Pemilik (Lama / Terdaftar)
                      </label>
                      <div className="w-full bg-slate-100 border border-slate-300/80 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 flex items-center justify-between">
                        <span>{form.kontakPemilik}</span>
                        <Lock size={12} className="text-slate-400" />
                      </div>
                    </div>
                  </div>

                  {/* Toggle Checkbox */}
                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 cursor-pointer bg-amber-50/80 hover:bg-amber-100/60 border border-amber-200 p-3 rounded-xl transition-colors">
                      <input
                        type="checkbox"
                        checked={ubahPemilik}
                        onChange={(e) => setUbahPemilik(e.target.checked)}
                        className="mt-0.5 rounded text-orange-600 focus:ring-orange-500 cursor-pointer"
                      />
                      <div>
                        <span className="text-xs font-bold text-amber-950 block">
                          Ada Perubahan Data Pemilik Gedung (Pergantian Ahli Waris, Surat Wasiat, Surat Kematian, Jual Beli, dll)
                        </span>
                        <span className="text-[11px] text-amber-800">
                          Centang opsi ini jika pemilik gedung berganti dan Anda wajib mengunggah dokumen legalitas pendukung.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Form Perubahan Pemilik jika Checkbox Aktif */}
                {ubahPemilik && (
                  <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 space-y-4 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-950 border-b border-amber-200/80 pb-2">
                      <AlertCircle size={16} className="text-amber-600" />
                      Pengisian Data Pemilik Baru & Unggah Dokumen Legalitas
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Jenis Dokumen Legalitas Pendukung *
                        </label>
                        <select
                          value={jenisDokumenPemilik}
                          onChange={(e) => setJenisDokumenPemilik(e.target.value)}
                          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium bg-white focus:ring-2 focus:ring-amber-400/40"
                        >
                          <option value="Surat Wasiat & Penetapan Ahli Waris">Surat Wasiat &amp; Penetapan Ahli Waris</option>
                          <option value="Surat Kematian Pemilik Gedung">Surat Kematian Pemilik Gedung</option>
                          <option value="Akta Jual Beli / Peralihan Hak (AJB)">Akta Jual Beli / Peralihan Hak (AJB)</option>
                          <option value="Surat Kuasa Pengelolaan Gedung">Surat Kuasa Pengelolaan Gedung</option>
                          <option value="Lainnya (Dokumen Legal Pendukung)">Lainnya (Dokumen Legal Pendukung)</option>
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-slate-700">
                            Unggah Dokumen Legal Pendukung (Bisa Lebih dari 1 File) *
                          </label>
                          {allDokumenPemilikNames.length > 0 && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                              {allDokumenPemilikNames.length} File Terpilih
                            </span>
                          )}
                        </div>

                        {allDokumenPemilikNames.length > 0 && (
                          <div className="mb-2 space-y-1.5 bg-white/80 border border-amber-200 rounded-xl p-2.5">
                            {existingDokumenPemilik.map((fn) => (
                              <div
                                key={`ex-pemilik-${fn}`}
                                className="flex items-center justify-between bg-amber-50/70 border border-amber-200 rounded-lg px-2.5 py-1 text-xs"
                              >
                                <div className="flex items-center gap-1.5 truncate pr-2">
                                  <FileText size={13} className="text-amber-700 shrink-0" />
                                  <span className="text-slate-800 font-medium truncate">{fn}</span>
                                  <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded font-semibold shrink-0">Tersimpan</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setExistingDokumenPemilik((prev) => prev.filter((f) => f !== fn))}
                                  className="text-red-600 hover:text-red-800 p-0.5 rounded hover:bg-red-50 cursor-pointer"
                                  title="Hapus file"
                                >
                                  <X size={13} />
                                </button>
                              </div>
                            ))}

                            {dokumenPemilikFiles.map((file, idx) => (
                              <div
                                key={`new-pemilik-${idx}`}
                                className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 text-xs"
                              >
                                <div className="flex items-center gap-1.5 truncate pr-2">
                                  <FileCheck size={13} className="text-emerald-700 shrink-0" />
                                  <span className="text-emerald-950 font-semibold truncate">{file.name}</span>
                                  <span className="text-[9px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-semibold shrink-0">Baru</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setDokumenPemilikFiles((prev) => prev.filter((_, i) => i !== idx))}
                                  className="text-red-600 hover:text-red-800 p-0.5 rounded hover:bg-red-50 cursor-pointer"
                                  title="Hapus file"
                                >
                                  <X size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={pickDokumenPemilik}
                            className="flex-1 flex items-center justify-center gap-1.5 border border-dashed border-amber-400 bg-white hover:bg-amber-100/60 rounded-xl px-3 py-2 text-xs font-bold text-amber-800 transition-colors cursor-pointer"
                          >
                            <Upload size={13} />
                            {allDokumenPemilikNames.length > 0 ? "+ Tambah File Pendukung Lainnya" : "Pilih File Dokumen (Bisa Pilih Banyak)"}
                          </button>
                          {allDokumenPemilikNames.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setDokumenPemilikFiles([]);
                                setExistingDokumenPemilik([]);
                              }}
                              className="px-2.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                              title="Hapus semua file"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nama Pemilik Baru *
                        </label>
                        <input
                          required={ubahPemilik}
                          value={namaPemilikBaru}
                          onChange={(e) => setNamaPemilikBaru(e.target.value)}
                          placeholder="cth. Hj. Siti Aminah (Ahli Waris)"
                          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-amber-400/40 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Kontak Pemilik Baru *
                        </label>
                        <input
                          required={ubahPemilik}
                          value={kontakPemilikBaru}
                          onChange={(e) => setKontakPemilikBaru(e.target.value)}
                          placeholder="cth. 0813-9876-5432"
                          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-amber-400/40 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : jenis === "Penutupan" ? (
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Nama Pemilik Gedung *</label>
                  <input
                    required
                    value={form.namaPemilik}
                    onChange={(e) => set("namaPemilik", e.target.value)}
                    placeholder="Nama lengkap pemilik"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Kontak Pemilik *</label>
                  <input
                    required
                    value={form.kontakPemilik}
                    onChange={(e) => set("kontakPemilik", e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Alasan & Pertimbangan Pengajuan {jenis} *
              </label>
              <textarea
                required
                rows={3}
                value={form.alasan}
                onChange={(e) => set("alasan", e.target.value)}
                placeholder="Jelaskan analisa kebutuhan, potensi siswa, kondisi bangunan, dll."
                className="w-full border border-slate-300 rounded-xl p-3 text-xs font-medium focus:ring-2 focus:ring-orange-400/30"
              />
            </div>
          </div>

          {/* Section: Documents Upload */}
          <div className="space-y-3">
            <div className="border-b border-slate-200 pb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {secLampiranDokumen}. Lampiran Dokumen Pengajuan
              </span>
            </div>

            {/* Surat Pengajuan Gedung Auto Generate */}
            <div className="flex items-center justify-between border border-blue-200 bg-blue-50/60 rounded-xl p-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <FileText size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    Surat Pengajuan Gedung
                    <span className="text-[9px] font-extrabold bg-blue-200 text-blue-800 px-1.5 py-0.5 rounded-full">
                      OTOMATIS
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Dihasilkan secara instan berdasarkan input formulir pengajuan
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setG01Preview(true)}
                className="px-3 py-1.5 bg-white border border-blue-300 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
              >
                <Eye size={13} />
                Lihat Dokumen
              </button>
            </div>

            {/* Other Attachments */}
            {(jenis === "Penutupan"
              ? [
                  { key: "g02", label: "Data Pendukung Pengajuan Gedung", format: "PPT / PPTX / PDF", fullLabel: "Data Pendukung Pengajuan Gedung" },
                  { key: "g03a", label: "Akta Sewa Sebelumnya", format: "PDF / JPEG / PNG", fullLabel: "Akta Sewa Sebelumnya" }
                ]
              : [
                  { key: "g02", label: "Data Pendukung Pengajuan Gedung", format: "PPT / PPTX / PDF", fullLabel: "Data Pendukung Pengajuan Gedung" },
                  { key: "g03a", label: "Akta Sewa Sebelumnya", format: "PDF / JPEG / PNG", fullLabel: "Akta Sewa Sebelumnya" },
                  { key: "g03b", label: "Sertifikat Tanah", format: "PDF / JPEG / PNG", fullLabel: "Sertifikat Tanah" },
                  { key: "g03c", label: "Izin Mendirikan Bangunan (IMB) — Opsional", format: "PDF / JPEG / PNG", fullLabel: "Izin Mendirikan Bangunan" }
                ]
            ).map((doc) => {
              const newFileList = files[doc.key] || [];
              const savedFileList = existingFiles[doc.key] || [];
              const allFilesCount = newFileList.length + savedFileList.length;
              const isAttached = allFilesCount > 0;

              return (
                <div
                  key={doc.key}
                  className={`border rounded-xl p-3 transition-colors ${
                    isAttached ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                          isAttached ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <FileText size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <span>{doc.label}</span>
                          {allFilesCount > 0 && (
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.2 rounded-full border border-emerald-300">
                              {allFilesCount} File Terlampir
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {doc.format} · Bisa unggah lebih dari 1 file
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => pickFile(doc.key)}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Upload size={12} />
                        {isAttached ? "+ Tambah File" : "Pilih File"}
                      </button>
                      {isAttached && (
                        <button
                          type="button"
                          onClick={() => clearAllFiles(doc.key)}
                          className="px-2.5 py-1.5 bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                          title="Hapus semua file untuk jenis dokumen ini"
                        >
                          <Trash2 size={12} /> Hapus Semua
                        </button>
                      )}
                    </div>
                  </div>

                  {/* List of Attached Files */}
                  {isAttached && (
                    <div className="mt-2.5 pt-2 border-t border-emerald-200/60 space-y-1.5">
                      {savedFileList.map((fn) => (
                        <div
                          key={`ex-${doc.key}-${fn}`}
                          className="flex items-center justify-between bg-white/90 border border-emerald-200/80 rounded-lg px-2.5 py-1 text-xs"
                        >
                          <div className="flex items-center gap-2 truncate pr-2">
                            <FileCheck size={13} className="text-emerald-600 shrink-0" />
                            <span className="text-slate-800 font-medium truncate">{fn}</span>
                            <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded font-semibold shrink-0">Tersimpan</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeExistingFile(doc.key, fn)}
                            className="text-red-500 hover:text-red-700 p-0.5 rounded hover:bg-red-50 cursor-pointer"
                            title="Hapus file ini"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}

                      {newFileList.map((file, idx) => (
                        <div
                          key={`new-${doc.key}-${idx}`}
                          className="flex items-center justify-between bg-emerald-100/70 border border-emerald-300 rounded-lg px-2.5 py-1 text-xs"
                        >
                          <div className="flex items-center gap-2 truncate pr-2">
                            <FileCheck size={13} className="text-emerald-700 shrink-0" />
                            <span className="text-emerald-950 font-bold truncate">{file.name}</span>
                            <span className="text-[9px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-semibold shrink-0">Baru ({(file.size / 1024).toFixed(0)} KB)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeSelectedFile(doc.key, idx)}
                            className="text-red-600 hover:text-red-800 p-0.5 rounded hover:bg-red-50 cursor-pointer"
                            title="Hapus file ini"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              {jenis === "Penutupan"
                ? "* Surat Pengajuan Gedung terbit otomatis. Pengajuan penutupan dapat diteruskan ke Tahap 2 apabila telah dilengkapi dengan Data Pendukung Pengajuan Gedung dan Akta Sewa Sebelumnya (total 3 dokumen)."
                : "* Surat Pengajuan Gedung terbit otomatis saat pengajuan. Untuk dapat diteruskan ke Tahap 2, pengajuan wajib dilengkapi dengan Data Pendukung Pengajuan Gedung, Akta Sewa Sebelumnya, dan Sertifikat Tanah."}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => {
                  const alamatUsulan = butuhAlamatBaru
                    ? `${form.alamatBaru}, RT ${form.rtBaru}/RW ${form.rwBaru}, ${form.kelurahanBaru}, ${form.kecamatanBaru}, ${form.kotaKabBaru}, ${form.provinsiBaru}`
                    : undefined;
                  const okupansiTA2627 = prefill?.okupansi ? Math.round((prefill.okupansi || 0) * 0.93) : undefined;

                  const isPenutupan = jenis === "Penutupan";
                  const g02List = [...(existingFiles.g02 || []), ...(files.g02 || []).map((f) => f.name)];
                  const g03aList = [...(existingFiles.g03a || []), ...(files.g03a || []).map((f) => f.name)];
                  const g03bList = [...(existingFiles.g03b || []), ...(files.g03b || []).map((f) => f.name)];
                  const g03cList = [...(existingFiles.g03c || []), ...(files.g03c || []).map((f) => f.name)];

                  const lampiran: LampiranState = {
                    g01: true,
                    g02: g02List.length > 0,
                    g03a: g03aList.length > 0,
                    g03b: isPenutupan ? false : g03bList.length > 0,
                    g03c: isPenutupan ? false : g03cList.length > 0
                  };

                  const dokumenLampiran: Record<string, string | string[]> = { ...(ex?.dokumenLampiran || {}) };
                  if (g02List.length > 0) dokumenLampiran["Data Pendukung Pengajuan Gedung"] = g02List.length === 1 ? g02List[0] : g02List;
                  else delete dokumenLampiran["Data Pendukung Pengajuan Gedung"];

                  if (g03aList.length > 0) dokumenLampiran["Akta Sewa Sebelumnya"] = g03aList.length === 1 ? g03aList[0] : g03aList;
                  else delete dokumenLampiran["Akta Sewa Sebelumnya"];

                  if (!isPenutupan && g03bList.length > 0) dokumenLampiran["Sertifikat Tanah"] = g03bList.length === 1 ? g03bList[0] : g03bList;
                  else delete dokumenLampiran["Sertifikat Tanah"];

                  if (!isPenutupan && g03cList.length > 0) dokumenLampiran["Izin Mendirikan Bangunan"] = g03cList.length === 1 ? g03cList[0] : g03cList;
                  else delete dokumenLampiran["Izin Mendirikan Bangunan"];

                  if (allDokumenPemilikNames.length > 0) {
                    dokumenLampiran["Dokumen Perubahan Kepemilikan"] = allDokumenPemilikNames.length === 1 ? allDokumenPemilikNames[0] : allDokumenPemilikNames;
                  }

                  onSubmit({
                    ...form,
                    periodeSewaSblm: jenis === "Perpanjangan" ? form.periodeSewaSblm : undefined,
                    hargaSewaSblm: jenis === "Perpanjangan" ? (form.hargaSewaSblm ? Number(form.hargaSewaSblm.replace(/[^0-9]/g, "")) : undefined) : undefined,
                    pphSblm: jenis === "Perpanjangan" ? form.pphSblm : undefined,
                    pbbSblm: jenis === "Perpanjangan" ? form.pbbSblm : undefined,
                    notarisSblm: jenis === "Perpanjangan" ? form.notarisSblm : undefined,
                    isDraft: true,
                    tglAwalUsulan: form.tglAwalUsulan || undefined,
                    tglAkhirUsulan: form.tglAkhirUsulan || undefined,
                    hargaUsulanPerTahun: hargaPerTahun || undefined,
                    hargaUsulan: hargaPerTahun || undefined,
                    hargaPerBulan: hargaPerBulan || undefined,
                    masaSewaUsulan: masaSewaUsulanStr,
                    totalBiaya,
                    alamatUsulan,
                    okupansiTA2627,
                    lampiran,
                    dokumenLampiran
                  });
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <FileCheck size={13} />
                Simpan Draft
              </button>

              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Send size={13} />
                Kirim Pengajuan
              </button>
            </div>
          </div>
        </form>

        {g01Preview && (
          <G01Modal ajuan={draftAjuan} onClose={() => setG01Preview(false)} />
        )}
      </div>

      {/* Side Discussion Pop-Up Panel */}
      {showDiskusiDrawer && existingAjuan && (
        <div className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 my-6 border border-slate-200 flex flex-col h-[80vh] overflow-hidden shrink-0 animate-in fade-in slide-in-from-left-4 duration-200">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 bg-slate-50 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold">
                <MessageSquare size={15} />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-slate-800">Catatan &amp; Diskusi</h4>
                <p className="text-[10px] text-slate-500 font-medium">{existingAjuan.id} — {existingAjuan.gedung}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDiskusiDrawer(false)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Diskusi & Catatan List */}
          <div className="p-4 flex-1 overflow-y-auto space-y-3 text-xs bg-slate-50/50">
            {existingAjuan.catatanRevisi && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs">
                <div className="font-bold text-amber-900 mb-0.5">Catatan Revisi Terakhir:</div>
                <p className="text-amber-800 font-medium">{existingAjuan.catatanRevisi}</p>
              </div>
            )}

            {(!existingAjuan.komentar || existingAjuan.komentar.length === 0) ? (
              <div className="text-slate-400 italic text-center py-12 text-xs">
                Belum ada catatan diskusi.
              </div>
            ) : (
              existingAjuan.komentar.map((k, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-[11px]">{k.penulis || k.sender} {k.role ? `(${k.role})` : ""}</span>
                    <span className="text-[9px] text-slate-400 font-medium">{fmtDate(k.tgl || k.date)}</span>
                  </div>
                  <p className="text-slate-700 text-xs leading-relaxed">{k.teks || k.text}</p>
                </div>
              ))
            )}
          </div>

          {/* Input Textarea & Send */}
          {onAddKomentar && (
            <div className="p-3 bg-white border-t border-slate-200 space-y-2 shrink-0">
              <textarea
                value={komentarText}
                onChange={(e) => setKomentarText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && komentarText.trim()) {
                    e.preventDefault();
                    onAddKomentar(komentarText.trim());
                    setKomentarText("");
                  }
                }}
                placeholder="Tulis pesan atau pertanyaan..."
                rows={2}
                className="w-full border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-orange-400/30 focus:border-orange-500 outline-none resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (komentarText.trim()) {
                      onAddKomentar(komentarText.trim());
                      setKomentarText("");
                    }
                  }}
                  disabled={!komentarText.trim()}
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl disabled:opacity-50 flex items-center gap-1.5 text-xs cursor-pointer shadow-2xs"
                >
                  <Send size={13} /> Kirim
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  </div>
  );
};
