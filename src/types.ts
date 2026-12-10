export type Role = "cabang" | "staff_mkt" | "marketing" | "manajer";

export interface User {
  role: Role;
  username: string;
  password: string;
  name: string;
  code: string;
  unit: string;
  initial: string;
}

export type JenisAjuan = "Perpanjangan" | "Penutupan" | "Perpindahan" | "Pembukaan Baru";

export type StatusKontrol = "Aman" | "Waspada" | "Perhatian" | "Kritis";

export interface Building {
  id: string;
  cabang: string;
  kota: string;
  gedung: string;
  sekretariat: string;
  alamat: string;
  tglAwal: string;
  tglAkhir: string;
  ruangan: number;
  kapasitas: number;
  okupansi: number;
  okupansiTA2627: number;
  siswaPtmnb: number;
  statusKepemilikan: "Milik" | "Kontrak";
  statusKontrol: StatusKontrol;
}

export interface StageEntry {
  fromStage: number;
  toStage: number;
  date: string;
  movedBy: string;
  note?: string;
  ditolak?: boolean;
}

export interface Komentar {
  id: string;
  penulis: string;
  role: Role;
  tgl: string;
  teks: string;
}

export interface RiwayatNegoItem {
  id?: string;
  tgl: string;
  hargaNegosiasi?: number;
  targetNegoMin?: number;
  targetNegoMax?: number;
  targetPph?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  targetPbb?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  targetNotaris?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  kesepakatanPph?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  kesepakatanPbb?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  kesepakatanNotaris?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  masaSewaNego?: number;
  tglAwalSewaSepakat?: string;
  tglAkhirSewaSepakat?: string;
  alasanNegoUlang?: string;
  dimintaOleh?: string;
  negoNama?: string;
  negoJabatan?: string;
}

export interface Negosiasi {
  hargaNegosiasi?: number;
  negosiator?: string;
  negoOleh?: "Pusat" | "Cabang" | "";
  negoJabatan?: string;
  negoNama?: string;
  negoKontak?: string;
  catatanNegoMkt?: string;
  catatanCabang?: string;
  targetNegoMin?: number;
  targetNegoMax?: number;
  targetPph?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  targetPbb?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  targetNotaris?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  kesepakatanPph?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  kesepakatanPbb?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  kesepakatanNotaris?: "Pemilik" | "GO" | "Dibagi Dua" | "";
  masaSewaNego?: number;
  tglAwalSewaSepakat?: string;
  tglAkhirSewaSepakat?: string;
  suratPenugasanUploaded?: boolean;
  hasilNegosiasiUploaded?: boolean;
  alasanNegoUlangTerakhir?: string;
  riwayat?: RiwayatNegoItem[];
}

export interface RevisiRequest {
  teks: string;
  tgl: string;
  by: string;
}

export interface KonfirmasiFinal {
  hargaFinal?: number;
  masaSewaFinal?: string;
  tglAwalBaru?: string;
  tglAkhirBaru?: string;
  pph?: string;
  pbb?: string;
  notaris?: string;
  tglSelesaiIdentitas?: string;
  tglSelesaiAset?: string;
  tglSelesaiMutasi?: string;
  tglSelesaiRenovasi?: string;
  tglSerahTerima?: string;
  tglPenerimaanSiswa?: string;
  lamaSelesaiIdentitas?: string;
  lamaSelesaiAset?: string;
  lamaSelesaiMutasi?: string;
  lamaSerahTerima?: string;
  [key: string]: any;
}

export interface SuratDiterbitkan {
  ijinPrinsip?: boolean;
  accGedung?: boolean;
  suratInformasi?: boolean;
}

export interface LampiranState {
  g01?: boolean;
  g02?: boolean;
  g03a?: boolean;
  g03b?: boolean;
  g03c?: boolean;
  [key: string]: boolean | undefined;
}

export interface PembatalanInfo {
  status: "pending" | "disetujui" | "ditolak";
  alasan: string;
  diajukanOleh: string;
  tglPengajuan: string;
  disetujuiOleh?: string;
  tglPersetujuan?: string;
  catatanReview?: string;
}

