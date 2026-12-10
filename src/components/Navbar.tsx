import React, { useState } from "react";
import { Menu, Bell, LogOut, Activity, Users, ChevronDown } from "lucide-react";
import { User, AppNotification } from "../types";
import { USERS } from "../data/initialAjuan";

interface NavbarProps {
  user: User;
  onLogout: () => void;
  onSwitchUser: (newUser: User) => void;
  onToggleSidebar: () => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onLogout,
  onSwitchUser,
  onToggleSidebar,
  notifications,
  onMarkAllRead
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  const visibleNotifs = (notifications || []).filter(
    (n) => !n.audience || n.audience.includes(user.role)
  );
  const unread = visibleNotifs.filter((n) => !n.read).length;

  return (
    <header className="h-12 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 relative z-20 shadow-2xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="text-slate-500 hover:text-slate-800 transition-colors p-1.5 rounded-lg hover:bg-slate-100"
          title="Toggle Navigation"
        >
          <Menu size={18} />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-red-600 via-orange-500 to-amber-500 flex items-center justify-center shadow-xs">
            <span className="text-white font-bold text-sm tracking-tight font-serif">G</span>
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-bold text-slate-800 leading-none">GANESHA OPERATION</div>
            <div className="text-[10px] text-slate-400 font-medium">Early Warning System Sewa Gedung</div>
          </div>
        </div>
      </div>

      {/* Right side controls */}
      <div className="flex items-center gap-3">
        {/* Role Quick Switcher (Convenient for testing all perspectives) */}
        <div className="relative">
          <button
            onClick={() => {
              setRoleSwitcherOpen((v) => !v);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
          >
            <Users size={13} className="text-slate-500" />
            <span className="capitalize">{user.unit}</span>
            <ChevronDown size={12} className="text-slate-400" />
          </button>

          {roleSwitcherOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setRoleSwitcherOpen(false)} />
              <div className="absolute right-0 top-9 bg-white border border-slate-200 rounded-xl shadow-xl w-60 z-30 p-2 space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2.5 py-1">
                  Ganti Role / Akses User
                </div>
                {USERS.map((u) => (
                  <button
                    key={u.username}
                    onClick={() => {
                      onSwitchUser(u);
                      setRoleSwitcherOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                      u.username === user.username
                        ? "bg-orange-50 text-orange-800 font-bold"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div>
                      <div>{u.name}</div>
                      <div className="text-[10px] text-slate-400">{u.unit}</div>
                    </div>
                    {u.username === user.username && (
                      <span className="w-2 h-2 rounded-full bg-orange-500" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
              setRoleSwitcherOpen(false);
            }}
            className="relative text-slate-500 hover:text-slate-800 transition-colors p-1.5 rounded-lg hover:bg-slate-100"
            title="Notifikasi"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] bg-red-500 rounded-full text-[9px] text-white font-extrabold flex items-center justify-center px-1 border-2 border-white">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-10 bg-white border border-slate-200 rounded-2xl shadow-2xl w-80 sm:w-96 z-30 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                    <Activity size={14} className="text-red-500" />
                    Notifikasi EWS
                  </span>
                  {unread > 0 && (
                    <button
                      onClick={onMarkAllRead}
                      className="text-[11px] text-orange-600 font-semibold hover:underline"
                    >
                      Tandai dibaca
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {visibleNotifs.length === 0 ? (
                    <div className="text-xs text-slate-400 text-center py-8">Belum ada notifikasi baru.</div>
                  ) : (
                    visibleNotifs.map((n, idx) => (
                      <div
                        key={`notif-${n.id}-${idx}`}
                        className={`p-3.5 transition-colors ${
                          n.read ? "bg-white" : "bg-orange-50/50 border-l-2 border-orange-500"
                        }`}
                      >
                        <div className="text-xs font-medium text-slate-800 leading-snug">{n.pesan}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{n.tgl}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile Avatar & Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
              setRoleSwitcherOpen(false);
            }}
            className="flex items-center gap-2.5 hover:bg-slate-50 rounded-lg p-1 transition-colors"
          >
            <div className="text-right hidden sm:block">
              <div className="text-[10px] text-slate-400 font-mono leading-none">{user.code}</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">{user.name}</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-400 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">
              {user.initial}
            </div>
          </button>

          {profileOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setProfileOpen(false)} />
              <div className="absolute right-0 top-11 bg-white border border-slate-200 rounded-2xl shadow-2xl w-64 z-30 overflow-hidden">
                <div className="bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 p-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center font-extrabold text-xl">
                      {user.initial}
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-bold text-sm truncate">{user.name}</div>
                      <div className="text-xs text-white/90 font-medium">{user.unit}</div>
                      <div className="text-[10px] text-white/70 font-mono mt-0.5">{user.code}</div>
                    </div>
                  </div>
                </div>

                <div className="p-2 space-y-1">
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} />
                    Keluar dari Sistem
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
