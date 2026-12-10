import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, ChevronDown, Check, X, User, Edit3, MapPin, Building2, Briefcase } from "lucide-react";
import { Pegawai } from "../data/pegawai";

interface SearchablePegawaiSelectProps {
  label?: string;
  pegawaiList: Pegawai[];
  selectedNama: string;
  selectedJabatan: string;
  isManual: boolean;
  negoOleh: "Pusat" | "Cabang" | "";
  cabangName?: string;
  onSelectPegawai: (pegawai: Pegawai) => void;
  onSelectManual: (customName?: string) => void;
  onClear: () => void;
  placeholder?: string;
}

export const SearchablePegawaiSelect: React.FC<SearchablePegawaiSelectProps> = ({
  label = "Penanggung jawab Negosiasi",
  pegawaiList,
  selectedNama,
  selectedJabatan,
  isManual,
  negoOleh,
  cabangName,
  onSelectPegawai,
  onSelectManual,
  onClear,
  placeholder = "Cari nama pegawai, jabatan, atau cabang..."
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery("");
    }
  }, [isOpen]);

  // Filter list by query
  const filteredPegawai = useMemo(() => {
    if (!searchQuery.trim()) return pegawaiList;
    const q = searchQuery.toLowerCase().trim();
    return pegawaiList.filter((p) => {
      const nama = p.nama.toLowerCase();
      const jabatan = (p.jabatan || "").toLowerCase();
      const cabang = (p.cabang || "").toLowerCase();
      const kota = (p.kota || "").toLowerCase();
      const sekre = (p.sekretariat || "").toLowerCase();
      return (
        nama.includes(q) ||
        jabatan.includes(q) ||
        cabang.includes(q) ||
        kota.includes(q) ||
        sekre.includes(q)
      );
    });
  }, [pegawaiList, searchQuery]);

  const currentSelectedPegawai = useMemo(() => {
    if (isManual || !selectedNama) return null;
    return pegawaiList.find((p) => p.nama.toLowerCase() === selectedNama.toLowerCase());
  }, [pegawaiList, selectedNama, isManual]);

  return (
    <div className="flex flex-col gap-1.5 relative w-full" ref={containerRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {label}
          </label>
          <span className="text-[10px] text-slate-400 font-semibold">
            {pegawaiList.length} pegawai {negoOleh === "Cabang" ? (cabangName ? `Cabang ${cabangName}` : "Cabang") : "Pusat"}
          </span>
        </div>
      )}

      {/* Main Trigger Button */}
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full text-xs border rounded-xl p-2.5 bg-white cursor-pointer transition-all flex items-center justify-between gap-2 shadow-2xs select-none ${
          isOpen
            ? "border-orange-500 ring-2 ring-orange-400/20"
            : selectedNama
            ? "border-slate-300 hover:border-slate-400"
            : "border-slate-200 hover:border-slate-300"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {isManual ? (
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md text-[10px] font-extrabold shrink-0 flex items-center gap-1">
                <Edit3 size={11} /> Manual
              </span>
              <span className="font-bold text-slate-800 truncate text-xs">
                {selectedJabatan ? `${selectedJabatan} - ` : ""}{selectedNama || "(Belum diisi)"}
              </span>
            </div>
          ) : currentSelectedPegawai || selectedNama ? (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center shrink-0 font-extrabold text-xs">
                {selectedNama ? selectedNama.charAt(0).toUpperCase() : <User size={13} />}
              </div>
              <div className="flex flex-col min-w-0 text-left">
                <div className="font-bold text-slate-900 truncate text-xs flex items-center gap-1.5">
                  <span>{selectedNama}</span>
                  {selectedJabatan && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-1.5 py-0.2 rounded">
                      {selectedJabatan}
                    </span>
                  )}
                </div>
                {currentSelectedPegawai && (
                  <span className="text-[10px] text-slate-400 truncate">
                    {currentSelectedPegawai.cabang && currentSelectedPegawai.cabang !== "(blank)"
                      ? `Cabang ${currentSelectedPegawai.cabang}`
                      : "Pusat"} {currentSelectedPegawai.kota ? `· ${currentSelectedPegawai.kota}` : ""}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-400">
              <Search size={14} className="text-slate-400 shrink-0" />
              <span className="text-xs truncate">{placeholder}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {(selectedNama || isManual) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
              title="Hapus pilihan"
            >
              <X size={13} />
            </button>
          )}
          <ChevronDown
            size={14}
            className={`text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-orange-500" : ""
            }`}
          />
        </div>
      </div>

      {/* Dropdown Floating Panel */}
      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 right-0 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100 flex flex-col max-h-80">
          {/* Search Header */}
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/80 sticky top-0 z-10">
            <div className="relative flex items-center">
              <Search size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ketik nama pegawai, jabatan, atau cabang..."
                className="w-full pl-8.5 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600 rounded-md"
                >
                  <X size={12} />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between mt-1.5 px-1 text-[10px] text-slate-400">
              <span>
                {filteredPegawai.length === pegawaiList.length
                  ? `Total ${pegawaiList.length} pegawai ${negoOleh === "Cabang" ? "Cabang" : "Pusat"}`
                  : `Ditemukan ${filteredPegawai.length} dari ${pegawaiList.length} pegawai`}
              </span>
              <span className="text-orange-600 font-medium">Ketik untuk mencari cepat</span>
            </div>
          </div>

          {/* Quick Option: Ketik Manual */}
          <div className="px-2 pt-2 border-b border-slate-100">
            <button
              type="button"
              onClick={() => {
                onSelectManual(searchQuery);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition-colors cursor-pointer ${
                isManual
                  ? "bg-amber-50 text-amber-900 font-bold border border-amber-200"
                  : "bg-slate-50 hover:bg-amber-50/70 text-slate-700 hover:text-amber-900 border border-slate-200/80"
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Edit3 size={12} />
                </div>
                <div className="text-left">
                  <span className="font-bold text-xs block">
                    {searchQuery ? `Ketik Manual: "${searchQuery}"` : "Ketik Manual Nama Lainnya..."}
                  </span>
                  <span className="text-[10px] text-slate-400 block font-normal">
                    Jika nama penanggung jawab tidak terdaftar di sistem
                  </span>
                </div>
              </div>
              {isManual && <Check size={14} className="text-amber-700" />}
            </button>
          </div>

          {/* Pegawai List Results */}
          <div className="overflow-y-auto p-1.5 space-y-1 flex-1 divide-y divide-slate-50">
            {filteredPegawai.length > 0 ? (
              filteredPegawai.map((p, idx) => {
                const isSelected = !isManual && selectedNama.toLowerCase() === p.nama.toLowerCase();
                return (
                  <button
                    key={`${p.nama}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelectPegawai(p);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start justify-between gap-2.5 cursor-pointer ${
                      isSelected
                        ? "bg-orange-50/80 text-orange-950 font-bold border border-orange-200 shadow-2xs"
                        : "hover:bg-slate-50 text-slate-800 border border-transparent"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-extrabold text-xs mt-0.5 ${
                          isSelected
                            ? "bg-orange-500 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {p.nama.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-slate-900">
                            {p.nama}
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-orange-100/70 text-orange-800 shrink-0">
                            {p.jabatan || "Petugas"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500 font-medium">
                          {p.cabang && p.cabang !== "(blank)" && (
                            <span className="flex items-center gap-0.5 truncate">
                              <Building2 size={10} className="text-slate-400 shrink-0" />
                              Cabang {p.cabang}
                            </span>
                          )}
                          {p.kota && p.kota !== "(blank)" && (
                            <span className="flex items-center gap-0.5 truncate">
                              <MapPin size={10} className="text-slate-400 shrink-0" />
                              {p.kota}
                            </span>
                          )}
                          {p.sekretariat && p.sekretariat !== "(blank)" && (
                            <span className="text-slate-400 truncate">
                              ({p.sekretariat})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0 mt-1">
                        <Check size={11} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="py-8 px-4 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Search size={18} />
                </div>
                <div className="text-xs font-bold text-slate-700">
                  Tidak ada nama yang cocok dengan "{searchQuery}"
                </div>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                  Silakan periksa ejaan atau gunakan opsi <strong>Ketik Manual</strong> di atas untuk memasukkan nama petugas secara kustom.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectManual(searchQuery);
                    setIsOpen(false);
                  }}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 mt-2"
                >
                  <Edit3 size={12} /> Gunakan "{searchQuery}" Manual
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
