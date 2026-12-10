import { Ajuan, User } from "../types";
import { ALL_BUILDINGS } from "./buildings";

export const USERS: User[] = [
  { role: "cabang", username: "cabang", password: "123", name: "Muhammad Bilharman", code: "1402500390", unit: "Cabang ACEH", initial: "M" },
  { role: "staff_mkt", username: "staff_mkt", password: "123", name: "Fadli Rahmat G", code: "1802500671", unit: "Staff Gedung (Staff MKT)", initial: "F" },
  { role: "marketing", username: "mkt", password: "123", name: "Ziko Gusman Susilo", code: "1510200452", unit: "Kabag Gedung (Kepala Bagian MKT)", initial: "Z" },
  { role: "manajer", username: "mm", password: "123", name: "Noto Raharjo", code: "0902500558", unit: "Manajer Marketing", initial: "N" }
];

function makeStageLog(entries: { from: number; to: number; date: string; by: string; note?: string }[]) {
  return entries.map((e) => ({
    fromStage: e.from,
    toStage: e.to,
    date: e.date,
    movedBy: e.by,
    note: e.note || ""
  }));
}

export function makeInitialAjuan(): Ajuan[] {
  const findBuilding = (predicate: (b: any) => boolean) =>
    ALL_BUILDINGS.find(predicate) || ALL_BUILDINGS[0];

  function createAjuan(
    id: string,
    buildingPredicate: (b: any) => boolean,
    jenis: "Perpanjangan" | "Penutupan" | "Perpindahan" | "Pembukaan Baru",
    currentStage: number,
    stageLogEntries: { from: number; to: number; date: string; by: string; note?: string }[],
    extra: Partial<Ajuan> = {}
  ): Ajuan {
    const b = findBuilding(buildingPredicate);
    return {
      id,
      jenis,
      gedungId: b.id,
      cabang: b.cabang,
      kota: b.kota,
      sekretariat: b.sekretariat,
      gedung: b.gedung,
      tglAwalSewa: b.tglAwal,
      tglAkhirSewa: b.tglAkhir,
      tglAjuan: "2026-06-02",
      currentStage,
      stageLog: makeStageLog(stageLogEntries),
      ruangan: b.ruangan,
      kapasitas: b.kapasitas,
      okupansi: b.okupansi,
      siswaPtmnb: b.siswaPtmnb,
      negosiasi: null,
      konfirmasiFinal: null,
      lampiran: { g01: true, g02: false, g03a: false, g03b: false, g03c: false },
      dokumenLampiran: {},
      komentar: [],
      pendingMM: false,
      pendingDiren: false,
      ditolak: false,
      ...extra
    };
  }

  return [
    // ════════════════════════════════════════════════════════════════════
    // TAHAP 1: Pengajuan Belum Lengkap (Cabang) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-101",
      (b) => b.cabang === "ACEH" && b.gedung.includes("LUENG BATA 2A"),
      "Perpanjangan",
      1,
      [
        { from: 1, to: 1, date: "2026-06-01", by: "Muhammad Bilharman", note: "Pengajuan dibuat. Menunggu kelengkapan dokumen G02 & G03." }
      ],
      {
        lampiran: { g01: true, g02: false, g03a: false, g03b: false, g03c: false },
        dokumenLampiran: {},
        hargaUsulan: 450000000,
        masaSewaUsulan: "3 tahun",
        alasan: "Perpanjangan sewa gedung Lueng Bata."
      }
    ),
    // 2. Cabang BANDUNG 1
    createAjuan(
      "AJ-102",
      (b) => b.cabang === "BANDUNG 1" && b.gedung.includes("PW 31"),
      "Perpindahan",
      1,
      [
        { from: 1, to: 1, date: "2026-06-02", by: "Kusnadi", note: "Draft pengajuan awal gedung baru pengganti PW 31." }
      ],
      {
        lampiran: { g01: true, g02: false, g03a: false, g03b: false, g03c: false },
        dokumenLampiran: {},
        alamatUsulan: "Jl. Holis No. 120, Bandung",
        hargaUsulan: 500000000,
        masaSewaUsulan: "4 tahun",
        alasan: "Gedung lama kurang memadai."
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 2: Pengajuan Lengkap (Marketing) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-201",
      (b) => b.cabang === "ACEH" && b.gedung.includes("MERDUATI 5"),
      "Perpanjangan",
      2,
      [
        { from: 1, to: 2, date: "2026-06-05", by: "Muhammad Bilharman", note: "Dokumen G01–G03B lengkap, dikirim ke Marketing." }
      ],
      {
        hargaUsulan: 380000000,
        masaSewaUsulan: "3 tahun",
        alasan: "Okupansi tinggi 92%, perlu perpanjang."
      }
    ),
    // 2. Cabang BALI
    createAjuan(
      "AJ-202",
      (b) => b.cabang === "BALI" && b.gedung.includes("SESETAN No. 186"),
      "Pembukaan Baru",
      2,
      [
        { from: 1, to: 2, date: "2026-06-06", by: "I Wayan Suardana", note: "Dokumen lengkap untuk pembukaan lokasi baru Sesetan." }
      ],
      {
        gedungId: null,
        tglAwalSewa: null,
        tglAkhirSewa: null,
        alamatUsulan: "Jl. Sesetan No. 200, Denpasar",
        hargaUsulan: 400000000,
        masaSewaUsulan: "5 tahun",
        alasan: "Potensi pasar besar di kawasan Sesetan."
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 3: PPT Pembahasan (Marketing) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang BANDUNG 1
    createAjuan(
      "AJ-301",
      (b) => b.cabang === "BANDUNG 1" && b.gedung.includes("Brigjen Katamso"),
      "Perpanjangan",
      3,
      [
        { from: 1, to: 2, date: "2026-06-10", by: "Kusnadi" },
        { from: 2, to: 3, date: "2026-06-11", by: "Ziko Gusman Susilo", note: "Marketing menyusun PPT Pembahasan." }
      ],
      {
        hargaUsulan: 420000000,
        masaSewaUsulan: "3 tahun",
        alasan: "Sewa berakhir dalam 6 bulan.",
        pendingMM: false
      }
    ),
    // 2. Cabang BANDUNG 2
    createAjuan(
      "AJ-302",
      (b) => b.cabang === "BANDUNG 2" && b.gedung.includes("KOPO"),
      "Penutupan",
      3,
      [
        { from: 1, to: 2, date: "2026-06-12", by: "Asep Hermawan" },
        { from: 2, to: 3, date: "2026-06-14", by: "Ziko Gusman Susilo", note: "PPT Pembahasan selesai disusulkan ke MM." }
      ],
      {
        namaPemilik: "Bpk. Bambang Sukoco",
        alasan: "Okupansi terus turun di bawah 50%.",
        pendingMM: true
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 4: Negosiasi (Marketing) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-401",
      (b) => b.cabang === "ACEH" && b.gedung.includes("H. Juanda 1 A"),
      "Perpanjangan",
      4,
      [
        { from: 1, to: 2, date: "2026-05-15", by: "Muhammad Bilharman" },
        { from: 2, to: 3, date: "2026-05-18", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-05-25", by: "Noto Raharjo", note: "PPT disetujui MM. Lanjut proses kalkulator & negosiasi." },
        { from: 4, to: 4, date: "2026-05-26", by: "Ziko Gusman Susilo", note: "Marketing menugaskan Kepala Cabang (Muhammad Bilharman) untuk melakukan negosiasi sewa. Catatan: Lakukan negosiasi dengan target harga sewa maksimal Rp 320.000.000/tahun untuk masa sewa 3 tahun. PPh wajib ditanggung pemilik." }
      ],
      {
        hargaUsulan: 350000000,
        masaSewaUsulan: "3 tahun",
        namaPemilik: "H. Arief Rahman",
        alasan: "Perpanjangan sewa gedung Juanda.",
        periodeSewaSblm: "15 Jun 2023 s/d 15 Jun 2026",
        hargaSewaSblm: 300000000,
        pphSblm: "Ditanggung GO",
        pbbSblm: "Ditanggung Pemilik",
        notarisSblm: "Dibagi Dua",
        catatanNegoMkt: "Lakukan negosiasi dengan target harga sewa maksimal Rp 320.000.000/tahun untuk masa sewa 3 tahun. PPh wajib ditanggung pemilik.",
        dokumenTahap: {
          SPN: "SPN_ACEH_Juanda.pdf"
        },
        negosiasi: {
          negoOleh: "Cabang",
          negoJabatan: "Kepala Cabang",
          negoNama: "Muhammad Bilharman",
          negosiator: "Muhammad Bilharman",
          targetNegoMin: 280000000,
          targetNegoMax: 320000000,
          targetPph: "Pemilik",
          targetPbb: "Pemilik",
          targetNotaris: "Dibagi Dua",
          catatanNegoMkt: "Lakukan negosiasi dengan target harga sewa maksimal Rp 320.000.000/tahun untuk masa sewa 3 tahun. PPh wajib ditanggung pemilik.",
          suratPenugasanUploaded: true,
          hasilNegosiasiUploaded: false
        }
      }
    ),
    // 2. Cabang BALI
    createAjuan(
      "AJ-402",
      (b) => b.cabang === "BALI" && b.gedung.includes("TERATAI NO. 8"),
      "Perpindahan",
      4,
      [
        { from: 1, to: 2, date: "2026-05-10", by: "I Wayan Suardana" },
        { from: 2, to: 3, date: "2026-05-12", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-05-20", by: "Noto Raharjo", note: "MM ACC. Lanjut negosiasi harga dengan pemilik baru." },
        { from: 4, to: 4, date: "2026-05-22", by: "Ziko Gusman Susilo", note: "Marketing menugaskan Kepala Cabang (I Wayan Suardana) untuk melakukan negosiasi sewa. Catatan: Target negosiasi harga sewa Rp 450.000.000/tahun dan durasi 4 tahun." }
      ],
      {
        alamatUsulan: "Jl. Teratai No. 12, Denpasar",
        hargaUsulan: 480000000,
        masaSewaUsulan: "4 tahun",
        alasan: "Pindah ke gedung yang lebih luas.",
        catatanNegoMkt: "Target negosiasi harga sewa Rp 450.000.000/tahun dan durasi 4 tahun.",
        dokumenTahap: {
          SPN: "SPN_BALI_Teratai.pdf"
        },
        negosiasi: {
          negoOleh: "Cabang",
          negoJabatan: "Kepala Cabang",
          negoNama: "I Wayan Suardana",
          negosiator: "I Wayan Suardana",
          targetNegoMin: 420000000,
          targetNegoMax: 450000000,
          targetPph: "Pemilik",
          targetPbb: "Pemilik",
          targetNotaris: "GO",
          catatanNegoMkt: "Target negosiasi harga sewa Rp 450.000.000/tahun dan durasi 4 tahun.",
          suratPenugasanUploaded: true,
          hasilNegosiasiUploaded: false
        }
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 4: Negosiasi (Marketing & Cabang) - Item dengan Negosiasi Masuk & Nego Ulang
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang BANDUNG 2
    createAjuan(
      "AJ-501",
      (b) => b.cabang === "BANDUNG 2" && b.gedung.includes("SOLONTONGAN 165 B"),
      "Perpanjangan",
      4,
      [
        { from: 1, to: 2, date: "2026-04-10", by: "Asep Hermawan" },
        { from: 2, to: 3, date: "2026-04-12", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-04-18", by: "Noto Raharjo" },
        { from: 4, to: 4, date: "2026-04-25", by: "Ziko Gusman Susilo", note: "Kalkulator disetujui, cabang melakukan penandatanganan hasil negosiasi." }
      ],
      {
        hargaUsulan: 320000000,
        periodeSewaSblm: "01 Jul 2023 s/d 30 Jun 2026",
        hargaSewaSblm: 280000000,
        pphSblm: "Ditanggung GO",
        pbbSblm: "Ditanggung Pemilik",
        notarisSblm: "Dibagi Dua",
        dokumenTahap: {
          HN: "HN_BANDUNG2_2026.pdf"
        },
        negosiasi: {
          hargaNegosiasi: 300000000,
          negosiator: "Asep Hermawan",
          negoNama: "Asep Hermawan",
          negoJabatan: "Kepala Cabang",
          negoOleh: "Cabang",
          kesepakatanPph: "Pemilik",
          kesepakatanPbb: "GO",
          kesepakatanNotaris: "GO",
          masaSewaNego: 3,
          tglAwalSewaSepakat: "2026-07-01",
          tglAkhirSewaSepakat: "2029-06-30",
          suratPenugasanUploaded: false,
          hasilNegosiasiUploaded: true
        },
        pendingDiren: false
      }
    ),
    // 2. Cabang BALI
    createAjuan(
      "AJ-502",
      (b) => b.cabang === "BALI" && b.gedung.includes("DALUNG"),
      "Perpanjangan",
      4,
      [
        { from: 1, to: 2, date: "2026-04-12", by: "I Wayan Suardana" },
        { from: 2, to: 3, date: "2026-04-15", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-04-20", by: "Noto Raharjo" },
        { from: 4, to: 4, date: "2026-04-28", by: "Ziko Gusman Susilo", note: "Hasil negosiasi dikembalikan oleh Marketing untuk nego ulang." }
      ],
      {
        hargaUsulan: 290000000,
        periodeSewaSblm: "01 Agt 2024 s/d 31 Jul 2026",
        hargaSewaSblm: 250000000,
        pphSblm: "Ditanggung GO",
        pbbSblm: "Ditanggung GO",
        notarisSblm: "Ditanggung GO",
        dokumenTahap: {},
        negosiasi: {
          hargaNegosiasi: 285000000,
          negosiator: "I Wayan Suardana",
          negoNama: "I Wayan Suardana",
          negoJabatan: "Kepala Cabang",
          negoOleh: "Cabang",
          kesepakatanPph: "Pemilik",
          kesepakatanPbb: "GO",
          kesepakatanNotaris: "GO",
          masaSewaNego: 2,
          tglAwalSewaSepakat: "2026-08-01",
          tglAkhirSewaSepakat: "2028-07-31",
          suratPenugasanUploaded: false,
          hasilNegosiasiUploaded: false,
          alasanNegoUlangTerakhir: "Harga sewa Rp 285jt/thn masih di atas batas toleransi kalkulator. Mohon ditawar kembali ke angka target Rp 260.000.000/thn dan minta biaya PBB ditanggung pemilik gedung.",
          riwayat: [
            {
              id: "rn-init-1",
              tgl: "28 Apr 2026, 14:30",
              hargaNegosiasi: 285000000,
              kesepakatanPph: "Pemilik",
              kesepakatanPbb: "GO",
              kesepakatanNotaris: "GO",
              masaSewaNego: 2,
              tglAwalSewaSepakat: "2026-08-01",
              tglAkhirSewaSepakat: "2028-07-31",
              alasanNegoUlang: "Harga sewa Rp 285jt/thn masih di atas batas toleransi kalkulator. Mohon ditawar kembali ke angka target Rp 260.000.000/thn dan minta biaya PBB ditanggung pemilik gedung.",
              dimintaOleh: "Marketing (Pusat)",
              negoNama: "I Wayan Suardana",
              negoJabatan: "Kepala Cabang"
            }
          ]
        },
        pendingDiren: false
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 5: Persetujuan Diren (Manajer & Marketing) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-601",
      (b) => b.cabang === "ACEH" && b.gedung.includes("DARUSSALAM 7"),
      "Perpanjangan",
      5,
      [
        { from: 1, to: 2, date: "2026-04-01", by: "Muhammad Bilharman" },
        { from: 2, to: 3, date: "2026-04-02", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-04-08", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-04-18", by: "Ziko Gusman Susilo", note: "Marketing menyetujui hasil negosiasi sewa dan meneruskan ke Persetujuan Diren. Catatan: Harga sewa Rp 295jt/thn sudah sesuai batas toleransi kalkulator dan disetujui untuk masa sewa 2 tahun." }
      ],
      {
        hargaUsulan: 310000000,
        pendingDiren: true,
        catatanHasilNegoMkt: "Harga sewa Rp 295jt/thn sudah sesuai batas toleransi kalkulator dan disetujui untuk masa sewa 2 tahun.",
        negosiasi: {
          hargaNegosiasi: 295000000,
          negosiator: "Muhammad Bilharman",
          masaSewaNego: 2,
          tglAwalSewaSepakat: "2026-07-01",
          tglAkhirSewaSepakat: "2028-06-30",
          kesepakatanPbb: "GO",
          kesepakatanPph: "Pemilik",
          kesepakatanNotaris: "GO",
          negoNama: "Muhammad Bilharman",
          negoJabatan: "Kepala Cabang",
          negoOleh: "Cabang",
          suratPenugasanUploaded: true,
          hasilNegosiasiUploaded: true,
          catatanNegoMkt: "Lakukan negosiasi sewa dengan target penurunan harga ke Rp 295jt/thn."
        },
        alasan: "Gedung Darussalam Lhokseumawe."
      }
    ),
    // 2. Cabang BANDUNG 1
    createAjuan(
      "AJ-602",
      (b) => b.cabang === "BANDUNG 1" && b.gedung.includes("Holis 127"),
      "Perpanjangan",
      5,
      [
        { from: 1, to: 2, date: "2026-03-20", by: "Kusnadi" },
        { from: 2, to: 3, date: "2026-03-22", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-03-28", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-04-10", by: "Ziko Gusman Susilo", note: "Marketing menyetujui hasil negosiasi sewa dan meneruskan ke Persetujuan Diren. Catatan: Penurunan harga Rp 30jt/thn berhasil disepakati cabang, durasi 3 tahun." }
      ],
      {
        hargaUsulan: 600000000,
        pendingDiren: true,
        catatanHasilNegoMkt: "Penurunan harga Rp 30jt/thn berhasil disepakati cabang, durasi 3 tahun.",
        negosiasi: {
          hargaNegosiasi: 570000000,
          negosiator: "Kusnadi",
          masaSewaNego: 3,
          tglAwalSewaSepakat: "2026-06-01",
          tglAkhirSewaSepakat: "2029-05-31",
          kesepakatanPbb: "Pemilik",
          kesepakatanPph: "Pemilik",
          kesepakatanNotaris: "GO",
          negoNama: "Kusnadi",
          negoJabatan: "Kepala Cabang",
          negoOleh: "Cabang",
          suratPenugasanUploaded: true,
          hasilNegosiasiUploaded: true,
          catatanNegoMkt: "Tawar harga serendah mungkin dengan masa sewa 3 tahun."
        },
        alasan: "Perpanjangan cabang Holis 127 Bandung."
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 6: Surat Izin Prinsip, ACC, Informasi, Pajak & SK Diren (Marketing) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang BANDUNG 2
    createAjuan(
      "AJ-701",
      (b) => b.cabang === "BANDUNG 2" && b.gedung.includes("SUKAMISKIN 132C"),
      "Perpanjangan",
      6,
      [
        { from: 1, to: 2, date: "2026-03-01", by: "Asep Hermawan" },
        { from: 2, to: 3, date: "2026-03-03", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-03-10", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-03-20", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-03-28", by: "Ziko Gusman Susilo", note: "Izin Prinsip terbit, Marketing menerbitkan Surat ACC & hitungan pajak." }
      ],
      {
        hargaUsulan: 280000000,
        surat: { ijinPrinsip: true, accGedung: true, suratInformasi: true }
      }
    ),
    // 2. Cabang BALI
    createAjuan(
      "AJ-702",
      (b) => b.cabang === "BALI" && b.gedung.includes("SESETAN No. 186 B"),
      "Perpindahan",
      6,
      [
        { from: 1, to: 2, date: "2026-03-05", by: "I Wayan Suardana" },
        { from: 2, to: 3, date: "2026-03-08", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-03-14", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-03-22", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-03-30", by: "Ziko Gusman Susilo", note: "Surat ACC gedung & hitungan pajak selesai." }
      ],
      {
        hargaUsulan: 520000000,
        surat: { ijinPrinsip: true, accGedung: true, suratInformasi: true }
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 7: Pembuatan Draft Akta (Cabang) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-801",
      (b) => b.cabang === "ACEH" && b.gedung.includes("Soekarno Hatta No 56"),
      "Perpanjangan",
      7,
      [
        { from: 1, to: 2, date: "2026-02-10", by: "Muhammad Bilharman" },
        { from: 2, to: 3, date: "2026-02-12", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-02-18", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-02-28", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-03-05", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-03-12", by: "Muhammad Bilharman", note: "Surat ACC diterima, cabang menyusun draft akta ke notaris setempat." }
      ],
      {
        hargaUsulan: 300000000,
        namaPemilik: "H. Tengku Zulkarnain"
      }
    ),
    // 2. Cabang BANDUNG 2
    createAjuan(
      "AJ-802",
      (b) => b.cabang === "BANDUNG 2" && b.gedung.includes("SUKAMISKIN 132B"),
      "Penutupan",
      7,
      [
        { from: 1, to: 2, date: "2026-02-12", by: "Asep Hermawan" },
        { from: 2, to: 3, date: "2026-02-15", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-02-20", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-03-01", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-03-08", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-03-15", by: "Asep Hermawan", note: "Menyiapkan draft akta penutupan dengan pemilik." }
      ],
      {
        namaPemilik: "Bpk. Rahmat Hidayat"
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 7 (Revisi): Draft Akta oleh Marketing / Legal - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-901",
      (b) => b.cabang === "ACEH" && b.gedung.includes("LUENG BATA 2B"),
      "Perpanjangan",
      7,
      [
        { from: 1, to: 2, date: "2026-02-01", by: "Muhammad Bilharman" },
        { from: 2, to: 3, date: "2026-02-03", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-02-08", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-02-18", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-02-22", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-02-28", by: "Muhammad Bilharman" },
        { from: 7, to: 7, date: "2026-03-05", by: "Ziko Gusman Susilo", note: "Revisi draft akta sewa oleh Legal/Marketing." }
      ],
      {
        hargaUsulan: 430000000
      }
    ),
    // 2. Cabang BALIKPAPAN
    createAjuan(
      "AJ-902",
      (b) => b.cabang === "BALIKPAPAN" && b.gedung.includes("MT Haryono 1"),
      "Perpanjangan",
      7,
      [
        { from: 1, to: 2, date: "2026-02-05", by: "Budi Santoso" },
        { from: 2, to: 3, date: "2026-02-08", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-02-12", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-02-24", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-03-01", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-03-06", by: "Budi Santoso" },
        { from: 7, to: 7, date: "2026-03-10", by: "Ziko Gusman Susilo", note: "Pemeriksaan dan review draft akta sewa oleh Marketing." }
      ],
      {
        hargaUsulan: 550000000
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 8: Proses TTD (Cabang) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang BALI
    createAjuan(
      "AJ-1001",
      (b) => b.cabang === "BALI" && b.gedung.includes("Kecubung 25-E"),
      "Perpanjangan",
      8,
      [
        { from: 1, to: 2, date: "2026-01-10", by: "I Wayan Suardana" },
        { from: 2, to: 3, date: "2026-01-12", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-01-18", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-01-28", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-02-02", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-02-08", by: "I Wayan Suardana" },
        { from: 7, to: 8, date: "2026-02-20", by: "I Wayan Suardana", note: "Draft akta final dikirim ke cabang untuk proses penandatanganan notaris." }
      ],
      {
        hargaUsulan: 360000000
      }
    ),
    // 2. Cabang AMBON
    createAjuan(
      "AJ-1002",
      (b) => b.cabang === "AMBON" && b.gedung.includes("PASO"),
      "Pembukaan Baru",
      8,
      [
        { from: 1, to: 2, date: "2026-01-15", by: "John Latuconsina" },
        { from: 2, to: 3, date: "2026-01-18", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-01-22", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-02-02", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-02-08", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-02-12", by: "John Latuconsina" },
        { from: 7, to: 8, date: "2026-02-25", by: "John Latuconsina", note: "Proses TTD akta sewa gedung Paso Ambon." }
      ],
      {
        hargaUsulan: 320000000
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 9: Sudah TTD, Belum Proses Pembayaran (Marketing) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-1101",
      (b) => b.cabang === "ACEH" && b.gedung.includes("T. NYAK ARIF 7"),
      "Perpanjangan",
      9,
      [
        { from: 1, to: 2, date: "2026-01-02", by: "Muhammad Bilharman" },
        { from: 2, to: 3, date: "2026-01-04", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-01-10", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-01-20", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-01-25", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-01-30", by: "Muhammad Bilharman" },
        { from: 7, to: 8, date: "2026-02-05", by: "Muhammad Bilharman" },
        { from: 8, to: 9, date: "2026-02-18", by: "Ziko Gusman Susilo", note: "Akta telah ditandatangani. Berkas diajukan ke Keuangan untuk pembayaran." }
      ],
      {
        hargaUsulan: 410000000
      }
    ),
    // 2. Cabang BALI
    createAjuan(
      "AJ-1102",
      (b) => b.cabang === "BALI" && b.gedung.includes("BITERA"),
      "Perpanjangan",
      9,
      [
        { from: 1, to: 2, date: "2026-01-05", by: "I Wayan Suardana" },
        { from: 2, to: 3, date: "2026-01-08", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2026-01-12", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2026-01-22", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-01-28", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-02-02", by: "I Wayan Suardana" },
        { from: 7, to: 8, date: "2026-02-08", by: "I Wayan Suardana" },
        { from: 8, to: 9, date: "2026-02-22", by: "Ziko Gusman Susilo", note: "Menunggu pencairan pembayaran sewa dari Bagian Keuangan Pusat." }
      ],
      {
        hargaUsulan: 380000000
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 10: Tuntas (Cabang) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-1201",
      (b) => b.cabang === "ACEH" && b.gedung.includes("H. Juanda 1 B"),
      "Perpanjangan",
      10,
      [
        { from: 1, to: 2, date: "2025-12-01", by: "Muhammad Bilharman" },
        { from: 2, to: 3, date: "2025-12-03", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2025-12-08", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2025-12-18", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2025-12-22", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2025-12-28", by: "Muhammad Bilharman" },
        { from: 7, to: 8, date: "2026-01-05", by: "Muhammad Bilharman" },
        { from: 8, to: 9, date: "2026-01-18", by: "Ziko Gusman Susilo" },
        { from: 9, to: 10, date: "2026-01-25", by: "Muhammad Bilharman", note: "Pembayaran lunas diterima pemilik. Cabang mengkonfirmasi Tuntas." }
      ],
      {
        hargaUsulan: 340000000
      }
    ),
    // 2. Cabang BANDUNG 1
    createAjuan(
      "AJ-1202",
      (b) => b.cabang === "BANDUNG 1" && b.gedung.includes("Katamso"),
      "Perpanjangan",
      10,
      [
        { from: 1, to: 2, date: "2025-12-05", by: "Kusnadi" },
        { from: 2, to: 3, date: "2025-12-08", by: "Ziko Gusman Susilo" },
        { from: 3, to: 4, date: "2025-12-14", by: "Noto Raharjo" },
        { from: 4, to: 5, date: "2025-12-25", by: "Noto Raharjo" },
        { from: 5, to: 6, date: "2026-01-02", by: "Ziko Gusman Susilo" },
        { from: 6, to: 7, date: "2026-01-08", by: "Kusnadi" },
        { from: 7, to: 8, date: "2026-01-14", by: "Kusnadi" },
        { from: 8, to: 9, date: "2026-01-26", by: "Ziko Gusman Susilo" },
        { from: 9, to: 10, date: "2026-02-01", by: "Kusnadi", note: "Proses tuntas." }
      ],
      {
        hargaUsulan: 580000000
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // TAHAP 11 (SELESAI) - 2 Item
    // ════════════════════════════════════════════════════════════════════
    // 1. Cabang ACEH
    createAjuan(
      "AJ-1301",
      (b) => b.cabang === "ACEH" && b.gedung.includes("DARUSSALAM 8"),
      "Perpanjangan",
      11,
      [
        { from: 1, to: 10, date: "2025-11-01", by: "Muhammad Bilharman" },
        { from: 10, to: 11, date: "2026-01-15", by: "Muhammad Bilharman", note: "Arsip akta fisik diserahterimakan lengkap. Selesai." }
      ],
      {
        hargaUsulan: 330000000
      }
    ),
    // 2. Cabang BALI
    createAjuan(
      "AJ-1302",
      (b) => b.cabang === "BALI" && b.gedung.includes("Tuban 1"),
      "Perpanjangan",
      11,
      [
        { from: 1, to: 10, date: "2025-11-05", by: "I Wayan Suardana" },
        { from: 10, to: 11, date: "2026-01-18", by: "I Wayan Suardana", note: "Seluruh berkas tersimpan di arsip pusat. Selesai." }
      ],
      {
        hargaUsulan: 460000000
      }
    ),

    // ════════════════════════════════════════════════════════════════════
    // AJUAN STATUS BATAL & PENDING PEMBATALAN
    // ════════════════════════════════════════════════════════════════════
    // 1. Dibatalkan & Disetujui (Status: Batal)
    createAjuan(
      "AJ-B01",
      (b) => b.cabang === "ACEH" && b.gedung.includes("MERDUATI 7"),
      "Perpanjangan",
      1,
      [
        { from: 1, to: 1, date: "2026-05-10", by: "Muhammad Bilharman", note: "Pengajuan dibuat." },
        { from: 1, to: 1, date: "2026-06-15", by: "Agus Santoso (MM)", note: "Pembatalan pengajuan DI-ACC oleh Agus Santoso (MM). Alasan: Pemilik menaikkan harga sewa di luar pagu anggaran." }
      ],
      {
        batal: true,
        pembatalan: {
          status: "disetujui",
          alasan: "Pemilik gedung menaikkan harga sewa secara sepihak melebihi pagu anggaran cabang.",
          diajukanOleh: "Muhammad Bilharman (CABANG)",
          tglPengajuan: "2026-06-12",
          disetujuiOleh: "Agus Santoso (Manajer Marketing)",
          tglPersetujuan: "2026-06-15"
        }
      }
    ),
    // 2. Dalam Permohonan Pembatalan (Menunggu ACC Marketing / MM)
    createAjuan(
      "AJ-B02",
      (b) => b.cabang === "BALI" && b.gedung.includes("SESETAN No. 186 C"),
      "Perpanjangan",
      3,
      [
        { from: 1, to: 2, date: "2026-06-01", by: "I Wayan Suardana", note: "Dokumen awal lengkap." },
        { from: 2, to: 3, date: "2026-06-18", by: "Dedy Irawan", note: "Kajian awal selesai." }
      ],
      {
        pembatalan: {
          status: "pending",
          alasan: "Rencana penggabungan kelas ke gedung utama Sesetan 186 A & B, sehingga sewa gedung C tidak dilanjutkan.",
          diajukanOleh: "I Wayan Suardana (CABANG)",
          tglPengajuan: "2026-08-10"
        }
      }
    )
  ].filter((a) => {
    if (a.cabang === "ACEH") {
      return false; // No initial submissions for Aceh branch at all
    }
    return true;
  });
}
