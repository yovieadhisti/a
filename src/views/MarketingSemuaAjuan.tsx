import React, { useState, useMemo } from "react";
import { Search, X, AlertTriangle } from "lucide-react";
import { Ajuan } from "../types";
import { fmtDate, TODAY } from "../data/buildings";
import { stageInfo } from "../data/stages";
import { StageBadge } from "../components/StageBadge";
import { MultiSelectFilter } from "../components/MultiSelectFilter";
import { LampiranBadge } from "../components/LampiranBadge";

interface MarketingSemuaAjuanProps {
  ajuanList: Ajuan[];
  onDetail: (id: string) => void;
  onGedung?: (gid: string) => void;
  onUpdateLampiran?: (id: string, newLampiran: any) => void;
  role?: string;
}

function sisaHariAjuan(a: Ajuan): number | null {
  if (!a?.tglAkhirSewa) return null;
  return Math.round((new Date(a.tglAkhirSewa).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
}

function isEwsUrgent(a: Ajuan): boolean {
  const s = sisaHariAjuan(a);
  return s !== null && s > 0 && s < 365;
}

export const MarketingSemuaAjuan: React.FC<MarketingSemuaAjuanProps> = ({
  ajuanList,
  onDetail,
  onGedung,
  onUpdateLampiran,
  role = "marketing"
}) => {
  const activeAjuanList = useMemo(() => ajuanList.filter((a) => !a.isDraft), [ajuanList]);
  const [search, setSearch] = useState("");
  const [filterCabang, setFilterCabang] = useState<string[]>([]);
  const [filterJenis, setFilterJenis] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [filterTahun, setFilterTahun] = useState<string[]>([]);

  const optCabang = useMemo(() => [...new Set(activeAjuanList.map((a) => a.cabang))].sort(), [activeAjuanList]);
  const afterCabang = useMemo(
    () => (filterCabang.length ? activeAjuanList.filter((a) => filterCabang.includes(a.cabang)) : activeAjuanList),
    [activeAjuanList, filterCabang]
  );
  const optJenis = useMemo(() => [...new Set(afterCabang.map((a) => a.jenis))].sort(), [afterCabang]);
  const optTahun = useMemo(() => [...new Set(activeAjuanList.map((a) => new Date(a.tglAjuan).getFullYear().toString()))].sort().reverse(), [activeAjuanList]);
  const optStatus = useMemo(() => {
    const rawStages = afterCabang.filter((a) => !a.batal).map((a) => a.currentStage);
    const stages = Array.from<number>(new Set(rawStages)).sort((x, y) => x - y);
    const list = stages.map((s) => (s > 10 ? "Selesai" : `Tahap ${s} — ${stageInfo(s).label}`));
    if (afterCabang.some((a) => (a.jenis === "Penutupan" ? a.currentStage >= 10 : a.currentStage > 10))) {
      if (!list.includes("Selesai")) list.push("Selesai");
    }
    if (afterCabang.some((a) => a.batal)) list.push("Batal");
    if (afterCabang.some((a) => a.pembatalan?.status === "pending")) list.push("Menunggu ACC Batal");
    return list;
  }, [afterCabang]);

  const hasFilter = filterCabang.length > 0 || filterJenis.length > 0 || filterStatus.length > 0 || filterTahun.length > 0 || search.trim().length > 0;

  const filtered = activeAjuanList
    .filter((a) => {
      const isDone = a.jenis === "Penutupan" ? a.currentStage >= 10 : a.currentStage > 10;
      const stageLabel = a.batal
        ? "Batal"
        : a.pembatalan?.status === "pending"
        ? "Menunggu ACC Batal"
        : isDone
        ? "Selesai"
        : `Tahap ${a.currentStage} — ${stageInfo(a.currentStage, a.jenis).label}`;
      const matchSearch =
        !search ||
        (a.id + a.cabang + a.gedung + a.kota).toLowerCase().includes(search.toLowerCase());
      const matchCabang = filterCabang.length === 0 || filterCabang.includes(a.cabang);
      const matchJenis = filterJenis.length === 0 || filterJenis.includes(a.jenis);
      const matchStatus = filterStatus.length === 0 || filterStatus.includes(stageLabel);
      const matchTahun = filterTahun.length === 0 || filterTahun.includes(new Date(a.tglAjuan).getFullYear().toString());
      return matchSearch && matchCabang && matchJenis && matchStatus && matchTahun;
    })
    .sort((a, b) => new Date(b.tglAjuan).getTime() - new Date(a.tglAjuan).getTime());

  return (
    <div className="space-y-4">
      {/* Search Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">Semua Histori Ajuan Gedung</h3>
          <p className="text-xs text-slate-500 mt-0.5">Seluruh daftar pengajuan dari semua cabang di Indonesia</p>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID, cabang, atau gedung..."
            className="pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs w-60 focus:outline-none focus:ring-2 focus:ring-orange-400/30 bg-slate-50"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap bg-white p-3.5 rounded-2xl border border-slate-200/80 text-xs">
        <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Filter:</span>
        <MultiSelectFilter label="Cabang" options={optCabang} selected={filterCabang} onChange={setFilterCabang} />
        <MultiSelectFilter label="Jenis Ajuan" options={optJenis} selected={filterJenis} onChange={setFilterJenis} />
        <MultiSelectFilter label="Status Tahap" options={optStatus} selected={filterStatus} onChange={setFilterStatus} />
        <MultiSelectFilter label="Tahun" options={optTahun} selected={filterTahun} onChange={setFilterTahun} />

        {hasFilter && (
          <button
            type="button"
            onClick={() => {
              setFilterCabang([]);
              setFilterJenis([]);
              setFilterStatus([]);
              setFilterTahun([]);
              setSearch("");
            }}
            className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1 ml-1"
          >
            <X size={12} /> Reset
          </button>
        )}
        <span className="ml-auto text-xs text-slate-400 font-semibold">{filtered.length} ajuan</span>
      </div>

      {/* Table */}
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
              <th className="px-4 py-3 text-left">Lampiran Pengajuan</th>
              <th className="px-4 py-3 text-left w-[160px] max-w-[180px]">Status Tahap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center text-slate-400 py-12">
                  Tidak ada ajuan ditemukan.
                </td>
              </tr>
            ) : (
              filtered.map((a, idx) => {
                const urgent = isEwsUrgent(a);
                return (
                  <tr
                    key={a.id}
                    onClick={() => onDetail(a.id)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 font-bold text-slate-800 font-mono">{a.id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{a.cabang}</td>
                    <td className="px-4 py-3 text-slate-600">{a.kota}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-0.5">
                        <span
                          onClick={(e) => {
                            if (a.gedungId && onGedung) {
                              e.stopPropagation();
                              onGedung(a.gedungId);
                            }
                          }}
                          className={`font-bold text-slate-900 ${
                            a.gedungId && onGedung ? "hover:text-orange-600 hover:underline" : ""
                          }`}
                        >
                          {a.gedung}
                        </span>
                        {urgent && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                            <AlertTriangle size={9} /> EWS Urgent
                          </span>
                        )}
                      </div>
                    </td>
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
                        batal={a.batal}
                        pembatalan={a.pembatalan}
                        pendingMM={a.pendingMM}
                        pendingDiren={a.pendingDiren}
                        revisiRequest={a.revisiRequest}
                        stageLog={a.stageLog}
                        negosiasi={a.negosiasi}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
