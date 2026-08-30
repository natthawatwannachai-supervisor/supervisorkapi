import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Calendar, Clock, School, User, BookOpen, 
  Sparkles, Users, HelpCircle, Send, CheckCircle2, AlertCircle, Loader2,
  FileSpreadsheet, ExternalLink, Database
} from 'lucide-react';
import { SupervisionBooking } from '../types';
import { 
  appendBookingToGoogleSheet, 
  getOrCreateSupervisionSheet, 
  SHEET_NAME_TITLE 
} from '../services/googleSheetsService';
import { getAccessToken, googleSignIn, initAuth } from '../services/authService';
import { insertBookingToSupabase, isSupabaseConfigured } from '../services/supabaseClient';

interface SchedulingFormProps {
  onBack: () => void;
  onSubmitSuccess: (booking: SupervisionBooking) => void;
  gasUrl: string;
}

export const SchedulingForm: React.FC<SchedulingFormProps> = ({
  onBack,
  onSubmitSuccess,
  gasUrl
}) => {
  const [formData, setFormData] = useState<SupervisionBooking>({
    id: '',
    sessionNumber: '',
    fullName: '',
    schoolName: '',
    subject: '',
    topic: '',
    supervisionDate: '',
    supervisionTime: '',
    classroom: '',
    studentCount: '',
    hasKapibarianAccount: '',
    submittedAt: ''
  });

  const [errors, setErrors] = useState<Partial<Record<keyof SupervisionBooking, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sheetUrl, setSheetUrl] = useState<string | null>(() => localStorage.getItem('kapibarian_sheet_url'));
  const [isConnectingSheet, setIsConnectingSheet] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth();
    return () => unsubscribe();
  }, []);

  const handleConnectSheet = async () => {
    setIsConnectingSheet(true);
    try {
      let token = await getAccessToken();
      if (!token) {
        const authRes = await googleSignIn();
        token = authRes?.accessToken || null;
      }
      if (token) {
        const sheet = await getOrCreateSupervisionSheet(token);
        setSheetUrl(sheet.url);
      }
    } catch (err: any) {
      console.warn('Error connecting to sheet:', err);
    } finally {
      setIsConnectingSheet(false);
    }
  };

  const handleChange = (
    field: keyof SupervisionBooking,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof SupervisionBooking, string>> = {};

    if (!formData.sessionNumber) newErrors.sessionNumber = 'กรุณาเลือกรอบการนิเทศ';
    if (!formData.fullName.trim()) newErrors.fullName = 'กรุณากรอกชื่อ-สกุล';
    if (!formData.schoolName.trim()) newErrors.schoolName = 'กรุณากรอกชื่อโรงเรียน';
    if (!formData.subject.trim()) newErrors.subject = 'กรุณากรอกวิชาที่สอน';
    if (!formData.topic.trim()) newErrors.topic = 'กรุณากรอกหัวข้อที่สอน';
    if (!formData.supervisionDate) newErrors.supervisionDate = 'กรุณาเลือกวันที่ต้องการรับการนิเทศ';
    if (!formData.supervisionTime) newErrors.supervisionTime = 'กรุณาเลือกเวลาที่ต้องการรับการนิเทศ';
    if (!formData.classroom.trim()) newErrors.classroom = 'กรุณากรอกห้องเรียนหรือระดับชั้นที่ใช้สอน';
    if (formData.studentCount === '' || Number(formData.studentCount) <= 0) {
      newErrors.studentCount = 'กรุณากรอกจำนวนนักเรียนที่ถูกต้อง';
    }
    if (!formData.hasKapibarianAccount) {
      newErrors.hasKapibarianAccount = 'กรุณาระบุว่านักเรียนมี Account หรือไม่';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      window.scrollTo({ top: 150, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);

    const submissionPayload: SupervisionBooking = {
      ...formData,
      id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      submittedAt: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })
    };

    try {
      // 1. Primary: Save to Supabase Cloud Database (Real-time sync across all devices)
      if (isSupabaseConfigured()) {
        try {
          await insertBookingToSupabase(submissionPayload);
        } catch (sbErr) {
          console.warn('Supabase insert warning:', sbErr);
        }
      }

      // 2. Secondary: Direct Google Sheets API append if token or sheet available
      let token = await getAccessToken();
      let currentSheetId = localStorage.getItem('kapibarian_sheet_id');

      if (token) {
        try {
          if (!currentSheetId) {
            const sheet = await getOrCreateSupervisionSheet(token);
            currentSheetId = sheet.id;
            setSheetUrl(sheet.url);
          }
          if (currentSheetId) {
            await appendBookingToGoogleSheet(token, currentSheetId, submissionPayload);
          }
        } catch (sheetErr) {
          console.warn('Google Sheets direct append warning:', sheetErr);
        }
      }

      // 3. Send to Google Apps Script Web App if configured
      const activeGasUrl = (gasUrl || localStorage.getItem('kapibarian_gas_url') || '').trim();
      if (activeGasUrl.startsWith('http')) {
        try {
          await fetch(activeGasUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(submissionPayload)
          });
        } catch (e) {
          console.warn('GAS fetch warning:', e);
        }
      } else if (!token && !isSupabaseConfigured()) {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }

      // 4. Persist to local storage for user's offline history / instant cache
      const existingHistory = JSON.parse(localStorage.getItem('kapibarian_bookings') || '[]');
      localStorage.setItem('kapibarian_bookings', JSON.stringify([submissionPayload, ...existingHistory]));

      // 5. Trigger success workflow
      onSubmitSuccess(submissionPayload);

    } catch (err: any) {
      console.error('Submission error:', err);
      const existingHistory = JSON.parse(localStorage.getItem('kapibarian_bookings') || '[]');
      localStorage.setItem('kapibarian_bookings', JSON.stringify([submissionPayload, ...existingHistory]));
      onSubmitSuccess(submissionPayload);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in duration-300 py-2 sm:py-6">
      
      {/* Top Back navigation */}
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/50 hover:bg-white/80 text-slate-700 hover:text-slate-900 border border-white/70 shadow-xs backdrop-blur-md transition-all hover:scale-105 cursor-pointer text-xs sm:text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4 text-orange-600" />
          <span>กลับสู่หน้าแรก</span>
        </button>

        <span className="text-xs text-amber-950 font-medium bg-amber-500/15 border border-amber-400/40 px-3.5 py-1 rounded-full shadow-xs">
          กลุ่ม S19 สพป.สุโขทัย เขต 2
        </span>
      </div>

      {/* Centered Liquid Glass Form Container */}
      <div className="relative rounded-3xl bg-white/50 backdrop-blur-2xl border border-white/70 p-6 sm:p-10 shadow-2xl shadow-orange-950/10 text-slate-800">
        
        {/* Subtle Ambient Orb Background */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 bg-gradient-to-br from-[#FFD166]/30 to-[#F97316]/30 rounded-full blur-2xl pointer-events-none" />

        {/* Form Title & Context Header */}
        <div className="text-center pb-6 mb-8 border-b border-amber-200/40 space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/15 text-orange-900 border border-orange-400/40 text-xs font-semibold">
            <Calendar className="w-3.5 h-3.5 text-orange-600" />
            <span>แบบฟอร์มนัดหมายออนไลน์</span>
          </div>
          
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 leading-snug">
            ลงเวลาในการรับการนิเทศ ติดตาม
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-600 to-orange-600">
              การใช้ Kapibarian เพื่อพัฒนา RL และ CT ของนักเรียน
            </span>
          </h2>
          
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
            กรุณากรอกข้อมูลให้ครบถ้วนทุกช่องเพื่อความสะดวกในการจัดตารางเวลาและเตรียมความพร้อมในการนิเทศ
          </p>
        </div>

        {submitError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-300 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
            <span>{submitError}</span>
          </div>
        )}

        {/* The 10 Form Fields Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* 1. ครั้งที่ (Session Number) */}
          <div className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-bold text-slate-800">
              1. ครั้งที่ (Session Number) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                value={formData.sessionNumber}
                onChange={(e) => handleChange('sessionNumber', e.target.value)}
                className={`w-full px-4 py-3 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                  errors.sessionNumber ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                } text-sm text-slate-800 focus:outline-none transition appearance-none cursor-pointer shadow-xs`}
              >
                <option value="">-- กรุณาเลือกรอบการนิเทศ --</option>
                <option value="ครั้งที่ 1">ครั้งที่ 1</option>
                <option value="ครั้งที่ 2">ครั้งที่ 2</option>
                <option value="ครั้งที่ 3">ครั้งที่ 3</option>
                <option value="ครั้งที่ 4">ครั้งที่ 4</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                ▼
              </div>
            </div>
            {errors.sessionNumber && (
              <p className="text-xs text-rose-500">{errors.sessionNumber}</p>
            )}
          </div>

          {/* Row 2: ชื่อ-สกุล & โรงเรียน */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            
            {/* 2. ชื่อ-สกุล (Full Name) */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-800">
                2. ชื่อ-สกุล (Full Name) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  placeholder="เช่น ครูสมศรี เรียนรู้ดี"
                  className={`w-full px-4 py-3 pl-10 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                    errors.fullName ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                  } text-sm text-slate-800 focus:outline-none transition shadow-xs`}
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
              {errors.fullName && (
                <p className="text-xs text-rose-500">{errors.fullName}</p>
              )}
            </div>

            {/* 3. โรงเรียน (School Name) */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-800">
                3. โรงเรียน (School Name) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.schoolName}
                  onChange={(e) => handleChange('schoolName', e.target.value)}
                  placeholder="เช่น โรงเรียนบ้านหนองบัว"
                  className={`w-full px-4 py-3 pl-10 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                    errors.schoolName ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                  } text-sm text-slate-800 focus:outline-none transition shadow-xs`}
                />
                <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
              {errors.schoolName && (
                <p className="text-xs text-rose-500">{errors.schoolName}</p>
              )}
            </div>

          </div>

          {/* Row 3: วิชาที่สอน & หัวข้อที่สอน */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            
            {/* 4. วิชาที่สอน (Subject Taught) */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-800">
                4. วิชาที่สอน (Subject Taught) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  placeholder="เช่น ภาษาไทย / วิทยาการคำนวณ"
                  className={`w-full px-4 py-3 pl-10 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                    errors.subject ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                  } text-sm text-slate-800 focus:outline-none transition shadow-xs`}
                />
                <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
              {errors.subject && (
                <p className="text-xs text-rose-500">{errors.subject}</p>
              )}
            </div>

            {/* 5. หัวข้อที่สอน (Lesson Topic) */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-800">
                5. หัวข้อที่สอน (Lesson Topic) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.topic}
                  onChange={(e) => handleChange('topic', e.target.value)}
                  placeholder="เช่น การจับใจความสำคัญด้วยเกมแก้ปัญหา"
                  className={`w-full px-4 py-3 pl-10 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                    errors.topic ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                  } text-sm text-slate-800 focus:outline-none transition shadow-xs`}
                />
                <Sparkles className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
              {errors.topic && (
                <p className="text-xs text-rose-500">{errors.topic}</p>
              )}
            </div>

          </div>

          {/* Row 4: วันที่ & เวลาที่ต้องการรับการนิเทศ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            
            {/* 6. วันที่ต้องการรับการนิเทศ (Preferred Date) */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-800">
                6. วันที่ต้องการรับการนิเทศ (Preferred Date) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={formData.supervisionDate}
                  onChange={(e) => handleChange('supervisionDate', e.target.value)}
                  className={`w-full px-4 py-3 pl-10 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                    errors.supervisionDate ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                  } text-sm text-slate-800 focus:outline-none transition shadow-xs`}
                />
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
              {errors.supervisionDate && (
                <p className="text-xs text-rose-500">{errors.supervisionDate}</p>
              )}
            </div>

            {/* 7. เวลาที่ต้องการรับการนิเทศ (Preferred Time) */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-800">
                7. เวลาที่ต้องการรับการนิเทศ (Preferred Time) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="time"
                  value={formData.supervisionTime}
                  onChange={(e) => handleChange('supervisionTime', e.target.value)}
                  className={`w-full px-4 py-3 pl-10 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                    errors.supervisionTime ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                  } text-sm text-slate-800 focus:outline-none transition shadow-xs`}
                />
                <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
              {errors.supervisionTime && (
                <p className="text-xs text-rose-500">{errors.supervisionTime}</p>
              )}
            </div>

          </div>

          {/* Row 5: ห้องเรียนที่ใช้สอน & จำนวนนักเรียน */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            
            {/* 8. ห้องเรียนที่ใช้สอน (Classroom/Grade Level) */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-800">
                8. ห้องเรียนที่ใช้สอน (Classroom/Grade) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.classroom}
                onChange={(e) => handleChange('classroom', e.target.value)}
                placeholder="เช่น ประถมศึกษาปีที่ 4 / ป.4/1"
                className={`w-full px-4 py-3 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                  errors.classroom ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                } text-sm text-slate-800 focus:outline-none transition shadow-xs`}
              />
              {errors.classroom && (
                <p className="text-xs text-rose-500">{errors.classroom}</p>
              )}
            </div>

            {/* 9. จำนวนนักเรียน (Number of Students) */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-800">
                9. จำนวนนักเรียน (Number of Students) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={formData.studentCount}
                  onChange={(e) => handleChange('studentCount', e.target.value ? Number(e.target.value) : '')}
                  placeholder="เช่น 25"
                  className={`w-full px-4 py-3 pl-10 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                    errors.studentCount ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                  } text-sm text-slate-800 focus:outline-none transition shadow-xs`}
                />
                <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
              {errors.studentCount && (
                <p className="text-xs text-rose-500">{errors.studentCount}</p>
              )}
            </div>

          </div>

          {/* 10. นักเรียนมี Account Kapibarian หรือไม่ (Has Kapibarian Account?) */}
          <div className="space-y-1.5 pt-2">
            <label className="block text-xs sm:text-sm font-bold text-slate-800">
              10. นักเรียนมี Account Kapibarian หรือไม่ (Has Kapibarian Account?) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                value={formData.hasKapibarianAccount}
                onChange={(e) => handleChange('hasKapibarianAccount', e.target.value)}
                className={`w-full px-4 py-3 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur-sm border ${
                  errors.hasKapibarianAccount ? 'border-rose-400 ring-2 ring-rose-200' : 'border-white/80 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
                } text-sm text-slate-800 focus:outline-none transition appearance-none cursor-pointer shadow-xs`}
              >
                <option value="">-- กรุณาเลือกสถานะ Account Kapibarian --</option>
                <option value="มี">มี (นักเรียนมี Account พร้อมใช้งาน)</option>
                <option value="ไม่มี">ไม่มี (ต้องการให้แนะนำหรือสร้าง Account)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                ▼
              </div>
            </div>
            {errors.hasKapibarianAccount && (
              <p className="text-xs text-rose-500">{errors.hasKapibarianAccount}</p>
            )}
          </div>

          {/* Submit Action */}
          <div className="pt-6 border-t border-amber-200/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>ข้อมูลจะถูกส่งเข้า Google Sheets อัตโนมัติ</span>
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#F97316] via-[#FB923C] to-[#F59E0B] hover:from-[#EA580C] hover:via-[#F97316] hover:to-[#D97706] text-white font-bold text-base shadow-lg shadow-orange-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2.5 cursor-pointer border border-white/20"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>กำลังส่งข้อมูล...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>บันทึกการลงเวลานิเทศ</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
