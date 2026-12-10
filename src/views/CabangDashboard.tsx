import React, { useState, useMemo } from "react";
import { Plus, FileEdit, FileCheck, AlertTriangle, MapPin, X, Eye, Calendar, FileX, Clock, ArrowUpDown, ArrowUp, ArrowDown, Check, TrendingUp, Ban, RotateCcw } from "lucide-react";
import { Building, Ajuan } from "../types";
import { SISA_RANGES, fmtDate, fmtSisa, TODAY, isEwsBuilding } from "../data/buildings";
import { stageInfo, STAGE_PIC_COLORS } from "../data/stages";
import { MultiSelectFilter } from "../components/MultiSelectFilter";

type SortField = "cabang" | "kota" | "gedung" | "sekretariat" | "tglAkhir" | "sisaHari" | "okupansi" | "statusAjuan";
type SortOrder = "asc" | "desc";

interface CabangDashboardProps {
  buildings: Building[];
  ajuanList: Ajuan[];
  onAjukan: (b: Building) => void;
  onLengkapi: (b: Building, aj: Ajuan) => void;
  onDetail: (id: string) => void;
  onGedung: (gid: string) => void;
}

const OKU_RANGES = [
  { label: "≥ 90%", test: (p: number) => p >= 90 },
  { label: "85–89%", test: (p: number) => p >= 85 && p < 90 },
  { label: "80–84%", test: (p: number) => p >= 80 && p < 85 },
  { label: "< 80%", test: (p: number) => p < 80 }
];

const STATUS_AJUAN_OPTIONS = [
  "Sudah ajuan (Semua)",
  "Belum ajuan",
  "Batal",
  "Tahap 1 — Pengajuan",
  "Tahap 2 — Verifikasi Pengajuan",
  "Tahap 3 — PPT Pembahasan",
  "Tahap 4 — Negosiasi",
  "Tahap 5 — Persetujuan Diren",
  "Tahap 6 — Surat Izin Prinsip, ACC & SK",
  "Tahap 7 — Pembuatan Draft Akta",
  "Tahap 8 — Proses & Upload TTD",
  "Tahap 9 — Proses Pembayaran",
  "Tahap 10 — Tuntas",
  "Ditolak"
];

