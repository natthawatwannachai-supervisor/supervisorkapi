import React, { useState } from 'react';
import { Lock, User, KeyRound, ShieldCheck, ArrowLeft, Sparkles, AlertCircle, LogIn } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onBackToHome: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToHome }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      // Credentials check: username : adminrlct password : adminadmin
      if (username.trim() === 'adminrlct' && password === 'adminadmin') {
        localStorage.setItem('kapibarian_admin_auth', 'true');
        localStorage.setItem('kapibarian_admin_login_time', new Date().toISOString());
        onLoginSuccess();
      } else {
        setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (กรุณาตรวจสอบ username และ password)');
        setIsLoading(false);
      }
    }, 400);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8 animate-in fade-in zoom-in-95 duration-300">
      <div className="w-full max-w-md">
        
        {/* Top Back Button */}
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-orange-600 mb-6 bg-white/60 hover:bg-white px-4 py-2 rounded-2xl border border-white/80 shadow-xs transition-all cursor-pointer backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับหน้าแรก</span>
        </button>

        {/* Login Card */}
        <div className="rounded-3xl bg-white/70 backdrop-blur-2xl border border-white/80 p-6 sm:p-8 shadow-2xl shadow-orange-950/10 relative overflow-hidden">
          {/* Decorative Corner Glow */}
          <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 opacity-20 blur-xl pointer-events-none" />

          {/* Card Header */}
          <div className="text-center space-y-3 mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 mx-auto flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
              <Lock className="w-8 h-8" />
            </div>
            
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-900 border border-amber-400/30 text-xs font-bold mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>ระบบบริหารจัดการแอดมิน</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                เข้าสู่ระบบผู้ดูแลระบบ
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                การนิเทศ ติดตาม RL & CT • สพป.สุโขทัย เขต 2
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5 animate-in slide-in-from-top-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Username */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                ชื่อผู้ใช้งาน (Username)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder=""
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/90 border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/20 text-slate-900 text-sm font-medium transition-all shadow-inner outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                รหัสผ่าน (Password)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder=""
                  autoComplete="current-password"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/90 border border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/20 text-slate-900 text-sm font-medium transition-all shadow-inner outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-500/30 hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>กำลังตรวจสอบ...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>เข้าสู่ระบบแอดมิน</span>
                </>
              )}
            </button>

          </form>

          {/* Credentials Helper Note */}
          <div className="mt-6 pt-4 border-t border-slate-200/80 text-center">
            <p className="text-[11px] text-slate-500">
              สำหรับผู้ดูแลระบบและศึกษานิเทศก์ S19
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
