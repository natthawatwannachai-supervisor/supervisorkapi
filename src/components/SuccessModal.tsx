import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, Calendar, Clock, School, User, ArrowRight } from 'lucide-react';
import { SupervisionBooking } from '../types';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingData?: SupervisionBooking | null;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({ isOpen, onClose, bookingData }) => {
  const [countdown, setCountdown] = useState(3.5);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(3.5);
      return;
    }

    const startTime = Date.now();
    const duration = 3500; // 3.5 seconds

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, (duration - elapsed) / 1000);
      setCountdown(Number(remaining.toFixed(1)));

      if (elapsed >= duration) {
        clearInterval(interval);
        onClose();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-md transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Glassmorphism Modal Card */}
      <div className="relative w-full max-w-lg rounded-3xl bg-white/90 backdrop-blur-2xl border border-white/80 p-6 sm:p-8 shadow-2xl shadow-orange-950/20 text-center animate-in zoom-in-95 duration-300 z-10 overflow-hidden">
        
        {/* Top Glow & Decorative Orbs */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-gradient-to-br from-[#FFD166] to-[#F97316] rounded-full blur-3xl opacity-35 pointer-events-none" />
        
        {/* Success Icon */}
        <div className="relative mx-auto w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#FFD166] via-[#F97316] to-[#EA580C] p-1 shadow-lg shadow-orange-500/30 flex items-center justify-center mb-5 animate-bounce duration-1000">
          <div className="w-full h-full rounded-xl bg-white/95 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
        </div>

        {/* Exact Requested Message */}
        <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2 leading-tight">
          กรอกข้อมูลเสร็จสิ้นแล้ว แล้วพบกันครับ
        </h3>
        
        <p className="text-sm text-slate-600 mb-5">
          ระบบได้บันทึกเวลานัดหมายการนิเทศ Kapibarian (RL & CT) เข้าฐานข้อมูลเรียบร้อยแล้ว
        </p>

        {/* Summary Card if available */}
        {bookingData && (
          <div className="text-left rounded-2xl bg-white/70 backdrop-blur-sm border border-amber-200/60 p-4 mb-5 space-y-2 text-xs text-slate-700 shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-amber-200/40">
              <span className="font-semibold text-amber-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                {bookingData.sessionNumber || 'การนิเทศ'}
              </span>
              <span className="text-emerald-800 font-bold bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-0.5 rounded-full text-[10px]">
                บันทึกสำเร็จ
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="flex items-center gap-1.5 truncate">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate font-medium">{bookingData.fullName}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <School className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{bookingData.schoolName}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{bookingData.supervisionDate}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{bookingData.supervisionTime} น.</span>
              </div>
            </div>
          </div>
        )}

        {/* Progress Bar for Auto-close */}
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-5">
          <div 
            className="bg-gradient-to-r from-[#FFD166] to-[#F97316] h-full transition-all duration-100"
            style={{ width: `${(countdown / 3.5) * 100}%` }}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-gradient-to-r from-[#F97316] via-[#FB923C] to-[#F59E0B] hover:from-[#EA580C] hover:via-[#F97316] hover:to-[#D97706] text-white font-bold text-base shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 border border-white/20"
          >
            <span>ตกลง</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] text-slate-400 mt-3">
          กำลังกลับสู่หน้าแรกอัตโนมัติใน {countdown} วินาที...
        </p>

      </div>
    </div>
  );
};