export const CabangDashboard: React.FC<CabangDashboardProps> = ({
  buildings,
  ajuanList,
  onAjukan,
  onLengkapi,
  onDetail,
  onGedung
}) => {
  const [filterCabang, setFilterCabang] = useState<string[]>([]);
  const [filterGedung, setFilterGedung] = useState<string[]>([]);
  const [filterTahun, setFilterTahun] = useState<string[]>([]);
  const [filterSisa, setFilterSisa] = useState<string[]>([]);
  const [filterOku, setFilterOku] = useState<string[]>([]);
  const [filterAjuan, setFilterAjuan] = useState<string[]>([]);
  const [filterEwsOnly, setFilterEwsOnly] = useState(true);

  const [accessTimestamp] = useState(() => {
    const d = new Date();
    const datePart = d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    const timePart = d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    }).replace(".", ":");
    return `${datePart} pukul ${timePart} WIB`;
  });

  const [sortField, setSortField] = useState<SortField | null>("tglAkhir");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const ewsCount = useMemo(() => buildings.filter(isEwsBuilding).length, [buildings]);

  const currentYear = TODAY.getFullYear();
  const nextYear = currentYear + 1;

  const handleSort = (field: SortField, defaultOrder: SortOrder = "asc") => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder(defaultOrder);
    }
  };

  const renderSortHeader = (label: string, field: SortField, defaultOrder: SortOrder = "asc") => {
    const isActive = sortField === field;
    return (
      <button
        type="button"
        onClick={() => handleSort(field, defaultOrder)}
        className="flex items-center gap-1 group cursor-pointer hover:text-slate-950 font-bold uppercase transition-colors"
      >
        <span>{label}</span>
        {isActive ? (
          sortOrder === "asc" ? (
            <ArrowUp size={12} className="text-orange-600 shrink-0 font-bold" />
          ) : (
            <ArrowDown size={12} className="text-orange-600 shrink-0 font-bold" />
          )
        ) : (
          <ArrowUpDown size={11} className="text-slate-400 group-hover:text-slate-600 shrink-0 transition-colors" />
        )}
      </button>
    );
  };

  const summaryStats = useMemo(() => {
    let habisThisYear = 0;
    let belumAjuanThisYear = 0;
    let sudahAjuanThisYear = 0;

    let habisNextYear = 0;
    let belumAjuanNextYear = 0;
    let sudahAjuanNextYear = 0;

    let okupansiTinggi = 0;
    let belumAjuanOkupansi = 0;
    let sudahAjuanOkupansi = 0;

    const ewsBuildings = buildings.filter(isEwsBuilding);

    ewsBuildings.forEach((b) => {
      const year = new Date(b.tglAkhir).getFullYear();
      const sudah = ajuanList?.some(
        (a) => a.gedungId === b.id && a.currentStage > 0 && !a.ditolak
      );
      const pct = Math.round((b.okupansi / b.kapasitas) * 100);

      if (year === currentYear) {
        habisThisYear++;
        if (sudah) sudahAjuanThisYear++;
        else belumAjuanThisYear++;
      } else if (year === nextYear) {
        habisNextYear++;
        if (sudah) sudahAjuanNextYear++;
        else belumAjuanNextYear++;
      }

      if (pct >= 80) {
        okupansiTinggi++;
        if (sudah) sudahAjuanOkupansi++;
        else belumAjuanOkupansi++;
      }
    });

    return {
      habisThisYear,
      belumAjuanThisYear,
      sudahAjuanThisYear,
      habisNextYear,
      belumAjuanNextYear,
      sudahAjuanNextYear,
      okupansiTinggi,
      belumAjuanOkupansi,
      sudahAjuanOkupansi,
    };
  }, [buildings, ajuanList, currentYear, nextYear]);

  const optCabang = useMemo(() => [...new Set(buildings.map((b) => b.cabang))].sort(), [buildings]);
  const afterCabang = useMemo(
    () => (filterCabang.length ? buildings.filter((b) => filterCabang.includes(b.cabang)) : buildings),
    [buildings, filterCabang]
  );
  const optGedung = useMemo(() => [...new Set(afterCabang.map((b) => b.gedung))].sort(), [afterCabang]);
  const optTahun = useMemo(() => {
    const years = buildings.map((b) => new Date(b.tglAkhir).getFullYear().toString());
    return [...new Set(years)].sort();
  }, [buildings]);
  const optSisa = SISA_RANGES.map((r) => r.label);

  const filtered = buildings.filter((b) => {
    if (filterEwsOnly && !isEwsBuilding(b)) return false;
    const sisaHari = Math.round((new Date(b.tglAkhir).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
    const pct = Math.round((b.okupansi / b.kapasitas) * 100);
    const yearStr = new Date(b.tglAkhir).getFullYear().toString();
    const sudahAjuan = ajuanList?.some(
      (a) => a.gedungId === b.id && a.currentStage > 0 && !a.ditolak && !a.batal
    );
    const batalAjuan = ajuanList?.some(
      (a) => a.gedungId === b.id && a.batal
    );

    const matchCabang = filterCabang.length === 0 || filterCabang.includes(b.cabang);
    const matchGedung = filterGedung.length === 0 || filterGedung.includes(b.gedung);
    const matchTahun = filterTahun.length === 0 || filterTahun.includes(yearStr);

    const isAllEwsSisa =
      filterSisa.length === 4 &&
      filterSisa.includes("< 3 bulan") &&
      filterSisa.includes("3–6 bulan") &&
      filterSisa.includes("6–12 bulan") &&
      filterSisa.includes("1–2 tahun");
    const isAllEwsOku =
      filterOku.length === 3 &&
      filterOku.includes("≥ 90%") &&
      filterOku.includes("85–89%") &&
      filterOku.includes("80–84%");

    const matchSisa =
      filterSisa.length === 0 ||
      filterSisa.some((label) => SISA_RANGES.find((r) => r.label === label)?.test(sisaHari));

    const matchOku =
      filterOku.length === 0 ||
      filterOku.some((label) => OKU_RANGES.find((r) => r.label === label)?.test(pct));

    let matchSisaOku = true;
    if (filterSisa.length > 0 && filterOku.length > 0) {
      if (isAllEwsSisa && isAllEwsOku) {
        // Sesuai kriteria EWS: sisa <= 2 tahun ATAU okupansi >= 80%
        matchSisaOku = matchSisa || matchOku;
      } else {
        matchSisaOku = matchSisa && matchOku;
      }
    } else if (filterSisa.length > 0) {
      matchSisaOku = matchSisa;
    } else if (filterOku.length > 0) {
      matchSisaOku = matchOku;
    }

    const matchAjuan =
      filterAjuan.length === 0 ||
      filterAjuan.some((opt) => {
        if (opt === "Sudah ajuan (Semua)" || opt === "Sudah ajuan" || opt === "Sudah pengajuan") {
          return sudahAjuan;
        }
        if (opt === "Belum ajuan" || opt === "Belum pengajuan" || opt === "Belum Pengajuan") {
          return !sudahAjuan && !batalAjuan;
        }
        if (opt === "Batal") {
          return batalAjuan;
        }
        if (opt === "Ditolak") {
          return ajuanList?.some((a) => a.gedungId === b.id && a.ditolak);
        }
        if (opt === "Tahap 4 — Nego Ulang") {
          const aj = ajuanList?.find((a) => a.gedungId === b.id && !a.ditolak && !a.batal);
          return aj?.currentStage === 4 && !aj.negosiasi?.hasilNegosiasiUploaded && !!aj.negosiasi?.alasanNegoUlangTerakhir;
        }
        if (opt.startsWith("Tahap ")) {
          const stageNum = parseInt(opt.replace("Tahap ", "").split(" ")[0], 10);
          const aj = ajuanList?.find((a) => a.gedungId === b.id && !a.ditolak && !a.batal);
          if (!aj) return false;
          if (stageNum === 10) return aj.currentStage >= 10;
          return aj.currentStage === stageNum;
        }
        return true;
      });

    return matchCabang && matchGedung && matchTahun && matchSisaOku && matchAjuan;
  });

  const negoUlangAjuanList = useMemo(() => {
    return (ajuanList || []).filter(
      (a) => a.currentStage === 4 && !a.negosiasi?.hasilNegosiasiUploaded && !!a.negosiasi?.alasanNegoUlangTerakhir && !a.batal && !a.ditolak
    );
  }, [ajuanList]);

  const sortedFiltered = useMemo(() => {
    if (!sortField) return filtered;

    return [...filtered].sort((a, b) => {
      const sisaA = Math.round((new Date(a.tglAkhir).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
      const sisaB = Math.round((new Date(b.tglAkhir).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
      const pctA = Math.round((a.okupansi / a.kapasitas) * 100);
      const pctB = Math.round((b.okupansi / b.kapasitas) * 100);
      const ajuanA = ajuanList?.find((x) => x.gedungId === a.id && x.currentStage > 0 && !x.ditolak);
      const ajuanB = ajuanList?.find((x) => x.gedungId === b.id && x.currentStage > 0 && !x.ditolak);
      const stageA = ajuanA ? ajuanA.currentStage : 0;
      const stageB = ajuanB ? ajuanB.currentStage : 0;

      let res = 0;
      switch (sortField) {
        case "cabang":
          res = a.cabang.localeCompare(b.cabang);
          break;
        case "kota":
          res = a.kota.localeCompare(b.kota);
          break;
        case "gedung":
          res = a.gedung.localeCompare(b.gedung);
          break;
        case "sekretariat":
          res = a.sekretariat.localeCompare(b.sekretariat);
          break;
        case "tglAkhir":
          res = new Date(a.tglAkhir).getTime() - new Date(b.tglAkhir).getTime();
          break;
        case "sisaHari":
          res = sisaA - sisaB;
          break;
        case "okupansi":
          res = pctA - pctB;
          break;
        case "statusAjuan":
          res = stageA - stageB;
          break;
      }
      return sortOrder === "asc" ? res : -res;
    });
  }, [filtered, sortField, sortOrder, ajuanList]);

  return (
    <div className="space-y-4">
      {/* Top Summary Cards (3 Cards: Habis Sewa Tahun Ini, Habis Sewa Tahun Depan, Okupansi >= 80%) */}
      {(() => {
        const isCard1Selected = filterTahun.includes(currentYear.toString()) && filterOku.length === 0;
        const isCard2Selected = filterTahun.includes(nextYear.toString()) && filterOku.length === 0;
        const isCard3Selected =
          filterOku.length > 0 &&
          filterOku.some((o) => o === "≥ 90%" || o === "85–89%" || o === "80–84%") &&
          !filterOku.includes("< 80%") &&
          filterTahun.length === 0;

        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Card 1: Sewa Berakhir Tahun Ini */}
            <div
              className={`p-3.5 rounded-2xl border transition-all text-left relative overflow-hidden flex flex-col justify-between ${
                isCard1Selected
                  ? "bg-amber-50/70 border-amber-400 shadow-sm ring-2 ring-amber-300/60"
                  : "bg-white border-slate-200/90 hover:border-amber-300 hover:bg-amber-50/20 shadow-2xs"
              }`}
            >
              <div
                onClick={() => {
                  if (isCard1Selected && filterAjuan.length === 0) {
                    setFilterTahun([]);
                  } else {
                    setFilterTahun([currentYear.toString()]);
                    setFilterOku([]);
                    setFilterAjuan([]);
                  }
                }}
                className="cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold tracking-wide uppercase text-amber-800">
                      Habis Sewa {currentYear}
                    </span>
                    <span className="text-[10px] font-bold bg-amber-100/90 text-amber-800 px-1.5 py-0.5 rounded">
                      Tahun Ini
                    </span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 group-hover:scale-105 transition-transform">
                    <Calendar size={14} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {summaryStats.habisThisYear}
                  </span>
                  <span className="text-xs font-bold text-slate-500">gedung EWS</span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (filterTahun.includes(currentYear.toString()) && filterAjuan.includes("Belum ajuan")) {
                      setFilterTahun([]);
                      setFilterAjuan([]);
                    } else {
                      setFilterTahun([currentYear.toString()]);
                      setFilterAjuan(["Belum ajuan"]);
                      setFilterOku([]);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    filterTahun.includes(currentYear.toString()) && filterAjuan.includes("Belum ajuan")
                      ? "bg-rose-600 text-white border-rose-700 shadow-2xs"
                      : "bg-rose-50 text-rose-700 border-rose-200/80 hover:bg-rose-100"
                  }`}
                  title="Filter gedung habis sewa tahun ini yang belum diajukan"
                >
                  <FileX size={11} />
                  <span>{summaryStats.belumAjuanThisYear} Belum Ajuan</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (filterTahun.includes(currentYear.toString()) && filterAjuan.includes("Sudah ajuan (Semua)")) {
                      setFilterTahun([]);
                      setFilterAjuan([]);
                    } else {
                      setFilterTahun([currentYear.toString()]);
                      setFilterAjuan(["Sudah ajuan (Semua)"]);
                      setFilterOku([]);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    filterTahun.includes(currentYear.toString()) && filterAjuan.includes("Sudah ajuan (Semua)")
                      ? "bg-emerald-600 text-white border-emerald-700 shadow-2xs"
                      : "bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100"
                  }`}
                  title="Filter gedung habis sewa tahun ini yang sudah diajukan"
                >
                  <Check size={11} />
                  <span>{summaryStats.sudahAjuanThisYear} Sudah Ajuan</span>
                </button>
              </div>
            </div>

            {/* Card 2: Sewa Berakhir Tahun Depan */}
            <div
              className={`p-3.5 rounded-2xl border transition-all text-left relative overflow-hidden flex flex-col justify-between ${
                isCard2Selected
                  ? "bg-sky-50/70 border-sky-400 shadow-sm ring-2 ring-sky-300/60"
                  : "bg-white border-slate-200/90 hover:border-sky-300 hover:bg-sky-50/20 shadow-2xs"
              }`}
            >
              <div
                onClick={() => {
                  if (isCard2Selected && filterAjuan.length === 0) {
                    setFilterTahun([]);
                  } else {
                    setFilterTahun([nextYear.toString()]);
                    setFilterOku([]);
                    setFilterAjuan([]);
                  }
                }}
                className="cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold tracking-wide uppercase text-sky-800">
                      Habis Sewa {nextYear}
                    </span>
                    <span className="text-[10px] font-bold bg-sky-100/90 text-sky-800 px-1.5 py-0.5 rounded">
                      Tahun Depan
                    </span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-sky-100 text-sky-700 group-hover:scale-105 transition-transform">
                    <Clock size={14} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {summaryStats.habisNextYear}
                  </span>
                  <span className="text-xs font-bold text-slate-500">gedung EWS</span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (filterTahun.includes(nextYear.toString()) && filterAjuan.includes("Belum ajuan")) {
                      setFilterTahun([]);
                      setFilterAjuan([]);
                    } else {
                      setFilterTahun([nextYear.toString()]);
                      setFilterAjuan(["Belum ajuan"]);
                      setFilterOku([]);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    filterTahun.includes(nextYear.toString()) && filterAjuan.includes("Belum ajuan")
                      ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                      : "bg-indigo-50 text-indigo-700 border-indigo-200/80 hover:bg-indigo-100"
                  }`}
                  title="Filter gedung habis sewa tahun depan yang belum diajukan"
                >
                  <FileX size={11} />
                  <span>{summaryStats.belumAjuanNextYear} Belum Ajuan</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (filterTahun.includes(nextYear.toString()) && filterAjuan.includes("Sudah ajuan (Semua)")) {
                      setFilterTahun([]);
                      setFilterAjuan([]);
                    } else {
                      setFilterTahun([nextYear.toString()]);
                      setFilterAjuan(["Sudah ajuan (Semua)"]);
                      setFilterOku([]);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    filterTahun.includes(nextYear.toString()) && filterAjuan.includes("Sudah ajuan (Semua)")
                      ? "bg-emerald-600 text-white border-emerald-700 shadow-2xs"
                      : "bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100"
                  }`}
                  title="Filter gedung habis sewa tahun depan yang sudah diajukan"
                >
                  <Check size={11} />
                  <span>{summaryStats.sudahAjuanNextYear} Sudah Ajuan</span>
                </button>
              </div>
            </div>

            {/* Card 3: Okupansi >= 80% */}
            <div
              className={`p-3.5 rounded-2xl border transition-all text-left relative overflow-hidden flex flex-col justify-between ${
                isCard3Selected
                  ? "bg-violet-50/70 border-violet-400 shadow-sm ring-2 ring-violet-300/60"
                  : "bg-white border-slate-200/90 hover:border-violet-300 hover:bg-violet-50/20 shadow-2xs"
              }`}
            >
              <div
                onClick={() => {
                  if (isCard3Selected && filterAjuan.length === 0) {
                    setFilterOku([]);
                  } else {
                    setFilterOku(["≥ 90%", "85–89%", "80–84%"]);
                    setFilterTahun([]);
                    setFilterAjuan([]);
                  }
                }}
                className="cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold tracking-wide uppercase text-violet-800">
                      Okupansi ≥ 80%
                    </span>
                    <span className="text-[10px] font-bold bg-violet-100/90 text-violet-800 px-1.5 py-0.5 rounded">
                      Tinggi
                    </span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-violet-100 text-violet-700 group-hover:scale-105 transition-transform">
                    <TrendingUp size={14} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {summaryStats.okupansiTinggi}
                  </span>
                  <span className="text-xs font-bold text-slate-500">gedung EWS</span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      filterOku.includes("≥ 90%") &&
                      filterOku.includes("85–89%") &&
                      filterOku.includes("80–84%") &&
                      filterAjuan.includes("Belum ajuan")
                    ) {
                      setFilterOku([]);
                      setFilterAjuan([]);
                    } else {
                      setFilterOku(["≥ 90%", "85–89%", "80–84%"]);
                      setFilterAjuan(["Belum ajuan"]);
                      setFilterTahun([]);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    filterOku.includes("≥ 90%") &&
                    filterOku.includes("85–89%") &&
                    filterOku.includes("80–84%") &&
                    filterAjuan.includes("Belum ajuan")
                      ? "bg-violet-600 text-white border-violet-700 shadow-2xs"
                      : "bg-violet-50 text-violet-700 border-violet-200/80 hover:bg-violet-100"
                  }`}
                  title="Filter gedung okupansi ≥ 80% yang belum pengajuan"
                >
                  <FileX size={11} />
                  <span>{summaryStats.belumAjuanOkupansi} Belum Ajuan</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      filterOku.includes("≥ 90%") &&
                      filterOku.includes("85–89%") &&
                      filterOku.includes("80–84%") &&
                      filterAjuan.includes("Sudah ajuan (Semua)")
                    ) {
                      setFilterOku([]);
                      setFilterAjuan([]);
                    } else {
                      setFilterOku(["≥ 90%", "85–89%", "80–84%"]);
                      setFilterAjuan(["Sudah ajuan (Semua)"]);
                      setFilterTahun([]);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer border ${
                    filterOku.includes("≥ 90%") &&
                    filterOku.includes("85–89%") &&
                    filterOku.includes("80–84%") &&
                    filterAjuan.includes("Sudah ajuan (Semua)")
                      ? "bg-emerald-600 text-white border-emerald-700 shadow-2xs"
                      : "bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100"
                  }`}
                  title="Filter gedung okupansi ≥ 80% yang sudah diajukan"
                >
                  <Check size={11} />
                  <span>{summaryStats.sudahAjuanOkupansi} Sudah Ajuan</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Header & Filter Bar Combined */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Dashboard EWS Gedung Cabang</h2>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium">
              <Clock size={13} className="text-slate-400" /> Data diambil {accessTimestamp}
            </p>
          </div>

          {/* Toggle Gedung EWS vs Semua Gedung (Moved to place of search bar) */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setFilterEwsOnly(true)}
              className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                filterEwsOnly
                  ? "bg-white text-orange-600 shadow-2xs font-extrabold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Gedung EWS ({ewsCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterEwsOnly(false)}
              className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                !filterEwsOnly
                  ? "bg-white text-orange-600 shadow-2xs font-extrabold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Semua Gedung Cabang ({buildings.length})
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="flex items-center gap-2 flex-wrap text-xs pt-2 border-t border-slate-100">
          <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Filter:</span>
          <MultiSelectFilter label="Cabang" options={optCabang} selected={filterCabang} onChange={setFilterCabang} />
          <MultiSelectFilter label="Nama Gedung" options={optGedung} selected={filterGedung} onChange={setFilterGedung} />
          <MultiSelectFilter label="Tahun Jatuh Tempo" options={optTahun} selected={filterTahun} onChange={setFilterTahun} />
          <MultiSelectFilter label="Okupansi" options={OKU_RANGES.map((r) => r.label)} selected={filterOku} onChange={setFilterOku} />
          <MultiSelectFilter label="Sisa Masa Sewa" options={optSisa} selected={filterSisa} onChange={setFilterSisa} />
          <MultiSelectFilter label="Status Ajuan" options={STATUS_AJUAN_OPTIONS} selected={filterAjuan} onChange={setFilterAjuan} />
          
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-slate-500 font-extrabold bg-slate-100/80 px-2.5 py-1 rounded-lg">{filtered.length} gedung</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
            <tr className="border-b border-slate-200">
              <th className="px-2 py-2.5 text-center w-7">No.</th>
              <th className="px-2 py-2.5 text-left">{renderSortHeader("Cabang", "cabang", "asc")}</th>
              <th className="px-2 py-2.5 text-left">{renderSortHeader("Kota", "kota", "asc")}</th>
              <th className="px-2 py-2.5 text-left">{renderSortHeader("Nama Gedung", "gedung", "asc")}</th>
              <th className="px-2 py-2.5 text-left">{renderSortHeader("Sekretariat", "sekretariat", "asc")}</th>
              <th className="px-2 py-2.5 text-left">{renderSortHeader("Akhir Sewa", "tglAkhir", "asc")}</th>
              <th className="px-2 py-2.5 text-left">{renderSortHeader("Sisa Sewa", "sisaHari", "asc")}</th>
              <th className="px-2 py-2.5 text-left">{renderSortHeader("Okupansi", "okupansi", "desc")}</th>
              <th className="px-2 py-2.5 text-left w-[115px] min-w-[110px] max-w-[125px]">{renderSortHeader("Status Ajuan", "statusAjuan", "asc")}</th>
              <th className="px-2 py-2.5 text-right w-[95px]">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedFiltered.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center text-slate-400 py-12">
                  Tidak ada gedung yang cocok dengan filter.
                </td>
              </tr>
            ) : (
              sortedFiltered.map((b, idx) => {
                const sisaHari = Math.round((new Date(b.tglAkhir).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
                const urgent = sisaHari < 365;
                const isOver2Years = sisaHari > 730;
                const pct = Math.round((b.okupansi / b.kapasitas) * 100);
                const ajuanAktif = ajuanList?.find(
                  (a) => a.gedungId === b.id && a.currentStage > 0 && !a.ditolak && !a.batal
                );
                const ajuanBatal = ajuanList?.find(
                  (a) => a.gedungId === b.id && a.batal
                );
                const isPendingBatal = ajuanAktif?.pembatalan?.status === "pending";
                const stageAjuan = ajuanAktif ? stageInfo(ajuanAktif.currentStage, ajuanAktif.jenis) : null;
                const stageColor = stageAjuan ? STAGE_PIC_COLORS[stageAjuan.pic] : null;

                return (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-2 py-2 text-center text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                    <td className="px-2 py-2 font-semibold text-slate-700 whitespace-nowrap">{b.cabang}</td>
                    <td className="px-2 py-2 text-slate-600 whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <MapPin size={11} className="text-slate-400 shrink-0" />
                        {b.kota}
                      </span>
                    </td>
                    <td className="px-2 py-2">
                      <button
                        onClick={() => onGedung(b.id)}
                        className="font-bold text-slate-900 hover:text-orange-600 hover:underline text-left transition-colors cursor-pointer"
                      >
                        {b.gedung}
                      </button>
                    </td>
                    <td className="px-2 py-2 text-slate-600">{b.sekretariat}</td>
                    <td className="px-2 py-2 text-slate-600 whitespace-nowrap">{fmtDate(b.tglAkhir)}</td>
                    <td className="px-2 py-2 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap border inline-flex items-center gap-1 ${
                          urgent
                            ? "bg-red-50 text-red-700 border-red-200 animate-pulse"
                            : isOver2Years
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {urgent && <AlertTriangle size={10} className="shrink-0" />}
                        {fmtSisa(sisaHari)}
                      </span>
                    </td>
                    <td className="px-2 py-2 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <div className="w-10 h-1.5 bg-slate-200 rounded-full overflow-hidden shrink-0">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 90 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-emerald-500"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className={`text-[11px] font-bold ${pct >= 80 ? "text-amber-800" : "text-slate-600"}`}>
                          {pct}%
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-2 w-[115px] min-w-[110px] max-w-[125px]">
                      {ajuanAktif && stageColor && stageAjuan ? (
                        isPendingBatal ? (
                          <button
                            onClick={() => onDetail(ajuanAktif.id)}
                            className="text-[10px] font-bold px-1.5 py-1 rounded-md whitespace-normal leading-tight text-left block w-full bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition-colors cursor-pointer shadow-2xs"
                            title="Pengajuan sedang diajukan pembatalan"
                          >
                            <span className="flex items-center gap-1">
                              <Clock size={10} className="text-amber-600 shrink-0" />
                              <span>Proses Batal (T{ajuanAktif.currentStage}) ↗</span>
                            </span>
                          </button>
                        ) : ajuanAktif.currentStage === 4 && !ajuanAktif.negosiasi?.hasilNegosiasiUploaded && !!ajuanAktif.negosiasi?.alasanNegoUlangTerakhir ? (
                          <button
                            onClick={() => onDetail(ajuanAktif.id)}
                            className="text-[10px] font-extrabold px-1.5 py-1 rounded-md whitespace-normal leading-tight text-left block w-full bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition-colors cursor-pointer shadow-2xs"
                            title={`Instruksi Nego Ulang: ${ajuanAktif.negosiasi?.alasanNegoUlangTerakhir || ""}`}
                          >
                            <span className="flex items-center gap-1">
                              <RotateCcw size={10} className="text-amber-700 shrink-0" />
                              <span>Tahap 4 — Nego Ulang ↗</span>
                            </span>
                          </button>
                        ) : ajuanAktif.isDraft ? (
                          <button
                            onClick={() => onDetail(ajuanAktif.id)}
                            className="text-[10px] font-bold px-1.5 py-1 rounded-md whitespace-normal leading-tight text-left block w-full bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition-colors cursor-pointer shadow-2xs"
                            title="Draft Pengajuan (Belum Dikirim ke Marketing)"
                          >
                            <span className="flex items-center gap-1">
                              <FileCheck size={10} className="text-amber-700 shrink-0" />
                              <span>Draft (Tahap 1) ↗</span>
                            </span>
                          </button>
                        ) : (
                          <button
                            onClick={() => onDetail(ajuanAktif.id)}
                            className="text-[10px] font-bold px-1.5 py-1 rounded-md whitespace-normal leading-tight text-left block w-full hover:opacity-80 transition-opacity cursor-pointer shadow-2xs border border-black/5 break-words"
                            style={{ background: stageColor.bg, color: stageColor.text }}
                          >
                            {ajuanAktif.jenis === "Penutupan" && ajuanAktif.currentStage === 10
                              ? `Tahap 11a — ${stageAjuan.label} ↗`
                              : (ajuanAktif.jenis === "Penutupan" ? ajuanAktif.currentStage >= 11 : ajuanAktif.currentStage > 10)
                              ? "Tahap 11b — Selesai ↗"
                              : `Tahap ${stageAjuan.displayNo} — ${stageAjuan.label} ↗`}
                          </button>
                        )
                      ) : ajuanBatal ? (
                        <button
                          onClick={() => onDetail(ajuanBatal.id)}
                          className="text-[10px] font-bold px-1.5 py-1 rounded-md whitespace-normal leading-tight text-left block w-full bg-slate-100 text-slate-700 border border-slate-300 hover:bg-slate-200 transition-colors cursor-pointer shadow-2xs"
                          title="Pengajuan telah dibatalkan"
                        >
                          <span className="flex items-center gap-1">
                            <Ban size={10} className="text-slate-500 shrink-0" />
                            <span>Batal ↗</span>
                          </span>
                        </button>
                      ) : (
                        <span className="text-[10px] bg-red-50 text-red-600 border border-red-200 px-1.5 py-1 rounded-md font-bold whitespace-normal leading-tight inline-flex items-center justify-center gap-1 w-full text-center">
                          <X size={10} className="shrink-0" /> Belum Pengajuan
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right whitespace-nowrap">
                      {ajuanAktif?.isDraft ? (
                        <button
                          onClick={() => onLengkapi(b, ajuanAktif)}
                          className="px-2.5 py-1 rounded-lg border border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100 text-[11px] font-bold transition-colors flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <FileEdit size={11} className="text-amber-700" /> Edit Draft
                        </button>
                      ) : ajuanAktif?.currentStage === 1 ? (
                        <button
                          onClick={() => onLengkapi(b, ajuanAktif)}
                          className="px-2.5 py-1 rounded-lg border border-orange-300 text-orange-700 bg-orange-50 hover:bg-orange-100 text-[11px] font-bold transition-colors flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <FileEdit size={11} /> Lengkapi
                        </button>
                      ) : ajuanAktif?.currentStage === 4 && !ajuanAktif.negosiasi?.hasilNegosiasiUploaded && !!ajuanAktif.negosiasi?.alasanNegoUlangTerakhir ? (
                        <button
                          onClick={() => onDetail(ajuanAktif.id)}
                          className="px-2.5 py-1 rounded-lg border border-amber-400 text-amber-900 bg-amber-50 hover:bg-amber-100 text-[11px] font-bold transition-colors flex items-center gap-1 ml-auto cursor-pointer shadow-2xs"
                        >
                          <RotateCcw size={11} className="text-amber-700" /> Nego Ulang
                        </button>
                      ) : ajuanAktif ? (
                        <button
                          onClick={() => onDetail(ajuanAktif.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-[11px] font-bold transition-colors flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <Eye size={12} /> Lihat
                        </button>
                      ) : ajuanBatal ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onDetail(ajuanBatal.id)}
                            className="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                            title="Lihat riwayat pembatalan"
                          >
                            <Eye size={11} />
                          </button>
                          <button
                            onClick={() => onAjukan(b)}
                            className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                          >
                            <Plus size={11} /> Ajukan Baru
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => onAjukan(b)}
                          className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold transition-colors flex items-center gap-1 ml-auto shadow-xs cursor-pointer"
                        >
                          <Plus size={11} /> Ajukan
                        </button>
                      )}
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
