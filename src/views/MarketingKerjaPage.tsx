import React, { useState } from "react";
import { Eye, X, AlertTriangle, Sparkles, RotateCcw } from "lucide-react";
import { Ajuan, Role } from "../types";
import { stageInfo } from "../data/stages";
import { fmtDate, TODAY } from "../data/buildings";
import { StageBadge } from "../components/StageBadge";
import { MarketingSemuaAjuan } from "./MarketingSemuaAjuan";
import { LampiranBadge } from "../components/LampiranBadge";
import { MultiSelectFilter } from "../components/MultiSelectFilter";

interface MarketingKerjaPageProps {
  ajuanList: Ajuan[];
  onDetail: (id: string) => void;
  onGedung?: (gid: string) => void;
  onAction?: (id: string, type: string) => void;
  onUpdateLampiran?: (id: string, newLampiran: any) => void;
  role?: Role;
}

function sisaHariAjuan(a: Ajuan): number | null {
  if (!a?.tglAkhirSewa) return null;
  return Math.round((new Date(a.tglAkhirSewa).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
}

function isEwsUrgent(a: Ajuan): boolean {
  const s = sisaHariAjuan(a);
  return s !== null && s > 0 && s < 365;
}

function sortEwsFirst(list: Ajuan[]): Ajuan[] {
  return [...list].sort((a, b) => {
    const sa = sisaHariAjuan(a);
    const sb = sisaHariAjuan(b);
    const ua = sa !== null && sa > 0 && sa < 365;
    const ub = sb !== null && sb > 0 && sb < 365;
    if (ua && !ub) return -1;
    if (!ua && ub) return 1;
    if (ua && ub && sa !== null && sb !== null) return sa - sb;
    return new Date(a.tglAjuan).getTime() - new Date(b.tglAjuan).getTime();
  });
}

export const MarketingKerjaPage: React.FC<MarketingKerjaPageProps> = ({
  ajuanList,
  onDetail,
  onGedung,
  onUpdateLampiran,
  role = "marketing"
}) => {
  const activeAjuanList = React.useMemo(() => ajuanList.filter((a) => !a.isDraft), [ajuanList]);

  const cnt = (s: number) =>
    activeAjuanList.filter((a) => a.currentStage === s && !a.ditolak && !a.pendingMM && !a.pendingDiren).length;

  const masukList = activeAjuanList.filter((a) => (a.currentStage === 1 || a.currentStage === 2) && !a.ditolak);
  const t3Count = role === "manajer"
    ? activeAjuanList.filter((a) => a.currentStage === 3 && a.pendingMM === true && !a.ditolak).length
    : activeAjuanList.filter((a) => a.currentStage === 3 && !a.ditolak).length;
  const direnCount = activeAjuanList.filter((a) => (a.currentStage === 5 || a.pendingDiren === true) && !a.ditolak).length;
  const tuntasCount = activeAjuanList.filter((a) => (a.jenis === "Penutupan" ? a.currentStage >= 10 : a.currentStage > 10) && !a.ditolak).length;
  const reviewKabagCount = activeAjuanList.filter((a) => a.pendingKabag === true && !a.ditolak).length;

  const counts = {
    masuk: masukList.length,
    review_kabag: reviewKabagCount,
    t3: t3Count,
    t4: activeAjuanList.filter((a) => a.currentStage === 4 && !a.ditolak && !a.pendingDiren).length,
    diren: direnCount,
    t6: cnt(6),
    t7: cnt(7),
    t8: cnt(8),
    t9: cnt(9),
    tuntas: tuntasCount,
    semua: activeAjuanList.filter((a) => !a.ditolak).length
  };

  const defaultTab = "semua";

  const [sub, setSub] = useState<string>(defaultTab);
  const [filterTahunTuntas, setFilterTahunTuntas] = useState<string[]>([]);

  React.useEffect(() => {
    setSub("semua");
  }, [role]);

  const optTahunTuntas = React.useMemo(
    () => [...new Set(activeAjuanList.filter((a) => (a.jenis === "Penutupan" ? a.currentStage >= 10 : a.currentStage > 10)).map((a) => new Date(a.tglAjuan).getFullYear().toString()))].sort().reverse(),
    [activeAjuanList]
  );

  const META: Record<string, { stage?: number; title: string }> = {
    masuk: {
      title: "Pengajuan Cabang (Tahap 1 & 2)"
    },
    review_kabag: {
      title: role === "marketing" ? "Review Berkas Staff MKT" : "Menunggu Review Kabag MKT"
    },
    t3: {
      stage: 3,
      title: role === "manajer" ? "Persetujuan MM (Tahap 3)" : "PPT Pembahasan (Tahap 3)"
    },
    t4: {
      stage: 4,
      title: "Negosiasi dengan Pemilik (Tahap 4)"
    },
    diren: {
      stage: 5,
      title: "Persetujuan Diren (Tahap 5)"
    },
    t6: {
      stage: 6,
      title: "Surat Izin Prinsip, ACC, Informasi, Pajak & SK Diren (Tahap 6)"
    },
    t7: {
      stage: 7,
      title: "Pembuatan & Revisi Draft Akta (Tahap 7)"
    },
    t8: {
      stage: 8,
      title: "Proses & Upload TTD (Tahap 8)"
    },
    t9: {
      stage: 9,
      title: "Proses Pembayaran (Tahap 9)"
    },
    tuntas: {
      title: "Tuntas (Selesai)"
    },
    semua: {
      title: "Semua Ajuan"
    }
  };

  const allTabs = [
    { id: "semua", label: "Semua Ajuan", count: counts.semua },
    { id: "masuk", label: "Pengajuan Cabang", count: counts.masuk },
    ...(role === "marketing" || role === "staff_mkt" || role === "manajer"
      ? [
          {
            id: "review_kabag",
            label: role === "marketing" ? "Review Staff MKT" : role === "manajer" ? "Review Berkas Staff/Kabag" : "Review Kabag MKT",
            count: counts.review_kabag
          }
        ]
      : []),
    { id: "t3", label: role === "manajer" ? "Persetujuan MM (T3)" : "PPT Pembahasan", count: counts.t3 },
    { id: "t4", label: "Negosiasi", count: counts.t4 },
    { id: "diren", label: "Persetujuan Diren", count: counts.diren },
    { id: "t6", label: "Surat Izin Prinsip, ACC & SK", count: counts.t6 },
    { id: "t7", label: "Draft Akta", count: counts.t7 },
    { id: "t8", label: "Proses & Upload TTD", count: counts.t8 },
    { id: "t9", label: "Proses Pembayaran", count: counts.t9 },
    { id: "tuntas", label: "Tuntas", count: counts.tuntas }
  ];

  const tabsToRender =
    role === "manajer"
      ? [
          { id: "semua", label: "Semua", count: counts.semua },
          { id: "t3", label: "Persetujuan MM", count: counts.t3 },
          { id: "diren", label: "Persetujuan Diren", count: counts.diren }
        ]
      : allTabs;

  const activeSub = role === "manajer" && !["semua", "t3", "diren"].includes(sub) ? "semua" : sub;

  const rows =
    activeSub === "semua"
      ? activeAjuanList.filter((a) => !a.ditolak)
      : activeSub === "masuk"
      ? masukList
      : activeSub === "review_kabag"
      ? activeAjuanList.filter((a) => a.pendingKabag === true && !a.ditolak)
      : activeSub === "tuntas"
      ? activeAjuanList.filter((a) => (a.jenis === "Penutupan" ? a.currentStage >= 10 : a.currentStage > 10) && !a.ditolak && (filterTahunTuntas.length === 0 || filterTahunTuntas.includes(new Date(a.tglAjuan).getFullYear().toString())))
      : activeSub === "diren"
      ? activeAjuanList.filter((a) => (a.currentStage === 5 || a.pendingDiren === true) && !a.ditolak)
      : activeSub === "t4"
      ? activeAjuanList.filter((a) => a.currentStage === 4 && !a.pendingDiren && !a.ditolak)
      : activeSub === "t3" && role === "manajer"
      ? activeAjuanList.filter((a) => a.currentStage === 3 && a.pendingMM === true && !a.ditolak)
      : activeAjuanList.filter((a) => a.currentStage === META[activeSub]?.stage && !a.pendingDiren && !a.ditolak);

  const sorted = sortEwsFirst(rows);

  return (
    <div className="space-y-3">
      {/* Title & Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            {role === "manajer"
              ? "Papan Kerja Manajer Marketing & Diren — Pengajuan & Finalisasi Gedung"
              : role === "staff_mkt"
              ? "Papan Kerja Staff MKT Gedung — Pengajuan & Finalisasi Gedung"
              : "Papan Kerja Kepala Bagian MKT Gedung — Pengajuan & Finalisasi Gedung"}
          </h2>
        </div>

        {/* Horizontal Tab Navigation */}
        <div className="flex items-center gap-1 border-b border-slate-100 overflow-x-auto text-xs font-bold pt-1">
          {tabsToRender.map((tab) => {
            const active = activeSub === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSub(tab.id)}
                className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-orange-500 text-orange-600 font-extrabold"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      active ? "bg-orange-100 text-orange-700 font-extrabold" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeSub === "tuntas" && (
        <div className="flex items-center gap-2 flex-wrap bg-white p-3.5 rounded-2xl border border-slate-200/80 text-xs">
          <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Filter:</span>
          <MultiSelectFilter label="Tahun" options={optTahunTuntas} selected={filterTahunTuntas} onChange={setFilterTahunTuntas} />
          {filterTahunTuntas.length > 0 && (
            <button
              type="button"
              onClick={() => setFilterTahunTuntas([])}
              className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1 ml-1"
            >
              <X size={12} /> Reset
            </button>
          )}
          <span className="ml-auto text-xs text-slate-400 font-semibold">{sorted.length} ajuan</span>
        </div>
      )}

      {activeSub === "semua" ? (
        <MarketingSemuaAjuan ajuanList={ajuanList} onDetail={onDetail} onGedung={onGedung} onUpdateLampiran={onUpdateLampiran} role={role} />
      ) : activeSub === "diren" ? (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr className="border-b border-slate-200">
                <th className="px-4 py-3 text-left">No.</th>
                <th className="px-4 py-3 text-left">ID Ajuan</th>
                <th className="px-4 py-3 text-left">Cabang</th>
                <th className="px-4 py-3 text-left">Kota</th>
                <th className="px-4 py-3 text-left">Gedung</th>
                <th className="px-4 py-3 text-left">Jenis</th>
                <th className="px-4 py-3 text-left">Tgl Ajuan</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-center">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center text-slate-400 py-12">
                    Tidak ada ajuan yang menunggu keputusan Diren.
                  </td>
                </tr>
              ) : (
                sorted.map((a, idx) => (
                  <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 font-bold text-slate-800 font-mono">{a.id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{a.cabang}</td>
                    <td className="px-4 py-3 text-slate-600">{a.kota}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{a.gedung}</td>
                    <td className="px-4 py-3 text-slate-700 font-semibold">{a.jenis}</td>
                    <td className="px-4 py-3 text-slate-600">{fmtDate(a.tglAjuan)}</td>
                    <td className="px-4 py-3">
                      <StageBadge
                        currentStage={a.currentStage}
                        ditolak={a.ditolak}
                        pendingMM={a.pendingMM}
                        pendingDiren={a.pendingDiren}
                        pendingKabag={a.pendingKabag}
                        catatanKabagRevisi={a.catatanKabagRevisi}
                        revisiRequest={a.revisiRequest}
                        stageLog={a.stageLog}
                        negosiasi={a.negosiasi}
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => onDetail(a.id)}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold transition-colors cursor-pointer text-xs flex items-center justify-center gap-1 mx-auto shadow-2xs"
                      >
                        <Eye size={12} /> Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr className="border-b border-slate-200">
                <th className="px-4 py-3 text-left">No.</th>
                <th className="px-4 py-3 text-left">ID Ajuan</th>
                <th className="px-4 py-3 text-left">Cabang</th>
                <th className="px-4 py-3 text-left">Kota</th>
                <th className="px-4 py-3 text-left">Gedung</th>
                <th className="px-4 py-3 text-left">Sekretariat</th>
                <th className="px-4 py-3 text-left">Jenis</th>
                <th className="px-4 py-3 text-left">Tgl Ajuan</th>
                <th className="px-4 py-3 text-left">Lampiran Pengajuan</th>
                <th className="px-4 py-3 text-left w-[160px] max-w-[180px]">Status Tahap</th>
                <th className="px-4 py-3 text-center">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center text-slate-400 py-12">
                    {activeSub === "t3" && role === "manajer"
                      ? "Tidak ada ajuan yang menunggu persetujuan MM."
                      : "Tidak ada ajuan pada tahap ini."}
                  </td>
                </tr>
              ) : (
                sorted.map((a, idx) => {
                  const urgent = isEwsUrgent(a);
                  return (
                    <tr
                      key={a.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-4 py-3 text-slate-400 font-mono">{idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-slate-800 font-mono">{a.id}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{a.cabang}</td>
                      <td className="px-4 py-3 text-slate-600">{a.kota}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        <div className="flex flex-col items-start gap-0.5">
                          <span
                            onClick={() => a.gedungId && onGedung && onGedung(a.gedungId)}
                            className={a.gedungId && onGedung ? "hover:text-orange-600 hover:underline cursor-pointer" : ""}
                          >
                            {a.gedung}
                          </span>
                          {urgent && (
                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                              <AlertTriangle size={9} className="inline mr-1" /> EWS
                            </span>
                          )}
                          {a.negosiasi?.hasilNegosiasiUploaded && ((a.negosiasi?.riwayat && a.negosiasi.riwayat.length > 0) || a.negosiasi?.alasanNegoUlangTerakhir) && (
                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                              <Sparkles size={9} className="text-emerald-600" /> Hasil Negosiasi Baru
                            </span>
                          )}
                          {a.negosiasi?.alasanNegoUlangTerakhir && !a.negosiasi?.hasilNegosiasiUploaded && (
                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-300 flex items-center gap-1">
                              <RotateCcw size={9} className="text-amber-600" /> Dikembalikan (Nego Ulang)
                            </span>
                          )}
                          {a.currentStage === 7 && a.stageLog && a.stageLog.some(h => h.fromStage === 7 || (h.note && h.note.toLowerCase().includes("revisi draft akta"))) && (
                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                              <Sparkles size={9} className="text-emerald-600" /> Draft Akta Baru
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{a.sekretariat || "-"}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{a.jenis}</td>
                      <td className="px-4 py-3 text-slate-600">{fmtDate(a.tglAjuan)}</td>
                      <td className="px-4 py-3">
                        <LampiranBadge lampiran={a.lampiran} ajuan={a} onUpdateLampiran={onUpdateLampiran} role={role} />
                      </td>
                      <td className="px-4 py-3 w-[160px] max-w-[180px]">
                        <StageBadge
                          currentStage={a.currentStage}
                          jenis={a.jenis}
                          ditolak={a.ditolak}
                          pendingMM={a.pendingMM}
                          pendingDiren={a.pendingDiren}
                          pendingKabag={a.pendingKabag}
                          catatanKabagRevisi={a.catatanKabagRevisi}
                          revisiRequest={a.revisiRequest}
                          stageLog={a.stageLog}
                          negosiasi={a.negosiasi}
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => onDetail(a.id)}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                        >
                          <Eye size={12} className="inline mr-1" /> Detail
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
