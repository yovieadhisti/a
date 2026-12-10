import React, { useState } from "react";
import { X, Send } from "lucide-react";
import { Ajuan } from "../types";

interface KonfirmasiFinalFormProps {
  ajuan: Ajuan;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export const KonfirmasiFinalForm: React.FC<KonfirmasiFinalFormProps> = ({
  ajuan,
  onClose,
  onSubmit
}) => {
  const jenis = ajuan.jenis;
  const [form, setForm] = useState<Record<string, any>>({});

  function set(k: string, v: any) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[85] overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-6 overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Konfirmasi Final Cabang — {ajuan.id}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              {ajuan.gedung} · Jenis: {jenis}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-h-[75vh] overflow-y-auto space-y-4">
          {jenis === "Perpanjangan" && (
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Harga Sewa / Tahun Final (Rp) *
                </label>
                <input
                  required
                  type="text"
                  value={form.hargaFinal ? Number(form.hargaFinal).toLocaleString("id-ID") : ""}
                  onChange={(e) => {
                    const cleanValue = e.target.value.replace(/[^0-9]/g, "");
                    set("hargaFinal", cleanValue ? Number(cleanValue) : 0);
                  }}
                  placeholder="300.000.000"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Masa Sewa Gedung Final *
                </label>
                <input
                  required
                  onChange={(e) => set("masaSewaFinal", e.target.value)}
                  placeholder="3 tahun"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tanggal Awal Sewa Baru *</label>
                <input
                  required
                  type="date"
                  onChange={(e) => set("tglAwalBaru", e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tanggal Akhir Sewa Baru *</label>
                <input
                  required
                  type="date"
                  onChange={(e) => set("tglAkhirBaru", e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">PPH Dibayarkan Oleh *</label>
                <select
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 bg-slate-50 font-medium"
                  onChange={(e) => set("pph", e.target.value)}
                >
                  <option value="GO">GO</option>
                  <option value="Pemilik">Pemilik</option>
                  <option value="Dibagi 2">Dibagi 2 (50:50)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">PBB Dibayarkan Oleh *</label>
                <select
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 bg-slate-50 font-medium"
                  onChange={(e) => set("pbb", e.target.value)}
                >
                  <option value="GO">GO</option>
                  <option value="Pemilik">Pemilik</option>
                  <option value="Dibagi 2">Dibagi 2 (50:50)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Biaya Notaris Via *</label>
                <select
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 bg-slate-50 font-medium"
                  onChange={(e) => set("notaris", e.target.value)}
                >
                  <option value="GO">GO</option>
                  <option value="Pemilik">Pemilik</option>
                  <option value="Dibagi 2">Dibagi 2 (50:50)</option>
                </select>
              </div>
            </div>
          )}

          {jenis === "Penutupan" && (
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Selesai Identitas GO *</label>
                <input
                  required
                  type="date"
                  onChange={(e) => set("tglSelesaiIdentitas", e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Pemindahan Aset *</label>
                <input
                  required
                  type="date"
                  onChange={(e) => set("tglSelesaiAset", e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Mutasi Siswa & SDM *</label>
                <input
                  required
                  type="date"
                  onChange={(e) => set("tglSelesaiMutasi", e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Serah Terima Kunci *</label>
                <input
                  required
                  type="date"
                  onChange={(e) => set("tglSerahTerima", e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>
            </div>
          )}

          {(jenis === "Perpindahan" || jenis === "Pembukaan Baru") && (
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Selesai Renovasi *</label>
                <input
                  required
                  type="date"
                  onChange={(e) => set("tglSelesaiRenovasi", e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Siap Terima Siswa *</label>
                <input
                  required
                  type="date"
                  onChange={(e) => set("tglPenerimaanSiswa", e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2 font-medium"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-xs"
            >
              <Send size={13} />
              Kirim Konfirmasi Final
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
