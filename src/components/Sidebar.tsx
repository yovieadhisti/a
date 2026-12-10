import React, { useState } from "react";
import {
  Users,
  Target,
  BarChart2,
  Star,
  Phone,
  Radio,
  Settings,
  Award,
  Building2,
  Percent,
  Link as LinkIcon,
  Mic,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  FileText,
  Inbox,
  ShieldCheck
} from "lucide-react";
import { Role } from "../types";

interface SidebarProps {
  role: Role;
  tab: string;
  setTab: (tab: string) => void;
  collapsed: boolean;
  returnedCount?: number;
}

const SELMA_ITEMS = [
  { icon: Users, label: "Master" },
  { icon: Target, label: "Target Marketing" },
  { icon: BarChart2, label: "Laporan dan Resume" },
  { icon: Star, label: "Kegiatan Promosi" },
  { icon: Phone, label: "Data No HP" },
  { icon: Radio, label: "WA Blast" },
  { icon: Phone, label: "Telemarketing" },
  { icon: Settings, label: "Resume Kegiatan Promosi" },
  { icon: BarChart2, label: "Laporan Ranking Siswa" },
  { icon: Award, label: "Siswa Nilai 100" },
  { icon: Building2, label: "Okupansi Gedung" },
  { icon: Settings, label: "MBE Target Marketing" },
  { icon: Percent, label: "Pengajuan Diskon Khusus" },
  { icon: LinkIcon, label: "Penautan Petugas" },
  { icon: Mic, label: "Evaluasi Pembicara Seminar" }
];

const TOP_MODULES = [
  "SISTEM INVENTARIS UNIT",
  "GO ICONS",
  "IDPP AKADEMIK",
  "SIBA",
  "GO PRODUK",
  "EVENT GO",
  "GO KASIR"
];

export const Sidebar: React.FC<SidebarProps> = ({ role, tab, setTab, collapsed, returnedCount = 0 }) => {
  const [selmaOpen, setSelmaOpen] = useState(true);
  const [gedungOpen, setGedungOpen] = useState(true);

  if (collapsed) return null;

  const cabangMenus = [
    { id: "dashboard", label: "Dashboard EWS", icon: LayoutDashboard },
    { id: "ajuan", label: "Ajuan Saya", icon: FileText }
  ];

  const marketingMenus = [
    { id: "ews", label: "Dashboard EWS", icon: LayoutDashboard },
    { id: "kerja", label: "Ajuan & Finalisasi", icon: Inbox }
  ];

  const manajerMenus = [
    { id: "ews", label: "Dashboard EWS", icon: LayoutDashboard },
    { id: "kerja", label: "Ajuan & Finalisasi", icon: ShieldCheck }
  ];

  const menus = role === "cabang" ? cabangMenus : (role === "marketing" || role === "staff_mkt") ? marketingMenus : manajerMenus;

  return (
    <aside className="w-52 shrink-0 h-full bg-white border-r border-slate-200 flex flex-col overflow-hidden select-none">
      <div className="flex-1 overflow-y-auto text-[13px] divide-y divide-slate-100">
        {/* Top-level collapsed modules */}
        <div className="py-1">
          {TOP_MODULES.map((m) => (
            <div
              key={m}
              className="flex items-center justify-between px-3.5 py-2 hover:bg-slate-50 cursor-pointer transition-colors group"
            >
              <span className="font-extrabold text-[11px] tracking-wide text-red-600 group-hover:text-red-700">
                {m}
              </span>
              <ChevronRight size={12} className="text-slate-300 group-hover:text-slate-500" />
            </div>
          ))}
        </div>

        {/* SELMA Section */}
        <div>
          <button
            onClick={() => setSelmaOpen((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-2 hover:bg-slate-50 transition-colors text-left"
          >
            <span className="font-extrabold text-[11px] tracking-wide text-red-600">SELMA</span>
            {selmaOpen ? (
              <ChevronDown size={12} className="text-red-600" />
            ) : (
              <ChevronRight size={12} className="text-slate-300" />
            )}
          </button>

          {selmaOpen && (
            <div className="bg-white py-0.5">
              {SELMA_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between pl-4 pr-3 py-1.5 hover:bg-slate-50 cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-5 h-5 rounded-full border border-slate-200 flex items-center justify-center shrink-0 group-hover:border-slate-300">
                      <item.icon size={10} className="text-slate-400 group-hover:text-slate-600" />
                    </div>
                    <span className="text-[11px] text-slate-600 truncate group-hover:text-slate-900 font-medium">
                      {item.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PENGAJUAN GEDUNG Section */}
        <div>
          <button
            onClick={() => setGedungOpen((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-2 hover:bg-slate-50 transition-colors text-left"
          >
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-[11px] tracking-wide text-red-600">
                PENGAJUAN GEDUNG
              </span>
              {returnedCount > 0 && (
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse shrink-0" title={`${returnedCount} ajuan dikembalikan`} />
              )}
            </div>
            {gedungOpen ? (
              <ChevronDown size={12} className="text-red-600" />
            ) : (
              <ChevronRight size={12} className="text-slate-300" />
            )}
          </button>

          {gedungOpen && (
            <div className="bg-white py-1">
              {menus.map((m) => {
                const isActive = tab === m.id;
                const isTargetTab = (role === "cabang" && m.id === "ajuan") || ((role === "marketing" || role === "staff_mkt" || role === "manajer") && m.id === "kerja");
                const showNotificationDot = isTargetTab && returnedCount > 0;

                return (
                  <button
                    key={m.id}
                    onClick={() => setTab(m.id)}
                    className={`w-full flex items-center justify-between pl-4 pr-3 py-2 transition-all text-left ${
                      isActive
                        ? "bg-red-50/80 border-r-3 border-red-600 text-red-700 font-bold"
                        : "hover:bg-slate-50 text-slate-600"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          isActive ? "border-red-500 bg-red-100" : "border-slate-300"
                        }`}
                      >
                        <m.icon size={11} className={isActive ? "text-red-600" : "text-slate-400"} />
                      </div>
                      <span className="text-xs truncate">{m.label}</span>
                    </div>

                    {showNotificationDot && (
                      <span className="flex items-center justify-center px-1.5 py-0.5 text-[10px] font-extrabold bg-red-600 text-white rounded-full leading-none shrink-0 shadow-2xs animate-pulse">
                        {returnedCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* BP ONLINE Footer */}
        <div className="py-1">
          <div className="flex items-center justify-between px-3.5 py-2 hover:bg-slate-50 cursor-pointer group">
            <span className="font-extrabold text-[11px] tracking-wide text-red-600">BP ONLINE</span>
            <ChevronRight size={12} className="text-slate-300" />
          </div>
        </div>
      </div>
    </aside>
  );
};
