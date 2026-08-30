import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, ExternalLink, RefreshCw, Printer, Search, 
  Filter, Edit3, Trash2, ShieldCheck, LogOut, CheckCircle2, 
  Calendar, Clock, User, School, BookOpen, Layers, Users, 
  Sparkles, ArrowUpDown, Plus, AlertCircle, Database
} from 'lucide-react';
import { SupervisionBooking, MentorInfo } from '../types';
import { EditBookingModal } from './EditBookingModal';
import { PrintPdfModal } from './PrintPdfModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { GoogleSheetsManager } from './GoogleSheetsManager';
import { SupabaseManager } from './SupabaseManager';
import { 
  fetchBookingsFromAnySource, 
  overwriteAllBookingsInGoogleSheet,
  SheetInfo 
} from '../services/googleSheetsService';
import { 
  fetchBookingsFromSupabase, 
  updateBookingInSupabase, 
  deleteBookingFromSupabase, 
  subscribeToSupabaseBookings, 
  isSupabaseConfigured 
} from '../services/supabaseClient';

interface AdminDashboardProps {
  mentor: MentorInfo;
  onLogout: () => void;
  onNavigateToHome: () => void;
  onNavigateToForm: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  mentor,
  onLogout,
  onNavigateToHome,
  onNavigateToForm,
}) => {
  const [bookings, setBookings] = useState<SupervisionBooking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<SupervisionBooking[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSession, setSelectedSession] = useState<string>('all');
  const [selectedKapibarian, setSelectedKapibarian] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc'); // Real-time timestamp sort
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Modals
  const [editingBooking, setEditingBooking] = useState<SupervisionBooking | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isSheetsManagerOpen, setIsSheetsManagerOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(() => isSupabaseConfigured());

  // Delete Modal State
  const [bookingToDelete, setBookingToDelete] = useState<SupervisionBooking | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Google Sheet info from storage
  const [sheetUrl, setSheetUrl] = useState<string | null>(() => localStorage.getItem('kapibarian_sheet_url'));
  const [sheetId, setSheetId] = useState<string | null>(() => localStorage.getItem('kapibarian_sheet_id'));

  // Load Bookings from Supabase (Primary Cloud), Google Sheets, & LocalStorage
  const loadBookings = async (silent = false) => {
    if (!silent) setIsRefreshing(true);

    try {
      // 1. Check if Supabase is configured
      const supabaseActive = isSupabaseConfigured();
      setIsSupabaseConnected(supabaseActive);

      let fetchedFromSupabase: SupervisionBooking[] = [];
      if (supabaseActive) {
        try {
          fetchedFromSupabase = await fetchBookingsFromSupabase();
        } catch (sbErr) {
          console.warn('Supabase fetch warning:', sbErr);
        }
      }

      // 2. Get from LocalStorage
      const localData: SupervisionBooking[] = JSON.parse(
        localStorage.getItem('kapibarian_bookings') || '[]'
      );
      
      let merged = [...localData];

      if (fetchedFromSupabase.length > 0) {
        // If Supabase returned data, Supabase is the primary Cloud source of truth
        merged = fetchedFromSupabase;
        localStorage.setItem('kapibarian_bookings', JSON.stringify(merged));
      } else {
        // 3. Fallback: Fetch from Google Sheets / Apps Script (Multi-Source GViz, CSV, GAS, OAuth)
        const sheetResult = await fetchBookingsFromAnySource();

        if (sheetResult.bookings && sheetResult.bookings.length > 0) {
          const map = new Map<string, SupervisionBooking>();
          
          // Add existing local bookings
          localData.forEach((b) => {
            const key = `${b.sessionNumber}_${b.fullName}_${b.supervisionDate}_${b.supervisionTime}`;
            map.set(key, b);
          });

          // Add/update from Google Sheet
          sheetResult.bookings.forEach((b) => {
            const key = `${b.sessionNumber}_${b.fullName}_${b.supervisionDate}_${b.supervisionTime}`;
            map.set(key, b);
          });

          merged = Array.from(map.values());
          localStorage.setItem('kapibarian_bookings', JSON.stringify(merged));
        }
      }

      setBookings(merged);
      if (!silent) {
        if (supabaseActive && fetchedFromSupabase.length > 0) {
          setStatusMessage(`ซิงค์ข้อมูลเรียลไทม์จาก Supabase Cloud Database สำเร็จ (${merged.length} รายการ)`);
        } else {
          setStatusMessage('อัปเดตข้อมูลเรียลไทม์เรียบร้อยแล้ว');
        }
        setTimeout(() => setStatusMessage(null), 3500);
      }
    } catch (e) {
      console.error('Error loading bookings:', e);
    } finally {
      if (!silent) setIsRefreshing(false);
    }
  };

  const handleSheetReady = (info: SheetInfo) => {
    setSheetUrl(info.url);
    setSheetId(info.id);
  };

  const handleDataSynced = (syncedBookings: SupervisionBooking[]) => {
    if (syncedBookings && syncedBookings.length > 0) {
      setBookings(syncedBookings);
      localStorage.setItem('kapibarian_bookings', JSON.stringify(syncedBookings));
    }
  };

  useEffect(() => {
    loadBookings(true);
    setSheetUrl(localStorage.getItem('kapibarian_sheet_url'));
    setSheetId(localStorage.getItem('kapibarian_sheet_id'));

    // Real-time Supabase subscription
    const unsubscribeSupabase = subscribeToSupabaseBookings(() => {
      loadBookings(true);
    });

    // Real-time polling every 12 seconds as fallback
    const interval = setInterval(() => {
      loadBookings(true);
    }, 12000);

    return () => {
      clearInterval(interval);
      if (unsubscribeSupabase) {
        unsubscribeSupabase();
      }
    };
  }, []);

  // Filter and Sort
  useEffect(() => {
    let result = [...bookings];

    // Filter Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (b) =>
          b.fullName.toLowerCase().includes(q) ||
          b.schoolName.toLowerCase().includes(q) ||
          b.subject.toLowerCase().includes(q) ||
          b.topic.toLowerCase().includes(q) ||
          b.classroom.toLowerCase().includes(q) ||
          b.supervisionDate.toLowerCase().includes(q)
      );
    }

    // Filter Session
    if (selectedSession !== 'all') {
      result = result.filter((b) => b.sessionNumber === selectedSession);
    }

    // Filter Kapibarian
    if (selectedKapibarian !== 'all') {
      result = result.filter((b) => b.hasKapibarianAccount === selectedKapibarian);
    }

    // Sort by Real-time Timestamp (or ID timestamp)
    result.sort((a, b) => {
      const timeA = new Date(a.submittedAt || '').getTime() || 0;
      const timeB = new Date(b.submittedAt || '').getTime() || 0;
      return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
    });

    setFilteredBookings(result);
  }, [bookings, searchQuery, selectedSession, selectedKapibarian, sortOrder]);

  // Handle Edit Action
  const handleOpenEdit = (booking: SupervisionBooking) => {
    setEditingBooking(booking);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (updatedBooking: SupervisionBooking) => {
    const updated = bookings.map((b) => (b.id === updatedBooking.id ? updatedBooking : b));
    setBookings(updated);
    localStorage.setItem('kapibarian_bookings', JSON.stringify(updated));
    setIsEditModalOpen(false);
    setEditingBooking(null);

    // 1. Update in Supabase Cloud
    if (isSupabaseConfigured()) {
      try {
        await updateBookingInSupabase(updatedBooking);
      } catch (sbErr) {
        console.warn('Update in Supabase warning:', sbErr);
      }
    }

    // 2. Sync back to Google Sheet if connected
    const token = localStorage.getItem('kapibarian_oauth_token');
    const sId = localStorage.getItem('kapibarian_sheet_id');
    if (token && sId) {
      try {
        await overwriteAllBookingsInGoogleSheet(token, sId, updated);
      } catch (err) {
        console.warn('Sync updated booking to Google Sheet warning:', err);
      }
    }

    setStatusMessage(`บันทึกการแก้ไขข้อมูลของ ${updatedBooking.fullName} เรียบร้อยแล้ว`);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // Handle Delete Action with Modal
  const handleOpenDelete = (booking: SupervisionBooking) => {
    setBookingToDelete(booking);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!bookingToDelete) return;

    setIsDeleting(true);
    try {
      const updated = bookings.filter((b) => {
        if (bookingToDelete.id && b.id) {
          return b.id !== bookingToDelete.id;
        }
        // Fallback matching
        return !(b.fullName === bookingToDelete.fullName && b.submittedAt === bookingToDelete.submittedAt);
      });

      setBookings(updated);
      localStorage.setItem('kapibarian_bookings', JSON.stringify(updated));

      // 1. Delete from Supabase Cloud
      if (isSupabaseConfigured() && bookingToDelete.id) {
        try {
          await deleteBookingFromSupabase(bookingToDelete.id);
        } catch (sbErr) {
          console.warn('Delete in Supabase warning:', sbErr);
        }
      }

      // 2. Sync delete to Google Sheet if connected
      const token = localStorage.getItem('kapibarian_oauth_token');
      const sId = localStorage.getItem('kapibarian_sheet_id');
      if (token && sId) {
        try {
          await overwriteAllBookingsInGoogleSheet(token, sId, updated);
        } catch (err) {
          console.warn('Sync delete to Google Sheet warning:', err);
        }
      }

      setStatusMessage(`ลบข้อมูลการลงเวลาของ "${bookingToDelete.fullName}" เรียบร้อยแล้ว`);
      setTimeout(() => setStatusMessage(null), 3000);
      setIsDeleteModalOpen(false);
      setBookingToDelete(null);
    } catch (err) {
      console.error('Error deleting booking:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  // Statistics
  const totalCount = bookings.length;
  const uniqueSchools = Array.from(new Set(bookings.map((b) => b.schoolName).filter(Boolean))).length;
  const totalStudents = bookings.reduce((sum, b) => sum + (typeof b.studentCount === 'number' ? b.studentCount : 0), 0);
  const kapibarianReadyCount = bookings.filter((b) => b.hasKapibarianAccount === 'มี').length;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* 1. Admin Control Header */}
      <div className="rounded-3xl bg-white/70 backdrop-blur-2xl border border-white/80 p-5 sm:p-6 shadow-xl shadow-orange-950/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-500 via-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/25">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                ระบบจัดการแอดมิน (Admin Portal)
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 border border-emerald-400/40 text-[11px] font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>เรียลไทม์</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              ควบคุม ติดตามข้อมูลการลงเวลานิเทศ RL & CT • สพป.สุโขทัย เขต 2
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          
          {/* Supabase Cloud Database Button (Primary Real-time Sync) */}
          <button
            type="button"
            onClick={() => setIsSupabaseModalOpen(true)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer border ${
              isSupabaseConnected
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500/40 shadow-emerald-600/20'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white border-emerald-500 shadow-md shadow-emerald-600/20 ring-2 ring-emerald-400/30'
            }`}
            title="ตั้งค่าและซิงค์ฐานข้อมูล Supabase Cloud Database"
          >
            <Database className="w-4 h-4 text-emerald-200" />
            <span>{isSupabaseConnected ? 'ฐานข้อมูล Supabase (เชื่อมแล้ว)' : '⚡ เชื่อมต่อ Supabase DB'}</span>
          </button>

          {/* View / Manage Google Sheet Button */}
          <button
            type="button"
            onClick={() => setIsSheetsManagerOpen(!isSheetsManagerOpen)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer border ${
              sheetUrl
                ? 'bg-white/80 hover:bg-white text-slate-800 border-slate-200'
                : 'bg-white/60 hover:bg-white text-slate-700 border-slate-200'
            }`}
            title="ตั้งค่าและซิงค์ Google Sheets สำรอง"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{sheetUrl ? 'Google Sheet (สำรอง)' : 'Google Sheet'}</span>
          </button>

          {/* Export PDF Button (A4 Vertical) */}
          <button
            type="button"
            onClick={() => setIsPdfModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-md shadow-orange-500/25 flex items-center gap-1.5 transition cursor-pointer"
            title="พิมพ์หรือดาวน์โหลดสรุปข้อมูลทั้งหมดเป็นตาราง A4 แนวตั้ง (PDF)"
          >
            <Printer className="w-4 h-4" />
            <span>สรุปการนิเทศ PDF (A4 แนวตั้ง)</span>
          </button>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => loadBookings(false)}
            disabled={isRefreshing}
            className="p-2 rounded-xl bg-white/80 hover:bg-white text-slate-700 hover:text-orange-600 border border-slate-200 shadow-xs transition cursor-pointer"
            title="รีเฟรชข้อมูลเรียลไทม์"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-orange-600' : ''}`} />
          </button>

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
            title="ออกจากระบบแอดมิน"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>ออกจากระบบ</span>
          </button>

        </div>
      </div>

      {/* Google Sheets Manager Card */}
      {isSheetsManagerOpen && (
        <div className="animate-in fade-in slide-in-from-top-2">
          <GoogleSheetsManager 
            onSheetReady={handleSheetReady}
            onDataSynced={handleDataSynced}
            currentBookings={bookings}
          />
        </div>
      )}

      {/* Notification Toast */}
      {statusMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* 2. Real-time Analytics Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        
        {/* Total Bookings */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">จำนวนครูที่ลงเวลา</span>
            <User className="w-4 h-4 text-orange-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{totalCount}</span>
            <span className="text-xs text-slate-500">ท่าน</span>
          </div>
        </div>

        {/* Unique Schools */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">โรงเรียนที่เข้าร่วม</span>
            <School className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{uniqueSchools}</span>
            <span className="text-xs text-slate-500">แห่ง</span>
          </div>
        </div>

        {/* Total Students */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">นักเรียนที่ได้รับการพัฒนา</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{totalStudents.toLocaleString()}</span>
            <span className="text-xs text-slate-500">คน</span>
          </div>
        </div>

        {/* Kapibarian Account Rate */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">มี Account Kapibarian</span>
            <Sparkles className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-emerald-700">
              {kapibarianReadyCount} <span className="text-xs text-slate-500 font-normal">/ {totalCount}</span>
            </span>
            <span className="text-xs text-emerald-600 font-bold">
              ({totalCount > 0 ? Math.round((kapibarianReadyCount / totalCount) * 100) : 0}%)
            </span>
          </div>
        </div>

      </div>

      {/* 3. Search & Filter Bar */}
      <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/80 p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          
          {/* Search Box */}
          <div className="relative w-full sm:flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อครู, โรงเรียน, วิชา, เรื่องที่สอน..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs sm:text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
            />
          </div>

          {/* Filter Session */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-semibold focus:border-orange-500 outline-none"
            >
              <option value="all">ทุกรอบการนิเทศ</option>
              <option value="ครั้งที่ 1">ครั้งที่ 1 (กัลยาณมิตร)</option>
              <option value="ครั้งที่ 2">ครั้งที่ 2 (ร่วมพัฒนา)</option>
              <option value="ครั้งที่ 3">ครั้งที่ 3 (พลังบวก)</option>
              <option value="ครั้งที่ 4">ครั้งที่ 4 (พัฒนาต่อยอด)</option>
            </select>

            {/* Filter Kapibarian */}
            <select
              value={selectedKapibarian}
              onChange={(e) => setSelectedKapibarian(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-semibold focus:border-orange-500 outline-none"
            >
              <option value="all">ทุกสถานะ Kapibarian</option>
              <option value="มี">มี Account แล้ว</option>
              <option value="ไม่มี">ยังไม่มี Account</option>
            </select>

            {/* Sort by Timestamp */}
            <button
              type="button"
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 shrink-0 transition"
              title="เรียงตามเวลาที่บันทึกข้อมูลจริง"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-orange-500" />
              <span>{sortOrder === 'desc' ? 'เวลาบันทึกล่าสุด' : 'เวลาบันทึกเริ่มแรก'}</span>
            </button>
          </div>

        </div>

        {/* Active Filters count summary */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span>
            แสดงผล <strong>{filteredBookings.length}</strong> จากทั้งหมด <strong>{totalCount}</strong> รายการ
          </span>
          {sheetUrl && (
            <span className="text-emerald-700 font-medium flex items-center gap-1 text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              เชื่อมต่อ Google Sheets: <em>{localStorage.getItem('kapibarian_sheet_name') || 'ข้อมูลการลงนิเทศ ติดตาม RL และ CT'}</em>
            </span>
          )}
        </div>
      </div>

      {/* 4. Real-time Records Table */}
      <div className="rounded-3xl bg-white/70 backdrop-blur-2xl border border-white/80 shadow-xl shadow-orange-950/5 overflow-hidden">
        
        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            
            {/* Table Header */}
            <thead>
              <tr className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border-b border-slate-200/80 text-slate-800 text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4 text-center w-12">ลำดับ</th>
                <th className="py-3.5 px-4">วันที่-เวลาที่บันทึกจริง</th>
                <th className="py-3.5 px-4">รอบนิเทศ</th>
                <th className="py-3.5 px-4">ครูผู้สอน & โรงเรียน</th>
                <th className="py-3.5 px-4">วิชา & เรื่องที่สอน</th>
                <th className="py-3.5 px-4">วัน-เวลานัดหมาย</th>
                <th className="py-3.5 px-4 text-center">ชั้น / จำนวน นร.</th>
                <th className="py-3.5 px-4 text-center">Account</th>
                <th className="py-3.5 px-4 text-center w-28">จัดการ</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    <div className="space-y-2">
                      <p className="text-sm font-semibold">ไม่พบข้อมูลการลงเวลาที่ตรงกับเงื่อนไข</p>
                      <p className="text-xs text-slate-400">
                        เมื่อมีครูกรอกข้อมูลผ่านฟอร์ม ข้อมูลจะปรากฏที่นี่แบบเรียลไทม์
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((item, idx) => (
                  <tr 
                    key={item.id || idx}
                    className="hover:bg-amber-50/50 transition-colors duration-150 group"
                  >
                    
                    {/* Index */}
                    <td className="py-3.5 px-4 text-center font-bold text-slate-500">
                      {idx + 1}
                    </td>

                    {/* Actual Submission Timestamp */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-900 font-semibold text-xs">
                        <Clock className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>{item.submittedAt || '-'}</span>
                      </div>
                    </td>

                    {/* Session Number */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-950 border border-amber-400/40">
                        {item.sessionNumber || '-'}
                      </span>
                    </td>

                    {/* Teacher & School */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">
                        {item.fullName}
                      </div>
                      <div className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                        <School className="w-3 h-3 text-slate-400" />
                        <span>{item.schoolName}</span>
                      </div>
                    </td>

                    {/* Subject & Topic */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 text-xs sm:text-sm">
                        {item.subject}
                      </div>
                      <div className="text-xs text-slate-600 line-clamp-1 mt-0.5" title={item.topic}>
                        {item.topic}
                      </div>
                    </td>

                    {/* Supervision Date & Time */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-amber-600" />
                        <span>{item.supervisionDate}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        {item.supervisionTime}
                      </div>
                    </td>

                    {/* Class & Students */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="font-semibold text-slate-800 text-xs">
                        {item.classroom}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.studentCount !== '' ? `${item.studentCount} คน` : '-'}
                      </div>
                    </td>

                    {/* Account Status */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        item.hasKapibarianAccount === 'มี'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-100 text-amber-900 border border-amber-200'
                      }`}>
                        {item.hasKapibarianAccount === 'มี' ? '✓ มีแล้ว' : 'ยังไม่มี'}
                      </span>
                    </td>

                    {/* Actions (Edit & Delete) */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 rounded-lg bg-white hover:bg-orange-50 text-slate-600 hover:text-orange-600 border border-slate-200 shadow-2xs transition cursor-pointer"
                          title="แก้ไขข้อมูลทั้งหมดของคนนี้"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(item)}
                          className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 shadow-2xs transition cursor-pointer"
                          title="ลบรายการนี้"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <div>
            <span>ผู้ดูแลระบบสามารถแก้ไขและลบข้อมูลของทุกคนที่กรอกเข้ามาได้โดยตรง</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPdfModalOpen(true)}
              className="text-xs font-bold text-orange-700 hover:text-orange-800 flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>ส่งออกสรุปรายงาน (PDF A4 แนวตั้ง)</span>
            </button>
          </div>
        </div>

      </div>

      {/* Edit Booking Modal */}
      <EditBookingModal
        isOpen={isEditModalOpen}
        booking={editingBooking}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingBooking(null);
        }}
        onSave={handleSaveEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        booking={bookingToDelete}
        isDeleting={isDeleting}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setBookingToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />

      {/* Print PDF Modal (A4 Vertical) */}
      <PrintPdfModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        bookings={filteredBookings}
        mentor={mentor}
      />

      {/* Supabase Cloud Database Manager Modal */}
      <SupabaseManager
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigChanged={() => {
          setIsSupabaseConnected(isSupabaseConfigured());
          loadBookings(false);
        }}
        currentBookings={bookings}
      />

    </div>
  );
};
