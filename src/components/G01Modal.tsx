import React from "react";
import { Printer, FileText, X } from "lucide-react";
import { Ajuan } from "../types";
import { fmtDate, fmtRupiah, TODAY } from "../data/buildings";

interface G01ModalProps {
  ajuan: Partial<Ajuan>;
  onClose: () => void;
}

export const G01Modal: React.FC<G01ModalProps> = ({ ajuan: a, onClose }) => {
  const tglSurat = TODAY.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
  const nomorSurat = `${a.id || "DRAFT"}/G01/GO/${TODAY.getFullYear()}`;

  function handlePrint() {
    const el = document.getElementById("g01-print-content");
    if (!el) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <html>
        <head>
          <title>Surat G01 - ${a.id || "DRAFT"}</title>
          <style>
            body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.5; margin: 2.5cm; color: #111; }
            .header { text-align: center; border-bottom: 3px double #000; padding-bottom: 12px; margin-bottom: 20px; }
            .header h1 { font-size: 16pt; margin: 4px 0; text-transform: uppercase; letter-spacing: 1px; }
            .header p { margin: 2px 0; font-size: 10pt; color: #444; }
            table { width: 100%; border-collapse: collapse; margin: 12px 0; }
            td { padding: 4px 8px; vertical-align: top; }
            td.label { width: 35%; font-weight: bold; }
            .section-title { font-weight: bold; background: #f0f0f0; padding: 6px; margin-top: 15px; border-left: 4px solid #000; }
            .ttd-row { display: flex; justify-content: space-between; margin-top: 50px; }
            .ttd-box { text-align: center; width: 220px; }
            .ttd-box .space { height: 70px; }
            .ttd-box .line { border-top: 1px solid #000; font-weight: bold; padding-top: 4px; }
          </style>
        </head>
        <body>
          ${el.innerHTML}
        </body>
      </html>
    `);
    w.document.close();
    w.print();
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[80] overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8 overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-red-600" />
            <h3 className="text-base font-bold text-slate-800">
              Dokumen Resmi G01 — Surat Pengajuan Gedung
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 max-h-[75vh] overflow-y-auto bg-white">
          <div id="g01-print-content" className="text-sm text-slate-800 font-sans">
            {/* Header / Kop Surat */}
            <div className="text-center border-b-2 border-double border-slate-900 pb-4 mb-6">
              <div className="font-extrabold text-xl uppercase tracking-wider text-red-700">
                GANESHA OPERATION
              </div>
              <div className="text-xs text-slate-600">
                Lembaga Bimbingan Belajar Tersebar di Seluruh Indonesia
              </div>
              <div className="text-[11px] text-slate-500">
                Jl. Ganesha No. 10, Bandung 40132 · Telp. (022) 251-1212
              </div>
              <div className="font-extrabold text-xs uppercase tracking-widest mt-2 text-slate-800 bg-slate-100 inline-block px-3 py-1 rounded-full">
                FORMULIR PENGAJUAN GEDUNG (G01)
              </div>
            </div>

            {/* Letter Meta */}
            <table className="w-full text-xs mb-6 border-collapse">
              <tbody>
                <tr>
                  <td className="w-32 font-bold text-slate-600 py-1">Nomor Surat</td>
                  <td className="py-1">: {nomorSurat}</td>
                </tr>
                <tr>
                  <td className="font-bold text-slate-600 py-1">Perihal</td>
                  <td className="py-1">: Pengajuan {a.jenis || "Gedung"} — {a.gedung || "Gedung"}</td>
                </tr>
                <tr>
                  <td className="font-bold text-slate-600 py-1">Tanggal</td>
                  <td className="py-1">: {tglSurat}</td>
                </tr>
              </tbody>
            </table>

            <p className="text-xs leading-relaxed mb-4 text-slate-800">
              Dengan hormat, kami dari Cabang <strong>{a.cabang || "-"}</strong> mengajukan permohonan{" "}
              <strong>{a.jenis?.toLowerCase() || "pengajuan"}</strong> gedung dengan rincian data sebagai berikut:
            </p>

            {/* Data Gedung Existing */}
            <div className="bg-slate-50 rounded-xl p-4 mb-5 border border-slate-200">
              <div className="font-bold text-xs text-slate-700 uppercase tracking-wider mb-2 pb-1 border-b border-slate-200">
                A. Informasi Gedung
              </div>
              <table className="w-full text-xs border-collapse">
                <tbody>
                  <tr>
                    <td className="w-36 font-semibold text-slate-600 py-1">Nama Cabang</td>
                    <td className="py-1">: {a.cabang || "-"}</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-slate-600 py-1">Kota</td>
                    <td className="py-1">: {a.kota || "-"}</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-slate-600 py-1">Nama Gedung</td>
                    <td className="py-1">: {a.gedung || "-"}</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-slate-600 py-1">Sekretariat</td>
                    <td className="py-1">: {a.sekretariat || "-"}</td>
                  </tr>
                  {a.tglAwalSewa && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Tgl Awal Sewa</td>
                      <td className="py-1">: {fmtDate(a.tglAwalSewa)}</td>
                    </tr>
                  )}
                  {a.tglAkhirSewa && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Tgl Akhir Sewa</td>
                      <td className="py-1">: {fmtDate(a.tglAkhirSewa)}</td>
                    </tr>
                  )}
                  {a.ruangan && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Jumlah Ruangan</td>
                      <td className="py-1">: {a.ruangan} ruangan</td>
                    </tr>
                  )}
                  {a.kapasitas && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Kapasitas Total</td>
                      <td className="py-1">: {a.kapasitas} siswa</td>
                    </tr>
                  )}
                  {a.okupansi && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Okupansi Siswa</td>
                      <td className="py-1">: {a.okupansi} siswa</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Data Usulan / Permohonan */}
            <div className="bg-slate-50 rounded-xl p-4 mb-5 border border-slate-200">
              <div className="font-bold text-xs text-slate-700 uppercase tracking-wider mb-2 pb-1 border-b border-slate-200">
                B. Rincian Usulan Pengajuan
              </div>
              <table className="w-full text-xs border-collapse">
                <tbody>
                  {a.tglAwalUsulan && (
                    <tr>
                      <td className="w-36 font-semibold text-slate-600 py-1">Tgl Awal Sewa Usulan</td>
                      <td className="py-1">: {fmtDate(a.tglAwalUsulan)}</td>
                    </tr>
                  )}
                  {a.tglAkhirUsulan && (
                    <tr>
                      <td className="w-36 font-semibold text-slate-600 py-1">Tgl Akhir Sewa Usulan</td>
                      <td className="py-1">: {fmtDate(a.tglAkhirUsulan)}</td>
                    </tr>
                  )}
                  {a.masaSewaUsulan && (
                    <tr>
                      <td className="w-36 font-semibold text-slate-600 py-1">Masa Sewa Usulan</td>
                      <td className="py-1">: {a.masaSewaUsulan}</td>
                    </tr>
                  )}
                  {(a.hargaUsulanPerTahun || a.hargaUsulan) && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Harga Usulan / Thn</td>
                      <td className="py-1">: {fmtRupiah(a.hargaUsulanPerTahun || a.hargaUsulan)}</td>
                    </tr>
                  )}
                  {a.hargaPerBulan && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Harga / Bulan (Estimasi)</td>
                      <td className="py-1">: {fmtRupiah(a.hargaPerBulan)}</td>
                    </tr>
                  )}
                  {a.totalBiaya && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Total Estimasi Biaya</td>
                      <td className="py-1">: {fmtRupiah(a.totalBiaya)}</td>
                    </tr>
                  )}
                  {a.namaPemilik && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">
                        {a.ubahPemilik ? "Nama Pemilik Baru" : "Nama Pemilik"}
                      </td>
                      <td className="py-1">: {a.namaPemilik} {a.ubahPemilik ? "(Pergantian Kepemilikan)" : ""}</td>
                    </tr>
                  )}
                  {a.kontakPemilik && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">
                        {a.ubahPemilik ? "Kontak Pemilik Baru" : "Kontak Pemilik"}
                      </td>
                      <td className="py-1">: {a.kontakPemilik}</td>
                    </tr>
                  )}
                  {a.ubahPemilik && a.jenisDokumenPemilik && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Dokumen Legalitas Pemilik</td>
                      <td className="py-1">: {a.jenisDokumenPemilik} ({a.dokumenPerubahanPemilik || "Terlampir"})</td>
                    </tr>
                  )}
                  {a.ubahPemilik && a.namaPemilikLama && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Pemilik Sebelum Perubahan</td>
                      <td className="py-1">: {a.namaPemilikLama}</td>
                    </tr>
                  )}
                  {a.alamatUsulan && (
                    <tr>
                      <td className="font-semibold text-slate-600 py-1">Alamat Gedung Baru</td>
                      <td className="py-1">: {a.alamatUsulan}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {a.alasan && (
              <div className="mb-6 text-xs">
                <div className="font-bold text-slate-700 mb-1">C. Pertimbangan & Alasan Pengajuan:</div>
                <p className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-slate-700 leading-relaxed italic">
                  "{a.alasan}"
                </p>
              </div>
            )}

            <p className="text-xs text-slate-800 leading-relaxed mb-10">
              Demikian surat pengajuan ini dibuat dengan sebenar-benarnya untuk dipergunakan dalam proses pertimbangan manajemen Ganesha Operation Pusat. Atas perhatian dan persetujuannya kami ucapkan terima kasih.
            </p>

            {/* Signature Block */}
            <div className="flex justify-between items-end text-xs mt-10">
              <div className="text-center w-52">
                <div className="text-slate-600">Mengetahui,</div>
                <div className="font-bold text-slate-800">Manajer Marketing</div>
                <div className="h-20" />
                <div className="border-t border-slate-800 font-bold pt-1 text-slate-900">
                  ( Noto Raharjo )
                </div>
              </div>

              <div className="text-center w-52">
                <div className="text-slate-600">{a.kota || "Cabang"}, {tglSurat}</div>
                <div className="font-bold text-slate-800">Kepala Cabang</div>
                <div className="h-20" />
                <div className="border-t border-slate-800 font-bold pt-1 text-slate-900">
                  ( {a.cabang ? `Kepala Cabang ${a.cabang}` : "..................."} )
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-200">
          <div className="text-xs text-slate-500 font-medium">
            Formulir G01 resmi terformat standar Ganesha Operation
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
            >
              Tutup
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-900 transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Printer size={14} /> Cetak / Simpan PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
