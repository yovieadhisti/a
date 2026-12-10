import React from "react";
import { X, Building2 } from "lucide-react";
import { Building, Ajuan } from "../types";
import { fmtDate, fmtRupiah, fmtSisa, hitungMasaSewa, TODAY } from "../data/buildings";
import { StageBadge } from "./StageBadge";

interface GedungProfilModalProps {
  building: Building;
  ajuanList: Ajuan[];
  onClose: () => void;
  onDetailAjuan?: (id: string) => void;
}

function SIAPABadge({ val }: { val?: string }) {
  if (!val) return <span className="text-slate-300">—</span>;
  const colors: Record<string, string> = {
    "GO": "bg-blue-50 text-blue-700 border-blue-200",
    "Pemilik": "bg-amber-50 text-amber-700 border-amber-200",
    "Dibagi 2": "bg-purple-50 text-purple-700 border-purple-200"
  };
  return (
    <span
      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
        colors[val] || "bg-slate-100 text-slate-600 border-slate-200"
      }`}
    >
      {val}
    </span>
  );
}

function biayaPerPeriode(seed: number) {
  const SIAPA = ["GO", "Pemilik", "Dibagi 2"];
  const PEMILIK = [
    "H. Dedi Supriadi",
    "Ny. Siti Aminah",
    "Bpk. Eko Santoso",
    "Ibu Rahayu",
    "H. Mansur Idris",
    "Ny. Dewi Kartika",
    "Bpk. Yusuf Halim",
    "Ibu Ratna Sari",
    "H. Bambang Irawan",
    "Ny. Fitri Handayani"
  ];
  const TELP_SUFFIX = ["4412", "7823", "3391", "9902", "5517", "1234", "8876", "6609"];
  return {
    namaPemilik: PEMILIK[seed % PEMILIK.length],
    kontakPemilik: `0812-${String(1000 + (seed * 317) % 9000)}-${TELP_SUFFIX[seed % TELP_SUFFIX.length]}`,
    harga: 200000000 + (seed % 12) * 35000000,
    pph: 4000000 + (seed % 7) * 800000,
    siapaPPH: SIAPA[seed % 3],
    pbb: 2500000 + (seed % 5) * 600000,
    siapaPBB: SIAPA[(seed + 1) % 3],
    notaris: 3500000 + (seed % 6) * 500000,
    siapaNotaris: SIAPA[(seed + 2) % 3]
  };
}

export const GedungProfilModal: React.FC<GedungProfilModalProps> = ({
  building: b,
  ajuanList,
  onClose,
  onDetailAjuan
}) => {
  const riwayat = ajuanList.filter((a) => a.gedungId === b.id);
  const sisaHari = Math.round((new Date(b.tglAkhir).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));

  const statusKontrolColor: Record<string, string> = {
    Aman: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Waspada: "bg-amber-50 text-amber-700 border-amber-200",
    Perhatian: "bg-orange-50 text-orange-700 border-orange-200",
    Kritis: "bg-red-50 text-red-700 border-red-200"
  };

  const gdIdx = parseInt(b.id.replace("GD-", ""), 10) || 1;
  const jumlahKontrakLama = 1 + (gdIdx % 3);
  const leaseYears = Math.max(1, Math.round(Number(hitungMasaSewa(b.tglAwal, b.tglAkhir).split(" ")[0])) || 3);

  const syntheticHistory = b.tglAwal
    ? Array.from({ length: jumlahKontrakLama }, (_, i) => {
        const seed = gdIdx * 7 + i * 13;
        const endYear = new Date(b.tglAwal).getFullYear() - i * leaseYears;
        const endMonth = new Date(b.tglAwal).getMonth() + 1;
        const startYear = endYear - leaseYears;
        const mm = String(endMonth).padStart(2, "0");
        return {
          synthetic: true,
          periodeAwal: `${startYear}-${mm}-01`,
          periodeAkhir: `${endYear}-${mm}-01`,
          jenis: "Perpanjangan",
          ...biayaPerPeriode(seed)
        };
      }).reverse()
    : [];

  const ajuanHistory = riwayat
    .filter((a) => a.currentStage > 12)
    .map((a, i) => {
      const seed = gdIdx * 5 + i * 11 + (parseInt(a.id.replace(/\D/g, ""), 10) || 0);
      const bp = biayaPerPeriode(seed);
      return { ...a, ...bp, harga: a.hargaUsulan || bp.harga };
    });

  const adaHistory = syntheticHistory.length > 0 || ajuanHistory.length > 0;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[70] overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl my-6 overflow-hidden border border-slate-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Building2 size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Profil Gedung — {b.gedung}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {b.cabang} · {b.kota} ({b.id})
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
          {/* Current Building Specs Grid */}
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Informasi Utama Gedung Saat Ini
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50/80 rounded-2xl p-4 border border-slate-200">
              <div>
                <div className="text-[11px] text-slate-400 font-medium">Cabang</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{b.cabang}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-medium">Kota</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{b.kota}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-medium">Sekretariat</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{b.sekretariat || "-"}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400 font-medium">Status Kepemilikan</div>
                <div className="mt-0.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      b.statusKepemilikan === "Milik"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {b.statusKepemilikan}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Status Kontrol</div>
                <div className="mt-0.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      statusKontrolColor[b.statusKontrol] || "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {b.statusKontrol}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Awal Sewa</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{fmtDate(b.tglAwal)}</div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Akhir Sewa</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{fmtDate(b.tglAkhir)}</div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Sisa Masa Sewa</div>
                <div className="mt-0.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      sisaHari < 365
                        ? "bg-red-50 text-red-700 border-red-200 animate-pulse"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {fmtSisa(sisaHari)}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Jumlah Ruangan</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{b.ruangan} ruangan</div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Kapasitas Siswa</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{b.kapasitas} siswa</div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Okupansi TA 25/26</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{b.okupansi} siswa</div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Siswa PTMNB</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{b.siswaPtmnb} siswa</div>
              </div>
            </div>
          </div>

          {/* Lease History & Taxes Breakdown */}
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Riwayat Sewa & Tanggung Jawab Pajak Gedung
            </div>

            {!adaHistory ? (
              <div className="border border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs bg-slate-50">
                Belum ada histori data sewa tercatat untuk gedung ini.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto shadow-2xs">
                <table className="w-full text-xs">
                  <thead className="bg-slate-100/80 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                    <tr className="border-b border-slate-200">
                      <th className="px-3 py-3 text-left">Periode Sewa</th>
                      <th className="px-3 py-3 text-left">Jenis</th>
                      <th className="px-3 py-3 text-left">Pemilik</th>
                      <th className="px-3 py-3 text-right">Harga / Thn</th>
                      <th className="px-3 py-3 text-right">PPH</th>
                      <th className="px-3 py-3 text-center">PPH Via</th>
                      <th className="px-3 py-3 text-right">PBB</th>
                      <th className="px-3 py-3 text-center">PBB Via</th>
                      <th className="px-3 py-3 text-right">Notaris</th>
                      <th className="px-3 py-3 text-center">Notaris Via</th>
                      <th className="px-3 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {syntheticHistory.map((h, i) => (
                      <tr key={`syn-${i}`} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-3 py-2.5 font-medium text-slate-700 whitespace-nowrap">
                          {fmtDate(h.periodeAwal)} — {fmtDate(h.periodeAkhir)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{h.jenis}</td>
                        <td className="px-3 py-2.5 text-slate-800 font-bold">{h.namaPemilik}</td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-800 whitespace-nowrap">
                          {fmtRupiah(h.harga)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600 whitespace-nowrap">
                          {fmtRupiah(h.pph)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <SIAPABadge val={h.siapaPPH} />
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600 whitespace-nowrap">
                          {fmtRupiah(h.pbb)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <SIAPABadge val={h.siapaPBB} />
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600 whitespace-nowrap">
                          {fmtRupiah(h.notaris)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <SIAPABadge val={h.siapaNotaris} />
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                            Selesai
                          </span>
                        </td>
                      </tr>
                    ))}

                    {ajuanHistory.map((a, i) => (
                      <tr key={`ajuan-hist-${a.id}-${i}`} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-3 py-2.5 font-medium text-slate-700 whitespace-nowrap">
                          {a.tglAwalSewa
                            ? `${fmtDate(a.tglAwalSewa)} — ${fmtDate(a.tglAkhirSewa)}`
                            : fmtDate(a.tglAjuan)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{a.jenis}</td>
                        <td className="px-3 py-2.5 text-slate-800 font-bold">{a.namaPemilik}</td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-800 whitespace-nowrap">
                          {a.harga ? fmtRupiah(a.harga) : "-"}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600 whitespace-nowrap">
                          {fmtRupiah(a.pph)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <SIAPABadge val={a.siapaPPH} />
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600 whitespace-nowrap">
                          {fmtRupiah(a.pbb)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <SIAPABadge val={a.siapaPBB} />
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600 whitespace-nowrap">
                          {fmtRupiah(a.notaris)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <SIAPABadge val={a.siapaNotaris} />
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            onClick={() => onDetailAjuan && onDetailAjuan(a.id)}
                            className="cursor-pointer hover:opacity-80"
                          >
                            <StageBadge
                              currentStage={a.currentStage}
                              ditolak={a.ditolak}
                              pendingMM={a.pendingMM}
                              pendingDiren={a.pendingDiren}
                              revisiRequest={a.revisiRequest}
                              stageLog={a.stageLog}
                            />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-900 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
