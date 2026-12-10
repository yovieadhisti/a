import React, { useState } from "react";
import { User } from "../types";
import { USERS } from "../data/initialAjuan";

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const user = USERS.find((u) => u.username === username && u.password === password);
    if (!user) {
      setError("Username atau password salah. (Atau gunakan login cepat di bawah)");
      return;
    }
    onLogin(user);
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 via-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20 mb-3">
            <span className="text-white font-extrabold text-2xl font-serif">G</span>
          </div>
          <h1 className="font-extrabold text-slate-900 text-xl tracking-tight">Ganesha Operation</h1>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">
            Sistem Informasi Manajemen — SELMA EWS Gedung
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-400" />
          <div className="px-8 py-8">
            <h2 className="text-lg font-bold text-slate-800 mb-1">Masuk ke Sistem</h2>
            <p className="text-xs text-slate-500 mb-6">
              Masukkan kredensial akun SELMA Ganesha Operation Anda
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Username / ID User
                </label>
                <input
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                  }}
                  placeholder="Username (mis. cabang, mkt, mm)"
                  autoFocus
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-orange-400 bg-slate-50/50 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="••••••••"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-orange-400 bg-slate-50/50 transition"
                />
              </div>

              {error && <p className="text-xs text-red-600 font-bold">{error}</p>}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 transition-all cursor-pointer"
              >
                Masuk ke SELMA
              </button>
            </form>

            {/* Quick Test Logins */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">
                Atau Masuk Cepat Sebagai Role (Uji Coba)
              </div>
              <div className="space-y-2">
                {USERS.map((u) => (
                  <button
                    key={u.username}
                    onClick={() => onLogin(u)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/50 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="font-bold text-slate-800 text-xs group-hover:text-orange-900">
                        {u.name}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {u.unit} · Username: <span className="font-mono font-semibold">{u.username}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 group-hover:bg-orange-200 text-slate-700 group-hover:text-orange-900">
                      Masuk
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-400 mt-6">
          © 2026 Ganesha Operation · SELMA (Sistem Informasi Manajemen Akademik & Operational)
        </p>
      </div>
    </div>
  );
};
