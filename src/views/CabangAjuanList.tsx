import React, { useState } from "react";
import { Plus, Clock, FileEdit, FileText, RotateCcw, Check, X, Building2, MapPin, Eye } from "lucide-react";
import { Ajuan, Building } from "../types";
import { fmtDate, fmtSisa, TODAY } from "../data/buildings";
import { stageInfo, stagePic, STAGE_PIC_COLORS } from "../data/stages";
import { StageBadge } from "../components/StageBadge";
import { LampiranBadge } from "../components/LampiranBadge";

interface CabangAjuanListProps {
  buildings?: Building[];
  ajuanList: Ajuan[];
  onDetail: (id: string) => void;
  onKonfirmasi: (id: string) => void;
  onNew: () => void;
  onGedung?: (gid: string) => void;
  onAjukanUlang?: (a: Ajuan) => void;
  onLengkapi?: (a: Ajuan) => void;
  onUpdateLampiran?: (id: string, newLampiran: any) => void;
  onAjukanGedung?: (b: Building) => void;
}

export const CabangAjuanList: React.FC<CabangAjuanListProps> = ({
  buildings = [],
  ajuanList,
  onDetail,
  onNew,
  onGedung,
  onAjukanUlang,
  onLengkapi,
  onUpdateLampiran,
  onAjukanGedung
}) => {
  const [activeTab, setActiveTab] = useState<"ajuan" | "gedung">("ajuan");

  const totalGedung = buildings.length;
  const totalAjuan = ajuanList.length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Daftar Ajuan Cabang Saya</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Status seluruh riwayat ajuan sewa, perpanjangan, perpindahan, atau penutupan gedung.
            </p>
          </div>

          <button
            onClick={onNew}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Plus size={14} /> Buat Ajuan Baru
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-100 text-xs font-bold pt-1">
          <button
            onClick={() => setActiveTab("ajuan")}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "ajuan"
                ? "border-orange-500 text-orange-600 font-extrabold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>Daftar Ajuan ({totalAjuan})</span>
          </button>

          {totalGedung > 0 && (
            <button
              onClick={() => setActiveTab("gedung")}
              className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "gedung"
                  ? "border-orange-500 text-orange-600 font-extrabold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Building2 size={13} />
              <span>Status Semua Gedung Cabang ({totalGedung})</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === "ajuan" ? (
        /* Table Ajuan */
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
                <th className="px-4 py-3 text-left w-[160px] max-w-[180px]">Status</th>
                <th className="px-4 py-3 text-right">Aksi &amp; Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ajuanList.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center text-slate-400 py-12">
                    Belum ada ajuan yang diajukan oleh cabang ini.
                  </td>
                </tr>
              ) : (
                ajuanList.map((a, idx) => (
                  <tr
                    key={a.id}
                    onClick={() => onDetail(a.id)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 font-bold text-slate-800 font-mono">{a.id}</td>
                    <td className="px-4 py-3 text-slate-600 font-medium">{a.cabang}</td>
                    <td className="px-4 py-3 text-slate-600">{a.kota}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      <span
                        onClick={(e) => {
                          if (a.gedungId && onGedung) {
                            e.stopPropagation();
                            onGedung(a.gedungId);
                          }
                        }}
                        className={a.gedungId && onGedung ? "hover:text-orange-600 hover:underline" : ""}
                      >
                        {a.gedung}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{a.jenis}</td>
                    <td className="px-4 py-3 text-slate-600">{fmtDate(a.tglAjuan)}</td>
                    <td className="px-4 py-3">
                      <LampiranBadge lampiran={a.lampiran} ajuan={a} onUpdateLampiran={onUpdateLampiran} role="cabang" />
                    </td>
                    <td className="px-4 py-3 w-[160px] max-w-[180px]">
                      <StageBadge
                        currentStage={a.currentStage}
                        jenis={a.jenis}
                        isDraft={a.isDraft}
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
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      {a.batal ? (
                        <span className="text-xs font-bold text-slate-500 flex items-center gap-1 justify-end">
                          Dibatalkan
                        </span>
                      ) : a.pembatalan?.status === "pending" ? (
                        <span className="text-[11px] text-amber-700 font-semibold flex items-center gap-1 justify-end">
                          <Clock size={12} /> Menunggu ACC Batal
                        </span>
                      ) : a.ditolak ? (
                        <div className="flex items-center gap-2 justify-end">
                          <span className="text-xs font-bold text-red-600">Ditolak</span>
                          {onAjukanUlang && (
                            <button
                              onClick={() => onAjukanUlang(a)}
                              className="px-2.5 py-1 rounded-xl border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 font-bold transition-colors text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw size={11} /> Ajukan Ulang
                            </button>
                          )}
                        </div>
                      ) : (a.jenis === "Penutupan" ? a.currentStage >= 11 : a.currentStage > 10) ? (
                        <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 justify-end">
                          <Check size={13} strokeWidth={2.5} /> Selesai
                        </span>
                      ) : a.isDraft ? (
                        <button
                          onClick={() => (onLengkapi ? onLengkapi(a) : onDetail(a.id))}
                          className="px-3 py-1.5 rounded-xl border border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100 font-bold text-xs shadow-2xs flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <FileEdit size={12} className="text-amber-700" /> Edit Draft
                        </button>
                      ) : a.pendingMM ? (
                        <span className="text-[11px] text-amber-700 font-semibold flex items-center gap-1 justify-end">
                          <Clock size={12} /> Menunggu MM
                        </span>
                      ) : a.pendingDiren ? (
                        <span className="text-[11px] text-orange-700 font-semibold flex items-center gap-1 justify-end">
                          <Clock size={12} /> Persetujuan Diren
                        </span>
                      ) : a.currentStage === 7 && a.draftAktaCabangUploaded && !a.draftAktaMktUploaded ? (
                        <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1 justify-end">
                          <Clock size={12} /> Menunggu Review Marketing
                        </span>
                      ) : stagePic(a.currentStage, a.jenis) !== "cabang" ? (
                        <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1 justify-end">
                          <Clock size={12} /> Menunggu {stagePic(a.currentStage, a.jenis) === "marketing" ? "Marketing" : "Manajer"}
                        </span>
                      ) : a.currentStage === 4 && !a.negosiasi?.hasilNegosiasiUploaded && a.negosiasi?.alasanNegoUlangTerakhir ? (
                        <button
                          onClick={() => (onLengkapi ? onLengkapi(a) : onDetail(a.id))}
                          className="px-3 py-1.5 rounded-xl border border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100 font-bold text-xs shadow-2xs flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <RotateCcw size={12} className="text-amber-700" /> Nego Ulang
                        </button>
                      ) : a.jenis === "Penutupan" && a.currentStage === 10 ? (
                        <button
                          onClick={() => onDetail(a.id)}
                          className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 font-bold text-xs shadow-2xs flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <FileText size={12} /> Terima File (11a)
                        </button>
                      ) : a.jenis === "Penutupan" && a.currentStage === 11 ? (
                        <button
                          onClick={() => onDetail(a.id)}
                          className="px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100 font-bold text-xs shadow-2xs flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <FileEdit size={12} /> Pengembalian Gedung (11b)
                        </button>
                      ) : a.currentStage === 8 ? (
                        <button
                          onClick={() => onDetail(a.id)}
                          className="px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100 font-bold text-xs shadow-2xs flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <FileEdit size={12} /> Upload TTD
                        </button>
                      ) : a.currentStage === 10 ? (
                        <button
                          onClick={() => onDetail(a.id)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-bold text-xs shadow-2xs flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <FileEdit size={12} /> Upload Akta Terbaru
                        </button>
                      ) : (
                        <button
                          onClick={() => (onLengkapi ? onLengkapi(a) : onDetail(a.id))}
                          className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-800 bg-white hover:bg-slate-50 font-bold text-xs shadow-2xs flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <FileEdit size={12} /> Lengkapi / Tanggapi
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* Table Gedung Status */
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr className="border-b border-slate-200">
                <th className="px-3 py-2.5 text-left w-7">No.</th>
                <th className="px-3 py-2.5 text-left">Nama Gedung</th>
                <th className="px-3 py-2.5 text-left">Kota</th>
                <th className="px-3 py-2.5 text-left">Akhir Sewa</th>
                <th className="px-3 py-2.5 text-left">Sisa Sewa</th>
                <th className="px-3 py-2.5 text-left w-[125px] min-w-[110px] max-w-[130px]">Status Ajuan</th>
                <th className="px-3 py-2.5 text-right w-[95px]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {buildings.map((b, idx) => {
                const sisaHari = Math.round((new Date(b.tglAkhir).getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
                const isOver2Years = sisaHari > 730;
                const ajuanAktif = ajuanList?.find(
                  (a) => a.gedungId === b.id && a.currentStage > 0 && !a.ditolak
                );
                const stageAjuan = ajuanAktif ? stageInfo(ajuanAktif.currentStage) : null;
                const stageColor = stageAjuan ? STAGE_PIC_COLORS[stageAjuan.pic] : null;

                return (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-3 py-2 text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => onGedung && onGedung(b.id)}
                        className="font-bold text-slate-900 hover:text-orange-600 hover:underline text-left cursor-pointer transition-colors"
                      >
                        {b.gedung}
                      </button>
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin size={11} className="text-slate-400 shrink-0" />
                        {b.kota}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{fmtDate(b.tglAkhir)}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap border ${
                          sisaHari < 365
                            ? "bg-red-50 text-red-700 border-red-200 animate-pulse"
                            : isOver2Years
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {fmtSisa(sisaHari)}
                      </span>
                    </td>
                    <td className="px-3 py-2 w-[125px] min-w-[110px] max-w-[130px]">
                      {ajuanAktif && stageColor && stageAjuan ? (
                        <button
                          onClick={() => onDetail(ajuanAktif.id)}
                          className="text-[10px] font-bold px-1.5 py-1 rounded-md whitespace-normal leading-tight text-left block w-full hover:opacity-80 transition-opacity cursor-pointer shadow-2xs border border-black/5 break-words"
                          style={{ background: stageColor.bg, color: stageColor.text }}
                        >
                          Tahap {ajuanAktif.currentStage} — {stageAjuan.label} ↗
                        </button>
                      ) : (
                        <span className="text-[10px] bg-red-50 text-red-600 border border-red-200 px-1.5 py-1 rounded-md font-bold whitespace-normal leading-tight inline-flex items-center justify-center gap-1 w-full text-center">
                          <X size={10} className="shrink-0" /> Belum Pengajuan
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {ajuanAktif ? (
                        <button
                          onClick={() => onDetail(ajuanAktif.id)}
                          className="px-2.5 py-1 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold transition-colors flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <Eye size={12} /> Lihat
                        </button>
                      ) : (
                        <button
                          onClick={() => onAjukanGedung ? onAjukanGedung(b) : onNew()}
                          className="px-2.5 py-1 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold transition-colors flex items-center gap-1 ml-auto shadow-xs cursor-pointer whitespace-nowrap"
                        >
                          <Plus size={12} /> Ajukan
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