export interface Ajuan {
  id: string;
  jenis: JenisAjuan;
  gedungId: string | null;
  cabang: string;
  kota: string;
  sekretariat: string;
  gedung: string;
  tglAwalSewa: string | null;
  tglAkhirSewa: string | null;
  tglAjuan: string;
  currentStage: number;
  stageLog: StageEntry[];
  ruangan?: number | null;
  kapasitas?: number | null;
  okupansi?: number | null;
  okupansiTA2627?: number | null;
  siswaPtmnb?: number | null;
  hargaUsulan?: number;
  hargaUsulanPerTahun?: number;
  hargaPerBulan?: number;
  tglAwalUsulan?: string;
  tglAkhirUsulan?: string;
  masaSewaUsulan?: string;
  masaSewaUnit?: string;
  totalBiaya?: number;
  periodeSewaSblm?: string;
  hargaSewaSblm?: number;
  pphSblm?: string;
  pbbSblm?: string;
  notarisSblm?: string;
  namaPemilik?: string;
  kontakPemilik?: string;
  namaPemilikLama?: string;
  kontakPemilikLama?: string;
  ubahPemilik?: boolean;
  jenisDokumenPemilik?: string;
  dokumenPerubahanPemilik?: string | string[];
  namaPemilikBaru?: string;
  kontakPemilikBaru?: string;
  alamatUsulan?: string;
  koordinat?: string;
  alasan?: string;
  provinsiBaru?: string;
  kotaKabBaru?: string;
  kecamatanBaru?: string;
  kelurahanBaru?: string;
  rwBaru?: string;
  rtBaru?: string;
  alamatBaru?: string;
  negosiasi?: Negosiasi | null;
  konfirmasiFinal?: KonfirmasiFinal | null;
  surat?: SuratDiterbitkan | null;
  lampiran?: LampiranState;
  dokumenLampiran?: Record<string, string | string[]>;
  dokumenTahap?: Record<string, string | string[]>;
  komentar: Komentar[];
  pendingKabag?: boolean;
  catatanPengembalian?: string;
  staffUploadInfo?: {
    by: string;
    tgl: string;
    stage: number;
    catatan?: string;
    files?: Record<string, string | string[]>;
    targetDesc?: string;
    rekomendasi?: "acc" | "nego_ulang";
    rekomendasiNegoUlang?: {
      alasan: string;
      minNegoNum?: number;
      maxNegoNum?: number;
      targetPph?: string;
      targetPbb?: string;
      targetNotaris?: string;
      negoNama?: string;
      negoJabatan?: string;
      negoOleh?: string;
      negoKontak?: string;
      spnFiles?: string[];
    };
  };
  catatanKabagRevisi?: string;
  pendingMM?: boolean;
  pendingDiren?: boolean;
  isDraft?: boolean;
  ditolak?: boolean;
  catatanVerifikasiMkt?: string;
  catatanPPT?: string;
  catatanKabagKeMM?: string;
  catatanHasilNegoMkt?: string;
  catatanDiren?: string;
  catatanNegoMkt?: string;
  dokumenPPT?: string[];
  catatanPenolakan?: string;
  tanggapanMarketing?: { aksi: string; catatan: string };
  tanggapanManajer?: { aksi: string; catatan: string };
  revisiRequest?: RevisiRequest | null;
  ajuanAsal?: string;
  batal?: boolean;
  pembatalan?: PembatalanInfo | null;
  prevStageBeforeBatal?: number;
  triggeredPenutupan?: boolean;
  draftAktaCabangUploaded?: boolean;
  draftAktaCabangFile?: string;
  draftAktaMktUploaded?: boolean;
  draftAktaMktFile?: string;
  draftAktaRiwayat?: Array<{
    version: number;
    uploader: "cabang" | "marketing";
    fileName: string;
    date: string;
    catatan?: string;
  }>;
  draftAktaAcc?: boolean;
  fileDiterimaCabang?: boolean;
  tglFileDiterima?: string;
}

export interface AppNotification {
  id: number | string;
  pesan: string;
  tgl: string;
  read: boolean;
  audience?: Role[];
}

export interface StageInfo {
  id: number;
  displayNo: number;
  label: string;
  pic: Role | "selesai";
  butuhDok: boolean;
}
