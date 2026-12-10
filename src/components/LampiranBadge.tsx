import React, { useState } from "react";
import { Ajuan, LampiranState } from "../types";
import { DocPreviewModal } from "./DocPreviewModal";

export function isLampiranLengkap(lampiran?: LampiranState | null, jenis?: string): boolean {
  if (!lampiran) return false;
  if (jenis === "Penutupan") {
    return !!(lampiran.g01 && lampiran.g02 && lampiran.g03a);
  }
  return !!(lampiran.g01 && lampiran.g02 && lampiran.g03a && lampiran.g03b);
}

export const LampiranBadge: React.FC<{
  lampiran?: LampiranState;
  ajuan?: Partial<Ajuan>;
  onUpdateLampiran?: (id: string, newLampiran: any) => void;
  role?: string;
}> = ({ lampiran, ajuan, onUpdateLampiran, role }) => {
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);

  const isPenutupan = ajuan?.jenis === "Penutupan";
  const docs = isPenutupan
    ? [
        { code: "G01", ok: !!lampiran?.g01 },
        { code: "G02", ok: !!lampiran?.g02 },
        { code: "G03A", ok: !!lampiran?.g03a }
      ]
    : [
        { code: "G01", ok: !!lampiran?.g01 },
        { code: "G02", ok: !!lampiran?.g02 },
        { code: "G03A", ok: !!lampiran?.g03a },
        { code: "G03B", ok: !!lampiran?.g03b },
        { code: "G03C", ok: !!lampiran?.g03c, isOptional: true }
      ];

  const currentDocObj = docs.find((d) => d.code === selectedDoc);

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-1 flex-wrap">
        {docs.map((d) => (
          <button
            key={d.code}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedDoc(d.code);
            }}
            className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded cursor-pointer transition-all hover:scale-105 active:scale-95 ${
              d.ok
                ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 shadow-2xs"
                : "bg-slate-100 hover:bg-slate-200 text-slate-500 border border-slate-200"
            }`}
            title={`Klik untuk membuka/lihat dokumen ${d.code} (${d.ok ? "Terlampir" : "Belum Ada"})`}
          >
            {d.code}{d.ok ? "✓" : ""}
          </button>
        ))}
      </div>

      {selectedDoc && (
        <DocPreviewModal
          docCode={selectedDoc}
          ajuan={ajuan || { lampiran }}
          isAttached={!!currentDocObj?.ok}
          onClose={() => setSelectedDoc(null)}
          onUpdateLampiran={onUpdateLampiran}
          role={role}
        />
      )}
    </div>
  );
};

