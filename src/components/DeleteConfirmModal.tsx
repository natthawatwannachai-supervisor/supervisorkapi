import React from 'react';
import { Trash2, AlertTriangle, X, User, School, Calendar } from 'lucide-react';
import { SupervisionBooking } from '../types';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  booking: SupervisionBooking | null;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  booking,
  onClose,
  onConfirm,
  isDeleting = false,
}) => {
  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 z-10 animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Warning Icon */}
        <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4 shadow-sm">
          <Trash2 className="w-7 h-7" />
        </div>

        {/* Title */}
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 text-center mb-1">
          ยืนยันการลบข้อมูลการลงเวลา
        </h3>
        <p className="text-xs text-slate-500 text-center mb-5">
          คุณต้องการลบข้อมูลการลงเวลานิเทศของครูผู้สอนท่านนี้หรือไม่?
        </p>

        {/* Booking Details Card */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 mb-6 space-y-2 text-xs text-slate-700">
          <div className="flex items-center gap-2 font-bold text-slate-900 pb-2 border-b border-slate-200">
            <User className="w-4 h-4 text-orange-500 shrink-0" />
            <span>{booking.fullName}</span>
            <span className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
              {booking.sessionNumber || 'รอบนิเทศ'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <School className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{booking.schoolName}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>วันที่นัดหมาย: <strong>{booking.supervisionDate}</strong> ({booking.supervisionTime} น.)</span>
          </div>

          <div className="text-[11px] text-slate-500 pt-1">
            วิชา: {booking.subject} • {booking.topic}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            ยกเลิก
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-rose-600/20 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isDeleting ? 'กำลังลบ...' : 'ยืนยันการลบ'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
