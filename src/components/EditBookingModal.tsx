import React, { useState, useEffect } from 'react';
import { X, Save, Edit3, School, User, Calendar, Clock, BookOpen, Layers, Users, CheckCircle, Sparkles } from 'lucide-react';
import { SupervisionBooking } from '../types';

interface EditBookingModalProps {
  isOpen: boolean;
  booking: SupervisionBooking | null;
  onClose: () => void;
  onSave: (updatedBooking: SupervisionBooking) => void;
}

export const EditBookingModal: React.FC<EditBookingModalProps> = ({
  isOpen,
  booking,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<SupervisionBooking | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (booking) {
      setFormData({ ...booking });
    }
  }, [booking]);

  if (!isOpen || !formData) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      onSave(formData);
      setIsSaving(false);
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white/95 backdrop-blur-2xl rounded-3xl border border-white/80 shadow-2xl shadow-orange-950/20 overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/20 rounded-xl">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold">แก้ไขข้อมูลการลงเวลานิเทศ</h3>
              <p className="text-xs text-amber-100">
                ประทับเวลา: {formData.submittedAt || '-'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Session Number */}
            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                รอบการนิเทศ <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.sessionNumber}
                onChange={(e) => setFormData({ ...formData, sessionNumber: e.target.value as any })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-semibold focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
              >
                <option value="ครั้งที่ 1">การนิเทศ ครั้งที่ 1 (กัลยาณมิตร)</option>
                <option value="ครั้งที่ 2">การนิเทศ ครั้งที่ 2 (ร่วมพัฒนา)</option>
                <option value="ครั้งที่ 3">การนิเทศ ครั้งที่ 3 (พลังบวก)</option>
                <option value="ครั้งที่ 4">การนิเทศ ครั้งที่ 4 (พัฒนาต่อยอด)</option>
              </select>
            </div>

            {/* Teacher Name */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                ชื่อ-นามสกุล ครูผู้สอน <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
            </div>

            {/* School Name */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                ชื่อโรงเรียน <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <School className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={formData.schoolName}
                  onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                กลุ่มสาระการเรียนรู้ / รายวิชา <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
            </div>

            {/* Classroom */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                ระดับชั้นที่สอน <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={formData.classroom}
                  onChange={(e) => setFormData({ ...formData, classroom: e.target.value })}
                  placeholder="เช่น ป.4 หรือ ม.1"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
            </div>

            {/* Topic / Activity */}
            <div className="space-y-1 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700">
                เรื่อง / หัวข้อ / กิจกรรมที่สอน <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
              />
            </div>

            {/* Supervision Date */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                วันที่รับการนิเทศ <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="date"
                  required
                  value={formData.supervisionDate}
                  onChange={(e) => setFormData({ ...formData, supervisionDate: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
            </div>

            {/* Supervision Time */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                ช่วงเวลาที่นัดหมาย <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={formData.supervisionTime}
                  onChange={(e) => setFormData({ ...formData, supervisionTime: e.target.value })}
                  placeholder="เช่น 09:00 - 10:00 น."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
            </div>

            {/* Student Count */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                จำนวนนักเรียน (คน) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.studentCount}
                  onChange={(e) => setFormData({ ...formData, studentCount: e.target.value === '' ? '' : Number(e.target.value) })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
                />
              </div>
            </div>

            {/* Kapibarian Account Status */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                มี Account Kapibarian ของนักเรียนแล้วหรือยัง <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.hasKapibarianAccount}
                onChange={(e) => setFormData({ ...formData, hasKapibarianAccount: e.target.value as any })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-semibold focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
              >
                <option value="มี">มี Account แล้ว</option>
                <option value="ไม่มี">ยังไม่มี Account</option>
              </select>
            </div>

          </div>

          {/* Modal Actions */}
          <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-medium transition cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-sm font-bold shadow-md shadow-orange-500/25 flex items-center gap-2 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
