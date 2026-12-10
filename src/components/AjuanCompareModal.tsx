import React from "react";
import { X, Building2, TrendingUp, TrendingDown, CheckCircle2, FileText, DollarSign, Calendar } from "lucide-react";
import { Ajuan, Building } from "../types";
import { fmtRupiah, fmtDate } from "../data/buildings";

interface AjuanCompareModalProps {
  ajuan: Ajuan;
  building?: Building | null;
  onClose: () => void;
}

export const AjuanCompareModal: React.FC<AjuanCompareModalProps> = ({ ajuan: a, building: b, onClose }) => {
  const hargaLama = b?.statusKepemilikan === "Kontrak" ? 250000000 : 0; // Baseline estimate if not specified
  const hargaUsulan = a.hargaUsulan || 0;
  const selisihHarga = hargaUsulan - hargaLama;
  const persenKenaikan = hargaLama > 0 ? Math.round((selisihHarga / hargaLama) * 100) : 0;

  const durasiUsulan = a.masaSewaUsulan || "1 tahun";
  const totalEstimasi = a.totalBiaya || hargaUsulan;
  const estimasiPph = Math.round(totalEstimasi * 0.10); // PPh 4(2) 10%
  const estimasiNotaris = 5000000; // Standard estimate

  const kapasitas = a.kapasitas || b?.kapasitas || 0;
  const okupansi = a.okupansi || b?.okupansi || 0;
  const rasioOkupansi = kapasitas > 0 ? Math.round((okupansi / kapasitas) * 100) : 0;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[85] overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-6 overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <TrendingUp size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Analisa Kelayakan Pengajuan — {a.id}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Komparasi Syarat Sewa Lama vs Usulan Sewa Baru ({a.gedung} - {a.cabang})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-6">
          {/* Top Quick Status Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Jenis Pengajuan</span>
              <span className="text-sm font-extrabold text-slate-800">{a.jenis} Gedung</span>
              <p className="text-[11px] text-slate-500 mt-0.5">Sekretariat: {a.sekretariat}</p>
            </div>

            <div className="bg-orange-50/80 border border-orange-200 rounded-xl p-4">
              <span className="text-[10px] font-bold text-orange-800 uppercase tracking-wider block mb-1">Total Biaya Usulan</span>
              <span className="text-base font-black text-orange-700">{fmtRupiah(totalEstimasi)}</span>
              <p className="text-[11px] text-orange-800 font-medium mt-0.5">{durasiUsulan} @ {fmtRupiah(hargaUsulan)}/thn</p>
            </div>

            <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4">
              <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block mb-1">Rasio Okupansi Siswa</span>
              <span className="text-base font-black text-blue-700">{rasioOkupansi}%</span>
              <p className="text-[11px] text-blue-800 font-medium mt-0.5">{okupansi} siswa dari kap. {kapasitas}</p>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="bg-slate-800 text-white text-xs font-bold px-4 py-2.5 flex items-center justify-between">
              <span>MATRIKS KOMPARASI KONTRAK</span>
              <span className="text-[11px] font-normal text-slate-300">Baseline vs Usulan Baru</span>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              <div className="grid grid-cols-12 bg-slate-100 font-bold text-slate-700 p-3">
                <div className="col-span-4">Parameter Kontrak</div>
                <div className="col-span-4 text-slate-600">Kondisi Saat Ini / Baseline</div>
                <div className="col-span-4 text-orange-700 font-extrabold">Usulan Sewa Baru</div>
              </div>

              {/* Row 1: Harga Sewa */}
              <div className="grid grid-cols-12 p-3 items-center hover:bg-slate-50 transition-colors">
                <div className="col-span-4 font-bold text-slate-800 flex items-center gap-1.5">
                  <DollarSign size={14} className="text-slate-400" />
                  Harga Sewa / Tahun
                </div>
                <div className="col-span-4 text-slate-600 font-medium">
                  {hargaLama > 0 ? fmtRupiah(hargaLama) : "Tidak ada baseline"}
                </div>
                <div className="col-span-4 font-extrabold text-orange-600 flex items-center gap-2">
                  {fmtRupiah(hargaUsulan)}
                  {hargaLama > 0 && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5 ${
                      selisihHarga > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                    }`}>
                      {selisihHarga > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      {persenKenaikan > 0 ? `+${persenKenaikan}%` : `${persenKenaikan}%`}
                    </span>
                  )}
                </div>
              </div>

              {/* Row 2: Masa Sewa */}
              <div className="grid grid-cols-12 p-3 items-center hover:bg-slate-50 transition-colors">
                <div className="col-span-4 font-bold text-slate-800 flex items-center gap-1.5">
                  <Calendar size={14} className="text-slate-400" />
                  Masa & Periode Sewa
                </div>
                <div className="col-span-4 text-slate-600 font-medium">
                  {a.tglAwalSewa && a.tglAkhirSewa ? `${fmtDate(a.tglAwalSewa)} s/d ${fmtDate(a.tglAkhirSewa)}` : "Sewa sebelumnya"}
                </div>
                <div className="col-span-4 font-bold text-slate-900">
                  {durasiUsulan} (Pengajuan Baru)
                </div>
              </div>

              {/* Row 3: Pemilik Gedung */}
              <div className="grid grid-cols-12 p-3 items-center hover:bg-slate-50 transition-colors">
                <div className="col-span-4 font-bold text-slate-800 flex items-center gap-1.5">
                  <Building2 size={14} className="text-slate-400" />
                  Pemilik & Legalitas
                </div>
                <div className="col-span-4 text-slate-600 font-medium">
                  {a.ubahPemilik && a.namaPemilikLama ? (
                    <div>
                      <div>{a.namaPemilikLama}</div>
                      <div className="text-[10px] text-slate-400">Pemilik Lama</div>
                    </div>
                  ) : (
                    a.namaPemilik || "Pemilik Gedung Ex."
                  )}
                </div>
                <div className="col-span-4 font-semibold text-slate-800">
                  {a.ubahPemilik ? (
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-1">
                        {a.namaPemilik}
                        <span className="text-[9px] bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.2 rounded-full">
                          Pemilik Baru
                        </span>
                      </div>
                      <div className="text-[10px] text-amber-800 font-medium mt-0.5">
                        Dokumen: {a.jenisDokumenPemilik || "Legalitas Pemilik"} ({a.dokumenPerubahanPemilik || "Terlampir"})
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div>{a.namaPemilik || "-"} {a.kontakPemilik ? `(${a.kontakPemilik})` : ""}</div>
                      <div className="text-[10px] text-emerald-700 font-medium">🔒 Tetap (Sesuai Kontrak)</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 4: Estimasi Kewajiban Pajak & Notaris */}
              <div className="grid grid-cols-12 p-3 items-center hover:bg-slate-50 transition-colors bg-slate-50/50">
                <div className="col-span-4 font-bold text-slate-800 flex items-center gap-1.5">
                  <FileText size={14} className="text-slate-400" />
                  Estimasi PPh 4(2) & Legal
                </div>
                <div className="col-span-4 text-slate-500 font-medium">
                  Standar GO (10%)
                </div>
                <div className="col-span-4 font-medium text-slate-800 space-y-0.5">
                  <div>PPh 10%: <strong className="text-slate-900">{fmtRupiah(estimasiPph)}</strong></div>
                  <div>Notaris (Est.): <strong className="text-slate-900">{fmtRupiah(estimasiNotaris)}</strong></div>
                </div>
              </div>
            </div>
          </div>

          {/* Justification & Recommendations */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-600" />
              Alasan & Pertimbangan Cabang
            </h4>
            <p className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200 italic leading-relaxed">
              "{a.alasan || "Pengajuan telah disusun sesuai dengan analisa kebutuhan ruang belajar dan potensi pendaftaran siswa di wilayah cabang."}"
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-200">
          <div className="text-xs text-slate-500 font-medium">
            Dokumen analisis internal SELMA EWS Gedung GO
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-900 transition-colors"
          >
            Tutup Analisa
          </button>
        </div>
      </div>
    </div>
  );
};
