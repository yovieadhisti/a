import React, { useState, useMemo, useEffect } from "react";
import { User, Ajuan, Building, AppNotification, RiwayatNegoItem } from "./types";
import { USERS, makeInitialAjuan } from "./data/initialAjuan";
import { ALL_BUILDINGS, TODAY, fmtDate } from "./data/buildings";
import { stageInfo, stagePic } from "./data/stages";

import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { LoginPage } from "./components/LoginPage";
import { DetailModal } from "./components/DetailModal";
import { G01Modal } from "./components/G01Modal";
import { GedungProfilModal } from "./components/GedungProfilModal";
import { NewAjuanForm } from "./components/NewAjuanForm";
import { KonfirmasiFinalForm } from "./components/KonfirmasiFinalForm";
import { ActionModal } from "./components/ActionModal";
import { ReturnedBanner, getReturnedAjuanList } from "./components/ReturnedBanner";

import { CabangDashboard } from "./views/CabangDashboard";
import { CabangAjuanList } from "./views/CabangAjuanList";
import { EWSDashboard } from "./views/EWSDashboard";
import { MarketingKerjaPage } from "./views/MarketingKerjaPage";
import { ManajerKerjaPage } from "./views/ManajerKerjaPage";

export default function App() {
  // Current user state - defaults to Cabang
  const [user, setUser] = useState<User | null>(() => USERS[0]);

  // Applications dataset - resets to initial data on every app load
  const [ajuanList, setAjuanList] = useState<Ajuan[]>(() => makeInitialAjuan());

  // Notifications - resets on every app load
  const [notifications, setNotifications] = useState<AppNotification[]>(() => [
    {
      id: "notif-init-1",
      pesan: "Selamat datang di Sistem SELMA EWS Sewa Gedung Ganesha Operation",
      tgl: "2026-08-08 08:00",
      read: false
    }
  ]);

  // Active view tab
  const [tab, setTab] = useState<string>(() => {
    return "dashboard";
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Modals state
  const [detailId, setDetailId] = useState<string | null>(null);
  const [g01AjuanId, setG01AjuanId] = useState<string | null>(null);
  const [gedungProfilId, setGedungProfilId] = useState<string | null>(null);
  const [newAjuanOpen, setNewAjuanOpen] = useState(false);
  const [newAjuanJenis, setNewAjuanJenis] = useState<any>(null);
  const [prefillGedung, setPrefillGedung] = useState<Building | null>(null);
  const [lengkapiAjuan, setLengkapiAjuan] = useState<Ajuan | null>(null);
  const [resubmitFrom, setResubmitFrom] = useState<Ajuan | null>(null);
  const [konfirmasiOpen, setKonfirmasiOpen] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<{ ajuanId: string; type: any } | null>(null);

  // Toast message
  const [toast, setToast] = useState<string | null>(null);

  // Clear any existing localStorage data on load so state always resets
  useEffect(() => {
    try {
      localStorage.removeItem("ews_user");
      localStorage.removeItem("ews_ajuan_list");
      localStorage.removeItem("ews_notifs");
      localStorage.removeItem("ews_data_ver");
    } catch {
      // Ignore if localStorage unavailable
    }
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function addNotif(pesan: string, audience?: any[]) {
    const tgl = new Date().toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" });
    const uniqueId = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    setNotifications((prev) => [
      { id: uniqueId, pesan, tgl, read: false, audience },
      ...prev.slice(0, 24)
    ]);
  }

  function getRealtimeDate() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function moveStage(id: string, toStage: number, note?: string, extraPatch: Partial<Ajuan> = {}) {
    const aktor = user?.name || "Sistem";
    const date = getRealtimeDate();

    setAjuanList((prev) => {
      let extraAjuan: Ajuan[] = [];
      const updated = prev.map((a) => {
        if (a.id !== id) return a;
        
        // Auto handle catatanPengembalian based on stage direction
        const isReturning = toStage < a.currentStage;
        const returnPatch = isReturning
          ? { catatanPengembalian: extraPatch.catatanPengembalian || note }
          : { catatanPengembalian: undefined };

        // If it's a relocation (Perpindahan) and moving to Stage 10 (Tuntas) or > 10 (Selesai), and hasn't triggered penutupan yet:
        if (a.jenis === "Perpindahan" && toStage >= 10 && !a.triggeredPenutupan) {
          const newId = "AJ-" + (1000 + prev.length + 1 + extraAjuan.length);
          const tglBuat = getRealtimeDate();
          
          const penutupanAjuan: Ajuan = {
            id: newId,
            jenis: "Penutupan",
            tglAjuan: tglBuat,
            gedungId: a.gedungId,
            cabang: a.cabang,
            kota: a.kota,
            sekretariat: a.sekretariat,
            gedung: a.gedung,
            tglAwalSewa: a.tglAwalSewa,
            tglAkhirSewa: a.tglAkhirSewa,
            ruangan: a.ruangan,
            kapasitas: a.kapasitas,
            okupansi: a.okupansi,
            siswaPtmnb: a.siswaPtmnb,
            namaPemilik: "H. Ahmad Sanusi",
            kontakPemilik: "0812-3456-7890",
            alasan: `Penutupan operasional gedung lama karena perpindahan ke gedung baru yang telah tuntas disetujui (Rujukan: ${a.id}).`,
            currentStage: 1,
            stageLog: [
              {
                fromStage: 1,
                toStage: 1,
                date: tglBuat,
                movedBy: "Sistem",
                note: `Otomatis dibuat oleh sistem sebagai tindak lanjut tuntasnya pengajuan Perpindahan Gedung ${a.id}.`
              }
            ],
            lampiran: {
              g01: true,
              g02: false,
              g03a: false,
              g03b: false,
              g03c: false
            },
            komentar: [],
            pendingMM: false,
            ditolak: false
          };
          
          extraAjuan.push(penutupanAjuan);
          
          const entry = { fromStage: a.currentStage, toStage, date, movedBy: aktor, note };
          return {
            ...a,
            ...returnPatch,
            ...extraPatch,
            triggeredPenutupan: true,
            currentStage: toStage,
            stageLog: [...(a.stageLog || []), entry]
          };
        }
        
        const entry = { fromStage: a.currentStage, toStage, date, movedBy: aktor, note };
        return {
          ...a,
          ...returnPatch,
          ...extraPatch,
          currentStage: toStage,
          stageLog: [...(a.stageLog || []), entry]
        };
      });
      
      if (extraAjuan.length > 0) {
        setTimeout(() => {
          extraAjuan.forEach((ea) => {
            showToast(`Sistem otomatis membuat pengajuan Penutupan Gedung ${ea.id} untuk gedung lama.`);
            addNotif(
              `Sistem membuat pengajuan Penutupan Gedung ${ea.id} (${ea.gedung}) sebagai tindak lanjut perpindahan dari ${id}.`,
              ["cabang", "marketing", "manajer"]
            );
          });
        }, 50);
        return [...updated, ...extraAjuan];
      }
      
      return updated;
    });

    const targetItem = ajuanList.find((a) => a.id === id);
    const isPenutupan = targetItem?.jenis === "Penutupan";
    const toInfo = (isPenutupan ? toStage > 11 : toStage > 10)
      ? "Selesai"
      : `Tahap ${stageInfo(toStage, targetItem?.jenis).displayNo} — ${stageInfo(toStage, targetItem?.jenis).label}`;
    const audience = (isPenutupan ? toStage > 11 : toStage > 10)
      ? undefined
      : [...new Set([stagePic(toStage, targetItem?.jenis), "cabang"])];
    addNotif(`${id}: dipindahkan ke ${toInfo} oleh ${aktor}`, audience);
  }

  function updateAjuan(id: string, patch: Partial<Ajuan>) {
    setAjuanList((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  function rejectAjuan(id: string, note: string, extraPatch: Partial<Ajuan> = {}) {
    const aktor = user?.name || "Sistem";
    const date = TODAY.toISOString().slice(0, 10);

    setAjuanList((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const entry = {
          fromStage: a.currentStage,
          toStage: a.currentStage,
          date,
          movedBy: aktor,
          note,
          ditolak: true
        };
        return {
          ...a,
          ditolak: true,
          ...extraPatch,
          stageLog: [...(a.stageLog || []), entry]
        };
      })
    );
  }

  function addKomentar(ajuanId: string, teks: string) {
    const entry = {
      id: `kom-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      penulis: user?.name || "—",
      role: user?.role || "cabang",
      tgl: TODAY.toISOString().slice(0, 10),
      teks
    };
    setAjuanList((prev) =>
      prev.map((a) => (a.id === ajuanId ? { ...a, komentar: [...(a.komentar || []), entry] } : a))
    );
  }

  function handleAjukanUlang(a: Ajuan) {
    const b = ALL_BUILDINGS.find((x) => x.id === a.gedungId) || null;
    setPrefillGedung(b);
    setResubmitFrom(a);
    setLengkapiAjuan(null);
    setNewAjuanJenis(a.jenis);
    setNewAjuanOpen(true);
  }

  function handleUpdateLampiran(id: string, newLampiran: any) {
    setAjuanList((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const isPenutupan = item.jenis === "Penutupan";
        const isLengkapNow = isPenutupan
          ? !!(newLampiran.g01 && newLampiran.g02 && newLampiran.g03a)
          : !!(newLampiran.g01 && newLampiran.g02 && newLampiran.g03a && newLampiran.g03b);
        const shouldMoveTo2 = item.currentStage === 1 && isLengkapNow;
        const nextStage = shouldMoveTo2 ? 2 : item.currentStage;
        const newLog = shouldMoveTo2
          ? [
              ...(item.stageLog || []),
              {
                fromStage: 1,
                toStage: 2,
                date: TODAY.toISOString().slice(0, 10),
                movedBy: user.name,
                note: isPenutupan
                  ? "Lampiran dokumen pengajuan penutupan lengkap (G01, G02, G03A) — otomatis masuk Tahap 2."
                  : "Lampiran dokumen pengajuan lengkap — otomatis masuk Tahap 2."
              }
            ]
          : item.stageLog;

        return {
          ...item,
          lampiran: newLampiran,
          currentStage: nextStage,
          stageLog: newLog
        };
      })
    );

    showToast(`Lampiran dokumen untuk ${id} berhasil diperbarui.`);
    addNotif(`${id}: Lampiran dokumen diperbarui oleh ${user.name}.`, ["marketing", "manajer", "cabang"]);
  }

  // Branch accessible buildings list
  const buildings = useMemo(() => {
    if (!user) return [];
    if (user.role === "cabang") {
      return ALL_BUILDINGS.filter((b) => b.cabang === "ACEH")
        .sort((a, b) => new Date(a.tglAkhir).getTime() - new Date(b.tglAkhir).getTime());
    }
    return ALL_BUILDINGS;
  }, [user]);

  if (!user) {
    return (
      <LoginPage
        onLogin={(u) => {
          setUser(u);
          setTab(u.role === "cabang" ? "dashboard" : "kerja");
        }}
      />
    );
  }

  const role = user.role;
  const userBranch = user.role === "cabang" ? (user.unit ? user.unit.replace(/^Cabang\s+/i, "").trim() : "ACEH") : "";
  const detailAjuan = ajuanList.find((a) => a.id === detailId);
  const returnedAjuanList = useMemo(() => {
    return getReturnedAjuanList(ajuanList, role, userBranch);
  }, [ajuanList, role, userBranch]);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-100 font-sans text-slate-800 antialiased">
      {/* Navbar */}
      <Navbar
        user={user}
        onLogout={() => {
          setUser(null);
          setTab("dashboard");
        }}
        onSwitchUser={(newUser) => {
          setUser(newUser);
          setTab(newUser.role === "cabang" ? "dashboard" : "kerja");
          showToast(`Berhasil berganti ke role ${newUser.unit} (${newUser.name})`);
        }}
        onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) =>
            prev.map((n) => (!n.audience || n.audience.includes(role) ? { ...n, read: true } : n))
          )
        }
      />

      {/* Main Body */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar role={role} tab={tab} setTab={setTab} collapsed={sidebarCollapsed} returnedCount={returnedAjuanList.length} />

        <main className="flex-1 overflow-y-auto bg-slate-50/70 p-3 sm:p-4 md:p-5">
          <ReturnedBanner ajuanList={ajuanList} role={role} userCabang={userBranch} onDetail={setDetailId} />

          <div className="w-full max-w-full mx-auto space-y-4">
            {/* Branch Views */}
            {role === "cabang" && tab === "dashboard" && (
              <CabangDashboard
                buildings={buildings}
                ajuanList={userBranch ? ajuanList.filter((a) => (a.cabang || "").toUpperCase() === userBranch.toUpperCase()) : ajuanList}
                onAjukan={(b) => {
                  setPrefillGedung(b);
                  setLengkapiAjuan(null);
                  setNewAjuanOpen(true);
                }}
                onLengkapi={(b, aj) => {
                  setPrefillGedung(b);
                  setLengkapiAjuan(aj);
                  setNewAjuanJenis(aj.jenis);
                  setNewAjuanOpen(true);
                }}
                onDetail={setDetailId}
                onGedung={setGedungProfilId}
              />
            )}

            {role === "cabang" && tab === "ajuan" && (
              <CabangAjuanList
                ajuanList={userBranch ? ajuanList.filter((a) => (a.cabang || "").toUpperCase() === userBranch.toUpperCase()) : ajuanList}
                onDetail={setDetailId}
                onKonfirmasi={setKonfirmasiOpen}
                onNew={() => {
                  setPrefillGedung(null);
                  setNewAjuanOpen(true);
                }}
                onGedung={setGedungProfilId}
                onAjukanUlang={handleAjukanUlang}
                onLengkapi={(aj) => {
                  const b = buildings.find((x) => x.id === aj.gedungId) || null;
                  setPrefillGedung(b);
                  setLengkapiAjuan(aj);
                  setNewAjuanJenis(aj.jenis);
                  setNewAjuanOpen(true);
                }}
                onUpdateLampiran={handleUpdateLampiran}
              />
            )}

            {/* Marketing & Manager Views */}
            {(role === "marketing" || role === "staff_mkt" || role === "manajer") && tab === "ews" && (
              <EWSDashboard
                ajuanList={ajuanList}
                onDetail={setDetailId}
                onIngatkan={(b) => {
                  addNotif(
                    `Pengingat EWS: Masa sewa ${b.gedung} (${b.cabang}) akan berakhir ${fmtDate(
                      b.tglAkhir
                    )}. Segera koordinasi dengan cabang.`
                  );
                  showToast(`Pengingat berhasil dikirim ke Cabang ${b.cabang}.`);
                }}
                onGedung={setGedungProfilId}
              />
            )}

            {(role === "marketing" || role === "staff_mkt") && tab === "kerja" && (
              <MarketingKerjaPage
                ajuanList={ajuanList}
                onDetail={setDetailId}
                onGedung={setGedungProfilId}
                onUpdateLampiran={handleUpdateLampiran}
                role={role}
                onAction={(id, type) => {
                  if (type === "accDiren") {
                    moveStage(id, 6, "ACC Diren — lanjut ke Tahap 6 (Penerbitan Surat & SK Diren).");
                    updateAjuan(id, { pendingDiren: false, currentStage: 6 });
                    addNotif(`${id}: ACC Diren, ajuan lanjut ke Tahap 6 (Penerbitan Surat & SK Diren).`, ["marketing", "cabang"]);
                    showToast(`${id} di-ACC Diren, lanjut ke Tahap 6.`);
                  } else if (type === "tolakDiren") {
                    rejectAjuan(id, "Ditolak Diren — ajuan dihentikan permanen.", { pendingDiren: false });
                    addNotif(`${id}: Ditolak Diren — ajuan dihentikan.`, ["marketing", "cabang"]);
                    showToast(`${id} ditolak Diren.`);
                  } else {
                    setActionModal({ ajuanId: id, type });
                  }
                }}
              />
            )}

            {role === "manajer" && tab === "kerja" && (
              <ManajerKerjaPage
                ajuanList={ajuanList.filter((a) => a.currentStage > 1)}
                onDetail={setDetailId}
                onGedung={setGedungProfilId}
                onUpdateLampiran={handleUpdateLampiran}
                onAction={(id, type) => {
                  if (type === "accDiren") {
                    moveStage(id, 6, "ACC Diren — lanjut ke Tahap 6 (Penerbitan Surat & SK Diren).");
                    updateAjuan(id, { pendingDiren: false, currentStage: 6 });
                    addNotif(`${id}: ACC Diren, ajuan lanjut ke Tahap 6 (Penerbitan Surat & SK Diren).`, ["marketing", "cabang"]);
                    showToast(`${id} di-ACC Diren, lanjut ke Tahap 6.`);
                  } else if (type === "tolakDiren") {
                    rejectAjuan(id, "Ditolak Diren — ajuan dihentikan permanen.", { pendingDiren: false });
                    addNotif(`${id}: Ditolak Diren — ajuan dihentikan.`, ["marketing", "cabang"]);
                    showToast(`${id} ditolak Diren.`);
                  } else {
                    setActionModal({ ajuanId: id, type });
                  }
                }}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      {detailAjuan && (
        <DetailModal
          ajuan={detailAjuan}
          role={role}
          user={user}
          onClose={() => setDetailId(null)}
          onG01={() => setG01AjuanId(detailId)}
          onGedung={(gid) => setGedungProfilId(gid)}
          showToast={showToast}
          onEdit={
            role === "cabang" && stagePic(detailAjuan.currentStage) === "cabang"
              ? () => showToast("Fitur edit ajuan aktif.")
              : null
          }
          onAddKomentar={(teks) => addKomentar(detailAjuan.id, teks)}
          onNotifMkt={(msg, audience) => addNotif(msg, audience || ["marketing", "cabang", "manajer"])}
          onUpdateLampiran={handleUpdateLampiran}
          onLanjutkan={(toStage, note, extraPatch) => {
            moveStage(detailAjuan.id, toStage, note, extraPatch);
            setDetailId(null);
            showToast(`Ajuan dilanjutkan ke Tahap ${toStage}.`);
          }}
          onAjukanUlang={(a) => {
            setDetailId(null);
            handleAjukanUlang(a);
          }}
          onAction={(id, type, extra) => {
            if (type === "accDiren") {
              const note = extra?.catatan?.trim()
                ? `ACC Diren / Marketing — lanjut ke Tahap 6 (Penerbitan Surat & SK Diren). Catatan: ${extra.catatan.trim()}`
                : "ACC Diren — lanjut ke Tahap 6 (Penerbitan Surat & SK Diren).";
              moveStage(id, 6, note);
              updateAjuan(id, { pendingDiren: false, currentStage: 6, catatanDiren: extra?.catatan?.trim() || undefined });
              addNotif(`${id}: ACC Diren, ajuan lanjut ke Tahap 6 (Penerbitan Surat & SK Diren).`, ["marketing", "cabang", "manajer"]);
              showToast(`${id} di-ACC Diren, lanjut ke Tahap 6.`);
              setDetailId(null);
            } else if (type === "tolakDiren") {
              const reason = extra?.catatan || "Ditolak Diren — ajuan dihentikan permanen.";
              rejectAjuan(id, reason, { pendingDiren: false });
              addNotif(`${id}: Ditolak Diren — ajuan dihentikan.`, ["marketing", "cabang", "manajer"]);
              showToast(`${id} ditolak Diren.`);
              setDetailId(null);
            } else if (type === "openKembalikanModal") {
              setActionModal({ ajuanId: id, type: "kembalikan" });
              setDetailId(null);
            } else if (type === "lengkapi") {
              const targetAjuan = ajuanList.find((x) => x.id === id);
              if (targetAjuan) {
                const b = buildings.find((x) => x.id === targetAjuan.gedungId) || null;
                setDetailId(null);
                setPrefillGedung(b);
                setLengkapiAjuan(targetAjuan);
                setNewAjuanJenis(targetAjuan.jenis);
                setNewAjuanOpen(true);
              }
            } else if (type === "tolak") {
              const actorTitle = user.role === "marketing" ? "Kepala Bagian MKT Gedung" : user.role === "manajer" ? "Manajer Marketing" : "Marketing";
              const reason = extra?.catatan || `Ajuan ditolak oleh ${actorTitle} (${user.name}).`;
              rejectAjuan(id, reason);
              addNotif(`${id}: Ajuan ditolak oleh ${actorTitle} (${user.name}). Alasan: ${reason}`, ["cabang", "marketing", "manajer"]);
              showToast(`${id} ditolak.`);
              setDetailId(null);
            } else if (type === "kembalikan") {
              const target = ajuanList.find((x) => x.id === id);
              if (target) {
                const targetStage = target.currentStage > 1 ? target.currentStage - 1 : 1;
                const actorTitle = user.role === "staff_mkt" ? "Staff MKT Gedung" : user.role === "marketing" ? "Kepala Bagian MKT Gedung" : user.role === "manajer" ? "Manajer Marketing" : "Marketing";
                const returnCatatan = (extra?.catatan || "").trim();
                const reason = returnCatatan
                  ? `Pengajuan dikembalikan ke Tahap ${targetStage} oleh ${actorTitle} (${user.name}). Alasan: ${returnCatatan}`
                  : `Pengajuan dikembalikan ke Tahap ${targetStage} oleh ${actorTitle} (${user.name}).`;
                
                const extraPatch: any = {
                  catatanPengembalian: returnCatatan || reason,
                };
                if (target.currentStage === 5) {
                  extraPatch.pendingDiren = false;
                  if (target.negosiasi) {
                    extraPatch.negosiasi = {
                      ...target.negosiasi,
                      hasilNegosiasiUploaded: false,
                      alasanNegoUlangTerakhir: returnCatatan || reason,
                    };
                  }
                } else if (target.currentStage === 4) {
                  extraPatch.pendingDiren = false;
                  if (target.negosiasi) {
                    extraPatch.negosiasi = {
                      ...target.negosiasi,
                      suratPenugasanUploaded: false,
                      hasilNegosiasiUploaded: false,
                      alasanNegoUlangTerakhir: returnCatatan || reason,
                    };
                  }
                } else if (target.currentStage === 3) {
                  extraPatch.pendingMM = false;
                }

                moveStage(id, targetStage, reason, extraPatch);
                addNotif(`${id}: Pengajuan dikembalikan ke Tahap ${targetStage} oleh ${actorTitle} (${user.name}). ${returnCatatan ? `Alasan: ${returnCatatan}` : ""}`, ["cabang", "marketing", "staff_mkt", "manajer"]);
                showToast(`${id} dikembalikan ke Tahap ${targetStage}.`);
                setDetailId(null);
              }
            } else if (type === "lanjutkan" && (role === "marketing" || role === "staff_mkt" || role === "manajer")) {
              const target = ajuanList.find((x) => x.id === id);
              if (target?.currentStage === 2) {
                const actorLabel = user.role === "manajer" ? "Manajer Marketing (MM)" : user.role === "staff_mkt" ? "Staff MKT Gedung" : "Kepala Bagian MKT Gedung";
                moveStage(id, 3, `${user.name} (${actorLabel}) menerima dokumen — lanjut ke PPT Pembahasan.`);
                addNotif(`${id}: Dokumen diterima oleh ${user.name} (${actorLabel}), lanjut ke PPT Pembahasan.`, ["marketing", "staff_mkt", "manajer", "cabang"]);
                showToast(`${id} diterima. Lanjut PPT Pembahasan.`);
                setDetailId(null);
              } else if (target?.currentStage === 3) {
                const prevDok = target.dokumenPPT || [];
                const newFile = extra?.uploaded?.["PPT"];
                const dokumenPPT = newFile ? (prevDok.includes(newFile) ? prevDok : [newFile]) : (prevDok.length > 0 ? prevDok : []);
                
                if (user.role === "staff_mkt") {
                  updateAjuan(id, {
                    pendingKabag: true,
                    catatanKabagRevisi: undefined,
                    staffUploadInfo: {
                      by: user.name,
                      tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                      stage: 3,
                      catatan: extra?.catatan || "",
                      files: { PPT: dokumenPPT[dokumenPPT.length - 1] || "PPT_Pembahasan.pptx" },
                      targetDesc: "PPT Pembahasan Gedung"
                    },
                    catatanPPT: extra?.catatan || "",
                    dokumenPPT,
                    stageLog: [
                      ...(target.stageLog || []),
                      {
                        fromStage: 3,
                        toStage: 3,
                        date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                        movedBy: user.name,
                        note: `Staff MKT Gedung (${user.name}) mengunggah PPT Pembahasan & mengajukan ke Kepala Bagian MKT Gedung untuk review.`
                      }
                    ]
                  });
                  addNotif(`${id}: Staff MKT Gedung (${user.name}) mengunggah PPT Pembahasan & mengajukan review ke Kepala Bagian MKT Gedung.`, ["marketing", "staff_mkt"]);
                  showToast("PPT diajukan ke Kabag MKT Gedung untuk review.");
                  setDetailId(null);
                } else if (user.role === "manajer") {
                  const nextStage = target.jenis === "Penutupan" ? 5 : 4;
                  const targetDesc = target.jenis === "Penutupan" ? "Tahap 5 (Persetujuan Diren)" : "Tahap 4 (Negosiasi)";
                  moveStage(id, nextStage, `Manajer Marketing (${user.name}) mengunggah & menyetujui (ACC Langsung / Bypass) PPT Pembahasan — lanjut ke ${targetDesc}. ${extra?.catatan ? `Catatan: ${extra.catatan}` : ""}`, {
                    pendingMM: false,
                    pendingKabag: false,
                    catatanKabagRevisi: undefined,
                    catatanPPT: extra?.catatan || "",
                    catatanKabagKeMM: extra?.catatan || "",
                    dokumenPPT
                  });
                  addNotif(`${id}: PPT Pembahasan diunggah & di-ACC langsung oleh Manajer Marketing (${user.name}). Lanjut ke ${targetDesc}.`, ["marketing", "staff_mkt", "manajer", "cabang"]);
                  showToast(`PPT diunggah & di-ACC langsung oleh MM. Lanjut ke ${targetDesc}.`);
                  setDetailId(null);
                } else {
                  const catText = extra?.catatan?.trim() || "";
                  updateAjuan(id, {
                    pendingMM: true,
                    pendingKabag: false,
                    catatanKabagRevisi: undefined,
                    catatanPPT: catText,
                    catatanKabagKeMM: catText,
                    dokumenPPT,
                    stageLog: [
                      ...(target.stageLog || []),
                      {
                        fromStage: 3,
                        toStage: 3,
                        date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                        movedBy: `Kepala Bagian MKT Gedung (${user.name})`,
                        note: `Kepala Bagian MKT Gedung (${user.name}) mengunggah PPT Pembahasan & mengajukan ke Manajer Marketing (MM). ${catText ? `Catatan: ${catText}` : ""}`
                      }
                    ]
                  });
                  addNotif(`${id}: PPT Pembahasan selesai diajukan oleh Kepala Bagian MKT Gedung (${user.name}). Menunggu keputusan MM.`, ["manajer", "marketing", "staff_mkt"]);
                  showToast("PPT selesai diajukan ke MM.");
                  setDetailId(null);
                }
              }
            } else if (type === "accKabag") {
              const target = ajuanList.find((x) => x.id === id);
              if (target) {
                const isMM = user.role === "manajer";
                const actorName = isMM ? `Manajer Marketing (${user.name}) [Wewenang MM / Bypass]` : `Kepala Bagian MKT Gedung (${user.name})`;
                const catText = extra?.catatan?.trim() || "";

                if (target.currentStage === 3) {
                  if (isMM) {
                    const nextStage = target.jenis === "Penutupan" ? 5 : 4;
                    const targetDesc = target.jenis === "Penutupan" ? "Tahap 5 (Persetujuan Diren)" : "Tahap 4 (Negosiasi)";
                    moveStage(id, nextStage, `Manajer Marketing (${user.name}) menyetujui (ACC Langsung / Bypass) PPT Pembahasan & meneruskan ke ${targetDesc}. ${catText ? `Catatan: ${catText}` : ""}`, {
                      pendingKabag: false,
                      pendingMM: false,
                      catatanKabagRevisi: undefined,
                      catatanKabagKeMM: catText,
                      catatanPPT: catText || target.catatanPPT || ""
                    });
                    addNotif(`${id}: PPT Pembahasan di-ACC langsung oleh Manajer Marketing (${user.name}) dan lanjut ke ${targetDesc}.`, ["marketing", "staff_mkt", "manajer", "cabang"]);
                    showToast(`PPT di-ACC langsung oleh MM. Lanjut ke ${targetDesc}.`);
                    setDetailId(null);
                  } else {
                    updateAjuan(id, {
                      pendingKabag: false,
                      pendingMM: true,
                      catatanKabagRevisi: undefined,
                      catatanKabagKeMM: catText,
                      catatanPPT: target.catatanPPT || "",
                      stageLog: [
                        ...(target.stageLog || []),
                        {
                          fromStage: 3,
                          toStage: 3,
                          date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                          movedBy: actorName,
                          note: `Kepala Bagian MKT Gedung (${user.name}) menyetujui (ACC) PPT dari Staff MKT & meneruskan ke Manajer Marketing (MM). ${catText ? `Catatan: ${catText}` : ""}`
                        }
                      ]
                    });
                    addNotif(`${id}: PPT Pembahasan di-ACC oleh Kepala Bagian MKT Gedung (${user.name}) dan diteruskan ke Manajer Marketing (MM).`, ["manajer", "marketing", "staff_mkt"]);
                    showToast("PPT di-ACC & diteruskan ke MM.");
                    setDetailId(null);
                  }
                } else if (target.currentStage === 4 && !target.negosiasi?.suratPenugasanUploaded) {
                  const isNegoUlang = Boolean(
                    target.negosiasi?.alasanNegoUlangTerakhir ||
                    (target.negosiasi?.riwayat && target.negosiasi.riwayat.length > 0)
                  );
                  const updatedNego = {
                    ...(target.negosiasi || {}),
                    suratPenugasanUploaded: true,
                    hasilNegosiasiUploaded: false,
                    catatanNegoMkt: catText
                      ? `${target.negosiasi?.catatanNegoMkt ? target.negosiasi.catatanNegoMkt + "\n\n" : ""}${isMM ? "Tambahan MM: " : "Tambahan Kabag: "}${catText}`
                      : target.negosiasi?.catatanNegoMkt
                  };
                  updateAjuan(id, {
                    pendingKabag: false,
                    catatanKabagRevisi: undefined,
                    negosiasi: updatedNego,
                    stageLog: [
                      ...(target.stageLog || []),
                      {
                        fromStage: 4,
                        toStage: 4,
                        date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                        movedBy: actorName,
                        note: isNegoUlang
                          ? `${actorName} memverifikasi & menyetujui (ACC) instruksi Nego Ulang ke Cabang. ${catText ? `Catatan: ${catText}` : ""}`
                          : `${actorName} menyetujui (ACC) SPN & mengirimkannya ke Cabang. ${catText ? `Catatan: ${catText}` : ""}`
                      }
                    ]
                  });
                  const notifMsg = isNegoUlang
                    ? `${id}: Instruksi Nego Ulang telah diverifikasi & di-ACC oleh ${isMM ? "Manajer Marketing (MM)" : "Kabag MKT"} dan dikirim ke Cabang.`
                    : `${id}: Surat Penugasan Negosiasi (SPN) telah di-ACC oleh ${isMM ? "Manajer Marketing (MM)" : "Kabag MKT"} dan dikirim ke Cabang.`;
                  addNotif(notifMsg, ["cabang", "marketing", "staff_mkt", "manajer"]);
                  showToast(isNegoUlang ? "Instruksi Nego Ulang di-ACC & dikirim ke Cabang." : "SPN di-ACC & dikirim ke Cabang.");
                  setDetailId(null);
                } else if (target.currentStage === 4 && target.negosiasi?.hasilNegosiasiUploaded) {
                  const isStaffNegoUlang = target.staffUploadInfo?.rekomendasi === "nego_ulang" || Boolean(target.staffUploadInfo?.rekomendasiNegoUlang);
                  if (isStaffNegoUlang) {
                    const rec = target.staffUploadInfo?.rekomendasiNegoUlang;
                    const riwayatLama = target.negosiasi?.riwayat || [];
                    const itemRiwayat: RiwayatNegoItem = {
                      id: `rn-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                      tgl: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                      hargaNegosiasi: target.negosiasi?.hargaNegosiasi,
                      kesepakatanPph: target.negosiasi?.kesepakatanPph,
                      kesepakatanPbb: target.negosiasi?.kesepakatanPbb,
                      kesepakatanNotaris: target.negosiasi?.kesepakatanNotaris,
                      masaSewaNego: target.negosiasi?.masaSewaNego,
                      tglAwalSewaSepakat: target.negosiasi?.tglAwalSewaSepakat,
                      tglAkhirSewaSepakat: target.negosiasi?.tglAkhirSewaSepakat,
                      targetNegoMin: target.negosiasi?.targetNegoMin,
                      targetNegoMax: target.negosiasi?.targetNegoMax,
                      targetPph: target.negosiasi?.targetPph,
                      targetPbb: target.negosiasi?.targetPbb,
                      targetNotaris: target.negosiasi?.targetNotaris,
                      alasanNegoUlang: rec?.alasan || target.staffUploadInfo?.catatan || "Negosiasi ulang",
                      dimintaOleh: `${isMM ? "Manajer Marketing" : "Kabag MKT"} (${user.name})`,
                      negoNama: rec?.negoNama || target.negosiasi?.negoNama,
                      negoJabatan: rec?.negoJabatan || target.negosiasi?.negoJabatan,
                    };

                    const updatedNego = {
                      ...target.negosiasi,
                      negoOleh: (rec?.negoOleh || target.negosiasi?.negoOleh) as "Pusat" | "Cabang",
                      negoJabatan: rec?.negoJabatan || target.negosiasi?.negoJabatan,
                      negoNama: rec?.negoNama || target.negosiasi?.negoNama,
                      negosiator: rec?.negoNama || target.negosiasi?.negosiator,
                      negoKontak: rec?.negoKontak ?? target.negosiasi?.negoKontak,
                      suratPenugasanUploaded: true,
                      hasilNegosiasiUploaded: false,
                      alasanNegoUlangTerakhir: rec?.alasan || target.staffUploadInfo?.catatan,
                      catatanNegoMkt: catText
                        ? `${(rec?.alasan || target.staffUploadInfo?.catatan || "").trim() ? (rec?.alasan || target.staffUploadInfo?.catatan || "").trim() + "\n\n" : ""}${isMM ? "Tambahan MM: " : "Tambahan Kabag: "}${catText.trim()}`
                        : rec?.alasan || target.staffUploadInfo?.catatan,
                      riwayat: [...riwayatLama, itemRiwayat],
                      targetNegoMin: rec?.minNegoNum ?? target.negosiasi?.targetNegoMin,
                      targetNegoMax: rec?.maxNegoNum ?? target.negosiasi?.targetNegoMax,
                      targetPph: (rec?.targetPph ?? target.negosiasi?.targetPph) as "Pemilik" | "GO" | "Dibagi Dua" | undefined,
                      targetPbb: (rec?.targetPbb ?? target.negosiasi?.targetPbb) as "Pemilik" | "GO" | "Dibagi Dua" | undefined,
                      targetNotaris: (rec?.targetNotaris ?? target.negosiasi?.targetNotaris) as "Pemilik" | "GO" | "Dibagi Dua" | undefined,
                    };

                    const hasNewSPN = rec?.spnFiles && rec.spnFiles.length > 0;
                    const newDokTahap = {
                      ...(target.dokumenTahap || {}),
                      ...(hasNewSPN ? { SPN: rec.spnFiles } : {})
                    };

                    updateAjuan(id, {
                      pendingKabag: false,
                      catatanKabagRevisi: undefined,
                      negosiasi: updatedNego,
                      dokumenTahap: newDokTahap,
                      stageLog: [
                        ...(target.stageLog || []),
                        {
                          fromStage: 4,
                          toStage: 4,
                          date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                          movedBy: actorName,
                          note: `${actorName} menyetujui (ACC) rekomendasi Nego Ulang dari Staff MKT & mengirimkan perintah nego ulang ke Cabang. ${catText ? `Catatan: ${catText}` : ""}`
                        }
                      ]
                    });

                    addNotif(`${id}: Instruksi Nego Ulang telah disetujui oleh ${isMM ? "Manajer Marketing (MM)" : "Kabag MKT"} dan dikirimkan ke Cabang.`, ["cabang", "marketing", "staff_mkt", "manajer"]);
                    showToast("Instruksi Nego Ulang di-ACC & dikirim ke Cabang.");
                    setDetailId(null);
                  } else {
                    moveStage(id, 5, `${actorName} menyetujui (ACC) hasil negosiasi sewa dari Staff MKT & meneruskan ke Tahap 5 (Persetujuan Diren). ${catText ? `Catatan: ${catText}` : ""}`, {
                      pendingKabag: false,
                      catatanKabagRevisi: undefined,
                      catatanHasilNegoMkt: catText || undefined
                    });
                    addNotif(`${id}: Hasil negosiasi di-ACC oleh ${isMM ? "Manajer Marketing (MM)" : "Kabag MKT"} & diteruskan ke Tahap 5 (Persetujuan Diren).`, ["marketing", "staff_mkt", "cabang", "manajer"]);
                    showToast("Hasil negosiasi di-ACC & lanjut ke Persetujuan Diren.");
                    setDetailId(null);
                  }
                } else if (target.currentStage === 6) {
                  moveStage(id, 7, `${actorName} menyetujui (ACC) dokumen Tahap 6 dari Staff MKT & meneruskan ke Tahap 7 (Draft Akta). ${catText ? `Catatan: ${catText}` : ""}`, {
                    pendingKabag: false,
                    catatanKabagRevisi: undefined
                  });
                  addNotif(`${id}: Dokumen Tahap 6 di-ACC oleh ${isMM ? "Manajer Marketing (MM)" : "Kabag MKT"} & lanjut ke Tahap 7 (Draft Akta).`, ["cabang", "marketing", "staff_mkt", "manajer"]);
                  showToast("Dokumen Tahap 6 di-ACC & lanjut ke Tahap 7.");
                  setDetailId(null);
                } else if (target.currentStage === 7) {
                  updateAjuan(id, {
                    pendingKabag: false,
                    catatanKabagRevisi: undefined,
                    draftAktaMktUploaded: true,
                    draftAktaCabangUploaded: false,
                    stageLog: [
                      ...(target.stageLog || []),
                      {
                        fromStage: 7,
                        toStage: 7,
                        date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                        movedBy: actorName,
                        note: `${actorName} menyetujui (ACC) Draft Akta & mengirimkannya ke Cabang. ${catText ? `Catatan: ${catText}` : ""}`
                      }
                    ]
                  });
                  addNotif(`${id}: Draft Akta telah di-ACC oleh ${isMM ? "Manajer Marketing (MM)" : "Kabag MKT"} dan dikirimkan ke Cabang.`, ["cabang", "marketing", "staff_mkt", "manajer"]);
                  showToast("Draft Akta di-ACC & dikirim ke Cabang.");
                  setDetailId(null);
                } else if (target.currentStage === 9) {
                  moveStage(id, 10, `${actorName} menyetujui (ACC) Bukti Bayar & menyelesaikan pembayaran sewa gedung. ${catText ? `Catatan: ${catText}` : ""}`, {
                    pendingKabag: false,
                    catatanKabagRevisi: undefined
                  });
                  addNotif(`${id}: Bukti Bayar disetujui oleh ${isMM ? "Manajer Marketing (MM)" : "Kabag MKT"}, proses sewa gedung tuntas.`, ["cabang", "marketing", "staff_mkt", "manajer"]);
                  showToast("Pembayaran disetujui. Pengajuan tuntas.");
                  setDetailId(null);
                }
              }
            } else if (type === "mintaRevisiKabag" || type === "revisiKabag") {
              const target = ajuanList.find((x) => x.id === id);
              if (target) {
                const reason = (extra?.catatan || extra?.reason || "").trim() || "Mohon periksa kembali kelengkapan dan format dokumen.";
                updateAjuan(id, {
                  pendingKabag: false,
                  catatanKabagRevisi: reason,
                  catatanPengembalian: reason,
                  stageLog: [
                    ...(target.stageLog || []),
                    {
                      fromStage: target.currentStage,
                      toStage: target.currentStage,
                      date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
                      movedBy: `Kepala Bagian MKT (${user.name})`,
                      note: `Kepala Bagian MKT meminta revisi kepada Staff MKT. Alasan: "${reason}"`
                    }
                  ]
                });
                addNotif(`${id}: Kabag MKT meminta revisi berkas Tahap ${target.currentStage} kepada Staff MKT (${target.staffUploadInfo?.by || "Staff MKT"}). Alasan: "${reason}"`, ["staff_mkt", "marketing"]);
                showToast("Permintaan revisi dikirimkan ke Staff MKT.");
                setDetailId(null);
              }
            } else if (type === "setujuiRevisi") {
              moveStage(id, 2, "Revisi disetujui — dikembalikan ke cabang.");
              updateAjuan(id, { revisiRequest: null });
              addNotif(`${id}: Permintaan revisi disetujui.`, ["cabang", "marketing", "manajer"]);
              showToast("Permintaan revisi disetujui.");
              setDetailId(null);
            } else if (type === "tolakRevisi") {
              updateAjuan(id, { revisiRequest: null });
              addNotif(`${id}: Permintaan revisi ditolak.`, ["cabang", "marketing"]);
              showToast("Permintaan revisi ditolak.");
            } else if (type === "updateAjuan") {
              updateAjuan(id, extra);
            } else {
              setActionModal({ ajuanId: id, type });
            }
          }}
          onRevisi={(id, teks) => {
            const today = new Date().toISOString().slice(0, 10);
            updateAjuan(id, { revisiRequest: { teks, tgl: today, by: user.name } });
            addNotif(`${id}: Cabang mengajukan permintaan revisi — "${teks}"`, ["marketing", "manajer"]);
            showToast("Permintaan revisi dikirim.");
          }}
          onAccTolakMM={(type, a, ctt) => {
            if (type === "acc") {
              const pptFile = (a.dokumenPPT && a.dokumenPPT.length > 0 ? a.dokumenPPT[a.dokumenPPT.length - 1] : a.dokumenTahap?.["PPT"]) || `PPT_Pembahasan_${a.id}.pptx`;
              const newLampiran = { ...(a.dokumenLampiran || {}) };
              if (pptFile) newLampiran["PPT Pembahasan"] = pptFile;
              const newDokTahap = { ...(a.dokumenTahap || {}) };
              if (pptFile) newDokTahap["PPT"] = pptFile;

              const nextStage = a.jenis === "Penutupan" ? 5 : 4;
              const note = a.jenis === "Penutupan"
                ? `MM ACC — lanjut ke Tahap 5 (Persetujuan Diren). ${ctt ? `Catatan: ${ctt}` : ""}`
                : `MM ACC — lanjut ke Negosiasi. ${ctt ? `Catatan: ${ctt}` : ""}`;

              moveStage(a.id, nextStage, note);
              updateAjuan(a.id, { pendingMM: false, dokumenLampiran: newLampiran, dokumenTahap: newDokTahap });
              addNotif(`Pengajuan ${a.id} (${a.gedung}) telah DI-ACC oleh Manajer Marketing (MM). PPT Pembahasan telah dimasukkan ke dokumen lampiran.`, ["marketing", "cabang", "manajer"]);
              showToast(`${a.id} di-ACC MM.`);
              setDetailId(null);
            } else if (type === "tolak") {
              rejectAjuan(a.id, `Ditolak MM. ${ctt || ""}`, { pendingMM: false });
              addNotif(`Pengajuan ${a.id} (${a.gedung}) DITOLAK oleh Manajer Marketing (MM).`, ["marketing", "cabang", "manajer"]);
              showToast(`${a.id} ditolak MM.`);
              setDetailId(null);
            } else if (type === "kembalikan") {
              moveStage(a.id, 3, `Dikembalikan oleh MM untuk revisi PPT Pembahasan. Alasan: ${ctt || ""}`);
              updateAjuan(a.id, { pendingMM: false });
              addNotif(`Pengajuan ${a.id} (${a.gedung}) dikembalikan oleh MM untuk revisi PPT Pembahasan. Alasan: "${ctt || ""}"`, ["marketing", "cabang", "manajer"]);
              showToast(`${a.id} dikembalikan ke PPT Pembahasan.`);
              setDetailId(null);
            }
          }}
          onBatalAjuan={(id, alasan) => {
            const today = new Date().toISOString().slice(0, 10);
            const target = ajuanList.find((a) => a.id === id);
            if (!target) return;

            const oldStage = target.currentStage;
            updateAjuan(id, {
              currentStage: 1,
              prevStageBeforeBatal: oldStage,
              pembatalan: {
                status: "pending",
                alasan,
                diajukanOleh: `${user.name} (${user.role.toUpperCase()})`,
                tglPengajuan: today
              },
              stageLog: [
                ...(target.stageLog || []),
                {
                  fromStage: oldStage,
                  toStage: 1,
                  date: today,
                  movedBy: `${user.name} (${user.role.toUpperCase()})`,
                  note: `Cabang mengajukan permohonan pembatalan. Tahap dipindahkan ke Tahap Pengajuan Cabang (Tahap 1). Alasan: "${alasan}".`
                }
              ]
            });
            addNotif(
              `Permohonan Pembatalan: Cabang mengajukan pembatalan ${id} (${target.gedung}). Alasan: "${alasan}". Memerlukan ACC dari MKT / MM.`,
              ["marketing", "manajer"]
            );
            showToast("Permohonan pembatalan terkirim ke Marketing & MM.");
          }}
          onAccTolakBatal={(id, decision, approverName) => {
            const today = new Date().toISOString().slice(0, 10);
            const target = ajuanList.find((a) => a.id === id);
            if (!target) return;

            if (decision === "acc") {
              updateAjuan(id, {
                batal: true,
                pembatalan: {
                  ...(target.pembatalan || { alasan: "Pembatalan disetujui", diajukanOleh: "Cabang", tglPengajuan: today }),
                  status: "disetujui",
                  disetujuiOleh: approverName,
                  tglPersetujuan: today
                },
                stageLog: [
                  ...(target.stageLog || []),
                  {
                    fromStage: target.currentStage || 1,
                    toStage: target.currentStage || 1,
                    date: today,
                    movedBy: approverName,
                    note: `Pembatalan pengajuan DISETUJUI oleh ${approverName}. Status pengajuan resmi: BATAL.`
                  }
                ]
              });
              addNotif(
                `Pembatalan Pengajuan ${id} (${target.gedung}) telah DI-ACC oleh ${approverName}.`,
                ["cabang", "marketing", "manajer"]
              );
              showToast(`Pembatalan ${id} telah disetujui.`);
            } else {
              const restoredStage = target.prevStageBeforeBatal || 1;
              updateAjuan(id, {
                currentStage: restoredStage,
                pembatalan: {
                  ...(target.pembatalan || { alasan: "Pembatalan", diajukanOleh: "Cabang", tglPengajuan: today }),
                  status: "ditolak",
                  disetujuiOleh: approverName,
                  tglPersetujuan: today
                },
                stageLog: [
                  ...(target.stageLog || []),
                  {
                    fromStage: target.currentStage || 1,
                    toStage: restoredStage,
                    date: today,
                    movedBy: approverName,
                    note: `Permohonan pembatalan DITOLAK oleh ${approverName}. Pengajuan dilanjutkan kembali ke Tahap ${restoredStage}.`
                  }
                ]
              });
              addNotif(
                `Permohonan pembatalan ${id} (${target.gedung}) DITOLAK oleh ${approverName}. Pengajuan dilanjutkan kembali ke Tahap ${restoredStage}.`,
                ["cabang"]
              );
              showToast(`Permohonan pembatalan ${id} ditolak.`);
            }
          }}
        />
      )}

      {g01AjuanId && (
        <G01Modal
          ajuan={ajuanList.find((a) => a.id === g01AjuanId) || {}}
          onClose={() => setG01AjuanId(null)}
        />
      )}

      {/* Select submission type or new submission form */}
      {newAjuanOpen && !newAjuanJenis && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">Pilih Jenis Pengajuan</h3>
            <p className="text-xs text-slate-500 mb-4">
              Pilih kategori pengajuan gedung yang ingin diajukan
            </p>

            <div className="grid grid-cols-2 gap-3">
              {["Perpanjangan", "Penutupan", "Perpindahan", "Pembukaan Baru"]
                .filter((j) => !(prefillGedung && j === "Pembukaan Baru"))
                .map((j) => (
                  <button
                    key={j}
                    onClick={() => setNewAjuanJenis(j as any)}
                    className="p-4 border border-slate-200 hover:border-orange-400 hover:bg-orange-50/50 rounded-2xl text-left transition-all font-bold text-xs text-slate-800 cursor-pointer"
                  >
                    {j}
                  </button>
                ))}
            </div>

            <button
              onClick={() => setNewAjuanOpen(false)}
              className="mt-5 w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {newAjuanOpen && newAjuanJenis && (
        <NewAjuanForm
          jenis={newAjuanJenis}
          prefill={prefillGedung}
          existingAjuan={lengkapiAjuan || resubmitFrom}
          isResubmit={!!resubmitFrom}
          onClose={() => {
            setNewAjuanOpen(false);
            setNewAjuanJenis(null);
            setPrefillGedung(null);
            setLengkapiAjuan(null);
            setResubmitFrom(null);
          }}
          onLihatProfil={prefillGedung?.id ? () => setGedungProfilId(prefillGedung.id) : undefined}
          onAddKomentar={(teks) => {
            const target = lengkapiAjuan || resubmitFrom;
            if (target) {
              addKomentar(target.id, teks);
            }
          }}
          onSubmit={(data) => {
            const realtimeNow = getRealtimeDate();
            if (lengkapiAjuan) {
              const isPenutupan = (lengkapiAjuan.jenis || newAjuanJenis) === "Penutupan";
              const lData = data.lampiran || lengkapiAjuan.lampiran || { g01: true };
              const isLengkap = isPenutupan
                ? !!(lData.g01 && lData.g02 && lData.g03a)
                : !!(lData.g01 && lData.g02 && lData.g03a && lData.g03b);
              const shouldMoveTo2 = !data.isDraft && lengkapiAjuan.currentStage === 1 && isLengkap;
              const nextStage = shouldMoveTo2 ? 2 : lengkapiAjuan.currentStage;

              const newLog = shouldMoveTo2
                ? [
                    ...(lengkapiAjuan.stageLog || []),
                    {
                      fromStage: 1,
                      toStage: 2,
                      date: realtimeNow,
                      movedBy: user.name,
                      note: isPenutupan
                        ? "Lampiran dokumen pengajuan penutupan lengkap (G01, G02, G03A) — dikirim ke Marketing (Tahap 2)."
                        : "Lampiran dokumen pengajuan lengkap — dikirim ke Marketing (Tahap 2)."
                    }
                  ]
                : lengkapiAjuan.stageLog;

              updateAjuan(lengkapiAjuan.id, {
                ...data,
                lampiran: lData,
                dokumenLampiran: data.dokumenLampiran || lengkapiAjuan.dokumenLampiran || {},
                currentStage: nextStage,
                stageLog: newLog
              });

              if (data.isDraft) {
                showToast(`Draft ajuan ${lengkapiAjuan.id} berhasil disimpan.`);
              } else if (shouldMoveTo2) {
                showToast(`Pengajuan ${lengkapiAjuan.id} dokumen lengkap dan dikirim ke Marketing (Tahap 2).`);
                addNotif(
                  `${lengkapiAjuan.id}: Lampiran dokumen pengajuan lengkap — dikirim ke Marketing.`,
                  ["marketing", "manajer"]
                );
              } else {
                showToast(
                  isPenutupan
                    ? `Data ajuan ${lengkapiAjuan.id} berhasil diperbarui (Masih di Tahap 1, lengkapi Surat Pengajuan, Data Pendukung, dan Akta Sewa Sebelumnya).`
                    : `Data ajuan ${lengkapiAjuan.id} berhasil diperbarui (Masih di Tahap 1, perlu dokumen lampiran lengkap).`
                );
              }
            } else {
              const newId = "AJ-" + (1000 + ajuanList.length + 1);
              const tglBuat = realtimeNow;
              const isPenutupan = newAjuanJenis === "Penutupan";
              const lampiranData = {
                g01: true,
                g02: !!data.lampiran?.g02,
                g03a: !!data.lampiran?.g03a,
                g03b: isPenutupan ? false : !!data.lampiran?.g03b,
                g03c: isPenutupan ? false : !!data.lampiran?.g03c
              };
              const isLengkap = isPenutupan
                ? !!(lampiranData.g01 && lampiranData.g02 && lampiranData.g03a)
                : !!(lampiranData.g01 && lampiranData.g02 && lampiranData.g03a && lampiranData.g03b);
              const initStage = (!data.isDraft && isLengkap) ? 2 : 1;

              setAjuanList((prev) => [
                ...prev,
                {
                  id: newId,
                  jenis: newAjuanJenis,
                  tglAjuan: tglBuat,
                  gedungId: prefillGedung?.id || null,
                  cabang: prefillGedung?.cabang || user.name,
                  kota: prefillGedung?.kota || "-",
                  sekretariat: prefillGedung?.sekretariat || "-",
                  gedung: data.namaGedungSuperapps || prefillGedung?.gedung || "(Gedung Baru)",
                  tglAwalSewa: prefillGedung?.tglAwal || null,
                  tglAkhirSewa: prefillGedung?.tglAkhir || null,
                  ruangan: prefillGedung?.ruangan || null,
                  kapasitas: prefillGedung?.kapasitas || null,
                  okupansi: prefillGedung?.okupansi || null,
                  siswaPtmnb: prefillGedung?.siswaPtmnb || null,
                  negosiasi: null,
                  konfirmasiFinal: null,
                  pendingMM: false,
                  ditolak: false,
                  ajuanAsal: resubmitFrom ? resubmitFrom.id : undefined,
                  ...data,
                  lampiran: lampiranData,
                  dokumenLampiran: data.dokumenLampiran || {},
                  stageLog: [
                    {
                      fromStage: 1,
                      toStage: initStage,
                      date: tglBuat,
                      movedBy: user.name,
                      note: data.isDraft
                        ? "Draft pengajuan disimpan di Tahap 1 (Belum dikirim ke Marketing)."
                        : isLengkap
                        ? (isPenutupan
                            ? "Lampiran dokumen penutupan lengkap (G01, G02, G03A) — langsung masuk Tahap 2 untuk Kebutuhan Marketing."
                            : "Lampiran dokumen lengkap — langsung masuk Tahap 2 untuk Kebutuhan Marketing.")
                        : "Pengajuan dibuat di Tahap 1 (Draft / Kelengkapan Dokumen). Menunggu kelengkapan dokumen lampiran."
                    }
                  ],
                  currentStage: initStage,
                  komentar: []
                }
              ]);

              if (data.isDraft) {
                showToast(`Draft ajuan baru ${newId} berhasil disimpan di Tahap 1.`);
              } else if (isLengkap) {
                showToast(`Pengajuan ${newId} lengkap dan masuk ke Tahap 2 (Marketing).`);
                addNotif(
                  `${newId}: Pengajuan ${newAjuanJenis} baru dari Cabang ${prefillGedung?.cabang || user.name} lengkap (${isPenutupan ? "G01–G03A" : "G01–G03B"}) — masuk ke Marketing.`,
                  ["marketing", "manajer"]
                );
              } else {
                showToast(
                  isPenutupan
                    ? `Pengajuan ${newId} disimpan di Tahap 1. Lengkapi G01, G02, dan G03A agar maju ke Tahap 2.`
                    : `Pengajuan ${newId} disimpan di Tahap 1. Lengkapi G01, G02, G03A, G03B agar maju ke Tahap 2.`
                );
                addNotif(
                  `${newId}: Pengajuan ${newAjuanJenis} baru dari Cabang ${prefillGedung?.cabang || user.name} (Tahap 1 — Kelengkapan Dokumen).`,
                  ["marketing", "manajer"]
                );
              }
            }

            setNewAjuanOpen(false);
            setNewAjuanJenis(null);
            setPrefillGedung(null);
            setLengkapiAjuan(null);
            setResubmitFrom(null);
          }}
        />
      )}

      {gedungProfilId && (
        <GedungProfilModal
          building={ALL_BUILDINGS.find((b) => b.id === gedungProfilId)!}
          ajuanList={ajuanList}
          onClose={() => setGedungProfilId(null)}
          onDetailAjuan={(id) => {
            setGedungProfilId(null);
            setDetailId(id);
          }}
        />
      )}

      {konfirmasiOpen && (
        <KonfirmasiFinalForm
          ajuan={ajuanList.find((a) => a.id === konfirmasiOpen)!}
          onClose={() => setKonfirmasiOpen(null)}
          onSubmit={(data) => {
            const a = ajuanList.find((x) => x.id === konfirmasiOpen);
            if (a) {
              moveStage(konfirmasiOpen, a.currentStage + 1, "Konfirmasi final diisi oleh cabang.");
              updateAjuan(konfirmasiOpen, { konfirmasiFinal: data });
            }
            showToast(`Konfirmasi final ${konfirmasiOpen} terkirim.`);
            setKonfirmasiOpen(null);
          }}
        />
      )}

      {actionModal && (
        <ActionModal
          ajuan={ajuanList.find((a) => a.id === actionModal.ajuanId)}
          type={actionModal.type}
          role={role}
          onClose={() => setActionModal(null)}
          onSubmit={({ action, toStage, note, gantiPetugasNego, targets }) => {
            const formattedNote =
              action === "kembalikan"
                ? note
                  ? `Pengajuan dikembalikan ke Tahap ${toStage}. Alasan: ${note}`
                  : `Pengajuan dikembalikan ke Tahap ${toStage}.`
                : note || `Ajuan dilanjutkan ke Tahap ${toStage}.`;
            const extraPatch: any = {
              catatanPengembalian: action === "kembalikan" ? note || formattedNote : undefined
            };
            if (action === "kembalikan" && toStage === 4) {
              const target = ajuanList.find((a) => a.id === actionModal.ajuanId);
              if (target?.negosiasi) {
                extraPatch.negosiasi = {
                  ...target.negosiasi,
                  suratPenugasanUploaded: !gantiPetugasNego,
                  hasilNegosiasiUploaded: false,
                  alasanNegoUlangTerakhir: note || formattedNote,
                  ...(targets ? targets : {})
                };
              }
            }
            moveStage(actionModal.ajuanId, toStage, formattedNote, extraPatch);
            updateAjuan(actionModal.ajuanId, { pendingDiren: false, pendingMM: false });
            addNotif(
              action === "lanjutkan"
                ? `${actionModal.ajuanId}: Ajuan dilanjutkan ke Tahap ${toStage}.`
                : `${actionModal.ajuanId}: Ajuan dikembalikan ke Tahap ${toStage}. ${note ? `Alasan: ${note}` : ""}`,
              ["marketing", "staff_mkt", "cabang", "manajer"]
            );
            showToast(
              action === "lanjutkan"
                ? `Berhasil dilanjutkan ke Tahap ${toStage}`
                : `Dikembalikan ke Tahap ${toStage}`
            );
            setActionModal(null);
          }}
        />
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-xs font-bold px-5 py-3 rounded-2xl shadow-2xl z-50 animate-bounce">
          {toast}
        </div>
      )}
    </div>
  );
}
