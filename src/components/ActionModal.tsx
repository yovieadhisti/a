import React, { useState } from "react";
import { X, CornerDownLeft, ChevronRight } from "lucide-react";
import { Ajuan, Role } from "../types";
import { stageInfo, STAGE_PIC_COLORS } from "../data/stages";
import { StageBadge } from "./StageBadge";

interface ActionModalProps {
  ajuan?: Ajuan;
  type: "lanjutkan" | "kembalikan";
  role: Role;
  onClose: () => void;
  onSubmit: (data: { 
    action: "lanjutkan" | "kembalikan"; 
    toStage: number; 
    note: string;
    gantiPetugasNego?: boolean;
    targets?: any;
  }) => void;
}

export const ActionModal: React.FC<ActionModalProps> = ({
  ajuan,
  type,
  onClose,
  onSubmit
}) => {
  if (!ajuan) return null;

  const [catatan, setCatatan] = useState("");
  const [revertTo, setRevertTo] = useState(ajuan.currentStage > 1 ? ajuan.currentStage - 1 : 1);
  const [gantiPetugasNego, setGantiPetugasNego] = useState(false);
  
  const [targetNegoMin, setTargetNegoMin] = useState(ajuan.negosiasi?.targetNegoMin ? ajuan.negosiasi.targetNegoMin.toLocaleString("id-ID") : "");
  const [targetNegoMax, setTargetNegoMax] = useState(ajuan.negosiasi?.targetNegoMax ? ajuan.negosiasi.targetNegoMax.toLocaleString("id-ID") : "");
  const [targetPph, setTargetPph] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(ajuan.negosiasi?.targetPph || "");
  const [targetPbb, setTargetPbb] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(ajuan.negosiasi?.targetPbb || "");
  const [targetNotaris, setTargetNotaris] = useState<"Pemilik" | "GO" | "Dibagi Dua" | "">(ajuan.negosiasi?.targetNotaris || "");

  const nextStage =
    ajuan.jenis === "Penutupan" && ajuan.currentStage === 3
      ? 5
      : ajuan.jenis === "Penutupan" && ajuan.currentStage === 5
      ? 6
      : ajuan.jenis === "Penutupan" && ajuan.currentStage === 6
      ? 10
      : ajuan.jenis === "Penutupan" && ajuan.currentStage === 10
      ? 11
      : ajuan.currentStage + 1;
  const isSelesai = ajuan.jenis === "Penutupan" ? nextStage > 11 : nextStage > 10;
  // prevStageOptions strictly from Tahap 1 up to currentStage - 1
  const prevStageOptions = ajuan.jenis === "Penutupan"
    ? [1, 2, 3, 5, 6, 10].filter((s) => s < ajuan.currentStage)
    : Array.from({ length: Math.max(0, ajuan.currentStage - 1) }, (_, i) => i + 1);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const minNegoNum = targetNegoMin ? Number(targetNegoMin.replace(/[^0-9]/g, "")) : undefined;
    const maxNegoNum = targetNegoMax ? Number(targetNegoMax.replace(/[^0-9]/g, "")) : undefined;

    if (type === "kembalikan" && revertTo === 4) {
      if (minNegoNum && maxNegoNum && maxNegoNum < minNegoNum) {
        alert("Plafon maksimal (Range Tertinggi) tidak boleh lebih rendah dari batas bawah.");
        return;
      }
    }

    onSubmit({
      action: type,
      toStage: type === "lanjutkan" ? nextStage : revertTo,
      note: catatan,
      ...(type === "kembalikan" && revertTo === 4 ? { 
        gantiPetugasNego,
        targets: {
          targetNegoMin: minNegoNum,
          targetNegoMax: maxNegoNum,
          targetPph: targetPph || undefined,
          targetPbb: targetPbb || undefined,
          targetNotaris: targetNotaris || undefined
        }
      } : {})
    });
  }

  const nextInfo = isSelesai ? { label: "Selesai", pic: "selesai", displayNo: ajuan.jenis === "Penutupan" ? 12 : 11 } : stageInfo(nextStage, ajuan.jenis);
  const nextColor = STAGE_PIC_COLORS[nextInfo.pic] || STAGE_PIC_COLORS.selesai;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[90] overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-2.5">
            {type === "lanjutkan" ? (
              <ChevronRight size={18} className="text-emerald-600" />
            ) : (
              <CornerDownLeft size={18} className="text-red-600 stroke-[2.5]" />
            )}
            <h3 className="text-base font-bold text-slate-900">
              {type === "lanjutkan" ? "Lanjutkan Tahap Pengajuan" : "Kembalikan Tahap Pengajuan"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              ID AJUAN &amp; STATUS SAAT INI
            </div>
            <div className="font-bold text-slate-900 text-sm">
              {ajuan.id} — {ajuan.gedung}
            </div>
            <div className="pt-0.5">
              <StageBadge
                currentStage={ajuan.currentStage}
                ditolak={ajuan.ditolak}
                pendingMM={ajuan.pendingMM}
                pendingDiren={ajuan.pendingDiren}
                revisiRequest={ajuan.revisiRequest}
                stageLog={ajuan.stageLog}
                negosiasi={ajuan.negosiasi}
                jenis={ajuan.jenis}
              />
            </div>
          </div>

          {type === "lanjutkan" ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">
                Akan Dipindahkan Ke
              </div>
              <span
                style={{ background: nextColor.bg, color: nextColor.text }}
                className="text-xs font-bold px-2.5 py-1 rounded-md inline-block shadow-2xs"
              >
                {isSelesai ? "Selesai" : `Tahap ${nextInfo.displayNo} — ${nextInfo.label}`}
              </span>
            </div>
          ) : (
            <div>
              <label className="block font-bold text-slate-800 mb-1.5">
                Pilih Tahap Tujuan Pengembalian *
              </label>
              {prevStageOptions.length === 0 ? (
                <div className="text-slate-400 italic p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  Ajuan sudah berada di Tahap 1 (Awal).
                </div>
              ) : (
                <select
                  value={revertTo}
                  onChange={(e) => setRevertTo(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white font-medium focus:ring-2 focus:ring-orange-400/30 text-xs shadow-2xs text-slate-800"
                >
                  {prevStageOptions.map((s) => {
                    const info = stageInfo(s, ajuan.jenis);
                    return (
                      <option key={s} value={s}>
                        Tahap {info.displayNo} — {info.label} (PIC: {info.pic})
                      </option>
                    );
                  })}
                </select>
              )}

              {type === "kembalikan" && revertTo === 4 && (
                <div className="mt-4 flex flex-col gap-3">
                  <div className="p-3 border border-amber-200 bg-amber-50/50 rounded-xl flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="gantiPetugas"
                      checked={gantiPetugasNego}
                      onChange={(e) => setGantiPetugasNego(e.target.checked)}
                      className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <label htmlFor="gantiPetugas" className="font-bold text-amber-900 cursor-pointer text-xs">
                        Ganti Petugas Negosiasi Cabang?
                      </label>
                      <p className="text-[10px] text-amber-700 leading-snug mt-0.5">
                        Centang jika nego ulang akan dilakukan oleh petugas cabang yang <strong>baru/berbeda</strong>. (Jika dicentang, Staff MKT harus mengupload Surat Penugasan Negosiasi (SPN) ulang. Jika tidak, akan langsung menuju ke form input hasil negosiasi cabang).
                      </p>
                    </div>
                  </div>

                  <div className="p-3 border border-slate-200 bg-slate-50/50 rounded-xl space-y-3">
                    <p className="text-xs font-bold text-slate-800 border-b border-slate-200 pb-2">Target Nego Ulang</p>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-700">Range Nego Terendah (Batas Bawah)</label>
                        <input
                          type="text"
                          required
                          value={targetNegoMin}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9]/g, "");
                            setTargetNegoMin(val ? Number(val).toLocaleString("id-ID") : "");
                          }}
                          placeholder="Rp..."
                          className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white font-semibold focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-700">Range Nego Tertinggi (Plafon)</label>
                        <input
                          type="text"
                          required
                          value={targetNegoMax}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9]/g, "");
                            setTargetNegoMax(val ? Number(val).toLocaleString("id-ID") : "");
                          }}
                          placeholder="Rp..."
                          className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-white font-semibold focus:outline-hidden focus:ring-2 focus:ring-orange-400/20"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold uppercase text-slate-600">PPh</label>
                        <select
                          required
                          value={targetPph}
                          onChange={(e) => setTargetPph(e.target.value as any)}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-semibold"
                        >
                          <option value="">-- Pilih --</option>
                          <option value="Pemilik">Pemilik</option>
                          <option value="GO">GO</option>
                          <option value="Dibagi Dua">Bagi 2</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold uppercase text-slate-600">PBB</label>
                        <select
                          required
                          value={targetPbb}
                          onChange={(e) => setTargetPbb(e.target.value as any)}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-semibold"
                        >
                          <option value="">-- Pilih --</option>
                          <option value="Pemilik">Pemilik</option>
                          <option value="GO">GO</option>
                          <option value="Dibagi Dua">Bagi 2</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold uppercase text-slate-600">Notaris</label>
                        <select
                          required
                          value={targetNotaris}
                          onChange={(e) => setTargetNotaris(e.target.value as any)}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-semibold"
                        >
                          <option value="">-- Pilih --</option>
                          <option value="Pemilik">Pemilik</option>
                          <option value="GO">GO</option>
                          <option value="Dibagi Dua">Bagi 2</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-800 mb-1.5">
              {type === "kembalikan" ? "Alasan Pengembalian Tahap (Wajib diisi)" : "Catatan Serah Terima (Opsional)"}
            </label>
            <textarea
              rows={3}
              required={type === "kembalikan"}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder={
                type === "kembalikan"
                  ? "Tuliskan alasan pengembalian, perbaikan yang dibutuhkan, atau kekurangan dokumen..."
                  : "Tambahkan catatan keterangan serah terima berkas (opsional)..."
              }
              className="w-full border border-slate-300 rounded-xl p-3 font-medium focus:ring-2 focus:ring-orange-400/30 text-xs shadow-2xs text-slate-800"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={type === "kembalikan" && prevStageOptions.length === 0}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer transition-colors ${
                type === "lanjutkan"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              }`}
            >
              {type === "lanjutkan" ? "Konfirmasi & Lanjutkan" : "Proses Pengembalian"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
