import React, { useState } from "react";
import { Filter, ChevronDown, Check } from "lucide-react";

interface MultiSelectFilterProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

export const MultiSelectFilter: React.FC<MultiSelectFilterProps> = ({
  label,
  options,
  selected,
  onChange
}) => {
  const [open, setOpen] = useState(false);
  const allSelected = selected.length === 0;
  const count = selected.length;

  function toggle(v: string) {
    onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
          count > 0
            ? "border-orange-400 bg-orange-50 text-orange-800 shadow-2xs"
            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
        }`}
      >
        <Filter size={12} className={count > 0 ? "text-orange-500" : "text-slate-400"} />
        {label}
        {count > 0 && (
          <span className="bg-orange-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-extrabold ml-0.5">
            {count}
          </span>
        )}
        <ChevronDown size={12} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-9 bg-white border border-slate-200 rounded-xl shadow-xl z-30 min-w-48 py-1.5 max-h-64 overflow-y-auto">
            <button
              type="button"
              onClick={() => {
                onChange([]);
              }}
              className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-50 transition-colors ${
                allSelected ? "text-orange-600 font-bold" : "text-slate-500"
              }`}
            >
              <div
                className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                  allSelected ? "bg-orange-500 border-orange-500" : "border-slate-300"
                }`}
              >
                {allSelected && <Check size={10} className="text-white" strokeWidth={3} />}
              </div>
              Semua
            </button>
            <div className="border-t border-slate-100 my-1" />
            {options.map((opt) => {
              const checked = selected.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggle(opt)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-50 text-slate-700 text-left transition-colors"
                >
                  <div
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                      checked ? "bg-orange-500 border-orange-500" : "border-slate-300"
                    }`}
                  >
                    {checked && <Check size={10} className="text-white" strokeWidth={3} />}
                  </div>
                  <span className="truncate">{opt}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
